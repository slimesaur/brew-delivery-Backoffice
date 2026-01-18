# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## About This Project

This is a **backoffice application** for a restaurant/food delivery management system. It handles:
- **Order management**: Accept and process orders from multiple sources (system, iFood, 99, Keeta, etc.)
- **Product catalog**: Manage product templates, variants, and categories
- **User management**: Customers, employees, and admin accounts
- **Store configuration**: Multi-tenant store management, storefronts, and integrations
- **Promotional tools**: Banners, coupons, and marketing materials
- **Real-time updates**: WebSocket integration for live order notifications

## Development Commands

This project uses Yarn as the package manager (`yarn@3.8.3`).

```bash
yarn dev          # Start development server at http://localhost:5173
yarn build        # Build for production (TypeScript check + Vite build)
yarn serve        # Preview production build
yarn lint         # Run ESLint (max 0 warnings enforced)
yarn typecheck    # Run TypeScript type checking
yarn format       # Run Prettier formatting
yarn test         # Run Vitest tests
yarn test:ui      # Run Vitest with UI interface
```

**Always run `yarn lint` and `yarn typecheck` before committing.**

## Code Standards

### Commit Convention

Use conventional commits with the following prefixes:
- `feat:` - New features
- `fix:` - Bug fixes
- `chore:` - Maintenance tasks, dependencies
- `style:` - Formatting, styling (no logic changes)
- `refactor:` - Code restructuring without behavior change
- `docs:` - Documentation updates
- `test:` - Test additions or modifications
- `perf:` - Performance improvements

### Clean Code Rules

1. **No code duplication** - Extract reusable logic into utils, hooks, or components
2. **No comments in code** - Code must be self-explanatory through clear naming and structure
3. **All API calls go in `src/services/`** - Never make HTTP requests directly from components
4. **Single responsibility** - Each function, component, and class should do one thing well

## Architecture Overview

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS 3 + HeroUI components
- **State Management**: React Context API
- **HTTP Client**: Custom API abstraction over Axios
- **Real-time**: Socket.IO client
- **Form Handling**: Custom useForm hook with Zod validation
- **Testing**: Vitest + Testing Library

### Project Structure

```
src/
├── pages/           # Route components (private/ and public/)
├── services/api/    # API layer - ALL server calls go here
│   ├── api.ts       # Abstract base class
│   ├── pagination.ts # Paginated list base class
│   ├── auth.ts      # Auth singleton with token management
│   ├── websocket.ts # WebSocket service
│   └── routers/     # Domain-specific API implementations
├── context/         # Global state providers
├── components/      # Reusable UI components by type
├── hooks/           # Custom React hooks
├── dtos/            # TypeScript interfaces and Zod schemas
├── utils/           # Pure utility functions
├── errors/          # Custom error classes
└── routes/          # React Router configuration
```

### API Layer Pattern

All API calls extend the abstract `Api` base class:

```typescript
// src/services/api/routers/example/get-example.ts
export class GetExample extends Api<RequestData, ResponseData, ErrorData> {
  protected schema = exampleSchema  // Zod validation
  protected mount(data: RequestData) {
    return { uri: '/example', params: data }
  }
}
```

For paginated lists, extend `Pagination`:

```typescript
export class GetItems extends Pagination<Item, Filter, Sort> {
  protected schema = itemsSchema
  protected mount(params) {
    return { ...params, uri: '/items' }
  }
}
```

### State Management

Context providers hierarchy in `src/context/`:
```
ThemeProvider → NotifyProvider → AuthProvider → DataProvider
```

Key hooks:
- `useAuth()` - Authentication state and methods
- `useData()` - Orders, company data, real-time updates
- `useNotify()` - Toast notifications
- `useForm()` - Form state with Zod validation
- `useServiceList()` - Paginated list management

### Error Handling

- Custom error classes in `src/errors/` extend `AppError`
- Either pattern for functional error handling
- API errors parsed in `api-errors.ts`

```typescript
const result = await service.execute()
if (result.isLeft()) {
  // Handle error
} else {
  // Use result.value
}
```

### Key Integrations

- **iFood**: Order integration via dedicated widget and API
- **Bling ERP**: Inventory and invoice integration
- **Socket.IO**: Real-time order updates with debounced batching
- **Leaflet**: Map integration for delivery management
