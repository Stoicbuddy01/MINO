# Project Master Document: Resume Platform V2

This document serves as the single, comprehensive source of truth for the **Resume Platform V2** project. It details the product vision, architecture, database schemas, feature specifications, and current sprint roadmap to enable a new senior engineer to continue development immediately without context loss.

---

## 1. Product Vision

Resume Platform V2 is an **AI-Native Resume Operating System** designed to empower professionals to craft, optimize, tailor, and export premium resumes. The platform bridges the gap between raw professional histories and modern applicant tracking systems (ATS).

### Core Philosophy
1. **AI-Native Workflow**: The platform is built around AI enhancement (bullet point optimization, professional summaries) and ATS matching as first-class citizens rather than secondary add-ons.
2. **Canonical JSON Source of Truth**: All systems—the parser, editor, ATS analyzer, AI refactoring engine, templates, and exporters—rely on a single, shared, strictly typed Resume JSON schema.
3. **Professional Design Standards**: Resume templates are crafted using elegant, developer-controlled layouts that guarantee readability and high-fidelity output.
4. **Interactive Optimization**: Rather than presenting static feedback, the platform features a guided optimization flow powered by PIE so each module reads from the same intelligence model.

---

## 2. Current System Architecture

The project employs a **Modular Monolith** architecture with a clear separation of concerns across a three-layer structure, with PIE acting as the central intelligence orchestration layer.

```
+-----------------------------------------------------------+
|                      Frontend Layer                       |
|               (React + Vite + TypeScript)                 |
|   - Handles UX flows, forms, rendering, local states      |
+-----------------------------------------------------------+
                             │  (HTTP / API calls)
                             ▼
+-----------------------------------------------------------+
|                       Backend Layer                       |
|                   (Express + TypeScript)                  |
|   - Holds business authority, persistent logic, AI/ATS    |
+-----------------------------------------------------------+
                             │  (Mongoose ORM)
                             ▼
+-----------------------------------------------------------+
|                      Database Layer                       |
|                         (MongoDB)                         |
|   - Persists Users, Resumes, ATS Reports, AI Cache        |
+-----------------------------------------------------------+
```

### Domain Boundary Rules (Backend-Authoritative)
To prevent architectural decay and feature bleeding:
* **Backend owns all business logic**: This includes parsing text, calculating ATS scores, running keyword analysis, executing AI prompts, and database operations.
* **Frontend acts purely as a client**: The frontend handles rendering UI, collecting user input, routing, local UI state (such as modal open flags), and caching API responses.
* **Shared Layer (`/shared`)**: Holds the canonical types and structures compiled by both frontend and backend to guarantee strict contract safety.
* **PIE owns shared intelligence**: Candidate, resume, skill, company, role, readiness, recommendation, learning, and progress intelligence must be computed once and consumed everywhere else.

---

## 3. Frontend Architecture

The frontend is a single-page application built on React, Vite, and TypeScript.

### Tech Stack & Dependencies
* **Core**: `react@19.2.6`, `react-dom@19.2.6`, `react-router-dom@7.15.1`.
* **State Management**:
  * **Server State**: `@tanstack/react-query@5.100.14` (manages querying and caching API data with a 5-minute stale time and 10-minute garbage collection).
  * **Client UI/Session State**: `zustand@5.0.13` (lightweight state manager).
* **Styling**: `tailwindcss@4.3.0` combined with `@tailwindcss/postcss` for unified modern styling, utilizing `@radix-ui/*` primitives for accessible UI components.
* **Animations**: `framer-motion@12.40.0` for premium transitions.
* **HTTP Client**: `axios@1.16.1` with a custom error normalization layer.

### Core Architectural Patterns
1. **Provider Composition**: Wrapped globally in `RootLayout.tsx` and `AppProviders`, exposing `QueryClientProvider`, `ThemeProvider` (handles light/dark/system mode persistence in localStorage), and `MotionConfigProvider` (specifies cubic-bezier easing speeds and respects `prefers-reduced-motion`).
2. **Session Hydration & Bootstrap**: Managed via `AuthBootstrap.tsx` on application startup. It sends a session validation request (`GET /api/auth/me`) before route rendering occurs, ensuring the user's login state is hydrated without visual flashing.
3. **Route Guards**: Evaluated by the `ProtectedRoute.tsx` component, redirecting unauthorized users to `/auth/login` while preserving their target URL in the router location state for post-login redirect.
4. **Zustand Store Ownership**:
  * `auth.store.ts`: Holds the user session information (`user`, `isAuthenticated`, `isLoading`).
  * `ui.store.ts`: Holds ephemeral UI states (such as active notifications, open modals, mobile sidebar status). This store is not persisted.
5. **API Error Normalization**: The API client (`services/api.ts`) interceptor catches Axios failures and maps them to a unified `ApiError` interface:
   ```typescript
   interface ApiError {
     code: string;       // e.g., 'UNAUTHORIZED', 'VALIDATION_ERROR'
     message: string;    // Human-readable message
     details?: any;      // Validation error details
     status?: number;    // HTTP status code
   }
   ```
6. **Notification System**: Built on `useNotification` and a global `<Toaster />` component supporting success, warning, info, and error toasts with smart duration defaults (6 seconds for errors, 4 seconds for success).

---

## 4. Backend Architecture

The backend is built with Express and TypeScript. It enforces environment safety, connects to MongoDB via Mongoose connection pooling, and separates controllers, services, and routes.

### Startup Pipeline
1. Load and validate environment variables via `/backend/src/config/env.ts` (throwing immediate exceptions for missing configurations like `MONGODB_URI` or `GROQ_API_KEY`).
2. Connect to MongoDB using connection pooling.
3. Set up the Express application with security middleware:
   * **Helmet**: Sets secure HTTP response headers (CSP, X-Frame-Options).
   * **CORS**: Configured with allowed origins and `credentials: true`.
   * **Body Parsers**: Supports up to 10MB payloads.
   * **Cookie Parser**: Parses incoming HttpOnly cookies for JWT authentication.
4. Mount API routes by domain boundaries.
5. Register global fallback middleware: `notFoundHandler` followed by `errorHandler` (formatting errors uniformly into the JSON response).

---

## 5. Database Models

The persistence layer uses MongoDB with four primary schemas defined using Mongoose:

```mermaid
erDiagram
    User ||--o{ Resume : owns
    User ||--o{ AtsReport : owns
    Resume ||--o{ AtsReport : "scored by"
    AICache }|--|| Resume : caches
```

### 1. User Model (`/backend/src/domains/auth/models/User.ts`)
Stores identity parameters. Sensitive values (like OAuth provider tokens or hashes) are avoided.
```typescript
interface IUser extends Document {
  googleId?: string;
  email: string;
  name: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: Date;
  updatedAt: Date;
}
```

### 2. Resume Model (`/backend/src/domains/resume/models/Resume.ts`)
Stores the canonical resume structure. Sub-documents (Experience, Education, Skills, Projects, Certifications) utilize local string IDs rather than MongoDB ObjectIds, enabling smooth client-side rendering and alignment.
```typescript
interface IResume extends Document {
  userId: string;
  title: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone?: string;
    location?: string;
    summary?: string;
    profileUrl?: string;
  };
  summary?: string;
  experience: Array<{
    _id: string;
    company: string;
    position: string;
    startDate: string;
    endDate?: string;
    isCurrent: boolean;
    description?: string;
    bullets: Array<{ _id: string; text: string }>;
    technologies?: string[];
  }>;
  education: Array<{
    _id: string;
    institution: string;
    degree: string;
    field: string;
    startDate?: string;
    endDate?: string;
    gpa?: number;
    relevantCoursework?: string[];
  }>;
  skills: Array<{
    _id: string;
    name: string;
    skills: string[];
  }>;
  projects?: Array<{
    _id: string;
    title: string;
    description: string;
    startDate?: string;
    endDate?: string;
    link?: string;
    technologies: string[];
    bullets?: string[];
  }>;
  certifications?: Array<{
    _id: string;
    title: string;
    issuer: string;
    issueDate?: string;
    expirationDate?: string;
    credentialUrl?: string;
    credentialId?: string;
  }>;
  template?: string;
  templateVersion?: string;
  version: number;
  source: 'manual' | 'uploaded';
  parsingConfidence?: number;
  rawText?: string;
}
```

### 3. ATS Report Model (`/backend/src/domains/ats/models/ats-report.model.ts`)
Stores ATS evaluation data mapped against a target job description. Includes annotations mapping directly to resume element IDs.
```typescript
interface IAtsReport extends Document {
  resumeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeHash: string;                  // SHA-256 hash of active resume fields
  jobDescription: string;
  jobDescriptionHash: string;          // SHA-256 hash of job description text
  atsScore: number;                    // 0-100
  scoreBreakdown: {
    skillCoverage: number;             // 0-60 points
    experienceRelevance: number;       // 0-15 points
    projectRelevance: number;          // 0-10 points
    resumeCompleteness: number;        // 0-5 points
    qualityScore: number;              // 0-10 points
  };
  exactMatches: string[];
  semanticMatches: Array<{
    jdSkill: string;
    resumeSkill: string;
    confidence: number;
  }>;
  missingSkills: string[];
  knownSkills?: string[];
  discoveredSkills?: Array<{ skill: string; source: string }>;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  annotations: Array<{
    id: string;                        // Unique annotation ID
    elementId: string;                 // Target sub-document ID (bullet, skill, etc.)
    elementType: 'bullet' | 'skill' | 'summary' | 'experience' | 'project' | 'education';
    sectionId: string;                 // Parent section ID (experience/project ID)
    status: 'red' | 'yellow' | 'green';
    issueCategory: 'verb' | 'metrics' | 'content' | 'completeness' | 'keywords' | 'formatting' | 'other';
    reason: string;
    recommendation?: string;
    priority: 'high' | 'medium' | 'low';
    impactScore: number;               // 0-100 severity index
    detectedBy: 'local' | 'groq';
  }>;
  isStale: boolean;                    // Set to true if Resume is updated after analysis
  analysisProvider: string;            // 'local' or 'groq'
  analysisModel?: string;              // Model name e.g. 'llama-3.3-70b-versatile'
  generatedAt: Date;
}
```

### 4. AI Cache Model (`/backend/src/domains/ai/models/AICache.ts`)
Caches AI-generated bullet recommendations using an index with auto-expiry.
```typescript
interface IAICache extends Document {
  hash: string;       // SHA-256 of bullet + mode + type
  suggestion: string; // The cleaned suggestion
  createdAt: Date;    // Index: expires in 7 days ('7d')
}
```

---

## 6. Resume Parser

The parser converts uploaded resumes into the canonical Resume JSON format. It is designed to be deterministic-first, processing files structurally before applying optional AI logic.

```
       Upload File (PDF/DOCX)
                 │
                 ▼
       [Stage 1: Extraction]  ──► Extracts raw text (pdf-parse / mammoth)
                 │
                 ▼
      [Stage 2: Normalization] ──► Cleans whitespace, encoding, headers
                 │
                 ▼
     [Stage 3: Section Detect] ──► Identifies boundaries (regex & aliases)
                 │
                 ▼
     [Stage 4: Structuring]   ──► Extracts Experience, Education, Skills
                 │
                 ▼
     [Stage 5: Confidence]    ──► Calculates parsing quality score
                 │
                 ▼
      [Stage 6: Finalization] ──► Returns normalized Resume JSON
```

### Key Technical Attributes
* **File Processing Limits**: Restricts uploads to PDF and DOCX formats up to 5MB using `multer` middleware.
* **Auto-Cleanup**: Temporary uploaded files are stored in `temp-uploads/` and deleted immediately after parsing completes or fails.
* **Confidence Scoring Algorithm**:
  * Base Score: 100 points
  * Deductions: Missing fullName (-20), missing email (-20), missing phone (-5), missing experience (-15), missing education (-10), missing skills (-10), missing projects (-5), experience entries missing bullet points (-2 each), skills missing sub-categorization (-1 each).
  * Rewards: All major sections present (+5), zero warnings (+5).
  * Enforced limit: `Math.max(0, Math.min(100, score))`.

---

## 7. Resume Editor

The resume editor provides a responsive split-screen UI: a form editor on the left and a live HTML-based template preview on the right.

### State & Synchronization
* **Local Buffer**: The editor uses local state fields to prevent lagging while typing.
* **Auto-Save Mechanism**: Save status is managed via a Zod validation schema and the `SaveStatusIndicator` component. Modifications trigger a debounced patch request to `PATCH /api/resumes/:id`. The indicator changes state to communicate saving status:
  * `saving`: Uploading to database.
  * `saved`: Changes written to database.
  * `failed`: Save error (due to validation failures or loss of network connectivity).

---

## 8. ATS Guided Editor

The Guided Editor connects the editor interface directly with the latest generated ATS report.

### Key Features
1. **Interactive Highlighting**: When an ATS report exists, issue annotations are displayed directly on the corresponding inputs (e.g. experience bullet points, summary fields).
2. **Issue panel (`TopAtsIssuesPanel.tsx`)**: Compiles and filters issues by priority (High, Medium, Low) or status color (Red, Yellow, Green), sorted in descending order of `impactScore` (representing severity).
3. **Jump-to-Section Navigation**: Clicking any issue in the panels trigger an `onJumpToSection` callback, scrolling the corresponding editor form field into focus.
4. **Stale State Detection**: The component generates a client-side SHA-256 checksum hash of the resume data. If this hash differs from the hash stored in the active ATS report, a warning banner is shown suggesting a re-analysis.

---

## 9. ATS Annotation System

The annotation system highlights quality issues on specific fields. 

### Annotation Model
An annotation is represented by a status, category, reason, and recommendation:
* **Statuses**:
  * `red`: Severe blocker (e.g., missing metrics, weak verbs, missing key skills).
  * `yellow`: Opportunity for improvement (e.g., passive voice, generic verbs, short descriptions).
  * `green`: High-quality elements (e.g., quantified bullets, strong action verbs, detailed sections).
* **Issue Categories**:
  * `verb`: Actions words require correction (e.g. weak verbs).
  * `metrics`: Numbers, percentages, or scale metrics are missing.
  * `content`: Broad structural issues (e.g. description is too brief).
  * `completeness`: Section is empty or missing necessary details.
  * `keywords`: Missing key technologies from the job description.
  * `formatting`: Layout issue affecting ATS readability.
  * `other`: Miscellaneous items.
* **Priority and Impact**: Includes priority levels (`high`, `medium`, `low`) and an `impactScore` (0 to 100) determining display order and scoring weight.

---

## 10. Resume Tailoring V1

Resume Tailoring allows users to target their resume to a specific job description.

```
       Job Description Text + Resume JSON
                       │
                       ▼
            [tailor/analyze API]
                       │
                       ▼
       - Runs local keyword extraction
       - Evaluates skill overlaps
       - Scores matching vs. missing skills
                       │
                       ▼
           [tailor/generate API]
                       │
                       ▼
       - Runs AI suggestion generation
       - Outputs suggested summary
       - Outputs tailored experience/project bullets
                       │
                       ▼
             [Frontend UI Cards]
                       │
                       ▼
     - User previews and accepts or rejects suggestions
     - Approved changes update the editor fields reactively
```

* **Tailoring Suggestions**: Suggested changes are presented side-by-side with original text. Accepting a suggestion applies it to the resume.

---

## 11. Dynamic Skill Discovery

Rather than relying on static keyword matching, the platform automatically discovers technical skills dynamically.

### Keyword Parsing & Extraction
1. **Unified List Matching**: Checks input text against `UNIFIED_SKILLS_LIST` (common keywords like JavaScript, React, Docker, Kubernetes, AWS).
2. **Dynamic Heuristics**: Scans summaries, bullets, experience positions, and project descriptions to discover terms outside the static list:
   * **Multi-word phrases** ending in `AI` or `Code` (e.g., `Gemini AI`, `Claude Code`, `Mistral AI`).
   * **PascalCase / CamelCase words** (e.g., `Pinecone`, `PostgreSQL`).
   * **Capitalized proper nouns** matching technological pattern bounds (excluding dates, locations, and names via `DYNAMIC_SKILL_BLACKLIST`).
3. **Normalization**: Skills are normalized to strip trailing 'js' suffixes and map aliases (e.g., `typescript` and `TS` map to the same normalized key).

### Auto-Growth Mechanism
Discovered skills are saved in the database with their source. An aggregation service (`suggestSkillsForPromotion`) scans reports to find new terms that appear frequently (e.g., >5 times). These are recommended for promotion to the main `UNIFIED_SKILLS_LIST`.

---

## 12. Job Description Intelligence Layer

When a job description is pasted, the backend extracts candidate skills and categorizes them:
* **Exact Matches**: Technologies present in both the job description and the resume.
* **Semantic Matches**: Keywords in the job description that match similar resume skills (e.g. "ReactJS" matching "React").
* **Missing Skills**: Technologies mentioned in the job description but not found in the resume.

---

## 13. ATS V2 Groq Migration

The ATS analysis system uses **Groq** as its primary parser. It employs fallback mechanisms to ensure high availability.

```
                  POST /api/ats/analyze
                            │
                            ▼
               [Check Rate Limit Cache]
                            │
                            ▼
           [Check Hash Cache for Saved Report]
                            │
                            ▼
                     [Use Groq?]
                    /           \
                 (Yes)          (No)
                  /               \
        [Groq Service]         [Local Analyzer]
       - Attempt 1 (temp: 0.2)
       - If fail: Retry 1 (temp: 0.1)
       - If fail: Failover ────► - Run local Regex Rules
                            - Match programmatic keywords
                            - Generate local score
```

### Groq Integration Details
* **Model**: `llama-3.3-70b-versatile`
* **JSON Output**: Uses Groq's native `{ type: 'json_object' }` response format to ensure valid JSON structure.
* **Validation & Retry**: Validated by `AtsResponseValidator`. If Groq fails validation or returns empty annotations, the service retries once with a lower temperature (0.1). If it fails again, it falls back to the local analyzer.

---

## 14. API Endpoints

All endpoints are prefixed with `/api` and return responses in a standard JSON format.

### Standard Response Format
```json
{
  "success": true,
  "data": {},
  "message": "Optional message",
  "timestamp": "2026-06-11T01:08:14.000Z"
}
```

### Core API Reference

| Domain | Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `GET` | `/api/auth/google` | Initiates Google OAuth | No |
| | `GET` | `/api/auth/google/callback` | Google OAuth redirect callback | No |
| | `GET` | `/api/auth/me` | Fetch active user session | Optional |
| | `POST` | `/api/auth/demo-login` | Authenticates demo user account | No |
| | `POST` | `/api/auth/logout` | Clears authentication cookies | Optional |
| **Resume** | `POST` | `/api/resumes` | Create a new blank resume | Yes |
| | `POST` | `/api/resumes/import` | Import parsed data into new resume | Yes |
| | `GET` | `/api/resumes` | List all resumes for active user | Yes |
| | `GET` | `/api/resumes/:id` | Fetch full resume JSON by ID | Yes |
| | `PATCH` | `/api/resumes/:id` | Update resume fields (debounced) | Yes |
| | `DELETE` | `/api/resumes/:id` | Delete resume | Yes |
| **Parser** | `POST` | `/api/parser/parse` | Upload resume file for parsing | Yes |
| **ATS** | `POST` | `/api/ats/analyze` | Run Groq / local ATS analysis | Yes |
| | `GET` | `/api/ats/report/:resumeId` | Get latest cached ATS report | Yes |
| **AI** | `POST` | `/api/ai/improve-bullet` | Refactor a bullet point | Yes |
| | `GET` | `/api/ai/audit` | Fetch AI provider hit/miss diagnostics | Yes |
| **Tailor** | `POST` | `/api/tailor/analyze` | Run local skill comparison against JD | Yes |
| | `POST` | `/api/tailor/generate` | Generate tailored resume optimization recommendations | Yes |
| **Templates** | `GET` | `/api/templates` | List available design templates | Yes |
| | `POST` | `/api/templates/:id/preview` | Render HTML preview of resume data | Yes |
| **Export** | `POST` | `/api/export/pdf` | Generate PDF from template HTML | Yes |

---

## 15. Authentication System

The application uses stateless, secure authentication.

### Key Features
* **Stateless JWT**: Encodes the user's ID, email, name, and role into a JWT token.
* **HttpOnly Cookies**: The token is stored in a cookie with the `HttpOnly`, `Secure` (in production), and `SameSite: 'lax'` flags. This protects the token from client-side XSS access.
* **Protected Routes Middleware**: The `authenticate` middleware intercepts incoming requests on protected endpoints, decodes the cookie, validates the JWT, and mounts the user metadata to `req.user`.

---

## 16. AI Features

The platform provides AI-powered bullet point optimization.

### Improvement Modes
* `rewrite`: General improvement of sentence structure.
* `clarity`: Refactors bullet to improve readability.
* `quantify`: Analyzes text to suggest metric integrations.
* `technical`: Improves technical terms and tech stack representation.
* `leadership`: Adds leadership verbs and highlights ownership.
* `shorten`: Condenses sentences to fit spacing limits.

### System Safety & Optimization
* **Caching**: Suggestions are stored in the database (`AICache`) using a SHA-256 hash of the input bullet, mode, and target type. Hits return cached suggestions instantly.
* **Length Limits**: Enforces limits on AI responses: 300 characters for bullets and 500 characters for summaries.
* **Validation Check**: Rejects suggestions that are too short (<20 characters), end mid-word, or lack standard ending punctuation.
* **Error and Quota Handling**: Identifies rate limits (429), server errors (503), and timeouts (504). For per-minute limits, it waits and retries once.

---

## 17. Export System

The PDF export system uses a headless browser to generate print-ready PDFs.

```
       Resume JSON + templateId
                  │
                  ▼
         [Templates Service]
                  │
                  ▼
         Renders HTML Layout
                  │
                  ▼
       [Puppeteer PDF Provider]
                  │
                  ▼
    - Launches headless browser
    - Sets page content
    - Waits for fonts/styles to load
    - Generates A4 PDF (16mm margins)
                  │
                  ▼
            Binary Buffer
                  │
                  ▼
          Streamed to User
```

### Layout Specifications
Templates are rendered as responsive HTML. The PDF generator is set up with standard printing parameters:
* **Format**: A4 format.
* **Margins**: Enforces a standard 16mm margin on all sides.
* **Assets**: Sets `printBackground: true` and waits for `networkidle0` to ensure custom fonts and CSS render correctly.

---

## 18. Completed Features

The following milestones are implemented and verified:
1. **Project Infrastructure**: Mongoose connection pooling, Express middleware pipeline, global handlers.
2. **Stateless Auth System**: HTTPOnly cookie-based JWT authentication, route middleware, demo login fallback.
3. **Resume CRUD**: Standard endpoints for managing resumes.
4. **Isolated Resume Parser**: PDF and DOCX structural parsing pipeline with confidence scoring.
5. **AI Bullet Refactor**: Multi-mode optimizations, validation, formatting, and suggestion caching.
6. **ATS Scoring Engine**: Groq analyzer using `llama-3.3-70b-versatile` with local analyzer fallback.
7. **ATS Guided Editor UI**: Interactive input highlighting and issue navigation panels.
8. **Resume Tailoring V1**: Side-by-side comparison cards for reviewing and applying tailored suggestions.
9. **Dynamic Skill Discovery**: Keyword matching, dynamic technology extraction, and promotion suggestion engine.
10. **Puppeteer PDF Exporter**: PDF generation with custom margins and templates.

---

## 19. Current Sprint

The active sprint focuses on stability, integration, and UI polish:
* **Auth Stabilization**: Improving session bootstrap and route guards.
* **Error Handlers Integration**: Connecting backend error payloads directly to frontend toast notifications.
* **Editor Integration**: Connecting the live preview pane, editor form, and ATS issues panel.

---

## 20. Pending Tasks

The remaining backlog before release includes:
1. **Auth Pages**: Building user interfaces for login and registration.
2. **Dashboard UI**: Design a workspace dashboard to list, create, duplicate, and delete resumes.
3. **Google OAuth Integration**: Connect Google OAuth endpoints to the frontend login options.
4. **Theme Switcher**: Add a theme toggle component in the UI navigation.
5. **Editor Component Polish**:
   * Add skeleton loaders for preview and analysis screens.
   * Add modal dialog confirmations for deleting resources.
   * Add a sidebar navigation menu for the editor workspace.

---

## 21. Future Roadmap

Long-term goals for the platform:
* **Collaboration Tools**: WebSockets integration to support real-time shared editing.
* **OCR Support**: Add optical character recognition to parse scanned PDF resumes.
* **DOCX Exporter**: Support exporting resumes in Microsoft Word format.
* **History & Versioning**: Support version control and restoration for resume edits.
* **Advanced Analytics**: Detailed dashboards to track application success rates.

---

## 22. Known Issues

* **Groq Context Limits**: Very long job descriptions can exceed Groq's input token limits. A pre-processor is needed to truncate irrelevant text before analysis.
* **Hash Sensitivity**: Stale state detection is sensitive. Even minor spacing changes in the JSON fields can trigger the "Outdated Analysis" warning.

---

## 23. Important Design Decisions

| Decision | Rationale |
| :--- | :--- |
| **Backend-Authoritative Logic** | Keeps scoring, parsing, and AI rules in one place. Easier to verify, test, and protect from manipulation. |
| **Local String IDs for Resume Fields** | Using random string IDs instead of database ObjectIds prevents collision when duplicating elements client-side before saving. |
| **Zod for Serialization** | Zod schemas validate both incoming API payloads and outbound data structures at runtime, ensuring type safety. |
| **HttpOnly Cookies for JWT** | Storing JWTs in HttpOnly cookies protects them from client-side script access, preventing XSS-based token theft. |
| **Local Analysis Fallback** | Programs remain functional and display local scoring metrics when the external AI provider is offline or rate-limited. |
| **Puppeteer for PDF Export** | Printing layout from rendered HTML allows us to use CSS for layout design, ensuring consistent export formatting. |
| **AI Cache (AICache)** | Storing generated bullet point suggestions saves API costs and speeds up response times for common modifications. |
