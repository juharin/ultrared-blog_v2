# Dependency Security Audit & Update Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the CVE-2026-0969 vulnerability in next-mdx-remote and update all outdated dependencies to secure, current versions.

**Architecture:** Incremental upgrades — fix the critical vulnerability first, then update other outdated deps one-by-one, verifying the build after each change. No code architecture changes needed.

**Tech Stack:** Next.js 15, React 19, Yarn 3 (Berry), TypeScript

---

## Audit Summary

| Package | Installed | Latest | Severity | Action |
|---------|-----------|--------|----------|--------|
| next-mdx-remote | 5.0.0 | 6.0.0 | **HIGH** (CVE-2026-0969) | Upgrade — arbitrary code execution |
| next-themes | 0.2.1 | 0.4.6 | outdated | Upgrade — 2 minor versions behind |
| husky | 8.0.3 | 9.1.7 | outdated | Upgrade — major version, config change |
| lint-staged | 13.3.0 | 16.4.0 | outdated | Upgrade — 3 major versions behind |
| prettier | 3.1.0 | 3.5+ | outdated | Minor bump |
| next | 15.5.14 | 15.5.14 | current | No action |
| react / react-dom | 19.2.4 | 19.2.4 | current | No action |
| tailwindcss | 4.2.2 | 4.2.2 | current | No action |
| typescript | 5.9.3 | 5.9.3 | current | No action |
| eslint | 9.39.4 | 9.39.4 | current | No action |

---

### Task 1: Fix Critical Vulnerability — Upgrade next-mdx-remote to v6

**Files:**
- Modify: `package.json:20`
- Modify: `app/blog/[...slug]/page.tsx:4,108-124`
- Modify: `app/projects/[slug]/page.tsx:1,110-118`
- Modify: `app/about/page.tsx:1,18-25`

**Context:** The v6 RSC API is compatible — same import path (`next-mdx-remote/rsc`), same `MDXRemote` component, same `source`/`components`/`options` props. The breaking change adds `blockJS` and `blockDangerousJS` options (both default to `true`). Since this blog renders trusted author content, no code changes should be needed beyond the version bump — but we verify.

- [ ] **Step 1: Upgrade the package**

```bash
yarn up next-mdx-remote@^6.0.0
```

- [ ] **Step 2: Verify the audit is clean**

```bash
yarn npm audit --all
```

Expected: 0 vulnerabilities

- [ ] **Step 3: Build the project**

```bash
yarn build
```

Expected: Build succeeds with no errors. If there are errors related to `blockJS` or MDX compilation, proceed to Step 4. Otherwise skip to Step 5.

- [ ] **Step 4: (Conditional) Fix any breaking API changes**

If the build fails because MDX content uses inline JS expressions that are now blocked by default, add `blockJS: false` to the options in each file that uses `MDXRemote`:

```tsx
// In app/blog/[...slug]/page.tsx, app/projects/[slug]/page.tsx, app/about/page.tsx
<MDXRemote
  source={post.body}
  components={components}
  options={{
    mdxOptions: {
      remarkPlugins: [...],
      rehypePlugins: [...],
    },
    blockJS: false, // trusted author content
  }}
/>
```

Rebuild and verify: `yarn build`

- [ ] **Step 5: Commit**

```bash
git add package.json yarn.lock app/blog/\[...slug\]/page.tsx app/projects/\[slug\]/page.tsx app/about/page.tsx
git commit -m "fix: upgrade next-mdx-remote to v6 (CVE-2026-0969)"
```

---

### Task 2: Upgrade next-themes from 0.2.1 to 0.4.x

**Files:**
- Modify: `package.json:21`
- Check: all files importing `next-themes` (likely `app/` layout or theme provider)

**Context:** next-themes 0.3+ changed the `ThemeProvider` import and added better App Router support. The API is mostly compatible but the `attribute` prop default changed.

- [ ] **Step 1: Find all next-themes usage**

```bash
grep -rn "next-themes" --include="*.tsx" --include="*.ts" app/ components/ layouts/
```

- [ ] **Step 2: Upgrade the package**

```bash
yarn up next-themes@^0.4.6
```

- [ ] **Step 3: Build the project**

```bash
yarn build
```

Expected: Build succeeds. If ThemeProvider API changed, update the import/usage accordingly.

- [ ] **Step 4: (Conditional) Fix any breaking changes**

Common fixes for 0.2 → 0.4:
- If using `enableSystem` prop, verify it still works (it does in 0.4)
- If using `attribute="class"`, verify (still supported in 0.4)
- Check that `useTheme()` hook still returns expected shape

- [ ] **Step 5: Commit**

```bash
git add package.json yarn.lock
git commit -m "chore: upgrade next-themes to 0.4.x"
```

---

### Task 3: Upgrade husky from v8 to v9

**Files:**
- Modify: `package.json:41`
- Modify/Replace: `.husky/` directory (config format changed in v9)

**Context:** Husky v9 simplified its setup. The `.husky/_/` internal directory is no longer used. Hook scripts are now plain shell scripts directly in `.husky/`.

- [ ] **Step 1: Check current husky config**

```bash
ls -la .husky/
cat .husky/pre-commit 2>/dev/null
```

- [ ] **Step 2: Upgrade the package**

```bash
yarn up husky@^9
```

- [ ] **Step 3: Re-initialize husky v9**

```bash
npx husky init
```

This creates a new `.husky/pre-commit` script. Update it to run lint-staged:

```bash
echo "npx lint-staged" > .husky/pre-commit
```

- [ ] **Step 4: Remove old husky config from package.json if present**

Check if `package.json` has a `"prepare": "husky install"` script — in v9, this is replaced by `"prepare": "husky"`. If there's no prepare script, add one:

```json
"prepare": "husky"
```

- [ ] **Step 5: Test the hook**

```bash
git add .husky/pre-commit
echo "test" > /tmp/husky-test && rm /tmp/husky-test
```

- [ ] **Step 6: Commit**

```bash
git add package.json yarn.lock .husky/
git commit -m "chore: upgrade husky to v9"
```

---

### Task 4: Upgrade lint-staged from v13 to v16

**Files:**
- Modify: `package.json:42` (version) and lines 47-54 (config, if format changed)

**Context:** lint-staged v14+ dropped Node 16 support (not relevant, we're on Node 24). v15+ changed the config format slightly. v16 is the current major. The config in `package.json` uses the object format which is still supported.

- [ ] **Step 1: Upgrade the package**

```bash
yarn up lint-staged@^16
```

- [ ] **Step 2: Verify config format is still valid**

The current config in `package.json`:

```json
"lint-staged": {
  "*.+(js|jsx|ts|tsx)": ["eslint --fix"],
  "*.+(js|jsx|ts|tsx|json|css|md|mdx)": ["prettier --write"]
}
```

This object format is still supported in v16. No changes needed.

- [ ] **Step 3: Test lint-staged**

```bash
npx lint-staged --diff="HEAD~1"
```

Expected: Runs without errors.

- [ ] **Step 4: Commit**

```bash
git add package.json yarn.lock
git commit -m "chore: upgrade lint-staged to v16"
```

---

### Task 5: Bump prettier to latest 3.x

**Files:**
- Modify: `package.json:43`

- [ ] **Step 1: Upgrade prettier**

```bash
yarn up prettier@^3
```

- [ ] **Step 2: Verify formatting still works**

```bash
npx prettier --check "app/**/*.{ts,tsx}"
```

Expected: No errors, or expected formatting differences.

- [ ] **Step 3: Commit**

```bash
git add package.json yarn.lock
git commit -m "chore: bump prettier to latest 3.x"
```

---

### Task 6: Final Audit Verification

- [ ] **Step 1: Run full security audit**

```bash
yarn npm audit --all
```

Expected: 0 vulnerabilities across all severity levels.

- [ ] **Step 2: Run full build**

```bash
yarn build
```

Expected: Clean build, no warnings about deprecated packages.

- [ ] **Step 3: Run linter**

```bash
yarn lint
```

Expected: No new lint errors introduced by upgrades.

- [ ] **Step 4: Start dev server and smoke test**

```bash
yarn dev &
sleep 3
curl -s http://localhost:3000 | head -20
curl -s http://localhost:3000/blog | head -20
kill %1
```

Expected: Pages render without errors.

- [ ] **Step 5: Commit any remaining changes (if formatting changed)**

```bash
git add -A
git status
# Only commit if there are formatting changes from prettier bump
git commit -m "style: reformat files after prettier upgrade"
```
