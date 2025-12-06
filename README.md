# Document Summarization Service

A NestJS-based service for uploading PDF and DOCX documents, extracting text, and generating AI-powered summaries with metadata analysis using OpenRouter API.

## Features

- **File Upload**: Accept PDF and DOCX files up to 5MB
- **Text Extraction**: Extract text from uploaded documents
- **AI Analysis**: Generate summaries and extract metadata using LLM
- **Storage**: Support for AWS S3 or MinIO cloud storage
- **Database**: PostgreSQL with TypeORM
- **Type Safety**: Strict TypeScript configuration
- **Validation**: File type and size validation

## API Endpoints

- `POST /documents/upload` - Upload a document
- `POST /documents/{id}/analyze` - Analyze document with AI
- `GET /documents/{id}` - Get document details

## Prerequisites

- Docker and Docker Compose
- OpenRouter API key

## Quick Start with Docker

### Prerequisites
- PostgreSQL running locally (port 5432)
- OpenRouter API key

1. Clone the repository
2. Copy environment file:
```bash
cp .env.example .env
```

3. Set your OpenRouter API key in `.env`:
```bash
OPENROUTER_API_KEY=your_api_key_here
```

4. Start MinIO and the app:
```bash
docker-compose up -d
```

The application will be available at `http://localhost:9004`
MinIO console: `http://localhost:9001` (minioadmin/minioadmin)
MinIO API: `http://localhost:9003`

## Manual Setup (without Docker)

### Prerequisites

- Node.js (v18+)
- PostgreSQL
- MinIO or AWS S3 account
- OpenRouter API key

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Copy environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration (set PORT to your preferred local port, default is 3000)

5. **Set up MinIO for local storage:**
   ```bash
   # Download and run MinIO
   wget https://dl.min.io/server/minio/release/linux-amd64/minio
   chmod +x minio
   ./minio server /tmp/minio-data --console-address ":9001"
   ```
   MinIO will be available at:
   - API: `http://localhost:9000`
   - Console: `http://localhost:9001` (login: minioadmin/minioadmin)

6. Set up PostgreSQL database

7. Run migrations:
```bash
npm run migration:run
```

### Running the Application

```bash
# development (runs on port 3000 by default)
npm run start:dev

# production
npm run start:prod
```

**Note:** For local development, ensure MinIO is running on port 9000, or update `STORAGE_ENDPOINT` in your `.env` file to point to your MinIO instance.

## Docker Commands

```bash
# Start MinIO and app
docker-compose up -d

# View logs
docker-compose logs -f

# View app logs only
docker-compose logs -f app

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up --build -d

# Access MinIO console
# Open http://localhost:9001
# Username: minioadmin
# Password: minioadmin
```

## Linting

```bash
npm run lint
```

## TypeORM Migrations

```bash
# Generate migration
npm run migration:generate -- src/database/migrations/MigrationName

# Create empty migration
npm run migration:create -- src/database/migrations/MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## API Documentation

### Upload Document
```http
POST /documents/upload
Content-Type: multipart/form-data

file: <PDF or DOCX file>
```

**Response:**
```json
{
  "id": "uuid",
  "name": "document.pdf",
  "size": 1024000,
  "mimeType": "application/pdf",
  "uploadDate": "2023-12-06T09:47:00.000Z",
  "storageUrl": "https://...",
  "extractedText": "Extracted text content...",
  "summary": null,
  "documentType": "other",
  "metadata": null,
  "status": "uploaded"
}
```

### Analyze Document
```http
POST /documents/{id}/analyze
```

**Response:** Same as upload, but with `summary`, `documentType`, `metadata`, and `status: "analyzed"`

### Get Document
```http
GET /documents/{id}
```

**Response:** Complete document information

## Environment Variables

See `.env.example` for all required environment variables.

## License

MIT
