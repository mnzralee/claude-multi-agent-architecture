# Frontend test patterns and the render matrix

The frontend component and hook patterns the tester and frontend-impl agents follow. Backend examples live in `.claude/rules/tdd-discipline.md` ("TypeScript / Vitest example (signatures only)"); coverage targets in `.claude/rules/testing-pyramid.md`.

Know what your runner collects: `[CUSTOMIZE: for example src/**/__tests__/**/*.test.ts(x)]`. A test file outside the collected pattern runs nothing and still exits 0, so check the collected count after adding one. Assert what the user sees and can do, through roles and labels, never through implementation details. Every new test is seen red on the missing behavior before the fix, and red again when the fix is reverted; it lands alone in a `test(scope)` commit before the change that turns it green (`.claude/rules/tdd-discipline.md`, "The two-commit rule for agent work").

## Component

```tsx
// src/components/<area>/__tests__/<component>.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SignInForm } from '../sign-in-form';

describe('SignInForm', () => {
  it('shows a field error and does not submit when the email is empty', async () => {
    const onSubmit = vi.fn();
    render(<SignInForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits what the user typed', async () => {
    const onSubmit = vi.fn();
    render(<SignInForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/email/i), 'user@example.test');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: 'user@example.test' }));
  });
});
```

## Hook with TanStack Query

```tsx
// src/hooks/__tests__/use-session.test.tsx
import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { useSession } from '../use-session';

vi.mock('@/lib/session', () => ({ fetchSession: vi.fn().mockResolvedValue({ id: 'u-1', email: 'user@example.test' }) }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useSession', () => {
  it('returns the signed-in user', async () => {
    const { result } = renderHook(() => useSession(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user?.email).toBe('user@example.test');
  });
});
```

Turn query retries off in tests: TanStack Query retries hide the error state until `retry + 1` failures. Mock at the module seam (`vi.mock`), never the component under test. A consumer schema in a test fixture must accept the producer's real reply, nulls included.

## Render matrix

Every change to a user-facing screen is rendered, and its end-to-end specs run, in both engines before it is accepted. The verifier runs it once per round (`references/round.md` section 1, step 4); uiux-designer and design-critic render against it.

| Engine | Viewports | Command |
|---|---|---|
| Chromium | `[CUSTOMIZE: viewports, for example 390x844, 768x1024, 1440x900]` | `[CUSTOMIZE: npx playwright test <specs> --project=chromium]` |
| WebKit | the same viewports | `[CUSTOMIZE: npx playwright test <specs> --project=webkit]` |

- Each viewport is checked in the states the contract lists (empty, loading, error, success, long text, the largest text size), and with keyboard focus visible.
- A WebKit run that cannot start (a missing browser build, an unsupported host) is COULD-NOT-RUN, never a pass. It is reported with its own exit code and output, and the item stays open until a WebKit run passes somewhere (a CI runner, another host, a container).
- A Chromium pass never stands in for WebKit, and a screenshot never stands in for the spec run.
- Each run goes through `ledger.mjs run`, so its log carries the SHA and EXIT.
