# Frontend Developer Quick Reference

Quick reference for common development tasks.

## Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build
npm run type-check      # Check TypeScript types
npm run lint            # Run ESLint
npm run format          # Format code with Prettier
npm run format:check    # Check code formatting
```

## Project Structure

```
src/
├── components/         # React components
├── hooks/             # Custom hooks (usePresidio)
├── api/               # API client (presidioClient)
├── types/             # TypeScript types
├── utils/             # Helper functions
├── App.tsx            # Main component
├── main.tsx           # Entry point
└── index.css          # Global styles
```

## Component Patterns

### Functional Component with Props

```tsx
import React from 'react'

interface MyComponentProps {
  title: string
  onClick?: () => void
}

export const MyComponent: React.FC<MyComponentProps> = ({ title, onClick }) => {
  return (
    <div className="p-4 bg-white rounded-lg" onClick={onClick}>
      <h2 className="text-lg font-semibold">{title}</h2>
    </div>
  )
}
```

### With State

```tsx
import { useState } from 'react'

export const Counter: React.FC = () => {
  const [count, setCount] = useState(0)

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  )
}
```

## Hook Usage

### usePresidio Hook

```tsx
const {
  text,
  entities,
  anonymizedText,
  analyze,
  anonymize,
  reset
} = usePresidio()

// Analyze text
await analyze()

// Anonymize with operators
await anonymize({
  PERSON: 'mask',
  CCCD: 'replace'
})

// Reset state
reset()
```

### useEffect Hook

```tsx
import { useEffect } from 'react'

useEffect(() => {
  // Side effect code
  console.log('Component mounted')

  return () => {
    // Cleanup code
    console.log('Component unmounting')
  }
}, []) // Dependency array
```

## API Client Usage

```typescript
import apiClient from '@api/presidioClient'

// Analyze
const result = await apiClient.analyze({
  text: 'Your text here',
  language: 'vi'
})

// Anonymize
const result = await apiClient.anonymize({
  text: 'Your text here',
  operators: { PERSON: 'mask' }
})

// Get config
const config = await apiClient.getConfig()

// Health check
const health = await apiClient.health()
```

## TailwindCSS Classes

### Common Utilities

```tsx
// Spacing
<div className="p-4 m-2 mt-8 mb-4">
  p-4: padding 1rem (16px)
  m-2: margin 0.5rem (8px)
  mt-8: margin-top 2rem
</div>

// Colors
<div className="bg-primary-500 text-primary-900">
  Background and text colors
</div>

// Flexbox
<div className="flex items-center justify-between gap-4">
  Flex layout with alignment
</div>

// Grid
<div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
  Responsive grid layout
</div>

// Responsive
<div className="text-base md:text-lg lg:text-xl">
  Responsive text sizes
</div>

// States
<button className="hover:bg-primary-600 disabled:bg-gray-300">
  Hover and disabled states
</button>

// Transitions
<div className="transition-colors duration-300">
  Smooth color transitions
</div>
```

## Typing Patterns

### Define Props Type

```typescript
interface MyComponentProps {
  title: string
  count: number
  items?: string[]
  onClick: (id: number) => void
  children?: React.ReactNode
}
```

### Define API Response

```typescript
interface ApiResponse {
  status: string
  data: Entity[]
  error?: string
}
```

### Define Hook Return

```typescript
interface UseMyHookResult {
  value: string
  setValue: (v: string) => void
  loading: boolean
|
}

function useMyHook(): UseMyHookResult {
  // ...
}
```

## Debugging

### Console Logging

```tsx
// Log component props
console.log('Props:', props)

// Log state changes
useEffect(() => {
  console.log('State changed:', text)
}, [text])

// Log errors
try {
  await analyze()
} catch (error) {
  console.error('Analysis failed:', error)
}
```

### React DevTools

Extensions for browser:
- React DevTools (Chrome, Firefox)
- Redux DevTools (if using Redux)

### TypeScript Errors

```bash
# Check all errors
npm run type-check

# Show specific type
const myVar: MyType = someValue
```

## Common Tasks

### Add Loading State

```tsx
<button disabled={isLoading}>
  {isLoading ? (
    <><Spinner /> Loading...</>
  ) : (
    <>Click Me</>
  )}
</button>
```

### Show Error Message

```tsx
{error && (
  <Alert
    type="error"
    message={error}
    onClose={() => setError(null)}
  />
)}
```

### Display List

```tsx
<ul className="space-y-2">
  {items.map((item, idx) => (
    <li key={idx} className="p-2 bg-gray-50 rounded">
      {item.name}
    </li>
  ))}
</ul>
```

### Conditional Rendering

```tsx
{isVisible && <Component />}
{data ? <DataView /> : <LoadingView />}
{error && <ErrorView error={error} />}
```

### Form Input

```tsx
const [input, setInput] = useState('')

<input
  value={input}
  onChange={(e) => setInput(e.target.value)}
  placeholder="Enter text..."
  className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
/>
```

## File Naming

- Components: PascalCase (e.g., `MyComponent.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `usePresidio.ts`)
- Utils/API: camelCase (e.g., `helpers.ts`)
- Types: index.ts in types folder
- Styles: global in `index.css`

## Import Paths

Use path aliases from `tsconfig.json`:

```tsx
// ✅ Good
import { MyComponent } from '@components/index'
import { usePresidio } from '@hooks/index'
import apiClient from '@api/presidioClient'
import { Entity } from '@types/index'
import { formatTime } from '@utils/helpers'

// ❌ Avoid
import { MyComponent } from '../../../components/MyComponent'
import { usePresidio } from '../hooks/usePresidio'
```

## Environment Variables

Access in code:

```typescript
// Only VITE_ prefix variables accessible in client
const apiUrl = import.meta.env.VITE_API_URL
const timeout = import.meta.env.VITE_API_TIMEOUT
```

Update `.env`:

```env
VITE_API_URL=http://localhost:8000
VITE_API_TIMEOUT=30000
```

## Performance Tips

### Code Splitting

Components are automatically code-split by Vite.

### Lazy Loading

```tsx
import { lazy, Suspense } from 'react'

const HeavyComponent = lazy(() => import('./HeavyComponent'))

<Suspense fallback={<Loading />}>
  <HeavyComponent />
</Suspense>
```

### Memoization

```tsx
import { memo, useMemo, useCallback } from 'react'

// Memoize component
export const MyComponent = memo(({ prop }) => {
  return <div>{prop}</div>
})

// Memoize value
const memoizedValue = useMemo(() => {
  return expensiveCalculation(value)
}, [value])

// Memoize callback
const memoizedCallback = useCallback(() => {
  handleClick()
}, [])
```

## Useful Extensions

VS Code extensions to install:

- **ES7+ React/Redux/React-Native snippets**
- **Tailwind CSS IntelliSense**
- **TypeScript Vue Plugin**
- **Prettier - Code formatter**
- **ESLint**
- **Thunder Client** (API testing)

## Resources

- [React Hooks](https://react.dev/reference/react)
- [TailwindCSS Utilities](https://tailwindcss.com/docs/utility-first)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Docs](https://vitejs.dev/guide/)
- [MDN Web Docs](https://developer.mozilla.org/)

---

**Save this guide for quick reference!** 📖
