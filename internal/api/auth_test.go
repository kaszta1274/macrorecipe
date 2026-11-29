package api_test

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/kaszta1274/macrorecipe/internal/api"
	"github.com/kaszta1274/macrorecipe/internal/api/handler"
	"github.com/kaszta1274/macrorecipe/internal/auth"
	"github.com/kaszta1274/macrorecipe/internal/database"
	"github.com/kaszta1274/macrorecipe/internal/seeder"
)

func TestLoginSeededUsers(t *testing.T) {
	requireTestDB(t)

	cases := []struct {
		name       string
		email      string
		password   string
		wantStatus int
		wantRole   database.UserRole
	}{
		{"admin", testAdminEmail, testAdminPassword, http.StatusOK, database.UserRoleAdmin},
		{"alice", seeder.TestUser1Email, seeder.TestUserPassword, http.StatusOK, database.UserRoleUser},
		{"wrong password", seeder.TestUser1Email, "wrongpassword", http.StatusUnauthorized, ""},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			router := newTestRouter(t)

			rec := doJSON(t, router, http.MethodPost, "/api/auth/login", "", handler.UserLoginRequest{
				Email:    tc.email,
				Password: tc.password,
			})
			if rec.Code != tc.wantStatus {
				t.Fatalf("status = %d, want %d; body = %s", rec.Code, tc.wantStatus, rec.Body.String())
			}
			if tc.wantStatus >= 400 {
				assertErrorJSON(t, rec)
				return
			}

			resp := decodeJSON[handler.UserLoginResponse](t, rec)
			if resp.Token == "" {
				t.Fatal("expected non-empty JWT token")
			}
			if resp.Email != tc.email {
				t.Fatalf("email = %q, want %q", resp.Email, tc.email)
			}
			if resp.Role != tc.wantRole {
				t.Fatalf("role = %q, want %q", resp.Role, tc.wantRole)
			}

			cookie := mustRefreshCookie(t, rec)
			if !cookie.HttpOnly || cookie.SameSite != http.SameSiteLaxMode || cookie.Path != "/api/auth" || cookie.MaxAge <= 0 {
				t.Fatalf("unexpected refresh cookie attributes: %+v", cookie)
			}
		})
	}
}

func TestRefreshTokens(t *testing.T) {
	requireTestDB(t)

	alice := testSeed.Users[0]

	t.Run("refresh rotates cookie and returns working access jwt", func(t *testing.T) {
		router := newTestRouter(t)
		_, firstCookie := loginUser(t, router, alice.Email, seeder.TestUserPassword)

		rec := doCookiePost(router, "/api/auth/refresh", firstCookie)
		if rec.Code != http.StatusOK {
			t.Fatalf("refresh status = %d, want 200; body = %s", rec.Code, rec.Body.String())
		}

		resp := decodeJSON[handler.UserLoginResponse](t, rec)
		if resp.Token == "" || resp.ID != alice.ID || resp.Email != alice.Email {
			t.Fatalf("unexpected refresh response: %+v", resp)
		}
		secondCookie := mustRefreshCookie(t, rec)
		if secondCookie.Value == firstCookie.Value {
			t.Fatal("expected rotated refresh token cookie to change value")
		}

		meRec := doJSON(t, router, http.MethodGet, "/api/users/me", resp.Token, nil)
		if meRec.Code != http.StatusOK {
			t.Fatalf("/api/users/me with refreshed token status = %d, want 200", meRec.Code)
		}
	})

	t.Run("replaying rotated token returns 401 and revokes active session", func(t *testing.T) {
		router := newTestRouter(t)
		_, firstCookie := loginUser(t, router, alice.Email, seeder.TestUserPassword)

		rotRec := doCookiePost(router, "/api/auth/refresh", firstCookie)
		if rotRec.Code != http.StatusOK {
			t.Fatalf("initial refresh status = %d, want 200", rotRec.Code)
		}
		secondCookie := mustRefreshCookie(t, rotRec)

		replayRec := doCookiePost(router, "/api/auth/refresh", firstCookie)
		if replayRec.Code != http.StatusUnauthorized {
			t.Fatalf("replay status = %d, want 401", replayRec.Code)
		}
		assertErrorJSON(t, replayRec)

		// Replay detection must also have revoked the newly rotated token.
		afterRec := doCookiePost(router, "/api/auth/refresh", secondCookie)
		if afterRec.Code != http.StatusUnauthorized {
			t.Fatalf("refresh with rotated token after replay status = %d, want 401", afterRec.Code)
		}
	})

	t.Run("missing refresh cookie returns 401", func(t *testing.T) {
		router := newTestRouter(t)

		rec := doCookiePost(router, "/api/auth/refresh", nil)
		if rec.Code != http.StatusUnauthorized {
			t.Fatalf("status = %d, want 401", rec.Code)
		}
		assertErrorJSON(t, rec)
	})

	t.Run("unknown refresh cookie returns 401 and clears cookie", func(t *testing.T) {
		router := newTestRouter(t)

		rec := doCookiePost(router, "/api/auth/refresh", &http.Cookie{Name: "refresh_token", Value: "not-a-real-token"})
		if rec.Code != http.StatusUnauthorized {
			t.Fatalf("status = %d, want 401", rec.Code)
		}
		assertErrorJSON(t, rec)
		assertClearedRefreshCookie(t, rec)
	})

	t.Run("expired refresh token returns 401 and clears cookie", func(t *testing.T) {
		q := newTestTxQueries(t)
		router := (&api.ApiConfig{
			DB:          q,
			TokenSecret: testTokenSecret,
			UploadDir:   t.TempDir(),
		}).Router()

		raw, hash, err := auth.GenerateRefreshToken()
		if err != nil {
			t.Fatalf("generate token: %v", err)
		}
		if err := q.CreateRefreshToken(context.Background(), database.CreateRefreshTokenParams{
			TokenHash: hash,
			UserID:    alice.ID,
			ExpiresAt: time.Now().UTC().Add(-time.Minute),
		}); err != nil {
			t.Fatalf("insert expired token: %v", err)
		}

		rec := doCookiePost(router, "/api/auth/refresh", &http.Cookie{Name: "refresh_token", Value: raw})
		if rec.Code != http.StatusUnauthorized {
			t.Fatalf("status = %d, want 401", rec.Code)
		}
		assertErrorJSON(t, rec)
		assertClearedRefreshCookie(t, rec)
	})

	t.Run("logout revokes token, clears cookie, and is idempotent", func(t *testing.T) {
		router := newTestRouter(t)
		_, cookie := loginUser(t, router, alice.Email, seeder.TestUserPassword)

		logoutRec := doCookiePost(router, "/api/auth/logout", cookie)
		if logoutRec.Code != http.StatusNoContent {
			t.Fatalf("logout status = %d, want 204", logoutRec.Code)
		}
		assertClearedRefreshCookie(t, logoutRec)

		// Second logout with the same revoked cookie or no cookie must still succeed.
		againRec := doCookiePost(router, "/api/auth/logout", cookie)
		if againRec.Code != http.StatusNoContent {
			t.Fatalf("second logout status = %d, want 204", againRec.Code)
		}
		noCookieRec := doCookiePost(router, "/api/auth/logout", nil)
		if noCookieRec.Code != http.StatusNoContent {
			t.Fatalf("logout without cookie status = %d, want 204", noCookieRec.Code)
		}

		refreshRec := doCookiePost(router, "/api/auth/refresh", cookie)
		if refreshRec.Code != http.StatusUnauthorized {
			t.Fatalf("refresh after logout status = %d, want 401", refreshRec.Code)
		}
	})

	t.Run("password update revokes active refresh tokens", func(t *testing.T) {
		router := newTestRouter(t)
		loginResp, cookie := loginUser(t, router, alice.Email, seeder.TestUserPassword)

		pwRec := doJSON(t, router, http.MethodPatch, "/api/users/password", loginResp.Token, handler.UserUpdatePasswordRequest{
			Password:    seeder.TestUserPassword,
			NewPassword: "newpassword123",
		})
		if pwRec.Code != http.StatusOK {
			t.Fatalf("update password status = %d, want 200; body = %s", pwRec.Code, pwRec.Body.String())
		}
		assertClearedRefreshCookie(t, pwRec)

		refreshRec := doCookiePost(router, "/api/auth/refresh", cookie)
		if refreshRec.Code != http.StatusUnauthorized {
			t.Fatalf("refresh after password change status = %d, want 401", refreshRec.Code)
		}
	})
}

func loginUser(t *testing.T, router http.Handler, email, password string) (handler.UserLoginResponse, *http.Cookie) {
	t.Helper()
	rec := doJSON(t, router, http.MethodPost, "/api/auth/login", "", handler.UserLoginRequest{
		Email:    email,
		Password: password,
	})
	if rec.Code != http.StatusOK {
		t.Fatalf("login status = %d, want 200; body = %s", rec.Code, rec.Body.String())
	}
	return decodeJSON[handler.UserLoginResponse](t, rec), mustRefreshCookie(t, rec)
}

func doCookiePost(router http.Handler, path string, cookie *http.Cookie) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodPost, path, nil)
	if cookie != nil {
		req.AddCookie(cookie)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}

func mustRefreshCookie(t *testing.T, rec *httptest.ResponseRecorder) *http.Cookie {
	t.Helper()
	for _, c := range rec.Result().Cookies() {
		if c.Name == "refresh_token" && c.Value != "" {
			return c
		}
	}
	t.Fatalf("expected non-empty refresh_token Set-Cookie header, got %v", rec.Result().Cookies())
	return nil
}

func assertClearedRefreshCookie(t *testing.T, rec *httptest.ResponseRecorder) {
	t.Helper()
	for _, c := range rec.Result().Cookies() {
		if c.Name == "refresh_token" && c.MaxAge < 0 && c.Value == "" {
			return
		}
	}
	t.Fatalf("expected cleared refresh_token cookie (MaxAge<0, Value=\"\"), got %v", rec.Result().Cookies())
}
