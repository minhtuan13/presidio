# Presidio Vietnamese Data Filter - Frontend

A modern, responsive React + TypeScript frontend for the Presidio Vietnamese Data Filter API.

## 🎨 Features

- **Clean, Minimal UI** - Admin dashboard-style design
- **Real-time Analysis** - Detect sensitive entities instantly
- **Multiple Operators** - mask, replace, hash, redact
- **Entity Highlighting** - Visual highlighting of detected entities
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Dark Mode Ready** - TailwindCSS for easy theming
- **Type Safe** - Full TypeScript support
- **Fast** - Built with Vite for lightning-fast development

## ⚡ Quick Start

### Prerequisites

- Node.js 16+ and npm/yarn
- Presidio backend running on `http://localhost:8000`

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── Header.tsx      # App header
│   │   ├── Footer.tsx      # App footer
│   │   ├── TextInput.tsx   # Text input area
│   │   ├── EntityStats.tsx # Entity statistics
│   │   ├── ResultViewer.tsx # Result display
│   │   ├── Alert.tsx       # Alert messages
│   │   └── index.ts        # Components export
│   ├── hooks/              # Custom React hooks
│   │   ├── usePresidio.ts # Main API hook
│   │   └── index.ts        # Hooks export
│   ├── api/                # API client
│   │   └── presidioClient.ts # Axios client
│   ├── types/              # TypeScript types
│   │   └── index.ts        # Type definitions
│   ├── utils/              # Helper functions
│   │   └── helpers.ts      # Utility functions
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
│
├── package.json            # Dependencies
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript config
├── tailwind.config.ts     # TailwindCSS config
├── postcss.config.cjs     # PostCSS config
├── index.html             # HTML template
├── .env.example           # Example env variables
└── README.md              # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# API Configuration
VITE_API_URL=http://localhost:8000
VITE_API_TIMEOUT=30000

# App Configuration
VITE_APP_NAME=Presidio Vietnamese Data Filter
VITE_APP_VERSION=1.0.0
```

### API Configuration

The app uses environment variables for API connection:

- `VITE_API_URL` - Base URL for Presidio API (default: `http://localhost:8000`)
- `VITE_API_TIMEOUT` - Request timeout in ms (default: `30000`)

## 🎯 Main Components

### TextInput Component

Handles user input with operator selection and action buttons.

```tsx
<TextInput
  value={text}
  onChange={setText}
  onAnalyze={handleAnalyze}
  onAnonymize={handleAnonymize}
  isAnalyzing={isAnalyzing}
  isAnonymizing={isAnonymizing}
  selectedOperator={selectedOperator}
  onOperatorChange={setSelectedOperator}
/>
```

### EntityStats Component

Displays statistics about detected entities.

```tsx
<EntityStats
  entities={entities}
  processingTime={processingTime}
/>
```

### ResultViewer Component

Shows analysis or anonymization results with highlighting.

```tsx
<ResultViewer
  title="Analysis Results"
  text={text}
  entities={entities}
  showEntityHighlight={true}
/>
```

### Alert Component

Displays error, success, warning, and info messages.

```tsx
<Alert
  type="error"
  title="Error Title"
  message="Error message"
  onClose={() => {}}
/>
```

## 🪝 Custom Hooks

### usePresidio Hook

Main hook for API operations:

```tsx
const {
  text,
  entities,
  isAnalyzing,
  analysisError,
  anonymizedText,
  entitiesAnonymized,
  isAnonymizing,
  anonymizationError,
  config,
  isLoadingConfig,
  configError,
  setText,
  analyze,
  anonymize,
  reset,
  fetchConfig
} = usePresidio()
```

## 🔌 API Client

### PresidioClient

Handles all HTTP communication:

```typescript
import apiClient from '@api/presidioClient'

// Analyze text
const response = await apiClient.analyze({ text: 'Your text here' })

// Anonymize text
const response = await apiClient.anonymize({
  text: 'Your text here',
  operators: { PERSON: 'mask', CCCD: 'replace' }
})

// Get configuration
const config = await apiClient.getConfig()

// Check health
const health = await apiClient.health()
```

## 🎨 Styling

The project uses **TailwindCSS** for styling with custom color scheme:

- Primary colors: `primary-50` to `primary-900`
- Custom animations
- Responsive design utilities

### Customizing Colors

Edit `tailwind.config.ts`:

```typescript
theme: {
  extend: {
    colors: {
      primary: {
        // Custom primary color scheme
      }
    }
  }
}
```

## 🔄 Supported Entity Types

- `PERSON` - Person names
- `CCCD` - Citizen ID (12 digits)
- `CMND` - National ID (9 digits)
- `PHONE_NUMBER` - Vietnamese phone numbers
- `EMAIL_ADDRESS` - Email addresses
- `LEGAL_CASE_ID` - Legal case IDs

## 📊 Anonymization Operators

1. **mask** - Replace with asterisks (*****)**
2. **replace** - Replace with `[ENTITY_TYPE]`
3. **hash** - Replace with SHA256 hash
4. **redact** - Remove entirely

## 🔐 Security Considerations

- API requests include timeout handling
- Error messages sanitized
- No sensitive data stored in localStorage
- CORS configured for development proxy
- Environment variables used for API configuration

## 📱 Responsive Design

The app is fully responsive:

- **Mobile** - Single column layout
- **Tablet** - 2-column layout
- **Desktop** - 3-column layout with sidebar

## ⚙️ Available Scripts

```bash
# Development server with hot reload
npm run dev

# TypeScript type checking
npm run type-check

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Format code
npm run format

# Check formatting
npm run format:check
```

## 🛠️ Development

### Adding a New Component

1. Create file in `src/components/NewComponent.tsx`
2. Export from `src/components/index.ts`
3. Use in `App.tsx`

### Adding a New Hook

1. Create file in `src/hooks/useNewHook.ts`
2. Export from `src/hooks/index.ts`
3. Use in components with `const { ... } = useNewHook()`

### Adding API Endpoints

1. Add method to `PresidioClient` class
2. Update types in `src/types/index.ts`
3. Use in hooks or components

## 📦 Dependencies

### Core
- **react** - UI library
- **react-dom** - DOM rendering

### HTTP
- **axios** - HTTP client

### Styling
- **tailwindcss** - Utility-first CSS
- **postcss** - CSS processing
- **autoprefixer** - Vendor prefixes

### Development
- **typescript** - Type safety
- **vite** - Build tool
- **@vitejs/plugin-react** - React support

## 🚀 Deployment

### Docker

```bash
# Build Docker image
docker build -f Dockerfile .

# Run container
docker run -p 5173:5173 <image-id>
```

### Static Hosting (Netlify, Vercel, GitHub Pages)

```bash
# Build static files
npm run build

# Deploy dist/ folder
```

### Development Server

```bash
npm run dev
```

## 🐛 Troubleshooting

### API Connection Error

**Problem:** "Failed to connect to API"

**Solution:**
- Ensure backend is running on `http://localhost:8000`
- Check `VITE_API_URL` in `.env`
- Verify CORS settings in backend

### Port Already in Use

**Problem:** "Port 5173 already in use"

**Solution:**
- Change port: `npm run dev -- --port 5174`
- Or kill process using port 5173

### TypeScript Errors

**Problem:** Type errors in development

**Solution:**
- Run `npm run type-check`
- Check types in `src/types/index.ts`
- Update type definitions as needed

## 📚 Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [Axios Documentation](https://axios-http.com)

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/improvement`)
3. Make changes with proper TypeScript types
4. Test thoroughly
5. Commit and push
6. Create Pull Request

## 📞 Support

- API Documentation: http://localhost:8000/docs
- Check Presidio backend README for API reference
- Review examples in `src/components/` for usage patterns

---

**Status:** Production Ready ✅
**Version:** 1.0.0
**Last Updated:** 2024-01-15
