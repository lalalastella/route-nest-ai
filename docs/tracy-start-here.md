# Tracy Start Here — RouteNest AI Final UI Handoff

This is the short, current entry point for Tracy. The complete field and behavior rules remain in `docs/team-handoff.md`, and exact HTTP examples remain in `docs/api-contract.md`.

## 0. Accept repository access first

The GitHub collaborator invitation for `TracyZexiChen` is still pending. Accept the invitation to `lalalastella/route-nest-ai` before trying to push a branch.

Repository: https://github.com/lalalastella/route-nest-ai

## 1. Current source of truth

- Stella integration branch: `stella/frontend-fallback`
- Required baseline commit: `34e2242`
- Commit title: `feat: add map and sourced travel visuals`
- Do not continue from the deleted `tracy/angular-frontend` branch.
- Do not start from an older local clone without fetching first.

The baseline already includes the Express backend, Angular frontend, Sample Trip, AI integration, weather, map, place/hotel images, local persistence, accessibility behavior, tests, and submission scripts.

## 2. Read these files before changing code

Read in this order:

1. `docs/tracy-start-here.md` — branch workflow and final UI scope.
2. `docs/team-handoff.md` — frozen integration behavior and change rules.
3. `docs/api-contract.md` — exact API request, response, and error shapes.
4. `docs/team-ownership.md` — ownership and review responsibilities.
5. `docs/brand-theme.md` — RouteNest visual direction.
6. `docs/demo-script.md` — functionality that must remain easy to demonstrate.
7. `README.md` — assignment rubric evidence and remaining submission inputs.

Use `client/src/app/models.ts` and `shared/contracts/*.json` as the executable data references.

## 3. Merge Stella's baseline before development

Use a new Tracy-owned branch created from `origin/main`, then merge Stella's reviewed integration branch into it. This makes the handoff explicit in Git history.

```bash
git clone https://github.com/lalalastella/route-nest-ai.git
cd route-nest-ai
git fetch origin
git switch -c tracy/ui-final origin/main
git merge --no-ff origin/stella/frontend-fallback -m "merge: integrate Stella RouteNest baseline"
```

Before editing anything, confirm the merge contains the required baseline:

```bash
git merge-base --is-ancestor 34e2242 HEAD
git log -1 --oneline
```

The first command must exit successfully. Resolve no contract conflict by guessing; ask Stella if a merge conflict touches `server/`, `shared/contracts/`, `docs/api-contract.md`, or `client/src/app/models.ts`.

## 4. Install and verify the untouched baseline

```bash
npm ci
npm ci --prefix client
npm ci --prefix server
npm test
npm run build
npm run verify:preflight
```

Expected baseline:

- 18 backend tests pass.
- 15 frontend tests pass.
- Angular production build passes.
- Preflight passes with only the known final-input warnings: missing `demo.mp4`, Tracy's UCI email, and actual development hours.

If baseline verification fails before Tracy changes code, send Stella the failing command and complete output instead of patching the contract.

## 5. Tracy's final development scope

Primary goal: review and polish the existing Angular user experience without changing the frozen backend/data contract.

Tracy may update:

- `client/src/` UI, layout, component templates, and styles.
- Responsive behavior at desktop, tablet, and approximately 390-pixel mobile width.
- Keyboard flow, focus behavior, visible error messages, live-region wording, and mobile overflow.
- UI tests that prove the polish.
- `docs/brand-theme.md`, `docs/demo-script.md`, and the frontend/design portions of `README.md` when the implementation actually changes.

Do not change without a contract discussion:

- `server/`
- `shared/contracts/`
- API endpoint names, fields, enums, or error envelopes
- localStorage keys or route paths
- `proxy.conf.json`
- generated map/image data rules

Do not remove the credential-free Sample Trip, visual fallbacks, image attribution, skip link, focus management, live regions, reduced-motion support, or responsive breakpoints.

## 6. Acceptance checklist after Tracy's changes

Verify all of the following:

- Plan Trip, Itinerary, and Saved Trips all render and navigate.
- Sample Trip works with no OpenAI key.
- Form errors focus the error summary and link to the relevant controls.
- Weather failure does not erase the itinerary.
- Map and place/hotel images load or show the branded fallback.
- Removing a stop updates the total and Google Maps route.
- Saving survives refresh; reopening and deleting a saved trip work.
- Full keyboard flow works without a mouse.
- Desktop, tablet, and 390px mobile layouts have no horizontal overflow.
- `npm test` passes all 33 tests or an updated, explained total.
- `npm run build` passes.
- `npm run verify:preflight` has no new failures.

## 7. Complete the branch and prepare for one joint review

Tracy owns completion of the agreed frontend scope, including fixing UI issues, updating relevant tests and documentation, and leaving the branch in a reviewable state. Keep commits small, use Tracy's own Git identity, and push only the Tracy branch:

```bash
git push -u origin tracy/ui-final
```

Before the joint review, Tracy should complete these items directly on `tracy/ui-final`:

1. Finish the frontend/UX work and resolve all issues within Tracy's scope.
2. Add or update tests for behavior that changed.
3. Update the relevant frontend/design README descriptions when the implementation changes.
4. Replace Tracy's email and development-hour placeholders with truthful final information.
5. Run `npm test`, `npm run build`, and `npm run verify:preflight` successfully.
6. Commit and push all completed work; keep any known limitation clearly documented in the branch or pull-request description.

After both independent scopes are complete, Stella and Tracy perform one joint final review. They verify the complete workflow, merge the finished branch, confirm truthful team contribution details, and—when useful—record the demo and create/check the submission ZIP together. Neither teammate needs to manually relay routine file lists or command output during development unless a blocking contract problem requires coordination.
