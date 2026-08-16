# CLAUDE.md — AI Engineering & Coding Guidelines

This document provides project-level instructions and conventions for AI assistants working on this Frontend AI Engineering Capstone repository.

---

## 1. Project Context & Technology Stack

- **Purpose**: Capstone project for the Frontend AI Engineering track.
- **Framework & Runtime**: React 18+ with Vite
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS with utility composition (`clsx`, `tailwind-merge`)
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Icons**: Lucide React
- **Architecture**: Modular, component-driven, client-focused frontend architecture with AI integrations.

---

## 2. Core Working Principles for AI Assistants

1. **Inspect Before Changing**: Always inspect the existing codebase, file layout, and active patterns before proposing or making edits. Never assume state or dependencies.
2. **Avoid Unnecessary Rewrites**: Make targeted, minimal, and surgical modifications. Avoid rewriting working files or introducing unnecessary refactoring without direct user intent.
3. **Avoid Unnecessary Dependencies**: Leverage native browser APIs, existing project utilities, and shadcn/ui components before proposing additional npm packages.
4. **Explain Significant Architectural Decisions**: Clearly explain the rationale, trade-offs, and alternative approaches whenever making architectural or design pattern choices.

---

## 3. TypeScript Expectations

- Enable and maintain strict type safety (`"strict": true` in `tsconfig.json`).
- **No `any`**: Use explicit interfaces/types, generics, unknown with type guards, or discriminated unions.
- Define types alongside their domain (e.g., `src/types/` for global models, or co-located for component-specific types).
- Use `type` for unions/intersections and `interface` for extensible object contracts.
- Explicitly type function parameters, return values, and React component props.

---

## 4. Component & Coding Conventions

- **Functional Components**: Use standard React function declarations with hooks.
- **Single Responsibility**: Keep components focused on a single concern. Split complex UI into smaller, reusable subcomponents.
- **Explicit Props**: Always define a dedicated interface/type for component props (e.g., `interface ButtonProps { ... }`).
- **State Management**: Prefer local React state (`useState`, `useReducer`) and custom hooks for business logic. Introduce global state only when cross-cutting data sharing is required.
- **Error Handling**: Implement defensive coding, graceful degradation, and error boundaries for runtime reliability.

---

## 5. Styling Conventions

- Use Tailwind CSS utility classes following a consistent layout-to-visual property order:
  1. Layout & Display (`flex`, `grid`, `block`, `hidden`)
  2. Positioning (`relative`, `absolute`, `top-0`)
  3. Box Model & Sizing (`w-full`, `h-10`, `p-4`, `m-2`)
  4. Typography (`text-sm`, `font-medium`, `text-slate-900`)
  5. Visuals & Backgrounds (`bg-white`, `rounded-md`, `border`, `shadow-sm`)
  6. Interactions & Transitions (`hover:bg-slate-100`, `transition-colors`)
- Use the `cn()` helper (`clsx` + `tailwind-merge`) for dynamic and conditional class composition.
- Follow shadcn/ui theme tokens (e.g., `bg-background`, `text-foreground`, `border-border`) to support consistent styling and theming.

---

## 6. Accessibility (a11y) Expectations

- Build with semantic HTML elements (`<main>`, `<header>`, `<nav>`, `<article>`, `<button>`, etc.).
- Ensure interactive elements are keyboard-navigable (`Tab`, `Enter`, `Space`, `Escape`) with visible focus states (`focus-visible:ring-*`).
- Provide appropriate `aria-*` attributes, accessible labels (`aria-label`), and alt text for all visual media.
- Maintain adequate color contrast ratios meeting WCAG 2.1 AA standards.

---

## 7. File & Directory Organization

Organize code cleanly within `src/`:

```
src/
├── assets/          # Static assets (images, svg, fonts)
├── components/      # React components
│   ├── ui/          # Low-level primitive components (shadcn/ui)
│   └── common/      # Reusable domain-agnostic components
├── features/        # Feature-based modules (components, hooks, services)
├── hooks/           # Shared custom React hooks
├── lib/             # Utility functions and shared library configs (e.g., utils.ts)
├── services/        # API clients and external service integrations
├── types/           # Global TypeScript type definitions
├── App.tsx          # Root application component
└── main.tsx         # Application entry point
```

---

## 8. Dependency Guidelines

- Prefer lightweight, well-maintained libraries with first-class TypeScript support.
- Integrate UI primitives via shadcn/ui rather than heavy monolith component frameworks.
- Keep lockfiles (`package-lock.json`, `pnpm-lock.yaml`, or `yarn.lock`) committed and up-to-date.

---

## 9. Security Considerations

- **Secrets Management**: Never hardcode API keys, secrets, or access tokens in source files. Use environment variables prefixed with `VITE_` for client-exposed variables only.
- **AI Output Handling**: Treat AI model outputs and user prompts as untrusted. Sanitize inputs and prevent cross-site scripting (XSS) when rendering dynamic markdown or HTML.
- **Network Requests**: Handle errors, timeouts, and edge cases gracefully in all network and AI API interactions.

---

## 10. Testing Expectations

- Write unit tests for business logic, utility functions, and custom hooks.
- Write component tests using React Testing Library focused on user interactions and accessibility roles (e.g., `getByRole`, `getByLabelText`).
- Ensure tests are deterministic, isolated, and do not rely on hardcoded environment state.

---

## 11. Git & Conventional Commits

All commits in this repository must strictly adhere to the [Conventional Commits specification](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <description>
```

### Allowed Types
- `feat`: A new user-facing feature
- `fix`: A bug fix
- `docs`: Documentation changes only
- `style`: Changes that do not affect code logic (formatting, whitespace, etc.)
- `refactor`: Code changes that neither fix a bug nor add a feature
- `perf`: Code changes that improve performance
- `test`: Adding missing tests or correcting existing tests
- `chore`: Build process, tooling, dependencies, or repository setup
- `ci`: CI configuration and script updates

### Commit Rules
- Use imperative, present tense ("add feature" not "added feature" or "adds feature").
- Do not capitalize the first letter of the description.
- Do not place a period `.` at the end of the commit message header.
- Keep commits atomic and focused on a single change.
