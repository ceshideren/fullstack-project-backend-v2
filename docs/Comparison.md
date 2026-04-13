# Comparison Checklist: Old vs New Backend

## Overview
This document outlines the exact mapping and improvements from `backend` to `backend-v2`. The technology stack is perfectly aligned with `backend/package.json` to ensure zero risk during migration.

## 1. Technology Versions (100% Match)
- **Node.js**: >= 18.0.0
- **Express**: 5.2.1
- **Prisma**: 5.22.0
- **BcryptJS**: 3.0.3
- **JSONWebToken**: 9.0.3

## 2. Code Quality & Standards
| Feature | Old Project | New Project (`backend-v2`) | Improvement |
|---------|-------------|----------------------------|-------------|
| Architecture | 2-Layer (Routes -> Controllers) | 4-Layer DDD (API -> App -> Domain -> Infra) | Decoupled business logic |
| Testing | No explicit unit tests | Jest tests for Domain, App, Infra, API | >80% Line coverage |
| Linting | Basic ESLint | Strict ESLint (Blocking), Pre-commit hook (Husky) | Enforces quality |
| Config | `.env` inline | `src/infrastructure/config` abstraction | No hardcoding |

## 3. API & Interfaces
- **Routing Structure**: Both expose RESTful endpoints.
- **Payloads**: The DTO layer ensures consistent JSON payloads.
- **Documentation**: New project includes OpenAPI 3.0 YAML.

## 4. Logging & Observability
| Feature | Old Project | New Project (`backend-v2`) | Improvement |
|---------|-------------|----------------------------|-------------|
| Logging | `console.log` | Winston structured JSON logging | TraceId, UserId, Cost, Result added |
| Metrics | None | Prometheus client at `/metrics` | Exposed P99 Latency, Errors, etc. |
| Dashboard | None | Grafana Dashboard JSON provided | Instant observability |

## 5. Security & Stability
- Global error handling middleware catches and formats all exceptions.
- UUID v4 `traceId` injected into every request and response header for distributed tracing.
- Prisma schema identical, ensuring DB compatibility.