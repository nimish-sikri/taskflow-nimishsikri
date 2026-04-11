package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/nimisikr/taskflow/models"
	"github.com/nimisikr/taskflow/store"
)

func ListTasks(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		projectID := chi.URLParam(r, "id")

		filter := models.TaskFilter{}

		if status := r.URL.Query().Get("status"); status != "" {
			s := models.TaskStatus(status)
			if !s.Valid() {
				writeValidationError(w, map[string]string{"status": "must be todo, in_progress, or done"})
				return
			}
			filter.Status = &s
		}
		if assignee := r.URL.Query().Get("assignee"); assignee != "" {
			filter.Assignee = &assignee
		}

		filter.Page, filter.Limit = parsePageLimit(r)

		resp, err := s.ListTasks(r.Context(), projectID, filter)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		writeJSON(w, http.StatusOK, resp)
	}
}

func CreateTask(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		projectID := chi.URLParam(r, "id")
		userID := GetUserID(r.Context())

		var req models.CreateTaskRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		fields := map[string]string{}
		if strings.TrimSpace(req.Title) == "" {
			fields["title"] = "is required"
		}
		if req.Priority != "" && !req.Priority.Valid() {
			fields["priority"] = "must be low, medium, or high"
		}
		if len(fields) > 0 {
			writeValidationError(w, fields)
			return
		}

		task, err := s.CreateTask(r.Context(), projectID, userID, req)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		writeJSON(w, http.StatusCreated, task)
	}
}

func UpdateTask(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		var req models.UpdateTaskRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		// Validate enums if provided
		fields := map[string]string{}
		if req.Status != nil && !req.Status.Valid() {
			fields["status"] = "must be todo, in_progress, or done"
		}
		if req.Priority != nil && !req.Priority.Valid() {
			fields["priority"] = "must be low, medium, or high"
		}
		if len(fields) > 0 {
			writeValidationError(w, fields)
			return
		}

		task, err := s.UpdateTask(r.Context(), id, req)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		if task == nil {
			writeError(w, http.StatusNotFound, "not found")
			return
		}

		writeJSON(w, http.StatusOK, task)
	}
}

func DeleteTask(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")
		userID := GetUserID(r.Context())

		task, err := s.GetTask(r.Context(), id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		if task == nil {
			writeError(w, http.StatusNotFound, "not found")
			return
		}

		// Check: project owner or task creator
		project, err := s.GetProject(r.Context(), task.ProjectID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		if task.CreatorID != userID && (project == nil || project.OwnerID != userID) {
			writeError(w, http.StatusForbidden, "forbidden")
			return
		}

		if err := s.DeleteTask(r.Context(), id); err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

func GetProjectStats(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		projectID := chi.URLParam(r, "id")

		stats, err := s.GetProjectStats(r.Context(), projectID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		writeJSON(w, http.StatusOK, stats)
	}
}
