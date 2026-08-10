# API Contracts

This document outlines the REST API contracts between frontend and backend.

All endpoints are prefixed with `/api/v1`.

## Response Format

All responses follow this format:

```json
{
  "success": true|false,
  "data": {},
  "message": "Optional message",
  "timestamp": "2024-05-28T00:00:00Z"
}
```

## Authentication

All endpoints except `/auth/login`, `/auth/register`, `/auth/google` require a valid JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

---

## Auth Domain

### POST /auth/register
**Summary**: User registration

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "fullName": "John Doe"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "userId": "uuid",
    "email": "user@example.com",
    "token": "jwt_token"
  }
}
```

---

### POST /auth/login
**Summary**: User login

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "userId": "uuid",
    "token": "jwt_token",
    "user": {
      "email": "user@example.com",
      "fullName": "John Doe"
    }
  }
}
```

---

### POST /auth/google
**Summary**: Google OAuth callback

**Request**:
```json
{
  "code": "google_auth_code"
}
```

**Response** (200): Same as `/auth/login`

---

## Resume Domain

### POST /resume
**Summary**: Create a new resume

**Request**:
```json
{
  "personalInfo": {
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "location": "San Francisco, CA"
  }
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "resume_uuid",
    "userId": "user_uuid",
    "personalInfo": {},
    "experience": [],
    "education": [],
    "skills": [],
    "createdAt": "2024-05-28T00:00:00Z",
    "updatedAt": "2024-05-28T00:00:00Z"
  }
}
```

---

### GET /resume
**Summary**: List all resumes for authenticated user

**Response** (200):
```json
{
  "success": true,
  "data": [
    { /* Resume object */ },
    { /* Resume object */ }
  ],
  "total": 2
}
```

---

### GET /resume/:id
**Summary**: Get single resume

**Response** (200):
```json
{
  "success": true,
  "data": { /* Full Resume object */ }
}
```

---

### PUT /resume/:id
**Summary**: Update resume

**Request**:
```json
{
  "personalInfo": { /* updated fields */ },
  "experience": [],
  "education": [],
  "skills": [],
  "summary": "Updated summary"
}
```

**Response** (200): Same as GET /resume/:id

---

### DELETE /resume/:id
**Summary**: Delete resume

**Response** (200):
```json
{
  "success": true,
  "message": "Resume deleted successfully"
}
```

---

## Parser Domain

### POST /parser/parse
**Summary**: Parse uploaded resume file

**Request**: FormData with file
```
Content-Type: multipart/form-data
file: <PDF or DOCX file>
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "resume": { /* Complete Resume object */ },
    "parseMetadata": {
      "confidence": 0.95,
      "parsingErrors": [],
      "source": "upload"
    }
  }
}
```

---

## ATS Domain

### POST /ats/score
**Summary**: Score resume against ATS systems

**Request**:
```json
{
  "resumeId": "resume_uuid",
  "jobDescription": "Required: 5 years JavaScript experience..."
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "score": 82,
    "keywords": ["javascript", "react", "node.js"],
    "missingKeywords": ["kubernetes", "docker"],
    "suggestions": [
      "Add Docker experience",
      "Mention Kubernetes"
    ],
    "atsMetadata": {
      "score": 82,
      "lastScoredAt": "2024-05-28T00:00:00Z"
    }
  }
}
```

---

### GET /ats/score/:resumeId
**Summary**: Get cached ATS score

**Response** (200):
```json
{
  "success": true,
  "data": {
    "score": 82,
    "keywords": [],
    "missingKeywords": [],
    "suggestions": []
  }
}
```

---

## AI Domain

### POST /ai/enhance
**Summary**: Get AI suggestions for resume enhancement

**Request**:
```json
{
  "resumeId": "resume_uuid",
  "section": "experience",
  "bulletIndex": 0,
  "context": "Original bullet text"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "original": "Worked on projects",
        "improved": "Led implementation of 5+ enterprise features",
        "impact": "high"
      }
    ]
  }
}
```

---

### POST /ai/generate-summary
**Summary**: Generate professional summary

**Request**:
```json
{
  "resumeId": "resume_uuid"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "summary": "Results-driven engineer with 8+ years..."
  }
}
```

---

## Templates Domain

### GET /templates
**Summary**: List available resume templates

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "modern",
      "name": "Modern",
      "description": "Clean, contemporary design",
      "preview": "url_to_preview"
    }
  ]
}
```

---

### GET /templates/:id/preview
**Summary**: Preview template with current resume data

**Response** (200):
```json
{
  "success": true,
  "data": {
    "html": "<html>rendered preview</html>"
  }
}
```

---

## Export Domain

### POST /export/pdf
**Summary**: Export resume as PDF

**Request**:
```json
{
  "resumeId": "resume_uuid",
  "templateId": "modern"
}
```

**Response** (200):
```
Content-Type: application/pdf
<binary PDF content>
```

---

### POST /export/docx
**Summary**: Export resume as DOCX

**Request**:
```json
{
  "resumeId": "resume_uuid",
  "templateId": "modern"
}
```

**Response** (200):
```
Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document
<binary DOCX content>
```

---

### POST /export/json
**Summary**: Export resume as JSON

**Request**:
```json
{
  "resumeId": "resume_uuid"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": { /* Complete Resume object */ }
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "error": {
    "code": "ERROR_CODE",
    "details": {}
  },
  "timestamp": "2024-05-28T00:00:00Z"
}
```

### Common Error Codes

- `UNAUTHORIZED` - Missing or invalid token (401)
- `FORBIDDEN` - User doesn't own this resource (403)
- `NOT_FOUND` - Resource not found (404)
- `VALIDATION_ERROR` - Invalid request data (400)
- `PARSE_ERROR` - File parsing failed (400)
- `AI_ERROR` - AI service error (500)
- `EXPORT_ERROR` - Export generation failed (500)
- `INTERNAL_ERROR` - Server error (500)

---

## Rate Limiting

AI endpoints are rate limited:

```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 8
X-RateLimit-Reset: 1653657600
```

When limit exceeded (429):
```json
{
  "success": false,
  "message": "Too many requests. Try again later.",
  "retryAfter": 60
}
```

---

## Notes for Frontend Implementation

1. All endpoints expect JSON unless specified otherwise
2. All timestamp fields are ISO 8601 format
3. File uploads use `multipart/form-data`
4. Download responses are binary
5. Use the Resume type from `/shared/types/resume.ts`
6. Implement proper error handling for all responses
7. Cache responses with React Query where appropriate
8. Implement exponential backoff for retries

---

## Future Enhancements (Not in Foundation)

- WebSocket for real-time collaboration
- Batch operations for multiple resumes
- Webhook support for integrations
- Analytics endpoints
- Admin endpoints
