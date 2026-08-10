# Resume Platform V2

An AI-Native Resume Operating System built with clean architecture and backend-authoritative design principles.

## Project Vision

Enable professionals to craft, optimize, and export AI-enhanced resumes that pass ATS systems and impress hiring teams.

## Core Workflow

```
Upload Resume PDF/DOCX
    ↓
Parse & Extract Structure
    ↓
Review & Manual Edits
    ↓
AI Enhancement (Bullets, Keywords)
    ↓
ATS Optimization & Scoring
    ↓
Professional Export (PDF/DOCX)
```

## Tech Stack

### Frontend
- **React** 18+ with TypeScript
- **Vite** for fast development
- **TailwindCSS** for styling
- **shadcn/ui** for components
- **Zustand** for state management
- **React Query** for server state
- **Framer Motion** for animations

### Backend
- **Node.js** with TypeScript
- **Express** for HTTP server
- **MongoDB** for persistence
- **JWT** for authentication
- **Google OAuth** for 3rd party auth
- **Gemini Flash 2.5** for AI features

## Architecture Philosophy

### Golden Rule: Backend is Authoritative

The frontend is a **client**, not a peer system.

**Backend owns**:
- ✅ All parsing logic
- ✅ ATS scoring algorithms
- ✅ Keyword analysis
- ✅ AI orchestration
- ✅ Business rule validation
- ✅ Data persistence

**Frontend owns**:
- ✅ User interface rendering
- ✅ Form interactions
- ✅ Local caching (React Query)
- ✅ UX flows

**Frontend NEVER owns**:
- ❌ Parsing logic
- ❌ ATS scoring
- ❌ Keyword extraction
- ❌ AI prompt execution
- ❌ Business rules

### Resume JSON as Canonical Source

All operations derive from a single Resume JSON schema:

```typescript
Resume = {
  id, userId,
  personalInfo: { fullName, email, phone, location, ... },
  summary: string,
  experience: [ { company, position, bullets, ... } ],
  education: [ { institution, degree, field, ... } ],
  skills: [ { name, skills[] } ],
  projects: [ { title, description, link, ... } ],
  certifications: [ { title, issuer, date, ... } ],
  parseMetadata: { source, confidence, ... },
  atsMetadata: { score, keywords, ... },
  exportMetadata: { format, lastExported, ... }
}
```

Everything flows through this contract:
- **Parser**: Inputs PDF/DOCX → Outputs Resume JSON
- **ATS**: Inputs Resume JSON → Outputs Score
- **AI**: Inputs Resume JSON → Enhances Resume JSON
- **Editor**: Modifies Resume JSON
- **Templates**: Renders Resume JSON
- **Export**: Serializes Resume JSON

This ensures **single source of truth** across the entire system.

## Project Structure

```
resume-platform-v2/
├── frontend/                 # React + TypeScript
│   ├── src/
│   │   ├── app/             # App shell
│   │   ├── pages/           # Route pages
│   │   ├── features/        # Feature modules
│   │   ├── components/      # Reusable UI components
│   │   ├── domains/         # Domain logic (API calls)
│   │   ├── services/        # API client services
│   │   ├── stores/          # Zustand state
│   │   ├── hooks/           # Custom React hooks
│   │   ├── layouts/         # Layout components
│   │   ├── lib/             # Utilities (cn(), formatters)
│   │   ├── types/           # Frontend TypeScript types
│   │   └── styles/          # Global styles
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                  # Express + TypeScript
│   ├── src/
│   │   ├── config/          # Configuration
│   │   ├── database/        # MongoDB setup
│   │   ├── domains/         # Business logic by domain
│   │   │   ├── auth/        # Authentication
│   │   │   ├── resume/      # Resume CRUD
│   │   │   ├── parser/      # Resume parsing
│   │   │   ├── ats/         # ATS scoring
│   │   │   ├── ai/          # AI integrations
│   │   │   ├── templates/   # Templates
│   │   │   └── export/      # Export functionality
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # Route definitions
│   │   ├── shared/          # Cross-domain utilities
│   │   ├── types/           # Backend TypeScript types
│   │   ├── constants/       # Static values
│   │   ├── utils/           # Utility functions
│   │   └── index.ts         # Entry point
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
│
├── shared/                   # Shared contracts
│   └── types/
│       └── resume.ts        # Canonical Resume schema
│
└── docs/
    ├── ARCHITECTURE.md      # System design
    ├── DOMAIN_OWNERSHIP.md  # Responsibility matrix
    ├── API_CONTRACTS.md     # REST API specification
    └── TESTING.md           # Testing strategy
```

## Engineering Principles

### 1. Backend Authority
All business logic lives in the backend. Frontend calls APIs. Frontend NEVER implements business rules.

### 2. Single Responsibility
Each domain owns one area:
- Auth domain owns authentication
- Resume domain owns CRUD
- Parser domain owns parsing
- ATS domain owns scoring
- AI domain owns enhancements
- Templates domain owns rendering
- Export domain owns serialization

### 3. No Hardcoded Rules
All business constants go in `/backend/src/constants/`.
Example: ATS weights, scoring thresholds, AI system prompts.

### 4. Type Safety
Full TypeScript with strict mode. Types are contracts.
Canonical Resume type is shared between frontend and backend.

### 5. Modular Monolith
One codebase, multiple domains. No microservices.
Each domain can be developed independently.

### 6. Clean Data Flow
```
User Input → Frontend Form
           ↓
Frontend sends to Backend API
           ↓
Backend validates input
           ↓
Backend executes business logic
           ↓
Backend persists to database
           ↓
Backend returns response
           ↓
Frontend caches with React Query
           ↓
Frontend renders UI
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB 5.0+
- npm or yarn

### Installation

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Configuration

```bash
# Backend configuration
cd backend
cp .env.example .env
# Edit .env with your values
```

### Development

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

Backend runs on `http://localhost:5000`
Frontend runs on `http://localhost:5173`

### Building

```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

## Important Rules

### ✅ DO

- Keep logic in backend services
- Use Resume JSON schema for all operations
- Write TypeScript with strict mode
- Create API contracts before implementation
- Document domain boundaries
- Test business logic thoroughly
- Use path aliases in imports (`@/`, `@services/`)

### ❌ DON'T

- Put parsing logic in frontend
- Calculate ATS scores in frontend
- Execute AI prompts in frontend
- Create multiple Resume representations
- Hardcode business values
- Skip TypeScript type definitions
- Create circular domain dependencies
- Use Redux, microservices, or event-driven patterns (yet)
- Build features without backend logic first

## Documentation

- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — System design and data flow
- **[DOMAIN_OWNERSHIP.md](./docs/DOMAIN_OWNERSHIP.md)** — Which system owns what
- **[API_CONTRACTS.md](./docs/API_CONTRACTS.md)** — REST API specification
- **[TESTING.md](./docs/TESTING.md)** — Testing strategy and patterns

## Next Steps (Not in Foundation)

This foundation is ready for feature implementation:

1. **Auth Domain** — Login, registration, JWT, Google OAuth
2. **Resume CRUD** — Create, read, update, delete operations
3. **Parser** — PDF/DOCX extraction to Resume JSON
4. **ATS Scoring** — Keyword analysis and scoring
5. **AI Integration** — Bullet improvement, summary generation
6. **Templates** — Resume rendering templates
7. **Export** — PDF/DOCX generation

## Contributing

When adding features:

1. Define what the feature owns in DOMAIN_OWNERSHIP.md
2. Plan API contracts in API_CONTRACTS.md
3. Implement backend logic first
4. Create frontend services to call backend
5. Build UI components
6. Add tests

**Keep it clean. Keep it maintainable.**

## License

MIT

---

**Remember**: This is a scalable, maintainable foundation. Every decision made here enables future growth without technical debt.
