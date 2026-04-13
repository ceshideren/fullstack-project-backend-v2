# Architecture Decision Record (ADR)

## 1. Title
Migrate from MVC to DDD (Domain-Driven Design) Architecture for backend-v2

## 2. Status
Accepted

## 3. Context
The existing backend (`backend`) is a standard Express+Prisma project without strict layering. As the business logic grows, it is becoming difficult to maintain and test. We need a more scalable and maintainable enterprise-level architecture without changing the technology stack.

## 4. Decision
We decided to adopt a 4-layer Domain-Driven Design (DDD) architecture for the new `backend-v2` project:
- **API Layer**: Handles HTTP requests, input validation, routing, and middlewares (e.g., Express controllers, routes).
- **Application Layer**: Contains application services and DTOs. Orchestrates domain objects to perform business use cases.
- **Domain Layer**: Contains aggregate roots, entities, value objects, domain events, and repository interfaces. Contains pure business logic, zero infrastructure dependencies.
- **Infrastructure Layer**: Implements repository interfaces, database access (Prisma), logging (Winston), config, etc.

## 5. Consequences
### Positive:
- Clear separation of concerns.
- Domain logic is isolated and easily testable (unit tests run fast without DB).
- High flexibility to swap infrastructure components (e.g., ORM, logger).
- Enforces strict unidirectional dependencies: API -> Application -> Domain <- Infrastructure.

### Negative:
- More boilerplate code (DTOs, Repository Interfaces).
- Steeper learning curve for developers used to simple MVC.

## 6. Compliance & Constraints
- Keep exact versions of dependencies: Node.js >=18, Prisma 5.22.0, Express 5.2.1.
- Strict ESLint rules blocking bad code.
- Pre-commit hook enforces linting.
- JSON structured logging with traceId.
- Prometheus metrics exposed at `/metrics`.