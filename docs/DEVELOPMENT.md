# Development Guide

Guide for developers contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork
3. Install dependencies: `npm install`
4. Build: `npm run build`
5. Start infrastructure: `docker-compose up -d`
6. Start services: `npm run dev`

## Project Structure

```
kafka-ecommerce/
├── packages/
│   └── common/              # Shared code
│       ├── src/
│       │   ├── types/       # TypeScript types
│       │   ├── utils/       # Utility functions
│       │   └── kafka/       # Kafka wrappers
│       └── package.json
├── services/
│   ├── order-service/
│   │   ├── src/
│   │   │   ├── models/      # MongoDB models
│   │   │   ├── repositories/# Data access
│   │   │   ├── services/    # Business logic
│   │   │   ├── controllers/ # HTTP handlers
│   │   │   ├── routes/      # Express routes
│   │   │   └── index.ts     # Entry point
│   │   └── package.json
│   ├── payment-service/     # Similar structure
│   ├── stock-service/       # Similar structure
│   └── notification-service/# Similar structure
├── docs/                    # Documentation
├── docker-compose.yml       # Infrastructure
└── package.json            # Workspace config
```

## Development Workflow

### 1. Create Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Changes

Edit code in the appropriate service.

### 3. Build

```bash
# Build all services
npm run build

# Build specific service
npm run build --workspace=@ecommerce/order-service
```

### 4. Test

```bash
# Run tests
npm test

# Run specific service tests
npm test --workspace=@ecommerce/order-service
```

### 5. Commit

```bash
git add .
git commit -m "feat: add new feature"
```

Use conventional commits:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `refactor:` - Code refactoring
- `test:` - Tests
- `chore:` - Maintenance

### 6. Push and Create PR

```bash
git push origin feature/your-feature-name
```

## Coding Standards

### TypeScript

- Use TypeScript strict mode
- Define interfaces for all data structures
- Use async/await (not callbacks)
- Handle errors properly

### Naming Conventions

- **Files**: kebab-case (`order.service.ts`)
- **Classes**: PascalCase (`OrderService`)
- **Functions**: camelCase (`createOrder`)
- **Constants**: UPPER_SNAKE_CASE (`KAFKA_TOPICS`)

### Code Style

- Use ESLint and Prettier
- 2 spaces indentation
- Single quotes for strings
- Semicolons required

## Adding New Features

### Adding a New Endpoint

1. Define route in `routes/`
2. Create controller in `controllers/`
3. Add business logic in `services/`
4. Update repository if needed
5. Add tests

### Adding a New Event

1. Define event type in `common/src/types/`
2. Publish event in producer service
3. Handle event in consumer service
4. Update documentation

### Adding a New Service

1. Create service directory
2. Copy structure from existing service
3. Update `package.json` workspace
4. Add to `docker-compose.yml` if needed
5. Update documentation

## Testing

### Unit Tests

```bash
npm test
```

### Integration Tests

```bash
npm run test:integration
```

### Manual Testing

Use Postman or curl to test endpoints.

## Debugging

### VS Code

Add to `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Order Service",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "cwd": "${workspaceFolder}/services/order-service",
      "console": "integratedTerminal"
    }
  ]
}
```

### Logs

Services use Pino for logging:

```typescript
logger.info('Message', { data });
logger.error('Error', { error });
logger.debug('Debug info', { details });
```

## Common Tasks

### Add New MongoDB Model

1. Create model in `models/`
2. Create repository in `repositories/`
3. Use in service

### Add New Kafka Event

1. Define in `common/src/types/events.ts`
2. Publish in producer
3. Consume in consumer

### Update Dependencies

```bash
npm update
npm audit fix
```

## Troubleshooting

### Build Errors

```bash
rm -rf node_modules dist
npm install
npm run build
```

### MongoDB Issues

```bash
docker-compose restart mongodb
```

### Kafka Issues

```bash
docker-compose restart zookeeper kafka
```

## Best Practices

- Write tests for new features
- Update documentation
- Follow coding standards
- Use meaningful commit messages
- Keep PRs small and focused
- Review your own code before submitting

## Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Kafka Documentation](https://kafka.apache.org/documentation/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
