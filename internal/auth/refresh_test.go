package auth

import "testing"

func TestGenerateAndHashRefreshToken(t *testing.T) {
	raw1, hash1, err := GenerateRefreshToken()
	if err != nil {
		t.Fatalf("GenerateRefreshToken: %v", err)
	}
	if len(raw1) != 64 || len(hash1) != 64 {
		t.Fatalf("lengths = (%d, %d), want (64, 64)", len(raw1), len(hash1))
	}
	if raw1 == hash1 {
		t.Fatal("raw token must not equal its hash")
	}
	if got := HashRefreshToken(raw1); got != hash1 {
		t.Fatalf("HashRefreshToken(raw) = %q, want %q", got, hash1)
	}

	raw2, hash2, err := GenerateRefreshToken()
	if err != nil {
		t.Fatalf("second GenerateRefreshToken: %v", err)
	}
	if raw1 == raw2 || hash1 == hash2 {
		t.Fatal("two generated refresh tokens collided")
	}
}
