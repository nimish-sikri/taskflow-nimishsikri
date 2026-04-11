package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/nimisikr/taskflow/models"
	"github.com/nimisikr/taskflow/store"
)

func ListProjects(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID := GetUserID(r.Context())

		projects, err := s.ListProjects(r.Context(), userID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		if projects == nil {
			projects = []models.Project{}
		}

		writeJSON(w, http.StatusOK, map[string]interface{}{"projects": projects})
	}
}

func CreateProject(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID := GetUserID(r.Context())

		var req models.CreateProjectRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		if strings.TrimSpace(req.Name) == "" {
			writeValidationError(w, map[string]string{"name": "is required"})
			return
		}

		project, err := s.CreateProject(r.Context(), strings.TrimSpace(req.Name), req.Description, userID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		writeJSON(w, http.StatusCreated, project)
	}
}

func GetProject(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		project, err := s.GetProject(r.Context(), id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		if project == nil {
			writeError(w, http.StatusNotFound, "not found")
			return
		}

		// Fetch tasks for this project
		taskResp, err := s.ListTasks(r.Context(), id, models.TaskFilter{Limit: 1000})
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		result := models.ProjectWithTasks{
			Project: *project,
			Tasks:   taskResp.Tasks,
		}

		writeJSON(w, http.StatusOK, result)
	}
}

func UpdateProject(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")
		userID := GetUserID(r.Context())

		project, err := s.GetProject(r.Context(), id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		if project == nil {
			writeError(w, http.StatusNotFound, "not found")
			return
		}
		if project.OwnerID != userID {
			writeError(w, http.StatusForbidden, "forbidden")
			return
		}

		var req models.UpdateProjectRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		updated, err := s.UpdateProject(r.Context(), id, req)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		writeJSON(w, http.StatusOK, updated)
	}
}

func DeleteProject(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")
		userID := GetUserID(r.Context())

		project, err := s.GetProject(r.Context(), id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		if project == nil {
			writeError(w, http.StatusNotFound, "not found")
			return
		}
		if project.OwnerID != userID {
			writeError(w, http.StatusForbidden, "forbidden")
			return
		}

		if err := s.DeleteProject(r.Context(), id); err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
