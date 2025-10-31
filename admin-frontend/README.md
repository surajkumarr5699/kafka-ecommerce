# Admin Frontend - E-Commerce Platform

Admin dashboard for managing the e-commerce platform.

## Features

- **Dashboard**: Overview of platform statistics and metrics
- **Inventory Management**: Add, edit, and delete products
- **Order Management**: View and manage customer orders
- **Real-time Updates**: Live order and inventory tracking

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **UI Components**: Shared `@kafka-ecommerce/ui-components` package
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: Sonner

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Backend services running (order-service, stock-service)
- Shared UI components package installed

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

The admin portal will be available at [http://localhost:3001](http://localhost:3001)

### Default Credentials

```
Email: admin@gmail.com
Password: admin2025
```

## Project Structure

```
admin-frontend/
├── app/                    # Next.js app directory
│   ├── login/             # Admin login page
│   ├── dashboard/         # Dashboard (to be added)
│   ├── inventory/         # Inventory management (to be added)
│   ├── orders/            # Order management (to be added)
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── lib/                   # Utilities and API clients
│   └── api/              # API service modules
│       ├── base.ts       # Base API configuration
│       ├── orderService.ts
│       ├── stockService.ts
│       └── index.ts
├── store/                 # Zustand stores
│   └── authStore.ts      # Authentication state
├── types/                 # TypeScript type definitions
│   └── index.ts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.mjs
```

## Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_ORDER_SERVICE_URL=http://localhost:3001
NEXT_PUBLIC_STOCK_SERVICE_URL=http://localhost:3003
```

## Available Scripts

- `npm run dev` - Start development server on port 3001
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Shared Components

This application uses the `@kafka-ecommerce/ui-components` package for UI components:

```typescript
import { Button, Card, Input, Badge, toast } from '@kafka-ecommerce/ui-components';
```

Available components:
- Button
- Card (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
- Input
- Badge
- LoadingSpinner
- Toaster

Utilities:
- `cn()` - Class name utility
- `formatCurrency()` - Format as Indian Rupee
- `formatDate()` - Format dates
- `getOrderStatusColor()` - Get status badge colors
- `toast` - Toast notifications

## API Services

### Order Service
- `orderApi.getAllOrders()` - Get all orders
- `orderApi.getOrderById(id)` - Get order details
- `orderApi.updateOrderStatus(id, status)` - Update order status
- `orderApi.cancelOrder(id)` - Cancel an order

### Stock Service
- `stockApi.getAllInventory()` - Get all inventory items
- `stockApi.getInventoryByProductId(id)` - Get product inventory
- `stockApi.createInventory(data)` - Create new product
- `stockApi.updateInventory(id, data)` - Update product
- `stockApi.deleteInventory(id)` - Delete product

## Development

### Adding New Pages

1. Create a new directory in `app/`
2. Add a `page.tsx` file
3. Import shared components from `@kafka-ecommerce/ui-components`
4. Use the auth store for authentication

Example:
```typescript
'use client';

import { useAuthStore } from '@/store/authStore';
import { Button } from '@kafka-ecommerce/ui-components';

export default function MyPage() {
  const { user } = useAuthStore();
  
  return (
    <div>
      <h1>Hello {user?.name}</h1>
    </div>
  );
}
```

## Deployment

### Build for Production

```bash
npm run build
npm start
```

### Docker (Coming Soon)

```bash
docker build -t admin-frontend .
docker run -p 3001:3001 admin-frontend
```

## Troubleshooting

### Module Not Found Errors

If you see "Cannot find module '@kafka-ecommerce/ui-components'":
1. Ensure the shared package is installed: `npm install`
2. Check that `package.json` has the correct file path
3. Try deleting `node_modules` and reinstalling

### Port Already in Use

If port 3001 is already in use:
1. Change the port in `package.json` scripts
2. Or kill the process using port 3001

### API Connection Issues

1. Verify backend services are running
2. Check environment variables in `.env.local`
3. Ensure CORS is configured on backend services

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT
