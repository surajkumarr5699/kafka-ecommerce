# @kafka-ecommerce/ui-components

Shared UI components library for the Kafka E-Commerce platform.

## Installation

This package is meant to be used as a local dependency in the monorepo:

```json
{
  "dependencies": {
    "@kafka-ecommerce/ui-components": "file:../packages/ui-components"
  }
}
```

## Components

### Button
A versatile button component with multiple variants and sizes.

```tsx
import { Button } from '@kafka-ecommerce/ui-components';

<Button variant="default" size="lg">Click me</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline" size="sm">Cancel</Button>
```

**Props:**
- `variant`: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
- `size`: 'default' | 'sm' | 'lg' | 'icon'

### Card
Card components for displaying content in a contained format.

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@kafka-ecommerce/ui-components';

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    Content goes here
  </CardContent>
  <CardFooter>
    Footer content
  </CardFooter>
</Card>
```

### Input
Form input component with consistent styling.

```tsx
import { Input } from '@kafka-ecommerce/ui-components';

<Input 
  type="email" 
  placeholder="Enter your email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
```

### Badge
Badge component for displaying status or labels.

```tsx
import { Badge } from '@kafka-ecommerce/ui-components';

<Badge variant="default">New</Badge>
<Badge variant="destructive">Error</Badge>
<Badge variant="secondary">Info</Badge>
```

**Props:**
- `variant`: 'default' | 'secondary' | 'destructive' | 'outline'

### LoadingSpinner
Animated loading spinner.

```tsx
import { LoadingSpinner } from '@kafka-ecommerce/ui-components';

<LoadingSpinner size={24} />
<LoadingSpinner size={48} className="text-primary" />
```

**Props:**
- `size`: number (default: 24)
- `className`: string

### Toaster
Toast notification system powered by Sonner.

```tsx
import { Toaster, toast } from '@kafka-ecommerce/ui-components';

// Add to your root layout
<Toaster position="top-right" richColors />

// Use anywhere in your app
toast.success('Operation successful!');
toast.error('Something went wrong');
toast.info('Information message');
toast.warning('Warning message');
```

## Utilities

### cn()
Utility function for merging Tailwind CSS classes.

```tsx
import { cn } from '@kafka-ecommerce/ui-components';

<div className={cn('base-class', isActive && 'active-class', className)} />
```

### formatCurrency()
Format numbers as Indian Rupee currency.

```tsx
import { formatCurrency } from '@kafka-ecommerce/ui-components';

formatCurrency(1000); // ₹1,000
formatCurrency(1234.56); // ₹1,235
```

### formatDate()
Format dates in a readable format.

```tsx
import { formatDate } from '@kafka-ecommerce/ui-components';

formatDate(new Date()); // "Oct 30, 2025, 07:00 PM"
formatDate('2025-10-30'); // "Oct 30, 2025, 12:00 AM"
```

### getOrderStatusColor()
Get Tailwind CSS classes for order status badges.

```tsx
import { getOrderStatusColor } from '@kafka-ecommerce/ui-components';

getOrderStatusColor('PENDING'); // 'bg-yellow-100 text-yellow-800'
getOrderStatusColor('DELIVERED'); // 'bg-green-100 text-green-800'
```

## Development

### Building
```bash
npm run build
```

### Watching for changes
```bash
npm run dev
```

## Dependencies

- React 18.2+
- lucide-react (for icons)
- sonner (for toasts)
- clsx & tailwind-merge (for className utilities)

## License

MIT
