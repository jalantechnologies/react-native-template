# Continuous Delivery

GitHub Actions + Fastlane handle preview, production, and permanent-preview deployments for Android and iOS.

- **Triggers:** PR events (preview deploys), merged PRs to `main` (auto version bump), and version-bump commit pushes to `main` (production + permanent preview).
- **Issue routing:** file CD issues in GitHub with the `Devops` label so deployment owners are notified.

## Workflow Flow Diagram

```mermaid
flowchart TB
  PR[Pull Request opened or updated] --> PRWF[cd.yml]
  PRWF --> PRCHANGED{App code changed?}
  PRCHANGED -->|Yes| PRDEPLOY[Build Android preview, send it to the Firebase tester group<br/>and update the PR comment link]
  PRCHANGED -->|No| PRSTOP[No preview]

  MERGE[PR merged into main] --> VBWF[version-bump.yml]
  VBWF --> VBCHK{Semver label present?}
  VBCHK -->|No| VBSKIP[Skip bump and downstream release workflows]
  VBCHK -->|Yes| VBPUSH[Push chore: bump version commit to main]
  VBPUSH --> PRODWF[production.yml]
  VBPUSH --> PPWF[permanent_preview.yml]
  PRODWF --> PRODRN[Release notes validation]
  PRODRN --> PRODBUILD[Build Android and IOS production apps]
  PRODBUILD --> PRODDEPLOY[Deploy Android apk to Play + iOS .ipa to App Store]
  PRODDEPLOY --> PRODRELEASE[Publish GitHub Release with production artifacts]
  PPWF --> PPRN[Release notes validation]
  PPRN --> PPBUILD[Build signed Android/iOS preview artifacts]
  PPBUILD --> PPPUBLISH[Publish preview GitHub Release]
```

## Preview Deployments ([`cd.yml`](../.github/workflows/cd.yml))

**What runs**

- Trigger: every non-draft pull request that changes app code (`src/`, `assets/`, `.env`, `index.js`, `app.json`, the Babel and Metro config, `android/`, Gradle files, the Ruby and npm lock files) or this workflow. A pull request doesn't need release notes for a preview.
- Environment injection: Doppler secrets write environment-specific `.env` values for preview builds.
- Android preview build (Firebase App Distribution):
  - Builds a release APK of `ANDROID_PREVIEW_FLAVOR` (default `preview`), so the `.preview` package installs alongside production, signed with the preview keystore (`ANDROID_PREVIEW_KEYSTORE_*` secrets).
  - Takes `versionName` from [`package.json`](../package.json). Every preview has `versionCode` 1: Android refuses only a lower code than the installed one, so testers can switch between pull requests' builds in either direction.
  - Uploads the APK, sets the tester notes (`PR #<number>: <title>`, the commit and the version) and sends the release to the tester group in the `ANDROID_FIREBASE_TESTER_GROUP` repository variable. Testers in that group get an email and see the build in the App Tester app.
  - Deletes the pull request's earlier releases once the new one is out, and comments on the pull request with the release's install link.
  - On close, `clean.yml` deletes the pull request's releases: those whose notes start with `PR #<number>:`.
- iOS preview build (TestFlight, switched off until #361):
  - Takes marketing `version` from [`package.json`](../package.json)
  - `build_number` = `<PR_NUMBER><YYMMDDHHMM>` for uniqueness per PR (example: PR `123` at `2502141030` -> `1232502141030`)
  - Uses Fastlane with preview signing, attaches release notes, and comments on the PR with build link.
- PR comment summarizes Firebase + TestFlight artifacts with links.

## Automatic Version Bump ([`version-bump.yml`](../.github/workflows/version-bump.yml))

**Trigger:** the push a merged pull request makes to `main` (`push` on `main`; the workflow looks up the merged PR from the pushed commit and skips its own `github-actions[bot]` commits). GitHub restricts `pull_request_target` on public repositories by default, so the workflow doesn't use it.

**Why bot is required**

- `main` is protected for security and regular code changes are expected to land via pull requests only.
- Version bump is a post-merge automation commit, so it needs a controlled bypass identity.
- This project uses `Better Software-version-bump-bot` as that controlled identity.

**What runs**

- Uses GitHub App `Better Software-version-bump-bot` (configured at org level) for authenticated push to `main`.
- Creates GitHub App token using:
  - `VERSION_BUMP_APP_ID`
  - `VERSION_BUMP_PRIVATE_KEY`
- Reads semver label from merged PR:
  - `semver: patch` / `semver: minor` / `semver: major`
- If no semver label exists:
  - Marks bump as skipped in summary.
  - Resets `docs/release_notes/release_notes.md` to the placeholder, committing `chore: reset release notes template` only when the file changed.
  - Production and permanent preview do not run from this merge.
- If semver label exists:
  - Bumps the version in `package.json` and `package-lock.json`.
  - Rotates `docs/release_notes/release_notes.md` -> `docs/release_notes/<new_version>.md`.
  - Creates fresh `docs/release_notes/release_notes.md` with template placeholder.
  - Commits `chore: bump version to v<new_version>`.
  - Pushes to `main` with retry logic to handle races.

**Fork requirement**

- For forks, this workflow requires equivalent credentials in that fork:
  - preferred: GitHub App installation with branch-ruleset bypass + `VERSION_BUMP_APP_ID` and `VERSION_BUMP_PRIVATE_KEY`, or
  - fallback: a PAT with repo/workflow access and bypass rights.
- Required permissions for the GitHub App:
  - Read access to metadata and pull requests
  - Read and write access to actions and code (repository contents)

## Production Deployment ([`production.yml`](../.github/workflows/production.yml))

**Trigger:** push to `main` with path filters for:
- `package.json`

**Execution guard:** runs only when commit subject matches:
- `^chore: bump version to v[0-9]+\.[0-9]+\.[0-9]+$`

**What runs**

- Release notes validation using current package version file:
  - `version` from [`package.json`](../package.json)
  - notes file derived as `docs/release_notes/<version>.md`
  - file must exist, non-empty, <= 500 chars, and not placeholder-only content
- Notes are written to Fastlane metadata for Android and passed for iOS release notes.
- Doppler secret injection for production env values.
- Android production build → Google Play Internal track:
  - Takes `versionNameOverride` from [`package.json`](../package.json)
  - Calculates `versionCodeOverride = major*10000 + minor*100 + patch`
  - Uses `ANDROID_PRODUCTION_FLAVOR` (default `production`).
- iOS production build → App Store Connect:
  - `version` from [`package.json`](../package.json)
  - `build_number` derived from marketing version (e.g., `1.0.13` → `1000013`).
- After both store deployments succeed, a GitHub Release tagged `v<version>` is created (or updated if it already exists) with:
  - Title: `Release v<version>`
  - Body populated from `docs/release_notes/<version>.md`
  - Android AAB and iOS IPA attached as release assets
  - Marked as the latest release

## Permanent Preview ([`permanent_preview.yml`](../.github/workflows/permanent_preview.yml))

**Trigger:** same as production (push to `main` with `package.json` path filter).

**Execution guard:** runs only when commit subject matches:
- `^chore: bump version to v[0-9]+\.[0-9]+\.[0-9]+$`

**What runs**

- Validates release notes for current package version (`docs/release_notes/<version>.md`).
- Builds Android preview (release-signed) and iOS preview (release-signed) with timestamped build numbers.
- Publishes artifacts to GitHub Actions and to a GitHub Release tagged `preview-v<version>` with title `Preview Release v<version>`. This release is not marked as latest.

## Release Notes Structure & Gates

Two release-note files are used across the pipeline:

1. Rolling PR notes file: [`docs/release_notes/release_notes.md`](./release_notes/release_notes.md)
   - optional: a pull request may fill it for the next version's notes; previews don't need it
2. Versioned release notes file: [`docs/release_notes/<version>.md`](./release_notes/)
   - created by `version-bump.yml` from the rolling file, or from the merged pull request's title when the rolling file is still the placeholder
   - validated by production and permanent preview workflows

Validation rules:
- File must exist.
- File must not be empty/whitespace-only.
- File must be <= 500 characters.
- File must not be placeholder-only content.

## Environment Variables (GitHub Secrets)

| Name                              | Purpose                                                               |
| --------------------------------- | --------------------------------------------------------------------- |
| `ANDROID_GCP_JSON_BASE64`         | Base64 GCP service account JSON for gcloud/Firebase App Distribution. |
| `ANDROID_FIREBASE_PROJECT_NUMBER` | Firebase project number for Android distribution.                     |
| `ANDROID_FIREBASE_APP_ID`         | Firebase App Distribution app ID.                                     |
| `ANDROID_FIREBASE_TESTER_GROUP`   | Repository variable (not a secret): alias of the Firebase App Distribution tester group that gets every pull request's build. |
| `ANDROID_PREVIEW_KEYSTORE_FILE`   | Base64 keystore that signs Android preview builds. Keep it out of Doppler, whose values are built into the app. |
| `ANDROID_PREVIEW_KEYSTORE_PASSWORD` | Preview keystore password.                                          |
| `ANDROID_PREVIEW_KEY_ALIAS`       | Repository variable (not a secret): alias of the key in the preview keystore. As a secret, GitHub would mask every occurrence of the word in the logs. |
| `ANDROID_PREVIEW_KEY_PASSWORD`    | Password of the key in the preview keystore.                          |
| `ANDROID_PREVIEW_FLAVOR`          | Preview flavor (default `preview`).                                   |
| `ANDROID_PRODUCTION_FLAVOR`       | Production flavor (default `production`).                             |
| `ANDROID_APP_IDENTIFIER`          | Android applicationId for Play uploads.                               |
| `ANDROID_FIREBASE_API_KEY`        | Firebase API key for Android deploys.                                 |
| `ANDROID_KEYSTORE_FILE`           | Base64 keystore for signing Android builds.                           |
| `ANDROID_KEYSTORE_PASSWORD`       | Keystore password.                                                    |
| `ANDROID_KEY_ALIAS`               | Keystore alias.                                                       |
| `ANDROID_KEY_PASSWORD`            | Key alias password.                                                   |
| `GPLAY_SERVICE_ACCOUNT_KEY_JSON`  | Play Console service account key for uploads.                         |
| `VERSION_BUMP_APP_ID`             | GitHub App ID used by the version-bump workflow.                      |
| `VERSION_BUMP_PRIVATE_KEY`        | GitHub App private key used to mint installation tokens for that app. |
| `SONAR_TOKEN`                     | SonarQube auth token (used in CI checks).                             |
| `SONAR_HOST_URL`                  | SonarQube server URL.                                                 |
| `DOPPLER_PREVIEW_TOKEN`           | Doppler token for preview env injection.                              |

For this organization, the configured GitHub App is `Better Software-version-bump-bot`.

### iOS Secrets

| Name                                      | Purpose                                  |
| ----------------------------------------- | ---------------------------------------- |
| `IOS_APPLE_ID`                            | Apple Developer App-specific Apple ID.   |
| `IOS_APP_IDENTIFIER`                      | iOS bundle identifier.                   |
| `IOS_APP_STORE_CONNECT_API_KEY_B64`       | Base64 App Store Connect API key (.p8).  |
| `IOS_APP_STORE_CONNECT_API_KEY_ID`        | App Store Connect API key ID.            |
| `IOS_APP_STORE_CONNECT_API_KEY_ISSUER_ID` | App Store Connect API issuer ID.         |
| `IOS_APP_STORE_TEAM_ID`                   | App Store Connect Team ID.               |
| `IOS_DEV_EMAIL`                           | Apple Developer account email.           |
| `IOS_KEYCHAIN_PASSWORD`                   | Password for the temporary CI keychain.  |
| `IOS_MATCH_DEPLOY_KEY`                    | SSH key for Match certificates repo.     |
| `IOS_MATCH_PASSWORD`                      | Match repo decryption password.          |
| `IOS_MATCH_REPOSITORY_URL`                | Git URL for Match certificates/profiles. |

## CD-related issues

Open a GitHub issue with the `Devops` label (and any relevant labels) and include the failing workflow run link.
