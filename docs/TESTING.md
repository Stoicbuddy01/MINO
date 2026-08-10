# Testing Strategy

This document outlines the testing approach for resume-platform-v2.

## Testing Pyramid

```
        /\
       /  \  E2E Tests (Playwright, Cypress)
      /____\
     /      \
    /  API   \ Integration Tests
   /  Tests  \
  /___________\
 /             \
/   Unit Tests  \
/______________\
```

## Testing Levels

### 1. Unit Tests

**Location**: Alongside source files (e.g., `util.ts` → `util.test.ts`)

**Scope**: Individual functions, utilities, pure logic

**Tools**: Vitest or Jest

**Examples**:
- Utility functions
- Validators
- Formatters
- Parsers (isolated)

**Coverage Target**: 80%+

**Backend Example**:
```typescript
// src/utils/dateUtils.ts
export function calculateYearsDuration(start: string, end?: string): number {
  // Implementation
}

// src/utils/__tests__/dateUtils.test.ts
describe('calculateYearsDuration', () => {
  it('should calculate correct duration', () => {
    expect(calculateYearsDuration('2020-01-01')).toBeGreaterThan(4);
  });
});
```

**Frontend Example**:
```typescript
// src/lib/__tests__/cn.test.ts
describe('cn utility', () => {
  it('should merge Tailwind classes', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });
});
```

---

### 2. Integration Tests

**Location**: `backend/src/__tests__/integration/` and `frontend/src/__tests__/integration/`

**Scope**: Domain logic + Database interactions

**Tools**: Vitest with MongoDB test instance

**Examples**:
- Resume CRUD operations
- Parser with sample files
- ATS scoring
- AI prompt execution

**Coverage Target**: 70%+

**Backend Example**:
```typescript
// backend/src/__tests__/integration/resume.test.ts
describe('Resume Domain', () => {
  describe('createResume', () => {
    it('should create resume with valid data', async () => {
      const resume = await resumeService.create({
        userId: testUserId,
        personalInfo: { fullName: 'John', email: 'john@test.com' }
      });
      expect(resume.id).toBeDefined();
    });
  });
});
```

---

### 3. API Tests

**Location**: `backend/src/__tests__/api/`

**Scope**: HTTP endpoints, auth, error handling

**Tools**: Supertest + Express test utilities

**Examples**:
- POST /resume
- GET /resume/:id
- PUT /resume/:id
- Error responses

**Coverage Target**: 90%+ for critical paths

**Example**:
```typescript
// backend/src/__tests__/api/resume.test.ts
describe('POST /api/v1/resume', () => {
  it('should create resume with auth', async () => {
    const response = await request(app)
      .post('/api/v1/resume')
      .set('Authorization', `Bearer ${token}`)
      .send({ personalInfo: {...} });
    
    expect(response.status).toBe(201);
    expect(response.body.data.id).toBeDefined();
  });

  it('should reject without auth', async () => {
    const response = await request(app)
      .post('/api/v1/resume')
      .send({ personalInfo: {...} });
    
    expect(response.status).toBe(401);
  });
});
```

---

### 4. Component Tests

**Location**: `frontend/src/components/__tests__/`

**Scope**: React component rendering and interaction

**Tools**: Vitest + React Testing Library

**Examples**:
- Form components
- Display components
- Interactive components

**Coverage Target**: 60%+

**Example**:
```typescript
// frontend/src/components/__tests__/ResumeForm.test.tsx
describe('ResumeForm', () => {
  it('should render form fields', () => {
    const { getByLabelText } = render(<ResumeForm />);
    expect(getByLabelText('Full Name')).toBeInTheDocument();
  });

  it('should submit on valid input', async () => {
    const onSubmit = vi.fn();
    const { getByRole } = render(<ResumeForm onSubmit={onSubmit} />);
    
    // Fill form...
    fireEvent.click(getByRole('button', { name: /submit/i }));
    
    expect(onSubmit).toHaveBeenCalled();
  });
});
```

---

### 5. End-to-End Tests

**Location**: `e2e/`

**Scope**: Complete user workflows

**Tools**: Playwright or Cypress

**Examples**:
- Upload resume → Parse → Edit → Export
- Login → Create resume → Score with ATS
- Register → Create → Enhance with AI

**Coverage Target**: Happy paths + critical edge cases

**Example**:
```typescript
// e2e/upload-and-parse.spec.ts
test('should upload and parse resume', async ({ page }) => {
  await page.goto('http://localhost:5173');
  
  // Login
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'password');
  await page.click('button:has-text("Login")');
  
  // Upload
  await page.click('button:has-text("Upload Resume")');
  await page.setInputFiles('input[type="file"]', 'test-resume.pdf');
  await page.click('button:has-text("Parse")');
  
  // Verify
  await expect(page.locator('text=John Doe')).toBeVisible();
});
```

---

## Testing Standards

### Code Coverage

**Minimum Requirements**:
- Backend: 75%
- Frontend: 60%
- Critical domains: 90%

**Run Coverage**:
```bash
# Backend
npm run test:coverage

# Frontend
npm run test:coverage
```

### Test Organization

```
backend/src/
├── domains/
│   ├── resume/
│   │   ├── resume.service.ts
│   │   └── __tests__/
│   │       ├── resume.unit.test.ts
│   │       └── resume.integration.test.ts
│   └── ...
└── __tests__/
    ├── api/
    │   └── resume.api.test.ts
    └── integration/
        └── ...
```

### Naming Convention

- Unit tests: `*.unit.test.ts`
- Integration tests: `*.integration.test.ts`
- API tests: `*.api.test.ts`
- Component tests: `*.test.tsx`

### Test Data

**Location**: `backend/__tests__/fixtures/` and `frontend/__tests__/fixtures/`

**Purpose**: Reusable test data

**Example**:
```typescript
// backend/__tests__/fixtures/resume.fixture.ts
export const createTestResume = (overrides = {}) => ({
  personalInfo: {
    fullName: 'John Doe',
    email: 'john@example.com',
    ...overrides.personalInfo
  },
  ...overrides
});
```

---

## Testing Checklist

### Before Committing

- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] No console errors/warnings
- [ ] TypeScript strict mode passes
- [ ] Code coverage meets minimum

### Before Merging PR

- [ ] All tests pass (CI pipeline)
- [ ] New features have tests
- [ ] Critical paths tested
- [ ] Edge cases handled
- [ ] Performance acceptable

---

## CI/CD Testing

Tests run automatically on:
- Push to any branch (unit + integration)
- PR creation (all tests + coverage check)
- Before merge to main (E2E + performance)

**GitHub Actions** (when configured):
```yaml
- Run unit tests
- Run integration tests
- Run API tests
- Check coverage
- Run E2E tests
- Generate coverage report
```

---

## Important Test Principles

1. **Isolation**: Each test should be independent
2. **Clarity**: Test names should clearly describe what they test
3. **Speed**: Unit tests < 100ms, Integration < 1s
4. **Determinism**: Tests should produce same result every run
5. **No Hardcoding**: Use fixtures and factories
6. **Mock External Services**: Don't call real APIs in tests
7. **Test Behavior, Not Implementation**: Focus on inputs/outputs

---

## Anti-Patterns to Avoid

- ❌ Testing implementation details instead of behavior
- ❌ Creating dependencies between tests
- ❌ Testing multiple concerns in one test
- ❌ Hardcoding test data
- ❌ Slow tests (mock external services)
- ❌ Tests that sometimes pass/fail randomly
- ❌ 100% coverage but shallow tests

---

## Future Testing Infrastructure (Not in Foundation)

- Visual regression testing
- Performance benchmarking
- Load testing
- Security testing
- Accessibility testing (a11y)
- Contract testing for API changes
