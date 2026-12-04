# Frontend Coding Standards — EMS FE

**Stack:** Next.js 14 (App Router) + React 18 + TanStack Query v5 + Tailwind CSS 3.4 + Radix UI + TypeScript

**Status:** Active — PRs that break these rules should be blocked.

---

## Table of Contents

1. [Code Reuse — Utils & Common UI Components](#chapter-1-code-reuse--utils--common-ui-components)
2. [Documentation — JSDoc & Comments](#chapter-2-documentation--jsdoc--comments)
3. [Tables & Forms](#chapter-3-tables--forms)
4. [Component & Page Structure](#chapter-4-component--page-structure)
5. [Types & Naming Conventions](#chapter-5-types--naming-conventions)
6. [Code Style — Conditions, Memoization, Function Length](#chapter-6-code-style--conditions-memoization-function-length)
7. [Data Fetching — API Interceptor & React Query](#chapter-7-data-fetching--api-interceptor--react-query)
8. [TanStack Query — Key Store & Caching](#chapter-8-tanstack-query--key-store--caching)
9. [Git Workflow — Branches & Commits](#chapter-9-git-workflow--branches--commits)
10. [HTML IDs](#chapter-10-html-ids)
11. [Enforcement](#chapter-11-enforcement)
12. [Charts & Data Visualizations](#chapter-12-charts--data-visualizations)
13. [Currency & Financial Formatting](#chapter-13-currency--financial-formatting)
14. [Export & Feedback Components](#chapter-14-export--feedback-components)
15. [Quality Gate Checklist](#chapter-15-quality-gate-checklist)

---

## Chapter 1: Code Reuse — Utils & Common UI Components

### Utils

**Search before you write.** `src/utils/` is the one place for shared helper functions.

- If a function is plain logic (no React, no state) and could be used in more than one place, it belongs in `src/utils/`.
- Search `src/utils/` by keyword before writing any formatter, validator, or helper.
- Put it in the right file by topic: `utils/date.ts`, `utils/string.ts`, `utils/format.ts`, `utils/currency.ts` — not a dump file like `utils/helpers.ts`.
- One function per export. No default exports that bundle multiple functions.
- If the same 3+ lines appear twice in a PR, extract them into a util.
- Utils must not import from React or use hooks. If it needs state or lifecycle, it's a hook.
- Every new util needs a JSDoc (see Chapter 2).

### Common UI Components

Shared UI lives in two places:

- `src/components/ui/` — Radix UI base components (Button, Input, Dialog, Command, Popover, Select, Checkbox, Separator, Calendar, Drawer, Badge)
- `src/components/common/` — composed components (`ComboBox`, `MultiSelect`, `DatePicker`, `Input`, `StatusBadge`, `DeleteAlertModal`, `DashboardCard`, `DetailItem`, `InfoItem`, `Toast`, `MultiSelectFilter`)

**Rules:**

- **Don't build what already exists.** Check `components/ui/` and `components/common/` before writing any button, input, modal, dropdown, badge, or table.
- **Assume it's already built.** Most of the time the existing component covers your use case. Check thoroughly before deciding it doesn't.
- **Don't fork — extend.** If you truly need something the component doesn't support, add a prop to the existing component. Never copy-paste it into a new file.
- When a component is needed in a 2nd feature, move it to `common/`. Don't wait for a 3rd.
- Every common component needs: typed props (Chapter 5), JSDoc (Chapter 2), and sensible defaults.

---

## Chapter 2: Documentation — JSDoc & Comments

### JSDoc

Required on: all exported utils, all custom hooks, all common/shared components.

Every JSDoc must have these four things:

1. **What it does** — one line
2. **`@param`** — for every parameter
3. **`@returns`** — what comes back
4. **`@example`** — a real usage example

```ts
/**
 * Converts a raw status like "IN_PROGRESS" into "In Progress" for display.
 * @param status - Raw status value from the API
 * @returns Formatted status string
 * @example formatCaseStatus("IN_PROGRESS") // "In Progress"
 */
export function formatCaseStatus(status: CaseStatus): string { ... }
```

```ts
/**
 * Fetches and manages the paginated asset list with filters.
 * @param filters - Current filter values (status, department, etc.)
 * @returns { data, isLoading, error, page, setPage }
 * @example const { data, isLoading } = useAssetList({ status: 'ACTIVE' })
 */
export function useAssetList(filters: AssetFilters) { ... }
```

Don't just restate the name. `/* gets the user / function getUser()` is useless — say what's different or useful about it.

### Comments

- Explain **why**, not **what**. `// retry once because the gateway fails on cold start` is good. `// increment counter` is not.
- No commented-out code. Delete it — git history has it.
- `// TODO(name): description` for work you plan to do later. Every TODO should link to a ticket if it'll live longer than the PR.
- Business rules (e.g. "discount only applies to orders over $100") deserve a comment explaining the rule, ideally with a link to the spec or ticket.

---

## Chapter 3: Tables & Forms

### Table Standard

Use a shared `DataTable` component for all tables. No raw `<table>` HTML, no one-off table implementations.

- **Column definitions:** Go in a separate `*.columns.tsx` file next to the page (e.g. `asset.columns.tsx`), not inline.
- **Three states required:** Every table must handle loading (skeleton rows), empty (use `EmptyState`), and error.
- **Pagination & Sorting:** Decide per table: does pagination/sorting happen on the server or in the browser? Default to server-side if the table can exceed ~200 rows.
- **Row actions:** Action items (edit, delete, view) go in a right-aligned actions column using the shared action pattern (`DropdownMenu` / action buttons) — not random buttons placed arbitrarily per table.

### Form Standard

Use **React Hook Form + Zod** for all forms.

- **Schema placement:** One Zod schema per form in a `*.schema.ts` file next to the form.
- **Single source of truth:** The schema is the only place validation rules are defined — no duplicate `if` checks in submission handlers.
- **Derive types:** Types come from the schema via `z.infer<typeof schema>`. Never write a separate manual interface/type that could go out of sync.
- **Field binding:** All fields use `<Controller />` — this keeps every field (text, select, date picker) wired consistently.

```tsx
// ✅ Every field uses Controller
<Controller
  name="email"
  control={control}
  render={({ field, fieldState: { error } }) => <Input {...field} error={error?.message} />}
/>
```

- **Server validation errors:** Map server errors (e.g., "email already taken") directly onto the corresponding field via `setError('email', { message: ... })`, never as a generic toast.
- **Submit pattern:** `handleSubmit(onSubmit)` → invoke React Query mutation hook → disable submit button while loading → show errors inline on failure. Never use browser `alert()`.

---

## Chapter 4: Component & Page Structure

### Next.js App Router Page Structure

Every page component follows this order, top to bottom:

1. Route params (from `props.params` or `useParams()`)
2. Server Component data (async/await in Server Components) OR Client Component hooks (queries, mutations, state) — grouped together
3. Computed values (memoized if expensive — Chapter 6)
4. Early returns for loading / error / empty
5. Main render (the happy path)

**Server Components (preferred for data fetching):**
```tsx
// app/assets/[id]/page.tsx
import { getAssetDetail } from '@/lib/api/assets';
import { AssetDetailClient } from './AssetDetailClient';

export default async function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asset = await getAssetDetail(id);
  
  if (!asset) return <NotFound />;
  
  return <AssetDetailClient initialAsset={asset} />;
}
```

**Client Components (interactivity):**
```tsx
// app/assets/[id]/AssetDetailClient.tsx
'use client';

import { useAssetDetail } from '@/hooks/useAssetDetail';
import { useUpdateAssetStatusMutation } from '@/hooks/useUpdateAssetStatusMutation';

export function AssetDetailClient({ initialAsset }: { initialAsset: Asset }) {
  // 1. Route params already resolved in parent
  // 2. Hooks
  const { data: asset, isLoading, error } = useAssetDetail(initialAsset.id);
  const { mutate: updateStatus, isPending } = useUpdateAssetStatusMutation();
  const [isEditing, setIsEditing] = useState(false);

  // 3. Computed values
  const canEdit = asset?.status === "ACTIVE";

  // 4. Early returns
  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} />;
  if (!asset) return <EmptyState message="Asset not found" />;

  // 5. Render
  return <div>...</div>;
}
```

- **Handle all states:** Don't just code the success case and hope for the best. Handle loading, error, empty, and success explicitly.
- **Data fetching lives in hooks:** Client Components call custom hooks (`useAssetList`, `useAssetDetail`) — they do not invoke `useQuery` or `useMutation` directly inline.
- **Component focus:** Keep components focused. A component either fetches data ("container") or receives data via props ("presentational"). If it does both and exceeds ~100 lines, split it.

---

## Chapter 5: Types & Naming Conventions

### Types

- **Prefer `type`:** Use `type` for props, unions, and data shapes. Use `interface` only when you need to extend/merge it later (rare).
- **No `any`:** Never use `any`. If the type is truly unknown, use `unknown` and narrow it with runtime type guards. `any` in a PR is a blocking issue.
- **API types:** API response types belong in `src/types/api/*.ts`. Components import from there — never re-define the same type inline.
- **Component props:** Props are defined as `type Props = { ... }` directly above the component.
- **String unions over TS enums:** Use `as const` string arrays and derived unions instead of TypeScript `enum`:

```ts
// ✅ Prefer this
const STATUS = ["ACTIVE", "INACTIVE", "ARCHIVED"] as const;
type Status = (typeof STATUS)[number]; // 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'

// ❌ Avoid this
enum Status {
  ACTIVE,
  INACTIVE,
  ARCHIVED
}
```

### Naming

| What           | Convention                      | Example                            |
| -------------- | ------------------------------- | ---------------------------------- |
| Components     | PascalCase                      | `AssetDetailCard.tsx`              |
| Hooks          | `use` prefix, camelCase         | `useAssetList.ts`                  |
| Utils          | camelCase                       | `formatCurrency.ts`                |
| Types          | PascalCase                      | `AssetFilters`, `CaseStatus`       |
| Constants      | UPPER\_SNAKE\_CASE              | `MAX_PAGE_SIZE`                    |
| Files (.ts)    | camelCase                       | `useAssetList.ts`                  |
| Files (.tsx)   | PascalCase                      | `AssetCard.tsx`                    |
| Booleans       | `is/has/should/can` prefix      | `isLoading`, `hasError`, `canEdit` |
| Event handlers | `handleX` inside, `onX` as prop | `handleSubmit`, `onSubmit`         |

- **Functions:** start with a verb — `getActiveAssets()`, `formatDate()`, `handleDelete()`. Not `assetsActive()`.
- **Variables:** start with a noun — `activeAssets`, `selectedRowId`. Not single letters (except `i`, `j` in loops).
- **Be specific.** Don't use `data`, `item`, `temp` when you could say `caseDetail`, `selectedAsset`.
- **No weird abbreviations.** `btn` is fine, `asstDtl` is not.

### File & Folder Naming

- **Components** = PascalCase (`AssetCard.tsx`). **Everything else** = camelCase (`useAssetList.ts`, `formatCurrency.ts`). No kebab-case for new files.
- **Pages** in App Router use `page.tsx` (Next.js convention). Client components that represent pages get a `Page` suffix in their filename: `AssetDetailsPage.tsx`, `AssetsListPage.tsx`.
- **Use `Dialog`, not `Modal`.** Matches the Radix/shadcn component name — `LeaseOutDialog.tsx`, `ConfirmDeleteDialog.tsx`.
- **Column defs:** `.columns.tsx` next to the feature — `asset.columns.tsx`, `appliance.columns.tsx`.
- **Hooks** live flat in `src/hooks/` — no subfolders per feature.
- **No duplicate filenames** for unrelated components. Before naming a new file, search the codebase. If two dialogs do similar things for different features, make the names specific: `UpdateCategoryFromAssetDialog` vs `UpdateCategoryFromSettingsDialog` — or share one component if they're really the same.
- **Check spelling** before committing. A typo in a filename means every import has the typo too, and renaming later touches every file.

---

## Chapter 6: Code Style — Conditions, Memoization, Function Length

### No Inline Conditions

Don't put complex conditions directly in JSX. One simple `&&` or ternary is fine. Anything more — pull it out.

```tsx
// ❌ Too much logic in JSX
{status === 'ACTIVE' && role === 'ADMIN' && !isArchived && <Badge>Active</Badge>}

// ✅ Pull it into a variable
const canShowActiveBadge = status === 'ACTIVE' && role === 'ADMIN' && !isArchived;
...
{canShowActiveBadge && <Badge>Active</Badge>}
```

Same for nested ternaries — never nest them in JSX. Extract to a variable or function:

```tsx
// ❌ Nested ternary in JSX
{status === 'ACTIVE' ? <Badge>Active</Badge> : status === 'ARCHIVED' ? <Badge>Archived</Badge> : null}

// ✅ Use a function
const statusBadge = getStatusBadge(status);
...
{statusBadge}
```

### When to Memoize Conditions

Simple checks (`===`, `&&` on strings/numbers) — **no memo needed**, just use a variable:

```tsx
const canEdit = role === "ADMIN" && !isArchived;
```

Filtering, searching, or looping through arrays — **use `useMemo`**:

```tsx
const visibleAssets = useMemo(
  () => assets.filter((a) => a.status === "ACTIVE" && a.departmentId === selectedDept),
  [assets, selectedDept]
);

const hasOverdueItems = useMemo(
  () => tasks.some((t) => t.dueDate < now && t.status !== "COMPLETED"),
  [tasks, now]
);
```

Multiple related conditions — **group them in one `useMemo`**:

```tsx
const { canShowActions, canBulkEdit } = useMemo(
  () => ({
    canShowActions: role === "ADMIN" && !isArchived,
    canBulkEdit: selectedRows.length > 0 && role !== "VIEWER"
  }),
  [role, isArchived, selectedRows.length]
);
```

**Don't memoize** when:

- It's a simple `===` or `&&` on plain values — faster to just recalculate
- The values change on every render anyway — the memo would re-run every time

### Memoization — When to Use

Don't memoize by default. Only add it when you know why:

- **`useMemo`** — for expensive work like filtering/sorting arrays, or creating objects passed as props to child components.
- **`useCallback`** — when the function is passed as a prop to a child wrapped in `React.memo`, or used in a `useEffect` dependency list.
- **`React.memo`** — for components rendered in lists or table rows that get the same props most of the time.

**If you can't explain which re-render it prevents, don't add it.**

### Function Length

- Aim for **\~25–30 lines** per function. If it's longer, ask: is this doing more than one thing?
- Extract when you see 2+ levels of nesting, multiple steps (fetch → transform → format), or you need a comment to explain what a block does — that block should be its own function.
- Components: if the JSX is past \~150 lines or you have 4–5+ unrelated state variables, split into sub-components or move logic into a hook.
- Use judgment. Don't create tiny functions that only get called once just to hit a line count.

---

## Chapter 7: Data Fetching — API Interceptor & React Query

- **No raw `fetch` or `axios` in components.** All requests go through the shared API client (`src/lib/api/client.ts` or similar), which handles auth headers, base URL, error formatting, and token refresh.
- **No `useEffect` + `useState` for data fetching.** Use `useQuery` and `useMutation` from React Query — always.
- Query keys are defined in `*.queryKeys.ts` files (see Chapter 8) — not as inline arrays.
- Every mutation must handle `onSuccess` (refresh the relevant data) and `onError` (show the user what went wrong). A mutation with neither is incomplete.
- Server errors are formatted by the API client before reaching your code — you never need to parse raw error objects in a component.

---

## Chapter 8: TanStack Query — Key Store & Caching

### Query Key Store

All query keys go in a `*.queryKeys.ts` file per feature. It's just an object with functions that return key arrays:

```ts
// src/features/assets/asset.queryKeys.ts

export const assetKeys = {
  all: () => ["assets"] as const,
  lists: () => [...assetKeys.all(), "list"] as const,
  list: (filters: AssetFilters) => [...assetKeys.lists(), filters] as const,
  details: () => [...assetKeys.all(), "detail"] as const,
  detail: (id: string) => [...assetKeys.details(), id] as const
};
```

**Why this structure?** Keys build on each other. When you invalidate `assetKeys.lists()`, it refreshes all list queries (regardless of filters) without touching detail caches.

**Rules:**

- **One key file per feature** — `asset.queryKeys.ts`, `case.queryKeys.ts`. No shared catch-all.
- **Every param that changes the data goes in the key.** If changing `status` gives you different results, it must be in the key.
- **Always use `as const`** — gives you exact types and prevents accidental changes.
- **Never write keys inline:**

```tsx
// ❌ Don't do this
useQuery({ queryKey: ['assets', 'list', filters], ... })

// ✅ Do this
useQuery({ queryKey: assetKeys.list(filters), ... })
```

### Hooks Use the Key Store

Custom hooks import from the key store. Components only call the hook — they never see query keys:

```ts
// src/hooks/useAssetList.ts
import { assetKeys } from '@/features/assets/asset.queryKeys';

export function useAssetList(filters: AssetFilters) {
  return useQuery({
    queryKey: assetKeys.list(filters),
    queryFn: () => apiClient.get("/assets", { params: filters })
  });
}
```

```tsx
// In your component — clean and simple
const { data, isLoading } = useAssetList(filters);
```

### Caching Defaults

Set defaults once in `QueryClient` (already configured in `src/app/_provider.tsx`). Override per-query only when needed:

```ts
// Already set in _provider.tsx:
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 min — data is "fresh" for this long
      gcTime: 60 * 60 * 1000,   // 1 hr — keep unused data in memory this long
      retry: 2,                  // retry failed requests twice
      refetchOnWindowFocus: false
    }
  }
});
```

**When to override:**

| Situation                                         | What to change      | Example                       |
| ------------------------------------------------- | ------------------- | ----------------------------- |
| Fast-changing data (notifications, live counters) | Shorter `staleTime` | `staleTime: 30_000` (30s)     |
| Slow-changing data (departments, issue types)     | Longer `staleTime`  | `staleTime: 30 * 60 * 1000` (30m) |
| Data fetched once per session (feature flags)     | Never goes stale    | `staleTime: Infinity`         |
| Large data you don't want sitting in memory       | Shorter `gcTime`    | `gcTime: 10 * 60 * 1000` (10m)    |

### Invalidation & Cache Updates

**Query invalidations must live strictly inside custom mutation hooks (`*Mutation.ts`), never in UI components or component `onSuccess` callbacks.**

After a mutation succeeds, invalidate the related queries — React Query will refetch automatically:

```ts
// src/hooks/useDeleteAssetMutation.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { assetKeys } from '@/features/assets/asset.queryKeys';
import { deleteAssetApi } from '@/lib/api/assets';

export function useDeleteAssetMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAssetApi,
    onSuccess: () => {
      // Invalidate the smallest relevant query scope
      queryClient.invalidateQueries({ queryKey: assetKeys.lists() });
    },
    onError: (err: Error) => {
      // User-friendly feedback
      toast.error(err.message || "Failed to delete asset");
    }
  });
}
```

In your component, call the custom mutation hook:

```tsx
function AssetActions({ assetId }: { assetId: string }) {
  const { mutate: deleteAsset, isPending } = useDeleteAssetMutation();

  return (
    <Button id="asset-delete-btn" disabled={isPending} onClick={() => deleteAsset(assetId)}>
      Delete
    </Button>
  );
}
```

**For instant UI feedback** (e.g. toggling a status), update the cache optimistically inside the mutation hook, then roll back on error:

```ts
// src/hooks/useUpdateAssetStatusMutation.ts
export function useUpdateAssetStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAssetStatusApi,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: assetKeys.detail(variables.id) });
      const previous = queryClient.getQueryData(assetKeys.detail(variables.id));

      queryClient.setQueryData(assetKeys.detail(variables.id), (old: any) => ({
        ...old,
        status: variables.newStatus
      }));

      return { previous };
    },
    onError: (_err, variables, context) => {
      queryClient.setQueryData(assetKeys.detail(variables.id), context?.previous);
    },
    onSettled: (_data, _err, variables) => {
      queryClient.invalidateQueries({ queryKey: assetKeys.detail(variables.id) });
    }
  });
}
```

- **`setQueryData`** lets you write data into the cache manually — useful when you already have the data (e.g. a list response has enough info to pre-fill detail caches). Make sure the data shape matches exactly what the query expects.
- **Never call `queryClient.clear()`** — it wipes everything. Invalidate specific keys only.

### Infinite Queries (Load More / Scroll Pagination)

- The key store includes only the base key (no page number) — React Query tracks pages internally.
- If you write to the cache with `setQueryData`, use the `{ pages, pageParams }` shape — not a flat array.
- Invalidate the base key to refresh all pages at once.

### Memoize Filters Passed to Query Hooks

When you pass a filter object to a query hook, make sure it doesn't get recreated on every render. A new object = React thinks the filters changed = unnecessary work.

```tsx
// ❌ Bad — new object created every render
function AssetsPage() {
  const [status, setStatus] = useState("ACTIVE");
  const [dept, setDept] = useState("");

  const { data } = useAssetList({ status, departmentId: dept, includeArchived: false });
}

// ✅ Good — object only changes when status or dept actually change
function AssetsPage() {
  const [status, setStatus] = useState("ACTIVE");
  const [dept, setDept] = useState("");

  const filters = useMemo(
    () => ({ status, departmentId: dept, includeArchived: false }),
    [status, dept]
  );

  const { data } = useAssetList(filters);
}
```

For filters that never change, put them outside the component:

```tsx
const OPEN_CASES_FILTER = { status: "OPEN" } as const;

function OpenCasesPage() {
  const { data } = useCaseList(OPEN_CASES_FILTER);
}
```

**Rule:** If filter values come from state or props → `useMemo`. If all values are fixed → constant outside the component.

### Common Mistakes

- **Stale data from old variables:** If your `queryFn` reads a variable that's not in the query key, the cache might return data fetched with an old value. Always include everything that affects the result in the key.
- **`gcTime` shorter than `staleTime`:** Data gets deleted from cache before it's even considered old. `gcTime` should always be \>= `staleTime`.

---

## Chapter 9: Git Workflow — Branches & Commits (7-Step Architecture)

### Purpose

This document defines the standard Git branching and release workflow for moving a feature, bug fix, or hotfix from development to production.

The workflow uses three permanent branches:

- `prod` — production code. Only code that has been released and is running in production should be here.
- `main` — stable, released code and the starting point for new work.
- `develop` — shared integration and QA branch. Changes are merged here for testing before release.

The core flow is:

`main` → feature branch → `develop` → `IMP-<ticket>-dev` → `release-<Month><Day>-web` → `main` → `prod`

> Follow the same steps for every feature, bug fix, and hotfix. Keep branches short-lived and merge only through the intended path.

### 1. Branch Naming Convention

Use the ticket ID, change type, and a short description to make branch names easy to identify.

**General format**

`<TICKET-ID>-<type>-<short-description>`

Examples:

- `IMP470-feature-push-notifications`
- `DMS74-bug-login-crash`
- `IMP748-hotfix-payment-timeout`

Use the ticket ID first, followed by the type and a concise description.

### Standard Branch Names

| Branch                              | Purpose                                                                 |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `prod`                              | Currently released production code                                      |
| `main`                              | Stable release baseline and starting point for work                     |
| `develop`                           | Integration and QA                                                      |
| `<TICKET-ID>-feature-<description>` | Feature implementation                                                  |
| `<TICKET-ID>-bug-<description>`     | Bug fix                                                                 |
| `<TICKET-ID>-hotfix-<description>`  | Urgent production fix                                                   |
| `<TICKET-ID>-dev`                   | Ticket-specific branch created from `develop` for the MR into `develop` |
| `release-<Month><Day>-web`          | Release branch created from `main`                                      |

Use the release date in the release branch name, following the team's chosen date format consistently.

### 2. The Seven-Step Workflow

#### Step 1 — Start from the latest `main`

Every feature, bug fix, and hotfix starts from the latest `main`, not from `develop`.

```bash
git checkout main
git pull origin main
git checkout -b IMP470-feature-push-notifications
```

Replace the example branch name with the branch name for your ticket.

#### Step 2 — Build on the feature branch

Do all implementation work on your feature, bug, or hotfix branch. Keep it in sync with `main` by merging `main` into your branch as needed.

```bash
git add .
git commit -m "IMP470: Register FCM device tokens"
git fetch origin
git merge origin/main
git push -u origin IMP470-feature-push-notifications
```

Create meaningful commits and push the branch to the remote repository.

**Important:** Do not merge `develop` into your feature branch. This can bring unrelated or unreleased changes into your work.

#### Step 3 — Create the ticket-specific `-dev` branch

When the feature is ready for integration, create a temporary branch from the latest `develop` and bring your feature changes into it.

```bash
git checkout develop
git pull origin develop
git checkout -b IMP470-dev
git merge IMP470-feature-push-notifications
git push -u origin IMP470-dev
```

Resolve any conflicts on this branch. Then open a merge request (MR) from `IMP470-dev` into `develop`.

This keeps integration-specific changes separate from the original feature branch.

#### Step 4 — Raise the MR into `develop`

Open an MR with:

- **Source:** `IMP470-dev`
- **Target:** `develop`

Ensure the MR is reviewed and approved, and that the changes pass the required QA checks.

If QA finds an issue, fix it on the feature branch, then update the `-dev` branch with those changes and update the MR. Repeat testing as needed.

#### Step 5 — Create the release branch on release day

On the release day, create the release branch from the latest `main`. Do not create it from `develop`.

```bash
git checkout main
git pull origin main
git checkout -b release-October23-web
git push -u origin release-October23-web
```

Use the actual release date in the branch name. Only include the changes intended for that release.

#### Step 6 — Merge the approved feature branch into the release branch

After the ticket is approved for release, merge the approved feature branch into the release branch and push it.

```bash
git checkout release-October23-web
git pull origin release-October23-web
git merge IMP470-feature-push-notifications
git push origin release-October23-web
```

Open an MR from the feature branch into the release branch if that is the repository's required review process. The release branch should contain only approved, release-ready changes.

**Do not merge an unapproved feature into the release branch.** Do not use the ticket-specific `-dev` branch as the release source.

#### Step 7 — Ship: merge the release branch into `main`, then `prod`

Once the release has passed its final checks and is approved, merge the release branch into `main`. Then merge the same release branch into `prod`.

```bash
# Update main with the approved release
git checkout main
git pull origin main
git merge release-October23-web
git push origin main

# Deploy the release to production
git checkout prod
git pull origin prod
git merge release-October23-web
git push origin prod
```

Follow the team's required MR, approval, CI, and deployment process for these merges. Production deployment should happen only after the release is approved.

### 3. Rules to Remember

#### Always

- Start new feature, bug, and hotfix branches from the latest `main`.
- Keep your feature branch up to date by merging `main` into it.
- Use the ticket-specific `-dev` branch for integration into `develop`.
- Create the release branch from `main`.
- Include only approved changes in a release.
- Merge the approved release into `main`, then into `prod`.
- Follow required review, QA, CI, and release approval checks.

#### Never

- Do not start feature work from `develop`.
- Do not merge `develop` into a feature branch.
- Do not merge `develop` directly into a release branch.
- Do not merge an unapproved feature into a release branch.
- Do not merge a ticket-specific `-dev` branch into the release branch.
- Do not push feature work directly to `main`, `develop`, or `prod`.
- Do not deploy to production before release approval.

### 4. Quick Reference

| Stage             | Branch Action                                                         | Result                                |
| ----------------- | --------------------------------------------------------------------- | ------------------------------------- |
| Start             | Branch from latest `main`                                             | Feature/bug/hotfix branch             |
| Develop           | Implement and commit changes                                          | Work stays isolated                   |
| Integrate         | Create `<TICKET-ID>-dev` from `develop`, merge feature branch into it | MR into `develop`                     |
| QA                | Review and test the MR into `develop`                                 | Integration validation                |
| Release prep      | Create release branch from latest `main`                              | Clean release baseline                |
| Release selection | Merge only approved feature branches into release branch              | Release candidate                     |
| Ship              | Merge release branch into `main`, then `prod`                         | Stable code and production deployment |

### 5. Copy-Paste Command Checklist

Replace the example ticket and release names before running these commands.

```bash
# 1. Start from latest main
git checkout main
git pull origin main
git checkout -b IMP470-feature-push-notifications

# 2. Work and keep the feature branch synced with main
git add .
git commit -m "IMP470: Describe the change"
git fetch origin
git merge origin/main
git push -u origin IMP470-feature-push-notifications

# 3. Create a ticket-specific dev branch from develop
git checkout develop
git pull origin develop
git checkout -b IMP470-dev
git merge IMP470-feature-push-notifications
git push -u origin IMP470-dev

# 4. Raise an MR: IMP470-dev -> develop
# Review, QA, and approval happen here.

# 5. On release day, create the release branch from main
git checkout main
git pull origin main
git checkout -b release-October23-web
git push -u origin release-October23-web

# 6. Add only approved feature branches to the release branch
git checkout release-October23-web
git merge IMP470-feature-push-notifications
git push origin release-October23-web

# 7. After final release approval, merge release into main, then prod
git checkout main
git pull origin main
git merge release-October23-web
git push origin main

git checkout prod
git pull origin prod
git merge release-October23-web
git push origin prod
```

### 6. Before Merging or Deploying

- [ ] Branch names follow the naming convention.
- [ ] Feature branch was created from the latest `main`.
- [ ] Feature branch has been synced with `main` as needed.
- [ ] The `-dev` branch was created from the latest `develop`.
- [ ] The MR into `develop` is reviewed and QA checks are complete.
- [ ] The release branch was created from the latest `main`.
- [ ] Only approved, release-ready changes are in the release branch.
- [ ] Final release checks and approvals are complete.
- [ ] The release was merged into `main` and then `prod` using the required process.

---

**Workflow summary:** Start from `main` → work on a ticket branch → create a ticket-specific `-dev` branch from `develop` and raise an MR into `develop` → create the release branch from `main` → merge approved feature branches into the release branch → merge the release into `main` and then `prod`.

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```none
<type>(<scope>): <short summary>

[optional body — why you made this change]

[optional footer — ticket ref, breaking change note]
```

Examples:

- `feat(assets): add bulk import for CSV uploads`
- `fix(cases): correct status transition on close`
- `refactor(table): extract pagination logic to hook`
- `chore(deps): bump tailwind to v4`

Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`, `perf`. Use present tense ("add", not "added"), keep under 72 characters, no period at the end.

---

## Chapter 10: HTML IDs

Every interactive element needs a stable, meaningful `id` for accessibility, testing, and analytics.

- **Required on:** form fields (needed for `<label htmlFor="...">`), primary buttons, dialogs, and anything QA tests or analytics reference.
- **Format:** `<feature>-<element>-<action>`, kebab-case:

  - `asset-form-submit-btn`

  - `case-detail-status-select`

  - `confirm-delete-dialog`

- **For repeated elements** (table rows, list items), use `data-testid` instead of `id` to avoid duplicates:

  - `data-testid="asset-row-123"`

- Don't skip IDs because "nothing uses it yet" — tests and analytics will need them later.

---

## Chapter 11: Enforcement

- Automate what you can via ESLint (no `any`, naming rules, max function length). If a linter can catch it, don't rely on code review.
- New PRs follow these rules starting immediately. Old code doesn't need to be updated in unrelated PRs — but if you're already editing a file, bring it in line.
- Changes to this doc go through a PR — not a Slack message.

---

## Chapter 12: Charts & Data Visualizations

- Always use **Recharts** for all charts and data visualizations. Never manually build bar charts, progress bars, or coordinate axes with raw HTML/CSS divs.
- Use `ResponsiveContainer` with explicit widths, heights, and margins (`margin={{ top, right, bottom, left }}`) to prevent overflow.
- Dynamic Axis & Scale:
  - Never hardcode static tick arrays or manual scales for dynamic data.
  - Compute domain and tick intervals dynamically from data bounds.
  - Set appropriate headroom on scales and right/bottom margins so bar labels, values, and axis ticks are never clipped, overlapping, or truncated.
  - Use `scale="log"` natively with logarithmic domain calculations when log scale is required.
- Custom tooltips and legends must adhere to dark/light theme tokens and handle loading/empty states cleanly.
- Install Recharts when charts are needed: `npm install recharts`

---

## Chapter 13: Currency & Financial Formatting

- Use `formatIndianNumber(value, true)` for all monetary/currency amounts across charts, tables, cards, and tooltips so the Indian Rupee symbol (`₹`) and standard denominations (`L`, `Cr`) are formatted consistently.
- Always verify that monetary table columns and mobile cards display currency indicators (`₹`) rather than raw numbers.
- For tick marks on logarithmic or large financial axes, format values into clean abbreviated units (`10K`, `1L`, `10L`, `1Cr`, `10Cr`) without double-appending unit suffixes.
- Create `src/utils/currency.ts` with:
  - `formatIndianNumber(value: number, includeSymbol: boolean): string`
  - `formatCurrency(value: number): string` (alias)
  - `formatCompactCurrency(value: number): string` (for chart axes: `1L`, `1Cr`, etc.)

---

## Chapter 14: Export & Feedback Components

- Always use the shared `<ExportDropdownMenu />` component whenever rendering export options (PDF, Excel/CSV, current page vs. all items). Never manually construct one-off `<DropdownMenu>` triggers or dropdown menu items for exports.
- Always use the shared `<ExportStatusBanner status={exportStatus} onDismiss={...} />` component (or `useExportHandler()`) for client-side export feedback and download status. Never manually code floating `role="status"` export banners, custom dismiss timeouts, or duplicate loader/success/error markup in page components or dialogs.
- Always reuse shared export helpers and avoid creating redundant parallel export functions for identical data models across different modules.
- Create these components in `src/components/common/` when export functionality is needed.

---

## Chapter 15: Quality Gate Checklist

Before considering a task complete, verify:

1. **No `any`** — Run `npm run lint` and ensure no `any` types slip through.
2. **No raw fetch/axios in components** — All API calls go through the shared API client.
3. **No data fetching with useEffect + useState** — Use React Query hooks only.
4. **Charts use Recharts** with dynamic scales/ticks, no manual HTML/CSS charts, and zero clipped labels.
5. **All currency values** use `formatIndianNumber(..., true)` or `formatCurrency`.
6. **Exports use `<ExportDropdownMenu />` and `<ExportStatusBanner />`** (no hand-rolled export menus or manual floating status banner divs).
7. **JSDoc present** on all new exported utils, hooks, and common components.
8. **Query keys** defined in `*.queryKeys.ts`, never inline.
9. **Mutations** handle both `onSuccess` and `onError`.
10. **Invalidation** lives in mutation hooks, not components.
11. **Form validation** uses RHF + Zod with `Controller` for all fields.
12. **Server errors** mapped to fields via `setError`, not toasts.
13. **IDs** on all interactive elements (kebab-case).
14. **Branch naming** follows convention with ticket ID.
15. **Commit messages** follow Conventional Commits.