package api_test

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/kaszta1274/macrorecipe/internal/api"
)

func TestSPAHandler(t *testing.T) {
	staticDir := t.TempDir()
	if err := os.MkdirAll(filepath.Join(staticDir, "assets"), 0o755); err != nil {
		t.Fatalf("mkdir assets: %v", err)
	}
	if err := os.WriteFile(filepath.Join(staticDir, "index.html"), []byte("<!doctype html><div id='root'></div>"), 0o644); err != nil {
		t.Fatalf("write index.html: %v", err)
	}
	if err := os.WriteFile(filepath.Join(staticDir, "assets", "app-abc.js"), []byte("console.log('ok')"), 0o644); err != nil {
		t.Fatalf("write asset: %v", err)
	}

	router := (&api.ApiConfig{
		TokenSecret: testTokenSecret,
		UploadDir:   t.TempDir(),
		StaticDir:   staticDir,
	}).Router()

	t.Run("healthz returns OK", func(t *testing.T) {
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
		if rec.Code != http.StatusOK || rec.Body.String() != "OK" {
			t.Fatalf("got %d %q, want 200 OK", rec.Code, rec.Body.String())
		}
	})

	t.Run("root serves index.html with no-cache", func(t *testing.T) {
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
		if rec.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", rec.Code)
		}
		if !strings.Contains(rec.Body.String(), "<div id='root'>") {
			t.Fatalf("unexpected body: %q", rec.Body.String())
		}
		if got := rec.Header().Get("Cache-Control"); got != "no-cache" {
			t.Fatalf("Cache-Control = %q, want no-cache", got)
		}
	})

	t.Run("hashed asset serves file with immutable cache", func(t *testing.T) {
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/assets/app-abc.js", nil))
		if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "console.log") {
			t.Fatalf("got %d %q", rec.Code, rec.Body.String())
		}
		if got := rec.Header().Get("Cache-Control"); !strings.Contains(got, "immutable") {
			t.Fatalf("Cache-Control = %q, want immutable", got)
		}
	})

	t.Run("missing asset returns 404 instead of index.html", func(t *testing.T) {
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/assets/missing.js", nil))
		if rec.Code != http.StatusNotFound {
			t.Fatalf("status = %d, want 404", rec.Code)
		}
	})

	t.Run("client-side route falls back to index.html", func(t *testing.T) {
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/recipes/12345", nil))
		if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "<div id='root'>") {
			t.Fatalf("got %d %q", rec.Code, rec.Body.String())
		}
	})

	t.Run("unknown api and upload paths do not fall back to index.html", func(t *testing.T) {
		for _, p := range []string{"/api/does-not-exist", "/uploads/missing.jpg"} {
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, p, nil))
			if strings.Contains(rec.Body.String(), "<div id='root'>") {
				t.Fatalf("%s unexpectedly served index.html", p)
			}
			if rec.Code == http.StatusOK {
				t.Fatalf("%s status = 200, want error status", p)
			}
		}
	})

	t.Run("empty StaticDir keeps root OK response", func(t *testing.T) {
		noSPARouter := (&api.ApiConfig{
			TokenSecret: testTokenSecret,
			UploadDir:   t.TempDir(),
		}).Router()
		rec := httptest.NewRecorder()
		noSPARouter.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
		if rec.Code != http.StatusOK || rec.Body.String() != "OK" {
			t.Fatalf("got %d %q, want 200 OK", rec.Code, rec.Body.String())
		}
	})
}
