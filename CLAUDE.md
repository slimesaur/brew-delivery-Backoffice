# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

This project uses Yarn as the package manager (`yarn@3.8.3`).

### Core Development Commands
- `yarn dev` - Start development server (Vite) at http://localhost:5173
- `yarn build` - Build for production (runs TypeScript check + Vite build)
- `yarn serve` - Preview production build
- `yarn lint` - Run ESLint with max 0 warnings
- `yarn typecheck` - Run TypeScript type checking
- `yarn test` - Run Vitest tests
- `yarn test:ui` - Run Vitest with UI interface

### Code Quality
Always run `yarn lint` and `yarn typecheck` before committing changes. The project enforces zero ESLint warnings.

## Architecture Overview

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS 3 + HeroUI components
- **State Management**: React Context API
- **HTTP Client**: Custom API abstraction over Axios
- **Testing**: Vitest + Testing Library
- **Form Handling**: Custom useForm hook with Zod validation

### Project Structure

#### Core Directories
- `src/pages/` - Route components split into `private/` (authenticated) and `public/` (login flows)
- `src/context/` - Global state providers (auth, theme, data, notifications)
- `src/services/api/` - API layer with abstract base class and route-specific implementations
- `src/components/` - Reusable UI components organized by type
- `src/dtos/` - TypeScript interfaces and Zod schemas for data models
- `src/utils/` - Pure utility functions
- `src/hooks/` - Custom React hooks

#### Key Architectural Patterns

**API Layer (`src/services/api/`)**
- Abstract `Api<Data, SuccessResult, ErrorResult>` base class in `api.ts`
- Individual API calls extend this base class (e.g., `routers/orders/get-orders.ts`)
- Built-in Zod validation, error handling, and Either pattern for results
- Singleton `Auth` class handles authentication, token refresh, and request interceptors
- WebSocket service for real-time updates

**Authentication Flow**
- Context-based auth state in `src/context/auth.tsx`
- Automatic token refresh via Axios interceptors
- Route protection via `src/routes/index.tsx` (renders PrivateRoutes vs PublicRoutes)
- Multiple sign-in methods: password and SMS code

**Error Handling**
- Custom error classes in `src/errors/` extending base `AppError`
- Either pattern (`src/utils/either.ts`) for functional error handling
- Centralized API error parsing in `api-errors.ts`

**State Management**
- Multiple context providers: AuthProvider, DataProvider, ThemeProvider, NotifyProvider
- No external state management library - uses React Context + hooks

### Main Features
This appears to be a restaurant/food delivery backoffice system managing:
- **Orders**: Order management, status updates, iFood integration, PDF generation
- **Products**: Product templates and variants with categories
- **Customers**: Customer account management
- **Stores/Companies**: Multi-tenant store management
- **Settings**: User profile and system configuration
- **Real-time**: WebSocket integration for live order updates

### Testing Setup
- Tests use `.test.ts/.test.tsx` extension
- Test files located alongside source files
- Vitest with happy-dom environment
- Setup file at `.vitest/setup`

### Important Notes
- Uses path mapping via `vite-tsconfig-paths` - import from `src/` with relative paths
- Environment variables prefixed with `VITE_` (see `VITE_API_URL` usage)
- HeroUI for component library (successor to NextUI)
- Real-time features via Socket.IO client
- PDF generation with react-to-print
- Maps integration with Leaflet/React-Leaflet