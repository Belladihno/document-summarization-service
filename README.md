# Document Summarization Service

A NestJS-based service for uploading PDF and DOCX documents, extracting text, and generating AI-powered summaries with metadata analysis using OpenRouter API.

## Features

- **File Upload**: Accept PDF and DOCX files up to 5MB with extension and mimetype validation
- **Batch Upload**: Upload multiple files simultaneously (up to 10 files)
- **Text Extraction**: Extract text from uploaded documents
- **AI Analysis**: Generate summaries and extract metadata using LLM
- **Storage**: Support for AWS S3 or MinIO with presigned download URLs
- **Database**: PostgreSQL with TypeORM
- **Type Safety**: Strict TypeScript configuration
- **Validation**: File type, extension, and size validation
- **Rate Limiting**: Throttling to prevent abuse (5 uploads/minute for single, 2 for batch)
- **Document Management**: List, view, and delete documents

## API Endpoints

- `GET /documents` - List all documents
- `POST /documents/upload` - Upload a single document (rate limited: 5/minute)
- `POST /documents/upload/batch` - Upload multiple documents (rate limited: 2/minute)
- `GET /documents/{id}` - Get document details
- `POST /documents/{id}/analyze` - Analyze document with AI
- `DELETE /documents/{id}` - Delete document and storage file
- `DELETE /documents` - Delete all documents and storage files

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
   ./minio server minio-data --address :9002
   ```
   MinIO will be available at:
   - API: `http://localhost:9002`
   - Console: `http://localhost:9002` (login: minioadmin/minioadmin)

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

**Note:** For local development, ensure MinIO is running on port 9002, or update `STORAGE_PORT` in your `.env` file to match your MinIO instance.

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

**Rate Limiting:** Upload endpoints are rate limited to prevent abuse. Single uploads: 5 per minute, batch uploads: 2 per minute.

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
  "storageUrl": "https://... (presigned download URL, expires in 24 hours)",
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

### List Documents
```http
GET /documents
```

**Response:** Array of document summaries
```json
[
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
]
```

### Batch Upload Documents
```http
POST /documents/upload/batch
Content-Type: multipart/form-data

files: <PDF or DOCX files (up to 10)>
```

**Response:** Array of uploaded documents (same as single upload)

### Delete Document
```http
DELETE /documents/{id}
```

**Response:** 204 No Content

### Delete All Documents
```http
DELETE /documents
```

**Response:** 204 No Content

### Get Document
```http
GET /documents/{id}
```

**Response:** Complete document information

## Environment Variables

See `.env.example` for all required environment variables.

## License

MIT
