# IDP Backend Server

Backend server for the Internal Developer Portal.

## Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```env
GITHUB_TOKEN=your_github_personal_access_token_here
GITHUB_OWNER=your-github-username
PORT=3001
```

### Getting GitHub Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes:
   - `repo` (Full control of private repositories)
   - `workflow` (Update GitHub Action workflows)
4. Copy the token and paste it in `.env` file

## Running

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on http://localhost:3001

## API Endpoints

### POST /api/create-repo

Creates a new GitHub repository with template files.

**Request Body:**
```json
{
  "repoName": "my-service",
  "description": "Service description",
  "templateType": "go-postgres",
  "team": "Backend Team",
  "dbSize": "medium",
  "backupFrequency": "daily"
}
```

**Response:** Streaming JSON with progress updates

## Templates

Templates are located in `server/templates/` directory. Each template should contain:
- `main.go` (or equivalent entry point)
- `catalog-info.yaml` (Backstage catalog metadata)
- `README.md` (Documentation)
