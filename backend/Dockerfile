# Build stage
FROM golang:1.23-alpine AS builder

WORKDIR /app

# Copy source and resolve dependencies
COPY . .
RUN go mod tidy
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /app/server .

# Runtime stage — minimal distroless image
FROM gcr.io/distroless/static-debian12

COPY --from=builder /app/server /server

EXPOSE 8080

CMD ["/server"]
