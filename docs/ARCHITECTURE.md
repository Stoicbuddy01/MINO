# Architecture Overview

## Project Goal
Build an AI-Native Placement Operating System with the Placement Intelligence Engine (PIE) as the central intelligence layer.

## Core Workflow
```
Upload Resume
    ↓
PIE analyzes and normalizes once
  ↓
Unified Candidate Profile
  ↓
Resume, Career Gap, DSA, Interview, OA, Jobs, Dashboard, Coach, Tracker
```

## System Architecture

### Three-Layer Structure

**1. Frontend Layer** (React + TypeScript)
- User interfaces
- Form handling
- Local state management (Zustand)
- Data caching (React Query)
- Animations (Framer Motion)

**2. Backend Layer** (Express + TypeScript)
- Business logic
- Data persistence (MongoDB)
- Authentication (JWT + Google OAuth)
- Third-party integrations (Gemini AI)

**3. Shared Layer** (/shared)
- Type contracts
- Shared utilities
- Domain definitions

## Core Principle: PIE as Canonical Intelligence Source

All operations derive from a unified candidate intelligence model assembled and versioned by PIE.

```typescript
PIEProfile = {
  candidateId,
  activeResumeVersion,
  education[],
  experience[],
  projects[],
  skills[],
  certifications[],
  achievements[],
  companyIntelligence,
  roleIntelligence,
  readiness,
  recommendations,
  learningPriorities,
  progress
}
```

This ensures:
- Parser feeds PIE once
- Resume Analyzer writes resume intelligence into PIE
- Career Gap updates PIE priorities
- DSA and Interview consume PIE recommendations
- Jobs and Dashboard consume PIE views
- Future modules share the same intelligence contract

## Domain Ownership

### Backend Owns
- ✅ Resume parsing
- ✅ ATS scoring
- ✅ Keyword analysis
- ✅ AI orchestration
- ✅ Data persistence
- ✅ Authentication
- ✅ File handling

### Frontend Owns
- ✅ Rendering
- ✅ Form interactions
- ✅ Local UX flows
- ✅ Client-side caching

### Never in Frontend
- ❌ Parsing logic
- ❌ ATS scoring
- ❌ Keyword extraction
- ❌ AI prompt execution
- ❌ Business rule logic

## Project Structure

```
resume-platform-v2/
├── frontend/                    # React + TypeScript app
│   └── src/
│       ├── app/                # App shell
│       ├── pages/              # Route pages
│       ├── features/           # Feature modules
│       ├── components/         # Reusable UI components
│       ├── domains/            # Domain-specific logic (calls backend)
│       ├── services/           # API clients
│       ├── stores/             # Zustand state
│       ├── hooks/              # Custom hooks
│       ├── layouts/            # Layout components
│       ├── lib/                # Utilities (cn(), formatters)
│       ├── types/              # Frontend types
│       └── styles/             # Global styles
│
├── backend/                     # Express + TypeScript server
│   └── src/
│       ├── config/             # Centralized configuration
│       ├── database/           # MongoDB setup
│       ├── domains/            # Business logic by domain
│       │   ├── auth/           # Authentication domain
│       │   ├── resume/         # Resume CRUD
│       │   ├── parser/         # Resume parsing
│       │   ├── ats/            # ATS scoring
│       │   ├── ai/             # AI integrations
│       │   ├── templates/      # Resume templates
│       │   └── export/         # Export logic
│       ├── middleware/         # Express middleware
│       ├── routes/             # Route definitions
│       ├── shared/             # Cross-domain utilities
│       ├── types/              # Backend types
│       ├── constants/          # Static values
│       └── utils/              # Utility functions
│
├── shared/                      # Shared contracts
│   └── types/
│       └── resume.ts           # Canonical Resume schema
│
└── docs/                        # Documentation
    ├── ARCHITECTURE.md
    ├── DOMAIN_OWNERSHIP.md
    ├── API_CONTRACTS.md
    └── TESTING.md
```

## Data Flow Example: Upload → Parse

```
User uploads PDF
    ↓
Frontend sends file to /api/resume/parse
    ↓
Backend: parser.service.ts extracts data
    ↓
Backend: maps to Resume JSON schema
    ↓
Backend: saves to MongoDB
    ↓
Backend: returns Resume JSON
    ↓
Frontend: stores in Zustand
    ↓
Frontend: renders Resume editor
```

## Backend Execution Model

Domains are independently executable modules:
- **auth/**: Login, registration, token management
- **resume/**: CRUD operations
- **parser/**: File parsing → Resume JSON
- **ats/**: ATS scoring logic
- **ai/**: Gemini integration
- **templates/**: Resume template system
- **export/**: PDF/DOCX generation

Each domain:
- Owns its database models
- Owns its business logic
- Exposes clean endpoints
- Has no circular dependencies

PIE is the orchestration layer that aggregates domain signals and publishes normalized intelligence artifacts for downstream modules.

## Why This Architecture

1. **Backend Authority**: All business logic in one place, easier to audit and update
2. **Canonical Resume JSON**: Single schema prevents sync issues
3. **Modular Domains**: Easy to develop independently
4. **Type Safety**: TypeScript across stack
5. **Scalability**: Clear boundaries for future growth
6. **Maintainability**: No feature bleeding across layers

## Anti-Patterns We Avoid

- ❌ Business logic in frontend
- ❌ Multiple Resume representations
- ❌ Microservices (premature)
- ❌ Event-driven architecture (premature)
- ❌ Websockets (unless needed)
- ❌ Hardcoded business rules
- ❌ Over-abstraction

---

## PHASE 2: Auth + Database Foundation

### Implementation Complete

This phase establishes the infrastructure for all future features.

### Configuration Layer (`/backend/src/config`)

**env.ts** — Environment variable validation
- Validates all required environment variables at startup
- Provides centralized access to config values
- Exports `isDevelopment`, `isProduction` helpers

**app.ts** — Application configuration
- Server settings (port, host, environment)
- Database configuration
- CORS configuration
- JWT settings

**auth.ts** — Authentication configuration
- Google OAuth settings
- JWT secret and expiry
- Cookie options (httpOnly, secure, sameSite: 'lax')
- Bcrypt rounds

### Database Layer (`/backend/src/database`)

**connection.ts** — MongoDB connection
- Exports `connectDB()` async function
- Handles connection pooling via Mongoose
- Logs connection events
- Graceful error handling with process exit on failure

### Middleware Pipeline

1. **Security Headers** (helmet)
2. **CORS** (configurable origin, credentials enabled)
3. **Body Parsing** (JSON, urlencoded)
4. **Cookie Parser** (for JWT cookies)
5. **Request Logging** (timestamp + method + path)
6. **Route Handlers**
7. **404 Handler** (notFoundHandler)
8. **Error Handler** (errorHandler - must be last)

### Auth Domain (`/backend/src/domains/auth`)

**Models**
- `User.ts` — Mongoose schema with minimal fields: googleId, email, name, avatar, plan, timestamps

**Services**
- `auth.service.ts` — Business logic: findOrCreateUser, getUserById, getUserByEmail, getUserByGoogleId

**Controllers**
- `auth.controller.ts` — HTTP handlers: getMe, logout, googleCallback (placeholder)

**Middleware**
- `auth.middleware.ts` — Provides `authenticate()` (required) and `optionalAuth()` utilities

**Utilities**
- `jwt.ts` — Token generation, verification, decoding

**Routes**
- `GET /api/auth/me` — Get authenticated user (requires auth)
- `POST /api/auth/logout` — Logout (requires auth)
- `POST /api/auth/google/callback` — Google OAuth (not yet implemented)

### Resume Domain (`/backend/src/domains/resume`)

**Models**
- `Resume.ts` — Mongoose schema matching canonical Resume type, includes minimal atsSnapshot

**Services**
- `resume.service.ts` — CRUD operations: createResume, getResume, getUserResumes, updateResume, deleteResume, updateAtsSnapshot

**Controllers**
- `resume.controller.ts` — HTTP handlers for all CRUD operations

**Routes**
- `POST /api/resumes` — Create resume
- `GET /api/resumes` — List user's resumes
- `GET /api/resumes/:id` — Get resume by ID
- `PUT /api/resumes/:id` — Update resume
- `DELETE /api/resumes/:id` — Delete resume

All resume routes require authentication.

### Shared Utilities

**logger.ts** — Centralized logging with timestamp + level
**apiResponse.ts** — Response formatters: sendSuccess, sendError
**asyncHandler.ts** — Wraps async route handlers, catches Promise rejections

### Startup Flow

1. Load environment variables
2. Validate required variables
3. Connect to MongoDB
4. Create Express app with middleware
5. Register auth and resume routes
6. Start server on configured port

### Security Features Implemented

✅ **HttpOnly Cookies** — JWT stored in secure, HttpOnly cookies (sameSite: 'lax')
✅ **Helmet** — Security headers (CSP, X-Frame-Options, etc.)
✅ **CORS** — Configurable origin with credentials support
✅ **Environment Validation** — Required vars checked at startup
✅ **Protected Routes** — All resume endpoints require authentication
✅ **Token Verification** — JWT verified on every protected request
✅ **Error Handling** — Centralized, consistent error responses

### Notable Design Decisions

| Decision | Reasoning |
|----------|-----------|
| **Mongoose over raw MongoDB** | Schema validation, type safety, built-in helpers |
| **Centralized config** | No scattered env access, single source of truth |
| **AsyncHandler wrapper** | Prevents unhandled promise rejections in Express |
| **HttpOnly cookies** | Secure from XSS, automatic with credentials |
| **Minimal User schema** | Only essential auth fields, no complexity |
| **Minimal ATS snapshot** | Avoid storing duplicate data, only score + date |
| **Service/Controller separation** | Business logic decoupled from HTTP |

### Not Yet Implemented (Future Phases)

- ❌ Google OAuth flow (routes exist, Passport not integrated)
- ❌ Resume parser
- ❌ ATS scoring
- ❌ AI integrations
- ❌ Template rendering
- ❌ Export functionality
- ❌ Input validation middleware
- ❌ Rate limiting

---

## PHASE 3: Parser Infrastructure

### Implementation Complete

Deterministic-first resume parser that extracts PDFs/DOCX and normalizes to canonical Resume JSON.

### Parser Domain Structure (`/backend/src/domains/parser`)

**Pipeline Stages** (`/pipeline/`)
- `extract.ts` — Extract text from PDF (pdf-parse) or DOCX (mammoth)
- `normalize.ts` — Clean whitespace, fix encodings, remove headers/footers
- `detect-sections.ts` — Detect section boundaries using regex + aliases
- `extract-structured.ts` — Parse sections into typed objects (experience, education, skills)
- `score-confidence.ts` — Calculate parsing confidence (0-100)
- `finalize.ts` — Create final Resume JSON with metadata

**Services**
- `parser.service.ts` — Orchestrates all 6 pipeline stages in sequence

**Controllers**
- `parser.controller.ts` — HTTP handlers, file validation, temp file cleanup

**Routes**
- `POST /api/parser/parse` — Upload and parse resume (multipart/form-data, requires auth)

**Constants**
- `aliases.ts` — Section aliases, regex patterns, confidence weights, technology list

### Validation Layer

**File**: `/backend/src/shared/validators/resume.validator.ts`

Zod schemas for:
- `uploadFileSchema` — Validates file upload (type: PDF/DOCX, size: <5MB)
- `resumeJsonSchema` — Validates output Resume JSON structure
- All sub-schemas for PersonalInfo, Experience, Education, Skills, etc.

### Upload Middleware

**File**: `/backend/src/middleware/uploadMiddleware.ts`

Multer configuration:
- Accepts `.pdf` and `.docx` files only
- Max file size: 5MB
- Auto-cleanup of temp files after parsing
- Temp directory: `/temp-uploads`

### Pipeline Architecture

Each stage is isolated with single responsibility:
1. **Extract** — Raw text from file
2. **Normalize** — Clean text
3. **Detect-Sections** — Find boundaries (regex + heuristics)
4. **Extract-Structured** — Parse sections into typed objects
5. **Score-Confidence** — Quantify parsing quality
6. **Finalize** — Create Resume JSON + metadata

### Section Detection Strategy

Uses:
- **Regex patterns** — Match common section headers (Work Experience, Education, Skills, etc.)
- **Aliases** — Map variations (Professional Experience → experience)
- **Heuristics** — Look for bullet points, dates, company names
- **Line grouping** — Group text until next section header

### Confidence Scoring Formula

```
Base score: 100

Deductions:
- Missing email: -20
- Missing fullName: -20
- Missing phone: -5
- No experience section: -15
- No education section: -10
- No skills section: -10
- Missing projects: -5
- Experience entries with no bullets: -2 each
- Missing technologies field: -1 each

Rewards:
- No warnings: +5
- All main sections present: +5

Final: Math.max(0, Math.min(100, score))
```

### Parser Response Format

```json
{
  "success": true,
  "data": {
    "resume": {
      "id": "resume_1234567890_abc123",
      "userId": "user123",
      "personalInfo": { ... },
      "experience": [ ... ],
      "education": [ ... ],
      "skills": [ ... ],
      "parseMetadata": {
        "source": "upload",
        "confidence": 85,
        "parsingErrors": ["No phone number found"]
      }
    },
    "metadata": {
      "source": "upload",
      "parsingConfidence": 85,
      "warnings": ["No phone number found"]
    }
  },
  "timestamp": "2026-05-28T..."
}
```

### Technologies Used

- **pdf-parse** — PDF text extraction
- **mammoth** — DOCX text extraction
- **zod** — Schema validation
- **multer** — File upload handling

### Important Design Decisions

| Decision | Reasoning |
|----------|-----------|
| **Deterministic-first** | Regex + heuristics before AI, preserves semantic structure |
| **Isolated pipeline stages** | Each stage has single responsibility, easier to test/modify |
| **Centralized constants** | No hardcoded regex/aliases scattered in code |
| **Confidence scoring** | Quantify parsing quality for future enhancements |
| **Temporary files** | Don't persist uploads until user confirms, auto-cleanup |
| **Zod validation** | Runtime type safety, clear error messages |
| **Modular extraction** | Section-based parsing, each section type independent |

### Security Features

✅ **File type validation** — Only PDF/DOCX allowed
✅ **File size limit** — 5MB max
✅ **Temporary file cleanup** — Auto-delete after parsing
✅ **Authentication** — All parser routes require JWT
✅ **Input validation** — Zod schemas catch invalid Resume JSON

### Parser Metadata Stored

Only minimal metadata stored in Resume:
```typescript
parseMetadata: {
  source: 'upload',           // Always 'upload' for parsed resumes
  confidence: 85,              // 0-100 confidence score
  parsingErrors: [...],        // Array of warnings
  lastParsedAt: "2026-05-28T..."
}
```

NO stored:
- Parser intermediate states
- Raw extraction artifacts
- Temporary parser data
- Duplicate resume structures

### Limitations & Future Enhancements

Current:
- ✅ Deterministic extraction
- ✅ Section detection via regex
- ✅ Basic confidence scoring

Not implemented:
- ❌ AI-powered ambiguity resolution (Phase 4)
- ❌ Optical character recognition (OCR)
- ❌ Batch processing
- ❌ Resume versioning/history
- ❌ Advanced NLP parsing

### Not Yet Implemented (Future Phases)

- ❌ AI enhancement of parsing
- ❌ ATS scoring
- ❌ Template rendering
- ❌ Export to PDF/DOCX
- ❌ Parsing analytics

---

## PHASE 4: Frontend Application Foundation

### Implementation Complete

Premium, scalable frontend infrastructure with minimal, composable providers.

### Provider Architecture (`/frontend/src/app/providers`)

**query-client.ts** — React Query configuration
```typescript
- staleTime: 5 minutes (when data is considered fresh)
- gcTime: 10 minutes (how long unused queries persist)
- retry: 1 (automatic retry on failure)
- refetchOnWindowFocus: false (avoid aggressive refetching)
- refetchOnReconnect: true (refetch when network reconnects)
```

**theme-provider.tsx** — Dark/light theme system
```typescript
- Detects system preference via prefers-color-scheme
- Persists theme choice to localStorage
- Smooth CSS class switching on html element
- Exports useTheme() hook for accessing theme context
- Supports 'light', 'dark', 'system' modes
```

**motion-config.tsx** — Framer Motion global settings
```typescript
- Standard duration: 0.3s with premium cubic-bezier easing
- Fast transitions: 0.15s for quick interactions
- respects prefers-reduced-motion for accessibility
- Exports motionConfig object with animation presets
```

**router.tsx** — React Router v7 setup
```typescript
- Public routes: /auth/login, /auth/callback, /
- Protected routes: /dashboard, /resumes, /resumes/:id
- Lazy loading via route.lazy() for code splitting
- Root layout wraps all routes with providers
- 404 fallback for undefined routes
```

**index.tsx** — Provider composition entry point
```typescript
Exports:
- AppProviders() component wrapping RouterProvider
- queryClient, useTheme, motionConfig, router for external use
```

### Root Layout (`/frontend/src/app/layouts/RootLayout.tsx`)

Wraps all routes with:
- QueryClientProvider (React Query)
- ThemeProvider (dark/light theme)
- MotionConfigProvider (Framer Motion)
- Suspense boundary with RouteLoader fallback

Architecture:
```
RouterProvider
  └── RootLayout
      ├── QueryClientProvider
      ├── ThemeProvider
      ├── MotionConfigProvider
      └── Outlet (route pages go here)
```

### Layout Components

**AppLayout.tsx** — Main authenticated app layout
- Sidebar navigation (hidden on mobile, visible on md+)
- Header with user menu placeholder
- Main content area with route outlet
- Suspense boundary on content with RouteLoader fallback
- Responsive grid: sidebar (fixed) + main (flex)

**AuthLayout.tsx** — Authentication pages layout
- Centered card design with gradient background
- Motion animation on mount (opacity + Y transform)
- Branding (title + subtitle)
- Auth content area with Suspense boundary
- Footer with copyright

### Core Components

**ErrorBoundary.tsx** — Global React error catcher
- Catches component lifecycle errors
- Renders fallback UI (or custom fallback if provided)
- "Try again" button to reset error state
- Logs errors to console for debugging
- Prevents white screen of death

**RouteLoader.tsx** — Loading indicator for Suspense boundaries
- Animated spinner with pulsing opacity
- Text "Loading..."
- Framer Motion animation (2s loop)
- Used in RootLayout and other route outlets

### State Management (`/frontend/src/stores`)

**auth.store.ts** — User authentication state
```typescript
Interface:
- user: User | null
- isAuthenticated: boolean
- isLoading: boolean
- setUser(user): Set user and auth status
- setLoading(loading): Set loading state
- logout(): Clear user, reset to unauthenticated
- bootstrap(): Fetch current user on app startup (calls /api/auth/me)

Persistence:
- Persists to localStorage (key: 'auth-storage')
- Survives page reloads
- Manual logout clears persisted data
```

**ui.store.ts** — Application-wide UI state
```typescript
Interface:
- modals: Record<string, boolean> (track multiple modals)
- openModal(key): Set modal key to true
- closeModal(key): Set modal key to false
- toggleModal(key): Toggle modal visibility

- notifications: Array<{id, type, message, duration}>
- addNotification(message, type, duration): Create toast
- removeNotification(id): Dismiss toast

- sidebarOpen: boolean
- setSidebarOpen(open): Toggle mobile sidebar

No persistence:
- UI state resets on page reload (intentional)
- Ephemeral UI doesn't need recovery
```

### API Layer (`/frontend/src/services/api.ts`)

**createApiClient()** — Centralized axios instance
```typescript
Configuration:
- baseURL: VITE_API_URL (from .env or http://localhost:3000/api)
- withCredentials: true (send HttpOnly cookies)
- timeout: 30 seconds

Request Interceptor:
- Token auto-injected from cookies (no manual header needed)

Response Interceptor:
- 401 Unauthorized → logout + redirect to /auth/login
- Network errors → normalized error object
- API errors → extracted from response.data.error
```

### Custom Hooks (`/frontend/src/hooks`)

**useAuth.ts** — Convenient auth store access
```typescript
Hook: useAuth()
Returns: Full AuthStore (user, isAuthenticated, isLoading, setUser, logout, bootstrap)
Replaces: Direct useAuthStore() imports throughout app
```

### Type Definitions (`/frontend/src/types/index.ts`)

Frontend-specific types mirroring backend:
```typescript
- User (userId, email, name, avatar, plan)
- Resume (canonical structure from backend)
- ParserMetadata (confidence, warnings)
- ParserResult (resume + metadata)
- QueryParams (pagination, search, sort)
```

### Environment Configuration

**.env.development** — Local development settings
```
VITE_API_URL=http://localhost:3000/api
VITE_ENV=development
```

**vite-env.d.ts** — Type definitions for Vite environment
```typescript
Defines ImportMetaEnv interface for import.meta.env type safety
```

### Error Handling Strategy

**Component Level**
- ErrorBoundary catches React component errors
- Prevents cascading component failures
- Renders fallback UI with reset button

**Route Level**
- Suspense boundaries with RouteLoader fallback
- Shows loading spinner during lazy route loading
- Prevents 404 for pending routes

**API Level**
- Response interceptor handles 401/network errors
- Error messages normalized to consistent format
- Automatic retry on network reconnect

**Application Level**
- toast notifications for user-facing errors (via useUIStore)
- console.error for debugging
- Error boundary at root prevents app crash

### Loading Strategy

**Route Level**
- React Router lazy() splits code by route
- RouteLoader shows spinner during chunk load
- Suspense boundary prevents flash of content

**Component Level**
- Lazy load heavy components (editors, modals, dashboards)
- Show skeleton loaders or spinners
- Progressive enhancement (most critical content first)

**API Level**
- React Query handles background fetching
- Stale data shown while refetching
- Optimistic updates for mutations

### Motion Foundation

**Global Presets** (motionConfig object)
```typescript
- pageTransition: 0.3s standard motion
- dialogTransition: 0.15s fast open/close
- interactionTransition: 0.15s button/hover effects
- skeletonTransition: 0.3s skeleton pulse animation
```

**Implementation**
```typescript
- AuthLayout: Entry animation on mount (fade + slide)
- RouteLoader: Continuous spinner opacity animation
- Future: button hover effects, modal transitions, skeleton loaders
```

### Routing Architecture

**Public Routes**
```
/ → Landing page (lazy loaded)
/auth/login → Login form (lazy loaded)
/auth/callback → OAuth callback handler (lazy loaded)
```

**Protected Routes**
```
/dashboard → Main dashboard (lazy loaded)
/resumes → Resume list (lazy loaded)
/resumes/:id → Resume editor (lazy loaded)
```

**Error Routes**
```
/* → 404 Not Found page
```

### Session Management

**Bootstrap Flow** (on app mount)
```typescript
1. authStore.bootstrap() called
2. Sends GET /api/auth/me
3. If success: sets user, isAuthenticated = true
4. If 401: logs out, stays on public pages
5. If network error: shows notification, retry later
```

**Protected Route Access**
```typescript
Future implementation (Phase 4.1):
- Check isAuthenticated in route.beforeEnter
- Redirect to /auth/login if unauthorized
- Show loading spinner during session check
```

### Package Dependencies Installed

Frontend stack:
```
- react@19.2.6 — UI framework
- react-dom@19.2.6 — DOM rendering
- react-router-dom@7.15.1 — Routing
- @tanstack/react-query@5.100.14 — Server state
- zustand@5.0.13 — Client state
- axios@1.16.1 — HTTP client
- framer-motion@12.40.0 — Animations
- tailwindcss@4.3.0 — Styling
- @radix-ui/* — Component primitives
- clsx@2.1.1 — Class merging
- tailwind-merge@3.6.0 — Tailwind conflict resolution
```

Build & dev:
```
- typescript@6.0.2 — Type checking
- vite@8.0.12 — Build tool
- @vitejs/plugin-react@6.0.1 — React support
- postcss@8.5.15 — CSS processing
- autoprefixer@10.5.0 — CSS prefixing
- @tailwindcss/postcss — Tailwind v4 plugin
```

### Build Output

```
dist/index.html                   0.45 kB │ gzip:   0.29 kB
dist/assets/index-DGNrK5qb.css    1.78 kB │ gzip:   0.81 kB
dist/assets/index-B1MvEj1s.js   436.63 kB │ gzip: 138.16 kB
```

Minimal CSS (Tailwind), reasonably-sized JS with lazy loading.

### Key Architectural Decisions

| Decision | Reasoning |
|----------|-----------|
| **RouterProvider only in AppProviders** | React Router v7 handles rendering, other providers inside RootLayout |
| **RootLayout wraps route outlet** | QueryClient, Theme, MotionConfig wrap all routes uniformly |
| **Minimal stores (2 only)** | Auth + UI state, everything else from React Query |
| **React Query over Redux** | Server state ≠ client state, Query handles fetching/caching better |
| **ErrorBoundary at root** | Prevents white screen, enables graceful error recovery |
| **Suspense + RouteLoader** | Native React approach to async boundaries |
| **Lazy routes** | Reduce initial bundle, code split by feature |
| **HttpOnly cookies** | JWT sent automatically, no XSS surface |
| **No persistent UI state** | Modals/toasts reset on reload (correct behavior) |
| **motionConfig presets** | Consistent animation timing across app |

### Not Yet Implemented (Phase 4.1+)

- ❌ Protected route guards (redirect unauthorized)
- ❌ Login/authentication pages
- ❌ Dashboard page UI
- ❌ Resume list page UI
- ❌ Resume editor page UI
- ❌ Google OAuth integration (frontend)
- ❌ Toast notification component
- ❌ Modal dialog components
- ❌ Navigation sidebar component
- ❌ User menu dropdown
- ❌ Theme toggle button
- ❌ Skeleton loaders
- ❌ Error pages with recovery options

### Success Criteria Met

✅ Frontend builds with `npm run build`
✅ No TypeScript compilation errors
✅ All providers properly composed
✅ Route structure defined with lazy loading
✅ Error boundary at root
✅ Suspense boundaries on routes
✅ Auth + UI state stores created
✅ Centralized API client configured
✅ Theme system with persistence
✅ Motion foundation set
✅ Responsive layout foundations
✅ Type safety across stack
✅ Environment configuration
✅ Production build optimized

---

## PHASE 4.1: Frontend Auth + State Stabilization

### Implementation Complete

Critical refinements to authentication, protected routes, error handling, and state management.

### Route Architecture Refinement

**Removed:**
- ❌ `/resumes/:id` — Editor architecture not finalized

**Current Safe Routes:**

Public:
```
/ → Landing page
/auth/login → Login form
/auth/callback → OAuth callback
```

Protected:
```
/dashboard → Main dashboard
/resumes → Resume list
```

All protected routes wrapped with `ProtectedRoute` component.

### Protected Route Architecture (`/frontend/src/routes/ProtectedRoute.tsx`)

```typescript
ProtectedRoute component:
- Checks isAuthenticated from auth store
- Shows RouteLoader while bootstrapping
- Redirects to /auth/login if not authenticated
- Preserves intended location for post-login redirect
- Re-render only when auth state changes
```

**Usage:**
```tsx
<ProtectedRoute>
  <AppLayout />
</ProtectedRoute>
```

### Auth Bootstrap Flow (`/frontend/src/app/components/AuthBootstrap.tsx`)

Executes on app startup:

1. AuthBootstrap mounts (root of layout)
2. Calls `authStore.bootstrap()`
3. bootstrap() sends GET /api/auth/me
4. If success → sets user + isAuthenticated = true
5. If 401 → sets isAuthenticated = false (user goes to public routes)
6. Shows RouteLoader spinner until complete
7. Renders routes only after bootstrap finishes

**Key:** Session hydration happens BEFORE protected routes render.

### API Client Normalization (`/frontend/src/services/api.ts`)

**normalizeError() function:**
- Converts Axios errors to consistent ApiError format
- Handles 401, 403, 404, 5xx status codes
- Extracts error codes/messages from API responses
- Adds HTTP status code to error object

**Error Response Structure:**
```typescript
interface ApiError {
  code: string;           // 'UNAUTHORIZED', 'NOT_FOUND', etc.
  message: string;        // User-readable message
  details?: Record<...>;  // Validation details, etc.
  status?: number;        // HTTP status code
}
```

**Request Interceptor:**
- Validates request
- No manual token injection (uses HttpOnly cookies)

**Response Interceptor:**
- Normalizes all errors
- On 401: clears auth, redirects to /auth/login (unless already there)
- Returns normalized error to components

### React Query Configuration Stabilization

**Query Defaults:**
```typescript
staleTime: 5 min       // Data fresh for 5 minutes
gcTime: 10 min         // Unused data kept 10 min before GC
retry: Smart logic
  - Don't retry 4xx errors (user/validation errors)
  - Retry 5xx/network errors 1 time
refetchOnWindowFocus: false
refetchOnReconnect: true
refetchOnMount: false
```

**Mutation Defaults:**
```typescript
retry: 1 (once on network failure)
```

**Rationale:**
- Avoid excessive refetching
- Balance freshness vs. performance
- Smart retry prevents hammering bad requests

### Notification System Foundation

**Toaster Component** (`/frontend/src/components/Toaster.tsx`)
- Renders notifications from UIStore
- AnimatePresence for enter/exit
- Supports success/error/info/warning types
- Color-coded icons and backgrounds
- Dismissible with × button

**useNotification Hook** (`/frontend/src/hooks/useNotification.ts`)
```typescript
const notify = useNotification();

notify.success('Resume saved!');
notify.error('Failed to upload', 6000);  // Show longer
notify.info('Processing...');
notify.warning('Unsaved changes');
```

**Toast Duration Defaults:**
- Success/info: 4 seconds
- Error: 6 seconds (shown longer)
- Warning: 5 seconds
- Custom: pass duration parameter

### Global Loading Coordination

**Loading States Managed:**
1. **Auth bootstrap** — Shows RouteLoader until session verified
2. **Protected routes** — Shows RouteLoader while route chunk loads
3. **API requests** — React Query handles (no separate state)

**Flow:**
```
App loads
  → AuthBootstrap mounts
    → Shows RouteLoader
    → Calls bootstrap()
    → GET /api/auth/me
  → Routes become available (protected routes check auth)
    → Lazy route loads
    → Shows RouteLoader during chunk load
    → Route renders
```

**No separate global loading store:**
- Auth state handles session loading
- React Query handles request loading
- Component-level Suspense handles route loading

### Zustand Ownership Enforcement

**auth.store.ts — User Session State**

Owns:
- `user` — Current authenticated user (non-sensitive data only)
- `isAuthenticated` — Session validity flag
- `isLoading` — Bootstrap/fetch in progress

Methods:
- `setUser(user)` — Update user after login
- `setLoading(bool)` — Track bootstrap progress
- `logout()` — Clear session
- `bootstrap()` — Fetch current user on app startup

Persistence:
- Persists `user` + `isAuthenticated` to localStorage
- Token NOT stored (in HttpOnly cookie only)
- Survives page reload

**ui.store.ts — Ephemeral UI State Only**

Owns:
- `modals` — Modal visibility state
- `notifications` — Toast visibility + content
- `sidebarOpen` — Mobile sidebar toggle

Does NOT own:
- ❌ User data
- ❌ API data
- ❌ Business logic state
- ❌ Form state

Persistence:
- NOT persisted (intentional)
- Resets on page reload

**React Query — Server State**

Owns:
- All API data (resumes, user profile, etc.)
- Caching strategy
- Refetch logic

Stores in:
- Query cache (automatic)
- NEVER in Zustand

### Motion System Refinement

**Unchanged:**
- pageTransition: 0.3s
- dialogTransition: 0.15s
- interactionTransition: 0.15s
- skeletonTransition: 0.3s

**Motion Applied:**
- AuthLayout: Entry fade + slide
- RouteLoader: Continuous spinner pulse
- Toaster: Toast enter/exit (Framer Motion AnimatePresence)
- respects `prefers-reduced-motion`

**Constraints:**
- Motion remains infrastructural
- No decorative animations
- Supports accessibility (respects user preferences)

### File Structure After Phase 4.1

```
/frontend/src/
├── app/
│   ├── index.tsx (App root)
│   ├── components/
│   │   └── AuthBootstrap.tsx (Session bootstrap)
│   ├── providers/
│   │   ├── index.tsx
│   │   ├── router.tsx (Protected routes)
│   │   ├── query-client.ts
│   │   ├── theme-provider.tsx
│   │   └── motion-config.tsx
│   └── layouts/
│       └── RootLayout.tsx (Provider composition + Toaster)
├── components/
│   ├── ErrorBoundary.tsx
│   ├── RouteLoader.tsx
│   └── Toaster.tsx
├── routes/
│   └── ProtectedRoute.tsx (Route guard)
├── layouts/
│   ├── AppLayout.tsx
│   └── AuthLayout.tsx
├── pages/
│   └── not-found.tsx
├── stores/
│   ├── auth.store.ts (User session)
│   └── ui.store.ts (UI ephemeral state)
├── hooks/
│   ├── useAuth.ts
│   └── useNotification.ts
├── services/
│   └── api.ts (Normalized axios + error handling)
├── types/
│   └── index.ts
└── vite-env.d.ts
```

### Critical Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **ProtectedRoute wrapper** | Centralized auth check, prevents unauthorized access |
| **AuthBootstrap before routes** | Session verified before any component renders |
| **normalizeError() function** | Consistent error shape across app |
| **Query retry logic conditional** | Don't retry validation errors, retry network errors |
| **UI store NOT persisted** | Modals/toasts ephemeral by nature, reset on reload |
| **Toast auto-dismiss** | Prevents notification spam, auto-cleanup after duration |
| **No global loading state** | Auth/Query/Suspense each handle their loading |
| **Token in HttpOnly cookie** | Server-only, never accessed by JS, XSS-safe |
| **Minimal user in auth store** | Only non-sensitive data, password never stored |

### Authentication Flow Diagram

```
Browser → AuthBootstrap.useEffect
  → authStore.bootstrap()
    → api.get('/auth/me')
      → Backend checks HttpOnly cookie
      → Returns User | 401
    ← Success: set user + isAuthenticated=true
    ← 401: set isAuthenticated=false
    ← Network error: remain unauthenticated
  ← isLoading=false, show routes

Protected route:
  → ProtectedRoute checks isAuthenticated
  → true: render AppLayout + Outlet
  → false: redirect to /auth/login with location state
```

### Error Handling Summary

**Component Level:**
- ErrorBoundary catches React errors
- Shows fallback UI + reset button

**Route Level:**
- Suspense + RouteLoader on lazy routes
- ProtectedRoute redirects unauthorized users

**API Level:**
- normalizeError converts all errors to consistent shape
- 401 → logout + redirect to /auth/login
- Network errors have `code: 'NETWORK_ERROR'`
- Validation errors have `code` from backend

**Toast Level:**
- useNotification() shows user-facing errors
- Success notifications for completed actions
- Error notifications auto-show longer (6s vs 4s)

### Loading Coordination Summary

| Level | State Source | Show | Hide |
|-------|---|---|---|
| **Session** | authStore.isLoading | AuthBootstrap | bootstrap() complete |
| **Protected Routes** | isAuthenticated | ProtectedRoute | redirect on false |
| **Lazy Routes** | React.lazy() | RouteLoader in Suspense | chunk loads |
| **API Requests** | useQuery() | Component-level | data/error |

### Build Output

```
dist/index.html                   0.45 kB │ gzip:   0.29 kB
dist/assets/index-DGNrK5qb.css    1.78 kB │ gzip:   0.81 kB
dist/assets/api-DPE1sF1K.js      42.56 kB │ gzip:  16.56 kB (API client)
dist/assets/index-CKkzQEk_.js   446.38 kB │ gzip: 141.88 kB (main bundle)
```

### Risks Addressed

**Risk 1: Auth state desync between frontend and backend**
- Solution: bootstrap() on app load fetches authoritative user from /api/auth/me
- Ensures frontend always knows true session state

**Risk 2: Unauthorized access to protected routes**
- Solution: ProtectedRoute component guards all protected paths
- Redirects to /auth/login before component renders

**Risk 3: Session loss on page reload**
- Solution: AuthBootstrap fetches current user, auth.store persists user to localStorage
- Smooth re-hydration without flashing login screen

**Risk 4: API errors not handled consistently**
- Solution: normalizeError() converts all error types to ApiError format
- Consistent error.code + error.message throughout app

**Risk 5: Missing/stale user data in UI**
- Solution: React Query auto-invalidates/refetches on network reconnect
- useNotification() tells users when actions complete

### Not Yet Implemented (Phase 4.2+)

- ❌ Login page UI
- ❌ Google OAuth frontend integration
- ❌ Resume list page UI
- ❌ Skeleton loaders
- ❌ Form components
- ❌ Modal dialogs
- ❌ User profile menu
- ❌ Sidebar navigation
- ❌ Theme toggle button
- ❌ Error recovery pages
- ❌ Parser UI
- ❌ Resume editor
- ❌ ATS pages
- ❌ Templates
- ❌ Dashboard
- ❌ Analytics

### Success Criteria Met

✅ Protected routes work correctly (redirect unauthorized users)
✅ Auth hydration works on page refresh
✅ Unauthorized users redirect to /auth/login
✅ React Query configured with stable defaults
✅ API errors normalized consistently
✅ Notification system functional (Toaster + useNotification)
✅ Global loading coordination works (AuthBootstrap + suspense)
✅ Zustand minimal and focused (auth + UI only)
✅ Motion system subtle and accessible
✅ Frontend architecture scalable for upcoming features
✅ No TypeScript errors
✅ Production build optimized


