FROM node:22-alpine AS web-builder
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM golang:1.27-alpine AS go-builder
WORKDIR /src
RUN CGO_ENABLED=0 GOBIN=/out go install \
	-tags='no_azuresql no_clickhouse no_libsql no_mssql no_mysql no_sqlite3 no_vertica no_ydb' \
	-trimpath -ldflags="-s -w" \
 	github.com/pressly/goose/v3/cmd/goose@latest
COPY go.mod go.sum ./
RUN go mod download
COPY cmd/ ./cmd/
COPY internal/ ./internal/
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/server ./cmd/server \
	&& CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/seeder ./cmd/seeder

FROM alpine:3.21
RUN apk add --no-cache ca-certificates \
	&& adduser -D -u 10001 app \
	&& mkdir -p /app/uploads \
	&& chown -R app:app /app

WORKDIR /app
COPY --from=go-builder /out/server /out/seeder /out/goose /usr/local/bin/
COPY db/migration /app/migrations
COPY --from=web-builder /web/dist /app/web/dist
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENV PORT=8080 \
	UPLOAD_DIR=/app/uploads \
	STATIC_DIR=/app/web/dist

USER app
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
