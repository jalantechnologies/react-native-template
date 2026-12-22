# Automation & Tooling

This project uses GitHub Actions, Doppler, and Fastlane to run PR previews and post-merge releases.

## GitHub Workflows

Read deeper workflow behavior in [CI](./ci.md) and [CD](./cd.md).

- [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) — Pull request checks (lint, type-check, tests, SonarQube, security scan).
- [`.github/workflows/pr-labeler.yml`](../.github/workflows/pr-labeler.yml) — Separate PR hook that validates semantic titles and auto-applies `type:`/`semver:` labels (see [CI guide](./ci.md#pr-titles--auto-labeling)).
- [`.github/workflows/cd.yml`](../.github/workflows/cd.yml) — PR preview deployments (Android to the Firebase tester group, iOS to TestFlight) when app code changes.
- [`.github/workflows/version-bump.yml`](../.github/workflows/version-bump.yml) — Runs after PR merge to `main`, bumps version, rotates release notes, and pushes bump commit.
- [`.github/workflows/production.yml`](../.github/workflows/production.yml) — Production deploys from the version-bump commit pushed to `main`.
- [`.github/workflows/permanent_preview.yml`](../.github/workflows/permanent_preview.yml) — Permanent preview release from the same version-bump commit.
- [`.github/workflows/clean.yml`](../.github/workflows/clean.yml) — Cleans preview artifacts when PRs close.

## Automatic Version Bumping (Detailed)

### Trigger and concurrency

- Trigger: `push` to `main`. GitHub restricts `pull_request_target` on public repositories by default, so the workflow runs on the push a merge makes and looks up the merged PR from the pushed commit.
- Job condition: skips commits authored by `github-actions[bot]` (its own bump and reset commits). For any other push, the run fails if no merged PR introduced the pushed commit, so a missed bump shows up and can be re-run.
- Concurrency group: `version-bump-main` to serialize bumps on `main`, with `queue: max` so every pending run waits its turn instead of being cancelled by a newer one.

### Authentication and push identity

- This repo uses the GitHub App identity `Better Software-version-bump-bot` for automated version bump commits.
- The app is installed at organization level, and its credentials are managed as organization secrets.
- We use this bot because `main` is protected for security: direct pushes are restricted and normal development changes must go through pull requests.
- The bot is the controlled exception for only the post-merge automation commit (`chore: bump version to v...`).
- The workflow creates a GitHub App installation token with:
  - `VERSION_BUMP_APP_ID`
  - `VERSION_BUMP_PRIVATE_KEY`
- Pushes use that App token, which allows controlled bypass of branch rulesets configured for the app/bot identity.
- If this project is forked, the same automation will not work out-of-the-box unless the fork configures either:
  - an equivalent GitHub App with bypass permission and matching secrets, or
  - a PAT with required repo/workflow access and branch-ruleset bypass capability.

### Required bot permissions (GitHub App)

For `Better Software-version-bump-bot` (or an equivalent fork bot), configure:

- Read access to metadata
- Read access to pull requests
- Read and write access to actions
- Read and write access to code (repository contents)

### Fork setup checklist

If an outsider forks this repository and wants the same release automation:

1. Create/install a GitHub App (or use a PAT fallback) that can bypass branch protections/rulesets for the target branch.
2. Grant the app the permissions listed above.
3. Add secrets in the fork repository:
   - `VERSION_BUMP_APP_ID`
   - `VERSION_BUMP_PRIVATE_KEY`
4. Ensure `main` branch protections allow the app as a bypass actor for version bump commits.
5. Keep workflow files unchanged so merge -> version bump -> production/permanent-preview remains deterministic.

### Bump resolution and skip behavior

- The workflow reads labels on the merged PR and maps:
  - `semver: major` -> `major`
  - `semver: minor` -> `minor`
  - `semver: patch` -> `patch`
- With a semver label, `docs/release_notes/release_notes.md` becomes `docs/release_notes/<new_version>.md`. If it's still the placeholder, the merged PR's title is written to `<new_version>.md` instead.
- If no semver label exists, the job resets `docs/release_notes/release_notes.md` to the placeholder (one `chore: reset release notes template` commit, only when the file changed) and exits with a "Version Bump Skipped" summary.

## Downstream Release Triggering

- `production.yml` and `permanent_preview.yml` are both `push` workflows on `main`.
- They are triggered by the version-bump commit push.
- Both use a strict commit-subject regex gate:
  - `^chore: bump version to v[0-9]+\.[0-9]+\.[0-9]+$`
- Both use `on.push.paths` for:
  - `package.json`

This guarantees production/permanent-preview runs happen only from the version-bump commit path.

## Reusable Local Actions

- [`.github/actions/inject_doppler_secrets`](../.github/actions/inject_doppler_secrets) — Fetches environment secrets from Doppler and writes `.env`.
- [`.github/actions/release_notes_check`](../.github/actions/release_notes_check) — Validates release notes (exists, non-empty, <= 500 chars, placeholder removed) and outputs note text.
- [`.github/actions/select_xcode`](../.github/actions/select_xcode) — Selects Xcode 26.3 on the macOS runner for every iOS build.
- Preview deploy actions:
  - [`.github/actions/deploy_android_preview`](../.github/actions/deploy_android_preview)
  - [`.github/actions/deploy_ios_preview`](../.github/actions/deploy_ios_preview)
  - [`.github/actions/update_preview_comment`](../.github/actions/update_preview_comment)
- Production/permanent preview actions:
  - [`.github/actions/deploy_android_production`](../.github/actions/deploy_android_production)
  - [`.github/actions/deploy_ios_production`](../.github/actions/deploy_ios_production)
  - [`.github/actions/permanent_preview_android`](../.github/actions/permanent_preview_android)
  - [`.github/actions/permanent_preview_ios`](../.github/actions/permanent_preview_ios)
  - [`.github/actions/permanent_preview_release`](../.github/actions/permanent_preview_release)

## Doppler Secret Injection

- Preview workflows use `DOPPLER_PREVIEW_TOKEN`.
- Production workflows use `DOPPLER_PRODUCTION_TOKEN`.
- Secrets are injected at runtime so local source never stores environment secrets.

## Fastlane Entrypoints

### Android (`android/fastlane/Fastfile`)

- `pr_deploy` — PR preview to Firebase App Distribution.
- `deploy_android_production` — Production deploy to Google Play.
- `android_permanent_preview` — Signed preview artifact for GitHub Release.
- `pr_cleanup` — Cleanup for closed PRs.

### iOS (`ios/fastlane/Fastfile`)

- `pr_deploy` — PR preview to TestFlight.
- `production_deploy` — Production deploy to App Store Connect.
- `ios_permanent_preview` — Signed preview artifact for GitHub Release.
- `pr_cleanup` — Cleanup for closed PRs.

## Where to File Issues

Use the `Devops` label on GitHub issues for pipeline or deployment issues.
