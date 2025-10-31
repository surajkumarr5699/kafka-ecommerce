# Quick Start Guide - Admin Frontend

## What's Ready

✅ **Shared UI Components Package** - All components extracted and ready
✅ **Admin Frontend Application** - Complete structure created
✅ **All Admin Pages Copied**:
  - Login page
  - Dashboard page
  - Inventory management page
  - Orders management page

## Installation (3 Steps)

### Step 1: Install Admin Frontend Dependencies

```bash
cd admin-frontend
npm install
```

This will install:
- Next.js, React, TypeScript
- Shared UI components package
- All necessary dependencies

### Step 2: Create Environment File

Create `admin-frontend/.env.local`:

```env
NEXT_PUBLIC_ORDER_SERVICE_URL=http://localhost:3001
NEXT_PUBLIC_STOCK_SERVICE_URL=http://localhost:3003
```

### Step 3: Start the Application

```bash
# Make sure backend services are running first
cd ..
docker-compose up -d

# Then start admin frontend
cd admin-frontend
npm run dev
```

Admin portal will be available at: **http://localhost:3001**

## Login Credentials

```
Email: admin@gmail.com
Password: admin2025
```

## Running Both Applications

```bash
# Terminal 1: Backend Services
docker-compose up

# Terminal 2: User Frontend
cd frontend
npm run dev
# Runs on http://localhost:3000

# Terminal 3: Admin Frontend
cd admin-frontend
npm run dev
# Runs on http://localhost:3001
```

## What's Included

### Pages
- **/** - Home page with admin portal intro
- **/login** - Admin authentication
- **/dashboard** - Overview with stats, recent orders, low stock alerts
- **/inventory** - Product management (add, edit, delete)
- **/orders** - Order management with status updates

### Features
- ✅ Authentication with Zustand
- ✅ Real-time data from backend services
- ✅ Toast notifications
- ✅ Loading states
- ✅ Responsive design
- ✅ Indian Rupee formatting
- ✅ Order status management
- ✅ Inventory CRUD operations

## Troubleshooting

### Port Already in Use
If port 3001 is taken, edit `admin-frontend/package.json`:
```json
"dev": "next dev -p 3002"
```

### Module Not Found
```bash
cd admin-frontend
rm -rf node_modules package-lock.json
npm install
```

### Backend Connection Issues
1. Verify services are running: `docker-compose ps`
2. Check URLs in `.env.local`
3. Test endpoints: `curl http://localhost:3001/api/v1/orders`

## Architecture

```
User Frontend (port 3000)
├── Shop
├── Cart
├── Orders
└── User Authentication

Admin Frontend (port 3001)
├── Dashboard
├── Inventory Management
├── Order Management
└── Admin Authentication

Shared Components
├── Button, Card, Input, Badge
├── LoadingSpinner, Toaster
└── Utilities (formatCurrency, etc.)
```

## Next Steps

1. **Install dependencies** (Step 1 above)
2. **Create .env.local** (Step 2 above)
3. **Start the app** (Step 3 above)
4. **Test all features**:
   - Login
   - View dashboard
   - Manage inventory
   - Update order statuses

## Benefits

- 🎯 **Separation**: User and admin apps are completely separate
- 🔄 **Shared Components**: Consistent UI across both apps
- 🚀 **Performance**: Smaller bundle sizes
- 🔒 **Security**: Admin routes in separate application
- 📦 **Maintainability**: Update components in one place

## Documentation

- **Setup Guide**: `ADMIN_FRONTEND_SETUP.md`
- **Monorepo Guide**: `MONOREPO_SETUP_GUIDE.md`
- **Architecture**: `ARCHITECTURE_REFACTOR_SUMMARY.md`
- **UI Components**: `packages/ui-components/README.md`

## Summary

Everything is ready! Just run:

```bash
cd admin-frontend
npm install
npm run dev
```

Then visit http://localhost:3001 and login with admin credentials.

🎉 **You're all set!**
