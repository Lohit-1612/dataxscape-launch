# System Architecture

DataXscape 2K27 is structured as a TypeScript monorepo with:
- `apps/web`: Main React 18 + Vite 6 application and Vercel serverless API handlers.
- `apps/admin`: Future standalone admin portal workspace.
- `packages/shared`: Shared TypeScript contracts, constants, schemas, and utilities.
- `packages/ui`: Reusable design system primitives.
- `packages/config` & `packages/testing`: Shared tooling configurations and test fixtures.
