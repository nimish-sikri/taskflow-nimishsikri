package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"golang.org/x/crypto/bcrypt"

	"github.com/nimisikr/taskflow/models"
	"github.com/nimisikr/taskflow/store"
	"github.com/nimisikr/taskflow/token"
)

func Register(s *store.Store, jwtSecret string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req models.RegisterRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		// Validate
		fields := map[string]string{}
		if strings.TrimSpace(req.Name) == "" {
			fields["name"] = "is required"
		}
		if strings.TrimSpace(req.Email) == "" {
			fields["email"] = "is required"
		}
		if len(req.Password) < 8 {
			fields["password"] = "must be at least 8 characters"
		}
		if len(fields) > 0 {
			writeValidationError(w, fields)
			return
		}

		// Hash password
		hashed, err := bcrypt.GenerateFromPassword([]byte(req.Password), 12)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		user, err := s.CreateUser(r.Context(), strings.TrimSpace(req.Name), strings.ToLower(strings.TrimSpace(req.Email)), string(hashed))
		if err != nil {
			if errors.Is(err, store.ErrDuplicateEmail) {
				writeValidationError(w, map[string]string{"email": "already registered"})
				return
			}
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		tok, err := token.Generate(user.ID, user.Email, jwtSecret)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		writeJSON(w, http.StatusCreated, models.AuthResponse{Token: tok, User: *user})
	}
}

func Login(s *store.Store, jwtSecret string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req models.LoginRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		// Validate
		fields := map[string]string{}
		if strings.TrimSpace(req.Email) == "" {
			fields["email"] = "is required"
		}
		if req.Password == "" {
			fields["password"] = "is required"
		}
		if len(fields) > 0 {
			writeValidationError(w, fields)
			return
		}

		user, err := s.GetUserByEmail(r.Context(), strings.ToLower(strings.TrimSpace(req.Email)))
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		if user == nil {
			writeError(w, http.StatusUnauthorized, "invalid email or password")
			return
		}

		if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
			writeError(w, http.StatusUnauthorized, "invalid email or password")
			return
		}

		tok, err := token.Generate(user.ID, user.Email, jwtSecret)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "internal server error")
			return
		}

		writeJSON(w, http.StatusOK, models.AuthResponse{Token: tok, User: *user})
	}
}
