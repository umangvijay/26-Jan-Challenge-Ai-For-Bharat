# Development Guide

This guide covers development workflows, coding standards, and best practices for the Samanvay project.

## Development Environment

### Frontend Development

**Start Development Server:**
```bash
cd frontend
npm run dev
```

**Build for Production:**
```bash
npm run build
```

**Preview Production Build:**
```bash
npm run preview
```

**Linting:**
```bash
npm run lint
```

**Format Code:**
```bash
npm run format
```

**Run Tests:**
```bash
npm test
```

### Backend Development

**Start Development Server:**
```bash
cd backend
source venv/bin/activate  # or .\venv\Scripts\Activate.ps1 on Windows
uvicorn app.main:app --reload --port 8000
```

**Format Code:**
```bash
black .
```

**Type Checking:**
```bash
mypy app
```

**Run Tests:**
```bash
pytest
```

**Run Tests with Coverage:**
```bash
pytest --cov=app --cov-report=html
```

## Coding Standards

### Frontend (TypeScript/React)

**File Naming:**
- Components: `PascalCase.tsx` (e.g., `Dashboard.tsx`)
- Hooks: `camelCase.ts` with `use` prefix (e.g., `useSpeechRecognition.ts`)
- Utils: `camelCase.ts` (e.g., `formatPrice.ts`)
- Types: `types.ts` or `ComponentName.types.ts`

**Component Structure:**
```typescript
import { useState } from 'react'
import type { ComponentProps } from './ComponentName.types'

export function ComponentName({ prop1, prop2 }: ComponentProps) {
  const [state, setState] = useState<string>('')

  const handleAction = () => {
    // Handler logic
  }

  return (
    <div className="container">
      {/* JSX */}
    </div>
  )
}
```

**Styling:**
- Use Tailwind CSS utility classes
- Follow mobile-first responsive design
- Use theme colors: `saffron`, `india-green`, `india-navy`

**TypeScript:**
- Always define types for props and state
- Use `interface` for object types
- Use `type` for unions and primitives
- Avoid `any` - use `unknown` if type is truly unknown

### Backend (Python/FastAPI)

**File Naming:**
- Modules: `snake_case.py` (e.g., `translation_service.py`)
- Classes: `PascalCase` (e.g., `TranslationService`)
- Functions: `snake_case` (e.g., `translate_text`)

**Function Structure:**
```python
def function_name(param1: str, param2: int) -> ReturnType:
    """
    Brief description of function.
    
    Args:
        param1: Description of param1
        param2: Description of param2
        
    Returns:
        Description of return value
        
    Raises:
        ValueError: When validation fails
    """
    # Function logic
    return result
```

**Type Hints:**
- Always use type hints for function parameters and return values
- Use Pydantic models for request/response validation
- Use `Optional[T]` for nullable values

**Code Formatting:**
- Line length: 100 characters
- Use Black for automatic formatting
- Follow PEP 8 style guide

## Git Workflow

### Branch Naming

- Feature: `feature/task-number-description` (e.g., `feature/1-project-setup`)
- Bug fix: `fix/issue-description`
- Hotfix: `hotfix/critical-issue`

### Commit Messages

Follow conventional commits format:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(dashboard): add product selection grid

fix(api): handle translation timeout errors

docs(readme): update setup instructions

test(negotiate): add property tests for celebration flag
```

## Testing Guidelines

### Frontend Testing

**Unit Tests:**
```typescript
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ComponentName } from './ComponentName'

describe('ComponentName', () => {
  it('should render correctly', () => {
    render(<ComponentName />)
    expect(screen.getByText('Expected Text')).toBeInTheDocument()
  })
})
```

**Property-Based Tests:**
```typescript
import fc from 'fast-check'

describe('Quantity Validation', () => {
  it('should reject non-positive quantities', () => {
    fc.assert(
      fc.property(fc.integer({ max: 0 }), (quantity) => {
        // Feature: samanvay-mandi, Property 4: Positive Quantity Validation
        const result = validateQuantity(quantity)
        expect(result.isValid).toBe(false)
      }),
      { numRuns: 100 }
    )
  })
})
```

### Backend Testing

**Unit Tests:**
```python
import pytest
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "running"
```

**Property-Based Tests:**
```python
from hypothesis import given, strategies as st

@given(text=st.text(min_size=1, max_size=1000))
def test_negotiate_handles_any_text(text):
    """Feature: samanvay-mandi, Property 20: Backend Negotiate Response Structure"""
    response = client.post("/negotiate", json={
        "text": text,
        "source_lang": "en",
        "target_lang": "hi"
    })
    assert response.status_code == 200
    data = response.json()
    assert "translated_text" in data
    assert "sentiment_score" in data
    assert "celebration_flag" in data
```

## API Development

### Adding New Endpoints

1. Define Pydantic models in `backend/app/models.py`
2. Implement endpoint in `backend/app/main.py` or separate router
3. Add type hints and docstrings
4. Write unit tests
5. Write property-based tests
6. Update API documentation

### CORS Configuration

CORS is configured in `backend/app/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Update `allow_origins` for production deployment.

## Performance Optimization

### Frontend

- Use React.memo() for expensive components
- Implement code splitting with lazy loading
- Optimize images and assets
- Use Vite's build optimization
- Monitor bundle size

### Backend

- Use async/await for I/O operations
- Implement caching where appropriate
- Optimize database queries (when added)
- Use connection pooling
- Monitor response times

## Debugging

### Frontend Debugging

**Browser DevTools:**
- Use React DevTools extension
- Check Console for errors
- Use Network tab for API calls
- Use Performance tab for profiling

**Vite Debugging:**
```bash
# Enable debug mode
DEBUG=vite:* npm run dev
```

### Backend Debugging

**FastAPI Debug Mode:**
```bash
uvicorn app.main:app --reload --log-level debug
```

**Python Debugger:**
```python
import pdb; pdb.set_trace()  # Set breakpoint
```

**Logging:**
```python
import logging

logger = logging.getLogger(__name__)
logger.info("Debug message")
```

## Useful Resources

### Frontend
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [Vitest](https://vitest.dev/)

### Backend
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Pydantic Documentation](https://docs.pydantic.dev/)
- [Pytest Documentation](https://docs.pytest.org/)
- [Hypothesis Documentation](https://hypothesis.readthedocs.io/)

### Web APIs
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)

## Troubleshooting

### Hot Reload Not Working

**Frontend:**
- Check if files are being watched
- Restart Vite dev server
- Clear browser cache

**Backend:**
- Ensure `--reload` flag is used
- Check if virtual environment is activated
- Restart uvicorn

### Type Errors

**Frontend:**
- Run `npm run build` to see all TypeScript errors
- Check `tsconfig.json` configuration

**Backend:**
- Run `mypy app` to see type errors
- Add type hints to resolve issues

### Import Errors

**Frontend:**
- Check file paths and extensions
- Ensure imports use correct casing
- Clear node_modules and reinstall

**Backend:**
- Ensure virtual environment is activated
- Check PYTHONPATH
- Reinstall dependencies

## Code Review Checklist

Before submitting code for review:

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] New features have tests
- [ ] Documentation is updated
- [ ] No console.log or print statements (except logging)
- [ ] Type hints are complete
- [ ] Error handling is implemented
- [ ] Performance is acceptable
- [ ] Accessibility is considered
- [ ] Mobile responsiveness is tested

---

Happy coding! 🚀
