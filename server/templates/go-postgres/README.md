# {{SERVICE_NAME}}

{{DESCRIPTION}}

## Getting Started

### Prerequisites

- Go 1.21+
- PostgreSQL 14+

### Installation

```bash
go mod init {{SERVICE_NAME}}
go get github.com/lib/pq
go run main.go
```

### Environment Variables

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=mydb
PORT=8080
```

## API Endpoints

- `GET /health` - Health check endpoint
- `GET /api/status` - Service status

## License

MIT
