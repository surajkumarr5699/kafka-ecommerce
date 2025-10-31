# Monorepo Setup Guide

## Overview

This guide explains the new monorepo structure with separate frontend applications for users and admins, plus a shared UI components package.

## Project Structure

```
kafka-ecommerce/
├── frontend/                    # User-facing application
├── admin-frontend/              # Admin application (to be created)
├── packages/
│   ├── ui-components/          # Shared UI components
│   │   ├── src/
│   │   │   ├── components/     # Button, Card, Input, Badge, LoadingSpinner
│   │   │   ├── lib/            # utils.ts, toast.ts
│   │   │   └── index.ts        # Main export file
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── common/                 # Existing shared types/utilities
└── services/                    # Backend microservices
```

## Setup Instructions

### 1. Install Dependencies for UI Components Package

```bash
cd packages/ui-components
npm install
```

### 2. Create Admin Frontend Application

```bash
cd ../../
npx create-next-app@latest admin-frontend --typescript --tailwind --app --no-src-dir
```

When prompted:
- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- `src/` directory: No
- App Router: Yes
- Import alias: Yes (@/*)

### 3. Link Shared UI Components

#### In `admin-frontend/package.json`, add:
```json
{
  "dependencies": {
    "@kafka-ecommerce/ui-components": "file:../packages/ui-components",
    // ... other dependencies
  }
}
```

#### In `frontend/package.json`, add:
```json
{
  "dependencies": {
    "@kafka-ecommerce/ui-components": "file:../packages/ui-components",
    // ... other dependencies
  }
}
```

### 4. Install Dependencies

```bash
# In admin-frontend
cd admin-frontend
npm install

# In frontend
cd ../frontend
npm install
```

## Usage

### Importing Shared Components

```typescript
// Instead of:
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/lib/toast';

// Use:
import { Button, Card, toast, Toaster } from '@kafka-ecommerce/ui-components';
```

### Available Components

- **Button**: Customizable button with variants (default, destructive, outline, secondary, ghost, link)
- **Card**: Card components (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
- **Input**: Form input component
- **Badge**: Badge component with variants
- **LoadingSpinner**: Loading spinner with customizable size
- **Toaster**: Toast notification system (from sonner)

### Available Utilities

- **cn()**: Utility for merging Tailwind classes
- **formatCurrency()**: Format numbers as Indian Rupee
- **formatDate()**: Format dates in a readable format
- **getOrderStatusColor()**: Get Tailwind classes for order status badges
- **toast**: Toast notification functions (success, error, info, warning, loading)

## Development Workflow

### 1. Making Changes to Shared Components

```bash
cd packages/ui-components
# Make your changes
npm run build  # If you add a build script
```

### 2. Running Applications

```bash
# User Frontend
cd frontend
npm run dev  # Runs on http://localhost:3000

# Admin Frontend
cd admin-frontend
npm run dev  # Runs on http://localhost:3001 (or another port)
```

## Migration Steps

### For Existing Frontend (User App)

1. Update imports from local components to shared package
2. Remove local UI component files after verification
3. Test all pages to ensure components work correctly

### For New Admin Frontend

1. Copy admin pages from `frontend/src/app/admin/*` to `admin-frontend/app/*`
2. Update imports to use shared components
3. Copy necessary stores, types, and API utilities
4. Update authentication logic for admin-specific flows

## Benefits

1. **Code Reusability**: UI components are shared between user and admin apps
2. **Consistency**: Same look and feel across both applications
3. **Maintainability**: Update components in one place
4. **Separation of Concerns**: Clear boundary between user and admin functionality
5. **Independent Deployment**: Deploy user and admin apps separately
6. **Better Performance**: Smaller bundle sizes for each app

## Next Steps

1. Install dependencies for ui-components package
2. Create admin-frontend application
3. Migrate admin pages to admin-frontend
4. Update imports in both applications
5. Test thoroughly
6. Update deployment configurations

## Troubleshooting

### Module Not Found Errors

If you see "Cannot find module '@kafka-ecommerce/ui-components'":
1. Ensure you've run `npm install` in both frontend applications
2. Check that the package.json has the correct file path
3. Try deleting node_modules and package-lock.json, then reinstall

### TypeScript Errors

If you see TypeScript errors in the shared package:
1. Ensure all dependencies are installed in ui-components
2. Check that tsconfig.json is properly configured
3. Restart your TypeScript server in VS Code

### Styling Issues

If Tailwind classes aren't working:
1. Ensure Tailwind is configured in both applications
2. Check that the shared components are using the correct class names
3. Verify that the Tailwind config includes the shared package path

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Sonner Toast Documentation](https://sonner.emilkowal.ski/)
