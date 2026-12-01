# STEP 1 — Project Setup, Scenario Capture & Deployment Foundation

**Goal:** Create a clean, runnable Next.js foundation for DwipPath, preserve the agreed scope, and prepare the repository for incremental work.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous step:** None.  
**Expected result:** A minimal DwipPath application runs locally, passes baseline checks, and is ready for deployment/repository setup.

---

## 1. Agent instruction

Act as a senior frontend engineer. Inspect the existing workspace before creating or changing files. If a project already exists, preserve its framework, conventions, content, and user changes where possible. Do not replace an existing working app with a fresh scaffold.

Implement **only Step 1**. Do not build destination data, the advisory engine, booking/request workflows, operator screens, or offline logic yet.

## 2. Tasks

### A. Repository inspection

- Inspect the current directory and identify whether a Next.js project already exists.
- Check `package.json`, lockfile, existing routes, styling, and scripts.
- Record the current state before modifying files.
- If there is existing work, adapt it rather than duplicating files or replacing the app.

### B. Project foundation

For a new repository only, create a Next.js App Router project with:

- TypeScript and strict type checking.
- Tailwind CSS.
- ESLint.
- `src/` directory and a consistent import alias such as `@/*`.
- npm as the default package manager unless the repository already uses another manager.

Use the currently supported stable setup command compatible with the installed Node.js version. Do not hardcode an old framework version without a reason. Do not add a database, auth provider, UI framework, map SDK, LLM package, or animation library.

### C. Minimal visual foundation

Create a restrained first-screen shell only:

- DwipPath text/wordmark placeholder.
- Natural White background (`#FAFCF8`).
- Deep Charcoal text (`#17251D`).
- Forest Green primary accent (`#14532D`).
- A simple responsive header and a minimal hero placeholder.
- Use a local landscape placeholder area if no licensed asset is available yet.

Do not build the full homepage in this step. The purpose is to establish the design tokens and page shell.

### D. Project quality baseline

- Add or verify scripts for development, build, lint, and type checking where supported.
- Ensure the root layout includes metadata and a sensible document title.
- Add a minimal README with project purpose, stack, setup, and a clearly marked “simulated prototype” note.
- Add `.gitignore` entries for dependencies, build outputs, local environment files, logs, and editor files.
- Do not commit `.env` files, secrets, tokens, or personal credentials.

### E. Git and deployment preparation

- Initialize Git only if this is not already a repository.
- Do not create a remote repository or deploy without the user's credentials/explicit account action.
- Prepare the app for a Vercel deployment and document the steps in README.
- If Vercel is already connected and deployment is explicitly available in the environment, deploy; otherwise leave a clear manual deployment checklist. Never claim it is live unless a verified deployment URL is returned.

### F. Scenario capture placeholder

Create `docs/SCENARIO_VERIFICATION.md` (or an equivalent clearly named file) containing the verification table from `PROJECT_BRIEF.md`.

The full official Devpost scenario was not included in the project materials. Do not invent its country description, exact wording, required theme, or deadline. Mark each missing item `TO VERIFY FROM OFFICIAL DEVPOST SCENARIO`.

## 3. Recommended initial commands

If the folder is empty, a typical starting command is:

```bash
npx create-next-app@latest dwippath --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd dwippath
npm run dev
```

If a project already exists, do not run the scaffold command over it. Use the repository's existing package manager and scripts.

Run the checks that exist in the repository, typically:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

If a script is missing, add only the minimal appropriate script or document why the framework's current setup does not provide it.

## 4. Out of scope for this step

- No island/route/operator/weather seed data.
- No advisory thresholds or status logic.
- No visitor trip form or booking/request action.
- No operator dashboard or role switcher behavior.
- No service worker, PWA queue, IndexedDB, or reconnect synchronization.
- No external API integrations.
- No extra tourism marketplace features.

## 5. Acceptance criteria — Done when

- [ ] Existing repository was inspected and preserved, or a new Next.js project was created safely.
- [ ] The app starts locally without a fatal error.
- [ ] TypeScript and lint checks pass, or any pre-existing failures are documented precisely.
- [ ] Production build passes.
- [ ] The design tokens and minimal responsive page shell are present.
- [ ] README contains accurate setup instructions and prototype limitations.
- [ ] Scenario verification placeholder exists and does not fabricate official details.
- [ ] No secrets or `.env` files were added to Git.
- [ ] Git status is clean or all intended changes are clearly listed for human review.
- [ ] Deployment is either verified with a real URL or explicitly left as a manual next action.

## 6. Manual verification

- [ ] Open the local application in a desktop browser.
- [ ] Open it in a narrow mobile viewport; the header and content do not overflow.
- [ ] Refresh the page; it loads again.
- [ ] Check the browser console for obvious runtime errors.
- [ ] Confirm the README setup commands match the actual repository.

## 7. Explain it back

Before moving to Step 2, the developer should be able to answer:

1. Which Next.js routing approach is this project using, and where does the homepage live?
2. What does the `@/*` import alias do?
3. Which commands check code quality and create a production build?

## 8. Commit suggestion

```text
step-1-project-foundation
```

## 9. Agent completion report

At the end, report:

- Existing/new repository status.
- Stack and package manager detected/used.
- Files created or modified.
- Exact lint/type-check/build results.
- Local run command.
- Deployment status and verified URL, if any.
- Any unresolved setup issue.

**Stop after Step 1. Do not start Step 2 until the human reviews and commits this step.**
