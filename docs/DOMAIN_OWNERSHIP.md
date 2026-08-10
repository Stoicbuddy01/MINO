# Domain Ownership Matrix

This document clarifies which system owns which functionality to prevent feature bleeding and architectural confusion.

## Constitutional Principles (SPEC-2026-PLATFORM-CORE)

**Backend is authoritative. Frontend is a client.**

**Candidate is the Aggregate Root. PIE is the authoritative intelligence layer.** No module may independently recreate analysis or derive ununified candidate readiness that belongs in PIE.

Frontend MUST NOT:
- Execute parsing logic
- Calculate ATS scores
- Run keyword analysis
- Execute AI prompts
- Validate business rules
- Access database directly

Frontend MAY:
- Render Resume and Intelligence data
- Collect user input
- Format for display
- Cache responses
- Handle UX flows

## Domain Ownership Breakdown

### Auth Domain

**Owns**: User authentication, session management

| Responsibility | Owner | Location |
|---|---|---|
| User registration | Backend | `/backend/src/domains/auth/` |
| Password hashing | Backend | `/backend/src/domains/auth/` |
| JWT token generation | Backend | `/backend/src/domains/auth/` |
| Google OAuth flow | Backend | `/backend/src/domains/auth/` |
| Session validation | Backend | `/backend/src/middleware/` |
| Login form UI | Frontend | `/frontend/src/pages/LoginPage.tsx` |
| Signup form UI | Frontend | `/frontend/src/pages/SignupPage.tsx` |
| Token storage | Frontend | Browser localStorage/cookie |
| Auth state | Frontend | Zustand store |

---

### Resume Domain

**Owns**: Resume CRUD operations

| Responsibility | Owner | Location |
|---|---|---|
| Create resume | Backend | `/backend/src/domains/resume/` |
| Read resume | Backend | `/backend/src/domains/resume/` |
| Update resume | Backend | `/backend/src/domains/resume/` |
| Delete resume | Backend | `/backend/src/domains/resume/` |
| List user resumes | Backend | `/backend/src/domains/resume/` |
| Resume validation | Backend | `/backend/src/domains/resume/` |
| Resume UI | Frontend | `/frontend/src/pages/ResumePage.tsx` |
| Local edit buffer | Frontend | Zustand store |
| Form state | Frontend | React state |
| Optimistic updates | Frontend | React Query |

### PIE Domain

**Owns**: Unified candidate intelligence, readiness, recommendations, and versioned profile state.

| Responsibility | Owner | Location |
|---|---|---|
| Candidate profile normalization | Backend | `/backend/src/domains/pie/` |
| Skill graph generation | Backend | `/backend/src/domains/pie/` |
| Company intelligence | Backend | `/backend/src/domains/pie/` |
| Role intelligence | Backend | `/backend/src/domains/pie/` |
| Readiness scoring | Backend | `/backend/src/domains/pie/` |
| Learning priority ranking | Backend | `/backend/src/domains/pie/` |
| Recommendation assembly | Backend | `/backend/src/domains/pie/` |
| Cross-module intelligence reads | Backend | `/backend/src/domains/pie/` |
| Intelligence dashboard UI | Frontend | `/frontend/src/pages/intelligence/` |
| Admin intelligence tools | Frontend | `/frontend/src/pages/admin/` |

---

### Parser Domain

**Owns**: Resume file parsing

| Responsibility | Owner | Location |
|---|---|---|
| PDF extraction | Backend | `/backend/src/domains/parser/` |
| DOCX extraction | Backend | `/backend/src/domains/parser/` |
| Text parsing | Backend | `/backend/src/domains/parser/` |
| Entity extraction | Backend | `/backend/src/domains/parser/` |
| Resume JSON mapping | Backend | `/backend/src/domains/parser/` |
| Confidence scoring | Backend | `/backend/src/domains/parser/` |
| Error handling | Backend | `/backend/src/domains/parser/` |
| Upload form | Frontend | `/frontend/src/pages/UploadPage.tsx` |
| File selection | Frontend | `/frontend/src/components/FileUpload.tsx` |
| Progress indication | Frontend | Progress bar UI |
| Result display | Frontend | `/frontend/src/pages/ReviewPage.tsx` |

---

### ATS Domain

**Owns**: ATS scoring and keyword analysis

| Responsibility | Owner | Location |
|---|---|---|
| Keyword extraction | Backend | `/backend/src/domains/ats/` |
| Resume scoring | Backend | `/backend/src/domains/ats/` |
| Missing keyword analysis | Backend | `/backend/src/domains/ats/` |
| ATS optimization tips | Backend | `/backend/src/domains/ats/` |
| Compatibility rating | Backend | `/backend/src/domains/ats/` |
| Score calculation logic | Backend | `/backend/src/constants/atsWeights.js` |
| Score UI display | Frontend | `/frontend/src/components/ATSScore.tsx` |
| Keyword visualization | Frontend | `/frontend/src/components/KeywordCloud.tsx` |
| Improvement suggestions | Frontend | Display only |

ATS must consume resume intelligence from PIE rather than re-scoring raw resume content independently.

---

### AI Domain

**Owns**: AI-powered enhancements

| Responsibility | Owner | Location |
|---|---|---|
| AI model selection | Backend | `/backend/src/domains/ai/` |
| Prompt engineering | Backend | `/backend/src/domains/ai/` |
| Bullet point improvement | Backend | `/backend/src/domains/ai/` |
| Summary generation | Backend | `/backend/src/domains/ai/` |
| Keyword suggestions | Backend | `/backend/src/domains/ai/` |
| API rate limiting | Backend | `/backend/src/middleware/aiRateLimiter.js` |
| Response validation | Backend | `/backend/src/domains/ai/` |
| AI improvement UI | Frontend | `/frontend/src/components/AIEnhancements.tsx` |
| Suggestion selection | Frontend | User chooses to accept/reject |
| Progress indication | Frontend | Loading states |
| Results caching | Frontend | React Query |

---

### Templates Domain

**Owns**: Resume template management

| Responsibility | Owner | Location |
|---|---|---|
| Template definition | Backend | `/backend/src/domains/templates/` |
| Template rendering logic | Backend | `/backend/src/domains/templates/` |
| Template persistence | Backend | MongoDB |
| Template preview | Frontend | `/frontend/src/components/TemplatePreview.tsx` |
| Template selection | Frontend | Template picker UI |
| Live preview | Frontend | Real-time rendering |
| Custom styling | Frontend | Tailwind + component styling |

---

### Export Domain

**Owns**: Resume export functionality

| Responsibility | Owner | Location |
|---|---|---|
| PDF generation | Backend | `/backend/src/domains/export/` |
| DOCX generation | Backend | `/backend/src/domains/export/` |
| JSON export | Backend | `/backend/src/domains/export/` |
| File serialization | Backend | `/backend/src/domains/export/` |
| Format validation | Backend | `/backend/src/domains/export/` |
| Export UI | Frontend | `/frontend/src/pages/ExportPage.tsx` |
| Format selection | Frontend | Export options component |
| Download handling | Frontend | Trigger download |

---

## The Resume JSON Contract

Everything revolves around the Resume JSON schema:

```typescript
// Source of truth
Resume {
  id, userId,
  personalInfo,
  experience[],
  education[],
  skills[],
  projects[],
  certifications[],
  parseMetadata,
  atsMetadata,
  exportMetadata
}
```

All domains agree on this structure:
- **Parser** outputs Resume JSON
- **ATS** scores Resume JSON
- **AI** enhances Resume JSON
- **Editor** modifies Resume JSON
- **Templates** render Resume JSON
- **Export** serializes Resume JSON

This contract is defined once in `/shared/types/resume.ts` and used everywhere.

## Frontend Service Layer

The Frontend must never call business logic directly. Instead:

```typescript
// ✅ CORRECT - Services call backend APIs
const response = await resumeService.parseFile(file);
const scored = await atsService.scoreResume(resumeId);

// ❌ WRONG - Direct logic execution in frontend
const resume = parser.parseFile(file);
const score = atsScorer.score(resume);
```

Services are defined in `/frontend/src/services/` and act as API clients.

## Communication Path

```
Frontend → Service (API client)
   ↓
Express Route
   ↓
Domain Logic (business rules)
   ↓
Database
   ↓
Response → Service
   ↓
Frontend Store (Zustand)
   ↓
Component Re-render
```

Never skip these layers.

## Violation Detection

If you see code like:
- `import parser from '@domains/parser'` in frontend → VIOLATION
- `const score = atsWeights[keyword]` in frontend → VIOLATION
- Direct MongoDB access in frontend → VIOLATION
- AI prompts hardcoded in frontend → VIOLATION

Fix immediately. These patterns create maintenance nightmares.

## Adding New Domains

When adding a new feature:

1. **Define what it owns** - Write to this matrix
2. **Implement backend first** - `/backend/src/domains/newfeature/`
3. **Expose API endpoints** - Add to `/backend/src/routes/`
4. **Create frontend service** - `/frontend/src/services/newfeature.service.ts`
5. **Build UI in frontend** - `/frontend/src/pages/NewFeaturePage.tsx`
6. **Never move business logic to frontend**

For intelligence-heavy domains, first define how the module reads from or writes to PIE before adding module-specific analysis.

This prevents architectural decay.
