# AI-Assisted Frontend Engineering Workflow

## Experiment

This experiment compared two approaches to implementing the same settings form
in `flyrank-portfoilo`, from the same baseline commit (`18b9636`). Both
branches implement `src/features/settings/*` (a multi-tab settings form: AI,
Ranking, Profile, Notifications, Appearance, Data, plus shared UI primitives).

- **Round 1 — `fe-02-round-1-vague`**: prompt was "Build the settings form for
  this application."
- **Round 2 — `fe-02-round-2-engineered`**: prompt included project context,
  explicit requirements (form patterns, accessibility, async submission,
  verification), and a request to verify the implementation before finishing.

Both rounds produced a working, reasonably well-structured feature (same file
layout, same components, same validation module) — the AI didn't need to be
told *what* to build, only *how well* to build it. The differences below are
about correctness and robustness, not structure.

## Round 1 — Vague Prompt

The vague prompt produced a settings form that looked complete but had real
gaps that only showed up on inspection of `useSettings.ts` and
`SettingsLayout.tsx`:

- **No true async submission guard.** `saveSettings()` was synchronous. It
  set `isSaving` around a `localStorage.setItem` call, but there was no ref-
  based lock, so nothing actually prevented a second click from firing a
  second save while the first was "in flight" (the flight just happened to be
  instantaneous).
- **Save button was `type="button"` wired to `onClick`**, not a real form
  submit handler — so pressing Enter in a field didn't submit, and the DOM
  didn't express "this is a form."
- **Errors were rendered but not wired for assistive tech**: no `role="alert"`
  / `aria-live` on the validation banner, so screen reader users wouldn't be
  notified when validation failed.
- **Incomplete test coverage.** Only 5 of the ~10 settings files got tests
  (`AISettingsSection`, `RankingSettingsSection`, `SettingsLayout`,
  `useSettings`, `validation`). `ApiKeyInput`, `AppearanceSettingsSection`,
  `DataSettingsSection`, `NotificationSettingsSection`, and
  `ProfileSettingsSection` had no tests at all — the AI covered the parts it
  happened to touch first, not the full feature surface.
- **No general/save-failure error path was distinguished from validation
  errors** in the UI copy — a failed write to `localStorage` and a failed
  validation looked identical to the user.

The branch contains all necessary files (44 files, ~8,850 lines) and nothing
egregiously wrong — it would pass a casual glance — but the failure modes are
exactly the kind that are easy to miss in review and expensive later:
double-submit bugs, silent accessibility gaps, and untested components.

## Round 2 — Engineered Prompt

With explicit requirements up front, the same feature request produced
concrete, verifiable improvements over Round 1:

- **Real async submission handling.** `saveSettings()` became `async`, guarded
  by both `isSavingRef` (synchronous, closure-safe) and `isSaving` state, and
  returns a typed `SaveResult` (`{ success, errors?, error? }`) that
  distinguishes field-level validation errors from a general save failure.
- **Semantic `<form>` with a real `onSubmit` handler** (`e.preventDefault()`),
  `Save` button as `type="submit"`, and `disabled={!isDirty || isSaving}` —
  Enter-to-submit works, and duplicate submits are blocked at the UI layer
  too.
- **Accessible error reporting**: validation banner has
  `role="alert" aria-live="assertive"`, each error line has a
  `data-testid`, and the AI validation rule was tightened (`ai.model` is now
  required, matching the rest of the required-field pattern).
- **Full test coverage**: all 10 settings files got test files, including the
  5 Round 1 skipped, plus new tests specifically exercising duplicate-submit
  prevention, save-failure error paths, and per-field error clearing on edit.
- **Self-verification loop caught real issues**: the duplicate-submission
  race and the missing `ai.model` validation were things a reviewer would
  otherwise have had to catch by hand.

## Comparison

| | Round 1 (vague) | Round 2 (engineered) |
|---|---|---|
| Files with tests | 5 / 10 settings files | 10 / 10 settings files |
| Duplicate-submit protection | State-only, racy | Ref-guarded, verified by test |
| Form semantics | `<div>` + button `onClick` | `<form onSubmit>`, submit button, Enter-to-submit |
| Error accessibility | Visual only | `role="alert"`, `aria-live`, per-field `data-testid` |
| Validation completeness | Missing `ai.model` check | Required-field check added |
| Error messaging | Validation vs. save-failure indistinguishable | Distinct copy + distinct `SaveResult` shape |

Both branches "looked done" at a glance. The difference only became visible
when checking the exact things the engineered prompt asked for by name:
double-submit behavior, keyboard/screen-reader paths, and test coverage
per component. A vague prompt gets a plausible v1; a prompt that names the
failure modes gets those failure modes actually addressed.

## Workflow Changes — Project-Specific Rules

Going forward, for this repo (and by extension similar React + TypeScript +
Vite + Vitest frontend projects), prompts for new user-facing features must
include:

1. **Point at the existing patterns first.** Reference
   `src/features/settings/` as the canonical example of form structure
   (`SettingsLayout` + per-section components + `useSettings` hook +
   `utils/validation.ts` + `types/index.ts`). New forms should follow this
   shape rather than inventing a new one.
2. **State the async-submission contract explicitly**: mutations go through a
   hook function that is `async`, guards re-entrancy with a ref (not just
   `useState`, which can race), and returns a typed result object
   distinguishing `errors` (field-level) from `error` (general/system
   failure). Submit controls must be `type="submit"` inside a real `<form
   onSubmit>`, disabled while `isSaving`.
3. **State the accessibility contract explicitly**: every input needs an
   associated label (verified via `getByLabelText` in tests, not just visual
   proximity); error summaries need `role="alert"` and `aria-live`; every
   error should be independently addressable (e.g. `data-testid` or `id`) for
   both testing and assistive tech.
4. **Require one test file per feature component, not per feature.** A prompt
   that says "add tests" without naming the files gets partial coverage —
   list the components/hooks that need direct test files (e.g. every
   `*SettingsSection.tsx`, every custom hook, the validation utils) rather
   than trusting the AI to infer the full surface.
5. **Require a self-verification step as part of the prompt**, not as a
   follow-up: run tests, lint, typecheck, and build, and explicitly ask the
   AI to check for race conditions in anything involving `isSaving`/loading
   state and for accessibility gaps in anything rendering error state.
6. **Keep scope pinned to the shared UI primitives already in
   `src/components/ui/`** (`button`, `input`, `label`, `select`, `switch`,
   `tabs`, `toast`, etc.) — do not introduce new dependencies or new base
   components when an equivalent already exists in that directory.

The key lesson from this repo specifically: the AI does not need to be told
*what* to build (both rounds converged on the same file structure), it needs
to be told what "done" means — race conditions handled, every field
accessible, every component tested, errors distinguishable by type. Naming
those criteria up front is what separated Round 1 from Round 2, not the
amount of code produced.
