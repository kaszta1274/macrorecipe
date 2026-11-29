package api_test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/kaszta1274/macrorecipe/internal/api"
)

func TestCORS(t *testing.T) {
	const allowedOrigin = "http://localhost:5173"

	routerWithCORS := (&api.ApiConfig{
		TokenSecret:    testTokenSecret,
		UploadDir:      t.TempDir(),
		AllowedOrigins: []string{allowedOrigin},
	}).Router()

	routerWithoutCORS := (&api.ApiConfig{
		TokenSecret: testTokenSecret,
		UploadDir:   t.TempDir(),
	}).Router()

	t.Run("preflight allowed origin succeeds before auth", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/api/recipes", nil)
		req.Header.Set("Origin", allowedOrigin)
		req.Header.Set("Access-Control-Request-Method", http.MethodPost)
		req.Header.Set("Access-Control-Request-Headers", "Authorization, Content-Type")

		rec := httptest.NewRecorder()
		routerWithCORS.ServeHTTP(rec, req)

		if rec.Code != http.StatusOK && rec.Code != http.StatusNoContent {
			t.Fatalf("status = %d, want 200 or 204", rec.Code)
		}
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != allowedOrigin {
			t.Fatalf("Allow-Origin = %q, want %q", got, allowedOrigin)
		}
		if got := rec.Header().Get("Access-Control-Allow-Credentials"); got != "true" {
			t.Fatalf("Allow-Credentials = %q, want %q", got, "true")
		}
	})

	t.Run("preflight disallowed origin omits CORS headers", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/api/recipes", nil)
		req.Header.Set("Origin", "https://evil.example")
		req.Header.Set("Access-Control-Request-Method", http.MethodPost)

		rec := httptest.NewRecorder()
		routerWithCORS.ServeHTTP(rec, req)

		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != "" {
			t.Fatalf("Allow-Origin = %q, want empty", got)
		}
	})

	t.Run("actual request includes CORS headers for allowed origin", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req.Header.Set("Origin", allowedOrigin)

		rec := httptest.NewRecorder()
		routerWithCORS.ServeHTTP(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", rec.Code)
		}
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != allowedOrigin {
			t.Fatalf("Allow-Origin = %q, want %q", got, allowedOrigin)
		}
		if got := rec.Header().Get("Access-Control-Allow-Credentials"); got != "true" {
			t.Fatalf("Allow-Credentials = %q, want %q", got, "true")
		}
	})

	t.Run("empty AllowedOrigins disables CORS headers", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req.Header.Set("Origin", allowedOrigin)

		rec := httptest.NewRecorder()
		routerWithoutCORS.ServeHTTP(rec, req)

		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != "" {
			t.Fatalf("Allow-Origin = %q, want empty", got)
		}
	})
}
