# E-Commerce Frontend

Modern Next.js frontend for the e-commerce microservices platform with admin panel and user interface.

## Features

### User Features
- **Product Browsing**: View all available products with real-time inventory
- **Shopping Cart**: Add/remove items, update quantities
- **Checkout**: Place orders with automatic inventory reservation
- **Order Tracking**: View order history and current status
- **Order Management**: Cancel pending orders

### Admin Features
- **Dashboard**: Overview of revenue, orders, and inventory
- **Inventory Management**: Add, edit, delete products
- **Order Management**: View all orders and update status
- **Low Stock Alerts**: Monitor products running low on inventory

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **UI Components**: Custom components with Lucide icons
- **Notifications**: Sonner

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend services running (order-service, stock-service)

### Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Update .env.local with your backend URLs
NEXT_PUBLIC_ORDER_SERVICE_URL=http://localhost:3001
NEXT_PUBLIC_STOCK_SERVICE_URL=http://localhost:3003
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Docker

```bash
# Build Docker image
docker build -t ecommerce-frontend .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_ORDER_SERVICE_URL=http://order-service:3001 \
  -e NEXT_PUBLIC_STOCK_SERVICE_URL=http://stock-service:3003 \
  ecommerce-frontend
```

## Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js app router pages
│   │   ├── page.tsx           # Home page
│   │   ├── login/             # User login
│   │   ├── register/          # User registration
│   │   ├── shop/              # Product listing
│   │   ├── cart/              # Shopping cart
│   │   ├── orders/            # User orders
│   │   └── admin/             # Admin panel
│   │       ├── login/         # Admin login
│   │       ├── dashboard/     # Admin dashboard
│   │       ├── inventory/     # Inventory management
│   │       └── orders/        # Order management
│   ├── components/
│   │   └── ui/                # Reusable UI components
│   ├── lib/
│   │   ├── api.ts             # API client
│   │   └── utils.ts           # Utility functions
│   ├── store/
│   │   ├── authStore.ts       # Authentication state
│   │   └── cartStore.ts       # Shopping cart state
│   └── types/
│       └── index.ts           # TypeScript types
├── public/                     # Static assets
├── Dockerfile                  # Docker configuration
└── package.json               # Dependencies
```

## Usage

### User Flow

1. **Register/Login**: Create an account or login
2. **Browse Products**: View available products in the shop
3. **Add to Cart**: Select products and quantities
4. **Checkout**: Place order (inventory automatically reserved)
5. **Track Orders**: View order status and history
6. **Cancel Orders**: Cancel pending orders if needed

### Admin Flow

1. **Admin Login**: Login with admin credentials
2. **Dashboard**: View overview of business metrics
3. **Manage Inventory**: Add/edit/delete products
4. **Manage Orders**: View all orders and update status
5. **Monitor Stock**: Check low stock alerts

## API Integration

The frontend communicates with two backend services:

- **Order Service** (port 3001): Order management
- **Stock Service** (port 3003): Inventory management

### Mock Authentication

The current implementation uses mock authentication. In production:
- Replace with real authentication service
- Add JWT token management
- Implement secure session handling

## Environment Variables

```env
NEXT_PUBLIC_ORDER_SERVICE_URL=http://localhost:3001
NEXT_PUBLIC_STOCK_SERVICE_URL=http://localhost:3003
```

## Development Notes

- All state is persisted in localStorage (auth, cart)
- TypeScript errors will resolve after running `npm install`
- The app uses Next.js App Router (not Pages Router)
- Tailwind CSS is configured for modern UI

## License

MIT
