# Frontend Features Guide

Detailed guide to all frontend features and how to use them.

## 1. Text Input & Analysis

### How It Works

1. User enters Vietnamese text in the textarea
2. Click "Analyze" button
3. Frontend sends POST request to `/analyze` endpoint
4. API returns detected entities with positions and scores
5. Frontend highlights entities in the text
6. Statistics panel shows entity breakdown

### Features

- **Real-time character counter** with progress bar
- **Dynamic operator selection** - choose anonymization method
- **Disabled state during requests** - prevents double submission
- **Clear visual feedback** - loading spinners and status messages
- **Max length validation** - enforces 100,000 character limit

### Code Example

```tsx
<TextInput
  value={text}
  onChange={setText}
  onAnalyze={handleAnalyze}
  isAnalyzing={isAnalyzing}
  selectedOperator={selectedOperator}
  onOperatorChange={setSelectedOperator}
/>
```

## 2. Entity Detection & Highlighting

### Supported Entities

| Entity | Type | Examples |
|--------|------|----------|
| PERSON | Name | Nguyễn Văn A |
| CCCD | ID | 123456789012 |
| CMND | ID | 123456789 |
| PHONE_NUMBER | Phone | 0901234567, +84901234567 |
| EMAIL_ADDRESS | Email | user@example.com |
| LEGAL_CASE_ID | Case | HS-2024-123456 |

### Color Coding

Each entity type has a distinct color:
- **PERSON** - Blue
- **CCCD** - Red
- **CMND** - Orange
- **PHONE_NUMBER** - Green
- **EMAIL_ADDRESS** - Purple
- **LEGAL_CASE_ID** - Pink

### Confidence Scoring

Each detected entity includes a confidence score (0-1):
- **0.9+** - Very confident
- **0.7-0.9** - Confident
- **<0.7** - Lower confidence

### Implementation

```tsx
// src/utils/helpers.ts
export const highlightEntities = (text: string, entities: Entity[]) => {
  // Returns JSX array with highlighted entities
  // Sorts by position to avoid overlaps
  // Uses color utilities for styling
}
```

## 3. Anonymization

### Operators Available

#### 1. Mask (*) - Default

Replaces characters with asterisks:
- Input: `0901234567`
- Output: `**********`

#### 2. Replace ([ENTITY])

Replaces with entity type label:
- Input: `Nguyễn Văn A`
- Output: `[NGƯỜI]`

#### 3. Hash

Replaces with SHA256 hash:
- Input: `123456789012`
- Output: `8f9c8e8d7a6b5c4d3e2f1a0b9c8d7e6f`

#### 4. Redact

Removes entirely:
- Input: `CCCD: 123456789012`
- Output: `CCCD: `

### How to Use

1. Select operator from dropdown
2. Click "Anonymize" button
3. Frontend analyzes text if needed
4. Returns both original and anonymized versions
5. Shows detailed comparison

### Features

- **Single operator for all entities** - Simple UX
- **Automatic analysis** - Analyzes if not already done
- **Side-by-side comparison** - See original and anonymized
- **Entity count** - Shows how many were anonymized
- **Diff statistics** - Original vs anonymized length

## 4. Statistics & Reporting

### Entity Statistics Panel

Shows:
- **Total entities detected**
- **Processing time**
- **Breakdown by type** with visual progress bars
- **Percentage distribution** of each type

### Result Viewer Features

Each result display includes:
- **Formatted text** with optional entity highlighting
- **Character count** with visual indicator
- **Copy to clipboard** button
- **Export as JSON** for further processing

### Data Export

Click "Export" to download JSON:

```json
{
  "text": "Original or anonymized text",
  "entities": [
    {
      "entity": "PERSON",
      "text": "Nguyễn Văn A",
      "start": 6,
      "end": 18,
      "score": 0.95
    }
  ],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

## 5. Error Handling

### Error Types

**Connection Error:**
- Cannot reach API server
- Check `VITE_API_URL` configuration
- Ensure backend is running

**Analysis Error:**
- Invalid text format
- API processing failed
- Text exceeds max length

**Anonymization Error:**
- Invalid operator configuration
- API processing failed
- Unknown entity types

### Error Display

Errors shown in dismissible alerts:
- **Type indicator** - Error, warning, info
- **Clear message** - What went wrong
- **Close button** - Dismiss alert

### Handling in Code

```tsx
{analysisError && activeTab === 'analyze' && (
  <Alert
    type="error"
    title="Analysis Error"
    message={analysisError}
    onClose={() => handleDismissError('analysis')}
  />
)}
```

## 6. UI/UX Features

### Responsive Design

**Mobile (<640px):**
- Single column layout
- Full-width inputs
- Stacked statistics

**Tablet (640px-1024px):**
- 2-column layout
- Side-by-side text areas
- Enhanced spacing

**Desktop (>1024px):**
- 3-column with sidebar
- Floating statistics panel
- Optimal reading width

### Interactive Elements

**Buttons:**
- Primary (Analyze) - Primary-blue
- Secondary (Anonymize) - Emerald-green
- Tertiary (Reset, Copy) - Gray
- Hover states with smooth transitions

**Visual Feedback:**
- Loading spinners during requests
- Disabled states for buttons
- Success/error indicators
- Progress bars for limits

### Accessibility

- Semantic HTML structure
- ARIA labels for icons
- Keyboard navigation support
- Focus indicators
- Color-blind friendly palette

## 7. Performance Optimizations

### Frontend Level

- **Code splitting** - Automatic via Vite
- **Tree shaking** - Unused code removed
- **Lazy loading** - Components load on demand
- **Memoization** - Prevent unnecessary re-renders
- **Debouncing** - Input validation debounced

### API Level

- **Batch operations** - Handle multiple texts
- **Timeouts** - Configurable request timeouts
- **Error retry** - Automatic retry on failure
- **Caching** - Configuration cached on load

### Code Example

```typescript
// Debounce user input
const debouncedAnalyze = debounce(analyze, 300)

// Lazy load component
const HeavyComponent = lazy(() => import('./Heavy'))

// Memoize callback
const memoizedAnalyze = useCallback(async () => {
  await analyze()
}, [text, config])
```

## 8. State Management

### Using usePresidio Hook

Centralized state for API interactions:

```typescript
const {
  // Analysis state
  text,
  entities,
  isAnalyzing,
  analysisError,

  // Anonymization state
  anonymizedText,
  entitiesAnonymized,
  isAnonymizing,
  anonymizationError,

  // Config state
  config,
  isLoadingConfig,
  configError,

  // Methods
  setText,
  analyze,
  anonymize,
  reset,
  fetchConfig
} = usePresidio()
```

### Component-Level State

Button interactions and UI state:

```tsx
const [selectedOperator, setSelectedOperator] = useState<OperatorType>('mask')
const [activeTab, setActiveTab] = useState<'analyze' | 'anonymize'>('analyze')
const [dismissedErrors, setDismissedErrors] = useState<Set<string>>(new Set())
```

## 9. API Integration

### Making Requests

```typescript
// Analyze
const response = await apiClient.analyze({
  text: 'Your text',
  entities: ['PERSON', 'CCCD'],
  language: 'vi',
  score_threshold: 0.5
})

// Anonymize
const response = await apiClient.anonymize({
  text: 'Your text',
  operators: {
    PERSON: 'replace',
    CCCD: 'mask'
  }
})
```

### Response Handling

```typescript
// Success
setEntities(response.entities)
setAnonymizedText(response.anonymized_text)

// Error
catch (error) {
  setAnalysisError(error.message)
}
```

## 10. Customization

### Change Default Operator

```tsx
// In App.tsx
const [selectedOperator, setSelectedOperator] = useState<OperatorType>('hash')
```

### Modify Colors

Edit `tailwind.config.ts`:

```typescript
colors: {
  primary: {
    500: '#your-color-code'
  }
}
```

### Add New Entity Type

1. Update `src/types/index.ts`:
   ```typescript
   type EntityType = 'NEW_ENTITY' | ...
   ```

2. Update `src/utils/helpers.ts`:
   ```typescript
   const colorMap: Record<EntityType, string> = {
     NEW_ENTITY: 'bg-custom-color ...'
   }
   ```

3. Backend and frontend sync entity types

## Summary

The frontend provides a complete solution for:
- ✅ Analyzing Vietnamese text for sensitive entities
- ✅ Visualizing detected entities
- ✅ Anonymizing based on user preference
- ✅ Exporting results
- ✅ Professional UI/UX
- ✅ Full error handling
- ✅ Mobile responsive
- ✅ Type-safe TypeScript

---

**For more technical details, see DEVELOPER_GUIDE.md** 📖
