# FREEzzz Platform — implementation status

Source of truth: `FREEzzzGames/Base`, `main`.

## 2026-12-24 Portal readability and touch controls

- Improved text contrast over video, type sizing, wrapping and touch targets. Fixed clipping in the card grid, navigation, profile, catalogs, chat composer and floating windows. Restored access to the hidden toolbar.
- After installing dependencies, run `npx playwright install chromium` or set `CHROMIUM_PATH` to an installed Chromium executable. Run `npm run build && npm run test:ui` from the repository root.
- The browser suite passed at seven viewport sizes from 320×568 to 1280×800. It covers the 23 MODULES cards, rotation, enlarged text, simulated Telegram insets, swipe navigation, tile editing and window controls. It uses local build files and mock chat responses. Live accounts, playback and native Telegram WebViews need separate verification.

## 2026-10-27 orphaned prototype cleanup

- Removed `freezzz-photoreal-map.ts`, `freezzz-world-detail.ts`, `freezzz-tenders.ts`, `pixel-soldier-3d.ts`, `space-marine-star-3d.ts`, `radio-config.ts`, and `visual-comfort.ts` after confirming they are not imported by the active TypeScript entry graph (`src/index.html` → `main.ts` / `electronics-lab-entry.ts`).
- Active RADIO functionality remains in `main.ts`, `radio-browser.ts`, and `radio-map.ts`; these were retained. Active HOME, GAME, emulator, EARTH, Shadow Diplomacy, and Shadow OS files were not removed.
- Validate the cleanup with the full pull-request CI before merging. Git history retains removed source if a future requirement explicitly reactivates a prototype.

## 2026-10-27 inactive legacy runtime cleanup

- Removed the unreferenced CARGO DECK entry, gameplay runtime, VFX, CSS, combat-core module, and operator model files. The canonical Vite entry (`src/index.html`) does not load the legacy entry; active GAME remains the open-games catalog with SPARK featured.
- This is source/repository hygiene, not a gameplay change. Git history preserves the removed source if it is ever explicitly needed again.
- Validation is required on the cleanup PR: typecheck, lint, portal smoke tests, build, and release smoke. No source is removed from `public/` by this cleanup.

## Execution protocol
- One functional block per release.
- Typecheck + build + release smoke before Pages deployment.
- Build queue cancels obsolete in-progress builds.
- Production deployment is serialized and skips stale SHAs.
- No UI constructor.
- Local developer tools are build-gated and never included in the normal production build.

## 2026-10-11 Functional release block

- Added module lifecycle transitions and adapter hooks to the canonical module manager.
- Wired GAME and LIVE activity cleanup through module lifecycle adapters rather than duplicate navigation conditionals.
- Isolated event-bus listener failures so one listener cannot stop the remaining listeners.
- Added a HOME **Continue game** action for the most recently played local library ROM. This relaunches the selected ROM; it does not claim to restore an in-game save state.
- Added emulator launch preflight checks for system support, filename extension, non-empty ROM size and required browser APIs.
- Added localized recovery UI for render failures in LIVE, CHAT and LIBRARY, with a retry action that keeps the portal shell available.
- Added scripts/portal-core-smoke.mjs and made it a required CI step before build/deployment. It exercises event isolation, module lifecycle transitions and emulator preflight.
- Release acceptance still requires the matching GitHub Actions build/deploy/published-build verification. Real Telegram Android touch, DS touch, LIVE playback, CHAT connection, RADIO playback and frame-rate checks remain device/runtime tasks and must not be inferred from source tests.

## Repository hygiene and quality gates (2026-10-09)

- Expanded `.gitignore` for Node/Vite, Android/Gradle, IDE, and local environment artifacts.
- Added ESLint with targeted correctness rules for TypeScript/JavaScript source.
- Centralized Android plugin and library versions in `android/gradle/libs.versions.toml`.
- Added KtLint and Android Lint steps to the Android workflow.
- Added ProGuard keep rules for `MainActivity` and `OverlayService`; release minification remains disabled pending a verified minified build.
- Lint gates are newly added; their first CI results must be checked and any existing findings fixed before treating them as green.

## LAW 2.0

- [x] 01 Source of Truth — Base/main fixed as the only repository.
- [x] 02 Architecture Foundation — module contract, registry, event bus and platform state introduced without rewriting existing module mechanics.
- [x] 03 Full Audit — route, dependency, runtime and UI audit completed for the current architecture pass.
- [x] 04 Green CI — validation and Pages deployment gates are active; current release is verified by GitHub Actions.
- [x] 05 Reproducible Build — deterministic build manifest, release smoke and SHA gate are implemented.
- [x] Constructor concept removed from runtime and CSS.
- [x] Local developer diagnostics isolated behind `VITE_FREEZZ_DEV_TOOLS=1`.
- [x] Portal economy remains excluded.
- [ ] 06 Composition Root
- [x] 07 Module Manager — route transitions, adapter registration, lifecycle callbacks and isolated failures implemented.
- [ ] 08 Module Contract — registry foundation exists; full module adapters remain.
- [x] 09 Event Bus — navigation/profile/media events are wired; listener failures are isolated and unsubscribe removes empty listener sets.
- [ ] 10 Platform State — foundation exists; full persistence/adapters remain.
- [ ] 11 Web UI / Logic separation
- [ ] 12 Web Adapters
- [ ] 13 Responsive
- [ ] 14 Touch / Keyboard / TV
- [ ] 15 Runtime Smoke
- [ ] 16 LIVE Creator Registry
- [ ] 17 LIVE Provider Registry
- [ ] 18 LIVE Status Service
- [ ] 19 LIVE Playback Resolver
- [ ] 20 LIVE UX
- [ ] 21 CHAT production module
- [ ] 22 RADIO
- [ ] 23 LIBRARY
- [ ] 24 GAME Runtime
- [ ] 25 Rust/WASM where justified
- [ ] 26 GAME Catalog / Runtime separation
- [ ] 27 Telegram adapter
- [ ] 28 Android host
- [ ] 29 Web/Telegram/Android/TV convergence
- [ ] 30 Security / Performance
- [ ] 31 Production Gate


## 2026-10-05 Code Audit

- Separated static combat line-of-sight geometry from node collision geometry.
- Fixed tower/node line-of-sight being blocked by the node's own collision rectangle.
- Fixed projectile mob hit tracking to use stable mob IDs instead of mutable array indices.
- Added per-frame collision-geometry caching to avoid repeated allocations during movement/path resolution.
- Verified TypeScript typecheck, production build, release smoke, Pages artifact generation and published-build verification on the resulting validation chain.

## 2026-10-09 SPARK UI/mechanics audit

- Audited `public/spark.html` against the current SPARK gameplay: character selection, HP/energy/scrap HUD, weapon pickups, console repair, virtual movement stick, jump, dash, hold-to-fire, aim assist, enemy roster, Colossus phases/weak point, win/loss states, and mobile safe-area handling remain present.
- Removed redundant CRT/vignette overlays that stacked darkening effects; retained the scan-line and edge-light effects.
- Removed unused `.btn.small` and `.pad` CSS rules left over from earlier control layouts.
- Character/enemy/boss drawing remains in the same HTML runtime; no separate portal economy or old tender/mission interface was added.
- The audit confirms source-level presence only; runtime behavior still requires the published build and device smoke test to be checked.

## 2026-10-09 Ichiraku Ramen portrait release pass

- Rebranded the existing SPARK runtime as **Ichiraku Ramen // Shinobi Ops** without replacing the working combat simulation.
- Restored the 360×640 logical portrait viewport and removed the landscape-only gate, rotate-screen overlay, and the duplicated/stacked CSS override blocks.
- Retained vertical camera tracking and expanded the world height to 900 units; raised the ground plane so upper platforms and the lower arena remain visible across vertical camera movement.
- Reworked the UI palette toward ramen-shop reds, lantern amber, warm cream, and night-village charcoal; replaced the industrial skyline with layered night-market facades and lanterns.
- Renamed arena markers to Ichiraku, rooftops, market, and shrine; medkit pickups now identify as ramen recovery, while existing weapon, enemy, boss, and three-phase combat mechanics remain.
- Source commit: `98523c5163a90f4a289d6cc66a8ffddf1b4390bf`. This is a source change, not yet a runtime/device smoke-test claim; validate CI and published output before marking it released.

## 2026-10-09 Ichiraku menu backdrop implemented in code

- Added a procedural canvas-rendered night-village / ramen-shop backdrop directly to `public/spark.html`; no external image URL or separately loaded asset is required.
- The menu state now renders the backdrop as its full-screen canvas scene, including moonlight, mountain silhouettes, village buildings, warm ramen signage, lanterns, stools, sakura petals, and vignette lighting.
- Reduced the menu overlay opacity and styled the character panel so the scene remains visible behind the existing character selector.
- Gameplay rendering remains on the existing path after the menu state; existing character selection and combat mechanics are preserved.
- Source commit: `0ba9e69d51a174fb07874d16e059bf99762779a2`.
- Runtime/device appearance and mobile performance still require smoke testing after deployment.

## 2026-10-09 Ichiraku hub UI implementation

- Replaced the single centered start panel with a responsive portrait hub containing Home, Shinobi, Arsenal, Missions, and Settings screens.
- Added the supplied Ichiraku Ramen logo as a separate asset at `public/assets/ichiraku-logo.jpg`; the logo is not drawn into the menu background.
- Added a level/operation selector, operator selection panel, weapon cards tied to the existing four weapon definitions, settings toggle for sound effects, and a functional pause/resume/restart/home flow.
- Existing arena simulation, weapon pickups, enemy behaviors, combat controls, and boss logic are retained.
- Mission 1-1 launches the existing arena; additional mission cards are explicitly locked and are not represented as implemented levels.
- UI source commit: `b0bdbd4ebedd4c27a95fef264d4a5905cc4ae3a3`; follow-up interaction fixes: `209af0f119d32e907b780f3d927b945f176526`.
- Device-level visual verification remains pending; the concept board is a design target, not proof that every pictured asset or animation is implemented. Enemy and character art still needs a dedicated asset pass against the approved sprite reference.

## 2026-10-10 Portal release-gate correction

- Corrected the canonical project context: GAME is SPARK / Ichiraku Ramen: Shinobi Ops; CARGO DECK is only a legacy redirect, not the active runtime.
- Expanded `scripts/release-smoke.mjs` to require the published portal entry, SPARK console page, embedded SPARK game page, and core runtime modules. It also verifies that the console embeds SPARK and that the game page loads the SPARK runtime.
- This closes a validation gap: the previous smoke test could pass while the GAME route or its core runtime files were absent from the production artifact.
- Verified release commit: `73fbc69cc7ad6662d84352ff6b12f77e1883e7f1`; build, typecheck, ESLint, SPARK runtime validation, release smoke, Pages deployment, and published-build verification passed in [workflow run 38091886209](https://github.com/FREEzzzGames/Base/actions/runs/38091886209).
- Real Telegram Android touch, module-isolation, LIVE playback, CHAT connection, RADIO playback, LIBRARY import/emulation, and SPARK FPS remain device/runtime checks; they are not marked complete by this source-level gate.


## 2026-10-16 GAME catalog integration

- Added a searchable, category-filtered GAME catalog with 142 browser-game entries and 10 additional open-game projects/collections.
- Preserved SPARK / Ichiraku Ramen: Shinobi Ops as a featured in-portal game; external individual games can be launched in an iframe with an external-open fallback and source links.
- Added responsive mobile-first styling and RU/DE/EN catalog labels.
- **Verification status:** source commits are pushed to `main`; the latest GitHub Actions workflow must be checked for typecheck, lint, build, release smoke, Pages deployment, and published-build verification. External URLs, iframe restrictions, mobile touch, and per-game licensing/assets have not all been individually verified.


## 2026-10-19 EARTH CONTROL integration pass

- Registered `earth` as an independent route in the canonical module manager.
- Added a dedicated HOME card, bottom navigation entry, embedded monitor, and isolated stylesheet; the portal shell remains in control of navigation.
- Corrected the coordinate display to the Pforzheim area to match the configured weather request.
- Reworked the dashboard to a readable single-column layout on phone widths and expanded the embedded viewport height.
- Added RU/DE/EN localization for the dashboard and its portal entry; weather labels now use Open-Meteo weather codes rather than only showing day/night.
- Expanded the bottom navigation grid to seven destinations so EARTH is not clipped on narrow devices.
- The GitHub Actions run for the latest commit must pass typecheck, lint, architecture/interaction smoke, build and release smoke before this change is treated as released. Telegram-device visual and API checks are still required.

## 2026-10-21 GORD CONTROL LAB fidelity requirement

- Established a source-first standard for hero mechanics and skill animation: official MLBB hero data/patch notes first, original skill showcase/gameplay footage for trajectories, timing, hit areas and visual cues, with dated specialist guides used only for corroboration.
- The latest generic flash/spark pass is a visual foundation, **not** proof of high-fidelity implementation. Per-skill mechanics and visuals still require reference-by-reference work and verification.
- Do not claim “99% similarity” until each skill has been compared and remaining differences are documented. JavaScript syntax and CI success do not establish runtime or animation fidelity.
- Reference starting points: [official hero database](https://www.mobilelegends.com/en/hero), [official patch notes](https://www.mobilelegends.com/news/patch-notes), and specialist current-data guide pages linked from the simulator.


## 2026-10-24 RADIO Garden integration

- Replaced the RADIO route's Radio Browser station search/carousel/player UI with a direct Radio Garden entry and embedded view at `https://radio.garden/`.
- Added a prominent external-open action using the portal's external-link bridge and a plain official URL fallback for browsers/WebViews that block embedding.
- Removed the automatic Radio Browser preload and the old station-loader path from portal startup.
- Mobile iframe sizing and fallback-link styling added in `src/styles.css`.
- **Release verification pending:** the Pages workflow is currently blocked before typecheck/build by the existing Procedural Studio smoke assertion `Missing expected audio/project capability: await Tone.loaded()`. The Radio Garden embed itself still requires runtime verification in Telegram Android; external-site framing policy may prevent iframe playback. No claim of a successful deployment is made.

- Follow-up: the Procedural Studio smoke assertion was updated to check for `Tone.loaded()` rather than requiring the exact spelling `await Tone.loaded()`; the runtime uses `Tone.loaded()` inside a timeout race. The new Pages run must still verify typecheck/build/deployment.


## 2026-10-30 FREEzzz AI assistant module

- Added an independent AI route and a dedicated mobile-first chat entry to the portal HOME workspace.
- Added a separate Vite entry for the assistant UI; chat history is stored locally in the user's browser and sent only as the recent conversation context.
- Added an authenticated backend gateway to the OpenAI Responses API. Telegram Web App init data is validated server-side; the OpenAI API key remains server-only and is never shipped to the browser.
- Added request validation, context limits, provider timeout handling, no-store Responses requests, and rate-limit cost weighting.
- Added Render environment configuration for `OPENAI_API_KEY` (secret), `OPENAI_MODEL` (default `gpt-6-luna`), and `AI_ALLOWED_TELEGRAM_USER_ID` (owner-only allowlist).
- **Activation requirement:** set `OPENAI_API_KEY` in the existing Render service environment and deploy the updated service. AI chat remains unavailable until the secret is configured.
- **Verification boundary:** source changes alone do not prove CI, deployment, Telegram authentication, or a successful paid API call. Verify GitHub Actions and the published Telegram Mini App after merge and backend deployment.


## 2026-10-30 FREEzzz AI mobile UI correction

- Persist the service-status badge and notice across transcript rerenders; sending a message no longer resets the badge to the initial checking state.
- Keep the composer and footer in dedicated non-overlapping grid rows, constrain the textarea height, and allow the footer to wrap on narrow Telegram WebView widths.
- Keep the AI module within its parent viewport rather than forcing a second independent viewport height.
- Verify typecheck, lint, build, release smoke, Pages deployment, and Telegram Android layout after publication.


## 2026-10-30 FREEzzz AI portal context bridge

- Added a same-origin, source-verified postMessage handshake between the portal shell and isolated AI iframe.
- AI can optionally receive only the active module name, UI language, available module names, and build identifier.
- Context sharing is OFF by default and requires an explicit toggle. The interface explains exactly what is sent.
- Backend validates context against a fixed allowlist before including it in OpenAI instructions.
- No module contents, Telegram chats, profile data, files, credentials, or private records are exposed.
- This is read-only navigation/context integration, not general module execution or file access.


## 2026-10-30 FREEzzz AI developer gateway

- Added owner-authenticated GitHub repository status, tree and bounded file-read routes, fixed to FREEzzzGames/Base.
- GitHub credential is read only from Render GITHUB_TOKEN; it is never returned to the browser.
- Added DEV panel to check live credential validity and repository permissions from Telegram.
- Initial gateway is read-only. Changes, PR creation, CI and deployment approval are not enabled yet.
- Branch: feature/freezzz-ai-dev-mode. Validation and review required before merge.


## 2026-11-02 FREEzzz Agent System — cloud-only foundation

- Added the FREEzzz Agent System panel to the existing FREEzzz AI module.
- Added a Cloudflare Worker execution plane in `workers/agent-system` using Workers AI, Workflows, and KV.
- The workflow coordinates five specialist roles: Coordinator, Researcher, Developer, Tester, and Independent Auditor. A final Coordinator step composes the report.
- Workflows provide durable multi-step execution; task records and agent event logs are retained in KV for 30 days. Closing the Telegram Mini App does not cancel an already-created Workflow.
- The existing Render backend remains the authenticated gateway. It validates Telegram initData and the configured owner ID before proxying to the Cloudflare Worker through a shared server-side secret.
- The worker reads a bounded set of public files from `FREEzzzGames/Base` main. Repository content is untrusted input.
- **First-release boundary:** analysis, proposed changes, test plans, and independent audit only. No repository writes, commits, CI execution, or deployments are performed by agents yet. The UI states this explicitly.
- Default team model: `@cf/zai-org/glm-4.7-flash`; Independent Auditor uses a separate `@cf/google/gemma-4-26b-a4b-it` model. Both are listed as available on Workers Free. Cloudflare documents a 10,000-Neuron daily Workers AI free allocation; Workflows are available on Free with finite daily execution/step limits. This is a quota-limited free setup, not unlimited inference.
- Added a manual GitHub Actions deployment workflow and CI syntax/config validation for the Worker.
- **Deployment status: NOT DEPLOYED.** Required GitHub Actions secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `AGENT_BRIDGE_SECRET`. Required Render variables: `AGENT_CLOUD_URL`, `AGENT_BRIDGE_SECRET`. `AI_ALLOWED_TELEGRAM_USER_ID` and Telegram auth configuration must already be present.
- **Verification status:** source changes are committed to `main`; GitHub Actions validation and Cloudflare deployment still need to be checked. Do not mark the system operational until CI passes, the Cloudflare Workflow is deployed, Render is configured, and an end-to-end task is completed.


## 2026-11-20 Cardputer ADV voice terminal — initial implementation

- Added `hardware/cardputer-voice-terminal/` as an isolated module in Base/main.
- Added a minimal Arduino/M5Cardputer firmware target: Space push-to-talk, PCM16 capture, WebSocket transport, two-phrase text UI, `;` / `.` scroll, nine voice-selectable palettes, speaker volume commands, and conversation-synced RGB LED.
- Added a local Node WebSocket gateway with device-token authentication, PCM WAV conversion, whisper.cpp STT, configurable OpenAI-compatible local coordinator endpoint, Piper TTS, and unit tests for voice commands and WAV parsing.
- Added a dedicated GitHub Actions workflow for gateway tests and PlatformIO compilation.
- Source implementation commits: `4dba12cc63a83694ff6c684bf626795a9b6747eb`, `ae9b5753d4223abfd993fa3ffce9cd230eb33a6e`, `211f7c40eaed244e69be4ac27125903b7af8bb04`, `e90a392e62350ca9f763c8f8ddc6abd337df3797`, `c332f88b408dd715cea22bdf8ca6e000af901029`.
- This is an initial source implementation, not a verified firmware release. GitHub Actions must pass; exact board compilation and physical keyboard/audio/LED behavior remain validation gates. The local AI coordinator endpoint and local STT/TTS model paths must be configured on the Ubuntu host.


## 2026-11-20 Cardputer ADV implementation verification update

- Firmware source revision: `4a2d0326a5525b00fb0fb02760272d1daed348c0` (Base/main; documentation-only commits followed).
- Scroll keys are the direct `;` and `.` keys because M5Cardputer library 1.1.1 does not expose dedicated arrow-key constants/state fields.
- Palette is the seven spectral rainbow colors plus white and black. RGB LED data uses SK6812 on GPIO21; GPIO38 is left untouched because it is shared with the display backlight power rail.
- Firmware switches the shared audio path between microphone capture and speaker playback.
- Gateway tests and Node syntax check pass on the current revision.
- PlatformIO firmware compilation is still being checked by GitHub Actions. No verified BIN artifact or physical-device test is available yet. Do not mark this as a released/flash-ready build.
- The gateway is ready to use a local OpenAI-compatible chat endpoint, but Base does not yet provide a local PC coordinator/agent runtime. `AI_CHAT_URL` must point to the actual local coordinator before Cardputer commands reach the PC agent system.


## 2026-11-20 Cardputer gateway startup correction

- Fixed the gateway start command to load the server-local `.env` automatically using Node.js 22+'s built-in `--env-file=.env` support. No new runtime dependency or lockfile is required.
- Shell/service environment variables retain precedence over values in `.env`. A missing `.env` file fails startup instead of silently running with empty configuration.
- Clarified that the sample `AI_CHAT_URL` points to an Ollama-compatible endpoint only as an example; it is not the FREEzzz local agent coordinator. A real local coordinator endpoint still must be deployed and configured.
- Updated Cardputer gateway README with the corrected startup flow and integration boundary.
- Firmware artifact from run `44724878936` was downloaded and inspected: ESP32-S3 image, 1,370,272 bytes; SHA-256 `629fec947621d81cddca2ff98f37b20b3b6911b3effd0b19926a47424c73370b`. It contains placeholder CI credentials, not the user's Wi-Fi/token.
- Gateway tests and syntax check must be re-run after this change. Ubuntu-host end-to-end STT/AI/TTS and physical Cardputer testing remain unverified.


## 2026-11-20 Cardputer → AgentWebUI integration

- Replaced the required separate LLM endpoint path with a preferred authenticated AgentWebUI adapter in `hardware/cardputer-voice-terminal/server/index.mjs`.
- Gateway signs in through `POST /api/login`, retains the session cookie server-side, selects the first available agent from `GET /api/agents` (or uses `AGENTWEBUI_TARGET`), creates one chat per Cardputer WebSocket session, posts recognized text, follows the SSE events route, and reads the saved assistant text.
- AgentWebUI password remains in the HUB-side `.env`; it is never sent to firmware. The configured example address is the observed HUB bind address `192.168.0.207:3000`.
- Updated Piper invocation for current Piper CLI using `-m`, `-f`, and `--input-file`; this avoids relying on the older `--model/--output_file` flags.
- Added `server/install-hub.sh`: one-shot Ubuntu setup for Whisper.cpp + Russian small model, Piper + `ru_RU-irina-medium`, AgentWebUI gateway service, private device token, Wi-Fi-specific Cardputer secrets, PlatformIO firmware build, and systemd service. It does not install a local LLM.
- Gateway tests, syntax check, and installer `bash -n` pass in Cardputer workflow run [44748084084](https://github.com/FREEzzzGames/Base/actions/runs/44748084084). Firmware compile in that run was still in progress at the time of this status update.
- End-to-end operation against the live AgentWebUI, local STT/TTS installation, and physical Cardputer audio/Wi-Fi behavior remain unverified until the HUB installer is run and the device is tested.

## 2026-11-20 Cardputer gateway — existing HUB integration without local speech models

- Updated the gateway to send recognized speech text to the existing AgentWebUI API at `http://192.168.0.207:3000`, using its authenticated chat/session endpoints. The gateway, not Cardputer, holds the AgentWebUI session cookie.
- Removed Whisper.cpp/Piper as mandatory setup dependencies. STT now supports an OpenAI-compatible `/audio/transcriptions` endpoint; TTS supports `/audio/speech` with WAV output. The Speech API key is stored only in the HUB-side `.env`.
- Updated `install-hub.sh`: no CMake, local speech model downloads, or local speech runtime installation. It requests AgentWebUI password, Speech API key, and Wi-Fi credentials; creates a device token; builds firmware; and installs the gateway service.
- Firmware protocol and UI are unchanged. Cardputer continues to connect to HUB on TCP/8765 using its device token.
- Source changes committed to Base/main: gateway cloud speech adapter, environment template, installer, and README.
- **Not yet deployed to the Ubuntu HUB.** The gateway is not running with this new configuration until the installer is executed and the AgentWebUI password plus Speech API key are entered locally. No live Cardputer connection or physical-device test is claimed.
- GitHub Actions validation is running for the latest source commit; record final status after the run completes.
