-- name: CreateRefreshToken :exec
INSERT INTO refresh_tokens (token_hash, user_id, expires_at)
VALUES ($1, $2, $3);

-- name: GetRefreshTokenWithUser :one
SELECT
    rt.token_hash,
    rt.user_id,
    rt.expires_at,
    rt.revoked_at,
    u.email,
    u.username,
    u.role,
    u.avatar_url,
    u.created_at AS user_created_at,
    u.updated_at AS user_updated_at
FROM refresh_tokens rt
JOIN users u ON u.id = rt.user_id
WHERE rt.token_hash = $1;

-- name: RevokeRefreshToken :one
UPDATE refresh_tokens
SET revoked_at = NOW()
WHERE token_hash = $1 AND revoked_at IS NULL
RETURNING token_hash;

-- name: RevokeAllUserRefreshTokens :exec
UPDATE refresh_tokens
SET revoked_at = NOW()
WHERE user_id = $1 AND revoked_at IS NULL;
