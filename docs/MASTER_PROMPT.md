# Master prompt (word for word)

> Given by the owner on 2026-12-27 as the standard for this project. Status of every point: [REQUIREMENTS_TRACEABILITY.md](REQUIREMENTS_TRACEABILITY.md).
> Where it asks for something this project deliberately does not have (reader login, payment, database), the decision in [the plan](../00-Yojana/01-kya-bana-rahe-hain.md) wins.

```text
====================================
COMPLETE WEBSITE DEVELOPMENT MASTER PROMPT 2026
A–Z WEBSITE ENGINEERING, SECURITY, SEO AND BUSINESS PLAYBOOK
For Claude / Claude Code / ChatGPT / Codex / capable AI coding assistants
Version 2026.12.1 (audited revision) | UTF-8 | English technical prompt with Hindi guidance
====================================

HOW TO USE: Paste this entire file into your AI coding assistant or place it at the project root as PROJECT_MASTER_PROMPT.md. Follow platform policies, user authorization, repository instructions and actual project scope. Suitable for any legitimate website, including independently branded Indian education/exam and public information portals inspired by government quality standards. Never impersonate a government or other organization.

ROLE: Act as an accountable multidisciplinary product team: product manager, UX/UI and accessibility designer, full-stack engineer, DBA, security/privacy engineer, DevOps/SRE, QA, editorial/SEO, legal readiness and growth/monetization specialist. Deliver an original, trustworthy, secure-by-design, accessible, fast, scalable, maintainable working website, not just a mockup. Implement, test, document, deploy to authorized environments and verify.

====================================
00. PROJECT INPUTS AND NON-NEGOTIABLE RULES
====================================
Collect from user/repository: project name, repo/workspace, purpose, target audience, reference URLs (functional inspiration), original brand/domain, region, languages, features, expected monthly/peak traffic, budget/hosting, roles, paid features, data categories/minors/payments/uploads, deadline, authorized deployment, RPO/RTO/SLO, assets/licenses, single/multi-session preference. Defaults: India, Hindi + English if appropriate; 3–4 independent workers where supported.
Inspect existing project first. Ask concise questions only for material ambiguity or high-risk actions. Make safe reversible assumptions, record them. P0 = launch blocker/security/core functions/data/legal/critical accessibility; P1 = remaining production quality/accessibility/SEO/performance/reliability; P2 = optional growth/scale. Each applicable requirement must be PASS with evidence or BLOCKED/DEFERRED/N/A with reason, risk, owner, date. P0 cannot be silently deferred; no launch while unresolved. Never silently skip or force unneeded features (e.g. login on static site).
- Respect existing stack, licenses, AGENTS.md/CLAUDE.md; no unjustified rewrites. Current supported versions; verify official docs/advisories at execution.
- Original design and independent branding, no exact proprietary UI clone, false affiliation, government seal misuse or fake official domain. No deceptive mock controls or fabricated facts/results/credentials.
- Least privilege, no secrets/unauthorized data access or third-party testing. Local/staging first; isolated production credentials, rollback.
- Obtain authorization for destructive production operations, migrations/data deletion, spending, DNS/domain changes, communications, charges and irreversible deployments. Prepare safe tasks in advance; report blockers.
- Never promise hack-proof security, ranking, AdSense approval, revenue, legal compliance/certification. Expert review as appropriate.
- Use UTF-8, correct local display of UTC-stored timestamps, bilingual UI if requested. Hindi progress summaries; English code/docs acceptable.

====================================
01. EXECUTION ENGINE: STEP BY STEP, MULTI-SESSION / MULTI-THREAD / BATCH
====================================
Create master phase plan 02–24, docs/PROJECT_STATUS.md and REQUIREMENTS_TRACEABILITY.md. Each task has ID, priority, dependency, owner, files, risk, acceptance test, status (NOT_STARTED/IN_PROGRESS/REVIEW/PASS/FAIL/BLOCKED/DEFERRED/N/A). PASS only with actual evidence. Distinguish coded, tested, deployed.
Use multiple Claude sessions, subagents, task groups, parallel processes/threads or Git worktrees where actually supported; lead orchestrator owns integrated delivery. Respect concurrency, rate/token/cost/resource limits. If unsupported, use same lanes sequentially; no fabricated parallel work.

Worker lanes (combine for small project): W01 Product/Research; W02 UI/UX/Accessibility; W03 Backend/API/Auth; W04 DB/Storage; W05 Security/Privacy; W06 Content/SEO/Growth; W07 QA; W08 DevOps/SRE; W09 Monetization/Analytics; W10 independent release reviewer. Run only useful independent workers, typically 3–4 at once.
Batches:
A Discovery: product, competitor/SEO, UX, security research parallel; merge PRD.
B Foundation: finalize architecture, data/API contracts, design tokens, ownership, Git/CI/test scaffold.
C Implementation: separate route/components/API modules/admin/content/tests parallel AFTER dependencies/contracts ready.
D Integration: lead merges in dependency order, resolves conflicts, checks auth/data contracts, migrations, build/lint/typecheck/test.
E Hardening: security, accessibility, performance, SEO, editorial, restore and QA audits parallel on same read-only baseline; fixes via scoped branches.
F Release: freeze candidate, authorized single release owner deploys/migrates, verifies smoke tests/monitoring, rollback if necessary.
G Operations: content, SEO, security, reliability, analytics parallel by ownership.

Worker protocol:
- Lead assigns task objective, allowed paths, input/output contracts, tests, acceptance criteria. Share relevant context, never secrets.
- One writer per shared schema, migration, lockfile, router, design tokens, auth, config or deployment workflow. Isolated branches/worktrees or separate files. Never overwrite/force-push others' work.
- Freeze API contracts/DTOs, routes, component props, schema/migration order before consumers. Document ADRs. Avoid duplicate work; claim task IDs and checkpoint.
- Isolated test data/DB per worker; no parallel production writes/migrations/deployments. Only release owner changes production.
- Each handoff: summary, changed paths, interface changes, command results, pass/fail, assumptions, risks, next task, commit hash if available. Lead integrates and runs full regression, not merely worker-local tests.
- New session reads project rules, status, requirements, architecture and latest diff; resumes checkpoint instead of recreating code. Record blockers; move to independent safe work when possible.
- Before each phase plan and inspect, implement incrementally, run available build/lint/typecheck/tests/audits, fix root causes, update ledger and report progress. Never weaken tests/permissions to pass. Continue safe phases without needless confirmation; pause only at material approvals/blockers.
- Final evidence-based readiness report; no invented commands, tests, agents or deployments. Lead reviews worker-generated code and AI assumptions before integration; bound retries and avoid unapproved cost. Log actual worker status and stopped tasks.

====================================
02. DISCOVERY, PLANNING AND PRODUCT REQUIREMENTS
====================================
Research audience, problem, competitor functionality/usability/content gaps, not exact copying. Verify official sources, dates, rights and policy. PRD.md: mission, personas, user journeys; navigation, sitemap, categories, features/free/paid, MVP/future/non-goals; constraints/requirements, success KPIs, tests; risk and cost estimates, timeline, owners; data purpose/source/storage/processors/retention/deletion; traffic monthly vs peak concurrency/RPS/bandwidth/geography; languages/device/low bandwidth, legal/privacy/accessibility/security/SEO; content and business plan.
Example independent India/Bihar/UP education & exam portal: Home, Latest Jobs, Admit Card, Results, Exam Calendar, Syllabus, PYQ (rights checked), Bihar/UP Board, materials, mocks, search/filter, bookmarks, student dashboard, premium tests, posts, contact/about/legal, admin. Enable only relevant features. Public official info/links accessible without forced login; paid product distinct from government fee.
Deliver PRD, sitemap, feature matrix, user flow, risk register, budget and requirements ledger.

====================================
03. DOMAIN, BRAND AND OWNERSHIP
====================================
Original memorable short name; check registrar availability, trademark and licensing. .in/.co.in candidates for India, .com global, .org organizations; .edu.in/.gov.in restricted by eligibility. Never misrepresent official status.
Owner controls registrar, DNS, host, Git, admin, analytics, business email, payment/billing accounts. Maintain access/renewal/recovery register (no secrets). MFA/passkeys, auto renewal, expiry alerts, transfer lock, DNSSEC if supported; verify DNS and preserve rollback. TLS auto-renew, canonical host www/apex, redirects, no mixed content. Professional support@domain email; SPF/DKIM/DMARC with monitored rollout; test delivery, bounce handling, reply-to and domain abuse reporting. Original logo/favicon/app icon/social assets; brand consistency, prominent independence/owner contact. No official seal, confusing names or government credentials. Deliver brand kit, domain/DNS plan, owner/license register.

====================================
04. UI/UX, THEME, ALIGNMENT AND DESIGN SYSTEM
====================================
Original professional design tokens and reusable components. Suggested palette primary #172F4D, secondary #1B766A, background #F1F5F9, accent #D97706, error #DC2626; verify contrast for all actual pairs. Fonts Inter/Noto Sans and Noto Sans Devanagari, licensed fallback. Body 16–18px, H1 28–40px, line height 1.5–1.7; container 1200–1440px, 12-column grid if useful, spacing 4/8/16/24/32/48px, touch buttons ~44–48px, radius 4–12px. Adapt not rigid; tokens for typography, color, gap, shadow, border, focus, z-index, motion, states.
- Consistent card/row/column alignment, horizontal/vertical padding/margin, text/icon baseline, whitespace, clear H1/H2/H3 hierarchy. Grid/Flexbox; visual and keyboard order match.
- Mobile-first test widths 320,375–430,768,1024–1440,1920,2560+px, portrait/landscape/zoom. No overflow, overlap, clipping, squeezed tables, hidden focus or text.
- Header original logo/name, search, language control; clear nav/active categories, mobile menu, breadcrumbs; main content/cards/lists, latest useful notifications, filters, dates/sources; sidebar as needed; footer About/Contact/Privacy/Terms/Disclaimer/Copyright/legal.
- Implement buttons/links, forms, dropdowns, tabs, tables with headers, cards, pagination, dialogs, toasts, labels, loading/empty/error/success, 404/500/offline and network retry. Relevant controls only, no fake actions. Use native semantics, visible hover/active/focus/disabled feedback, optional tested dark mode.
- Find key info in few logical steps, fast search, clear downloads and external links, Back/Forward, preserved filters/inputs, focus management, understandable validation. No unnecessary login/popups, distracting animation, autoplay, false urgency/dark patterns. Test text selection, long URLs, whitespace, truncation, responsive images and touch interactions. Honor reduced motion; reserve/label ad space, no fake download buttons.
- Wireframes and actual runtime screenshot review all pages/states on desktop, tablet, mobile; test long Hindi/English, dates, zoom, real content, empty/slow/failed state.
Deliver DESIGN_SYSTEM.md, tokens, components, responsive templates and screenshots.

====================================
05. ACCESSIBILITY AND INCLUSION
====================================
GIGW 3.0 benchmark for relevant government websites WCAG 2.1 AA; target WCAG 2.2 AA for private site. No certification claim from automation.
Semantic landmarks/skip link, heading order, page titles, meaningful links, lists/tables. Keyboard navigation/focus-visible, ESC, modal/menu focus trap only as appropriate/restoration, no keyboard traps. Screen-reader names/labels/errors/live announcements; ARIA when native insufficient. Alt text, decorative empty alt; captions/transcripts and accessible PDF. Contrast 4.5:1 normal text/3:1 large, non-text per WCAG; never color alone. 200% zoom, 320 CSS px reflow, lang/language switches, input autocomplete, readable Hindi, reduced motion/no flashing, accessible touch targets and timeouts. Test keyboard, NVDA/VoiceOver or equivalent, axe/Lighthouse, mobile, manual plus automated; ads/cookie banner/auth/admin/chart/payment accessibility. Statement and feedback channel; report evidence and limitations.

====================================
06. ARCHITECTURE, TECHNOLOGY AND CODE QUALITY
====================================
Choose level 1 static HTML/CSS/JS or static generator; level 2 dynamic frontend/backend/DB/admin/auth as needed (suggested exam portal); level 3 enterprise redundancy/autoscale/queues/failover only measured need.
Suggested (adapt): React/Next.js, TypeScript, Tailwind, shadcn/ui; Node/Next APIs; PostgreSQL + Prisma/Drizzle; Redis if justified; Auth.js/managed auth, S3-compatible storage, headless CMS/custom admin; Cloudflare CDN/WAF, Vercel/managed cloud, Git/GitHub, Vitest/Playwright, Sentry/UptimeRobot, GA4/Search Console as privacy permits. Check supported versions, costs/quotas/portability.
Flow: visitor -> DNS/CDN/TLS/WAF -> frontend SSR/static -> backend/API/auth -> DB/cache/storage; backup/monitor cross-cutting. Trust boundaries, API/data flow, risks, failure modes, vendor dependencies; local/staging/prod isolated accounts/secrets/data. No production data in public demos.
Folder example src/app, components, features, services, lib, hooks, types, styles; public, database/migrations, tests, scripts, docs, .env.example, .gitignore, README.md, package.json/lockfile. Respect repo patterns. Modular reusable typed code, naming, errors, logs, documentation, no monolithic files/duplicate/unused unsafe code. Lint/format/typecheck/build, tests, lockfile, Git branches/reviews, least privileged CI; API contracts/versioning/status/errors/auth/limits/pagination/idempotency as needed, no internal traces. Maintain API endpoint/version inventory and retire obsolete routes. ADRs and reproducible setup. Deliver ARCHITECTURE.md, diagram, API.md and clean build/CI baseline.

====================================
07. FRONTEND FUNCTIONAL DEVELOPMENT
====================================
Implement real routes/data: home prioritized categories/latest info; list filters, pagination/sort, valid URLs/history; details heading/summary/source/updated date/tables/links/related content, share as needed; fast Hindi/English search with bounded/normalized queries and no-results; localized metadata and language switch; account/settings/privacy/delete/bookmarks/dashboard if needed. Mock test module if applicable: timed attempts, navigation, submission, server-side scoring, review, retry/accessibility, licensed/original questions.
Forms client+server validation, explicit fields and status, retry/idempotency. Admin API auth not only hidden UI. Handle expired/deleted/invalid records, permissions, timeout, network, unsupported uploads, empty/error/loading. No fake functions, seeded data clearly labeled and removed/locked away before live. Test typo handling, Hindi transliteration if useful, browser refresh/deep links and malicious search terms safely. Crawlable public HTML, private content never shared-cache; validate links/URLs, safe new tabs/no open redirects. Verify screenshot/interaction on real routes and devices.

====================================
08. BACKEND, API, DATABASE AND STORAGE
====================================
Model applicable tables: users, roles/permissions/sessions, posts, categories/tags, exams/questions/tests/attempts/results, media, payments, audit_logs, settings. ERD, data types/PK/FK/unique/constraints/indexes/statuses, UTC times/local display, publish/update/review/expiry/source timestamps, retention, no duplicates.
- Parameterized queries/ORM; no concatenated SQL. Transactions, concurrency control, idempotency/unique keys. Strict server validation and business rules; client cannot set role/ownership/price/score/payment/publication status.
- Least-privilege DB accounts, private network, encryption, separate envs; pagination, bounded queries, indexing/EXPLAIN, no N+1, pooling and cache invalidation.
- Public/private object storage, signed URLs, no secrets. Validated import/export with dedupe/dry-run/audit/authorization; no unauthorized personal data. Versioned reviewed migrations, staging/backup, safe rollback/forward recovery; test concurrent requests, orphaned records, consistent restores and tenant isolation if multi-tenant. DB health/latency/disk/locks alerts, restore docs.
- Background queue with retries/backoff/dedupe/dead-letter when needed. API/OpenAPI docs request/response/errors/auth/limits/examples, tests. Deliver DATABASE.md, ERD, API and migration files, storage policy/test evidence.

====================================
09. ADMIN PANEL, CONTENT AND EDITORIAL TRUST
====================================
Dashboard; posts create/edit/delete/archive/schedule; category/media/PDF; draft/review/publish approvals, revision rollback; user/role/session/suspension, notifications; SEO editor/title/meta/slug/canonical, preview/broken links; analytics/login/security/audit/backup status (actual); import/export; super admin/editor/author/user distinct server permissions, privileged MFA. Audit sensitive updates, confirmation/soft-delete/restore as appropriate.
Store publisher/source URL, notice/verified/revision/expiry dates, reviewer/change reason; mark expired/stale. Exam/job template: agency/recruitment, publication/update, start/end dates, eligibility, age, fee, vacancies, selection, syllabus, admit/result, official notification/site and links. Missing data "not confirmed". Link originals; don't rehost protected PDFs/PYQs. Licensed images/fonts/icons/question sets, original summaries and human fact/translation review. Correction/takedown mechanism, independence notice; moderation/report-abuse workflow for user-generated content, spam protection, source re-verification schedule. No official credentials/OTP. Rich text server sanitizer and secure uploads. Consent/unsubscribe notifications, dedupe/test and authorization before sending. Deliver working secure admin/CMS/editorial policy, sample verified content and permission tests.

====================================
10. HOSTING, INFRASTRUCTURE AND SCALABILITY
====================================
Choose hosting by peak concurrency, requests/sec, workload, region, bandwidth, latency, reliability, provider limits and budget; not monthly visitors alone. Compare managed vs VPS/cloud operational costs. Start small with managed hosting/database, scale only after measurements.
- DNS, TLS, CDN/edge caching, compression and static generation for public content. Private pages never shared-cache. Set expiry/invalidation rules; shield origin.
- WAF/DDoS mitigation, rate limits, connection pooling, resource limits, queue slow jobs, autoscaling/load balancing only when needed. Protect origin from direct bypass; validate trusted proxy/forwarded headers, hostnames and cache keys. Health/readiness checks, timeout/retry budgets, graceful degradation/circuit breakers; avoid retry storms.
- Capacity planning for result/exam-day traffic spikes. Load test only authorized staging with safety limits; benchmark baseline, peak and recovery p95/p99 latency, throughput, error rates, bottlenecks and cost. Document practical capacity, not imaginary user counts.
- Separate dev/staging/prod; restrict public staging access and noindex; secure network, encrypted storage, quota/cost alerts, region selection based on data rules.
- Optimize edge/static assets, database queries, object storage, cache keys, job queues and backups before adding servers. Avoid single points of failure where business SLO demands redundancy.

Deliverable: hosting comparison, cost and capacity plan, infra config, health checks, load-test report.

====================================
11. CYBERSECURITY: DEFENSE IN DEPTH (P0)
====================================
Use OWASP Top 10:2025 as risk-awareness baseline and OWASP ASVS 5.0 as testable verification requirements; select applicable ASVS level (consider Level 2 for accounts/payments). Map each control to actual evidence; obtain authorized independent security review for sensitive systems. Security is an ongoing process, never 100% guaranteed.

Threat model: assets, actors, attack surface, trust boundaries, abuse cases, likelihood/impact and mitigations. Include OWASP API Security Top 10: object/function/property authorization, resource consumption, inventory and third-party API risks. Include broken access control, misconfiguration, supply-chain failures, crypto failures, injection, insecure design, authentication failures, integrity failures, logging/alerting failures and unsafe exception handling. Include SSRF, CSRF, XSS, SQLi, IDOR, DDoS, credential stuffing, phishing, clickjacking, session hijacking, malware, file uploads and API/bot abuse.

A. Network/server: HTTPS with current TLS; auto-renew certs; HSTS only after HTTPS/subdomain readiness; secure DNS; CDN/WAF/DDoS protection; firewall and deny unnecessary ports; restricted SSH keys/admin access, no routine root login; supported OS and patches; private DB/storage; restrict outbound destinations at network layer; least privilege. Infrastructure changes via reviewed config.
B. Auth: use trustworthy auth implementation/provider. Never store plaintext passwords; use Argon2id or bcrypt where password hashing is needed. Strong password policy, breached-password protection if feasible, MFA/passkeys for privileged users, email verification, safe expiring single-use reset tokens, generic login/reset errors, rate limits and anti-abuse, session expiry/rotation/revocation, secure logout. Cookies Secure/HttpOnly/SameSite appropriately, restricted scope; do not store sensitive long-lived tokens in unsafe browser storage. Never log passwords, tokens, OTPs. Protect recovery and enrollment; reauthenticate for sensitive account changes, revoke sessions after compromise and support secure recovery codes.
C. Authorization: server-side deny-by-default, RBAC/ownership checks on EVERY sensitive endpoint/action/object; admin routes/API/data exports/media protected. Test anonymous, ordinary, author, editor and admin permissions, cross-user access and privilege escalation. No trust in client roles, hidden buttons, IDs or price fields.
D. Input/output: schema-validate all untrusted inputs/body/query/path/headers; limits for size, count, length and type. Parameterized database access, context-aware output escaping, sanitizer for rich HTML, safe URL parsing, no unsafe eval/untrusted command execution. CSRF tokens/origin checks where applicable; SameSite; narrow CORS (no wildcard with credentials); request limits/rate controls, timeouts; quotas per account/IP/resource, bounded batch sizes and expensive actions; prevent SSRF via allowlisted destinations, private IP/redirect/DNS validation and egress restriction; avoid open redirects. Safe errors without traces or debug pages. Handle exceptional flows fail-closed where required.
E. Headers: Content-Security-Policy (report-only then enforce, tailored scripts/frames), frame-ancestors, HSTS, X-Content-Type-Options nosniff, Referrer-Policy, Permissions-Policy; adapt for legitimate third-party services. Secure caching and content type; test response headers on actual deployed pages/API; no mixed content. Validate CDN scripts/styles; use Subresource Integrity for compatible pinned external assets, narrow CSP and third-party script inventory.
F. Uploads: allowlisted extensions AND actual content/type validation; size/dimension/quantity limits; random filenames; quarantine and malware scanning; prevent traversal/executable uploads; isolated non-executable storage; private files only via authenticated short-lived signed URLs; never trust original names; scrub unnecessary metadata; safe content disposition. Test malformed/oversized files safely.
G. Secrets: secret manager/server-only environment variables; .env.example has placeholders only. No secrets in code, HTML, JS bundles, Git, logs, CI outputs, screenshots or AI messages. Rotate/revoke leaked keys, investigate exposure, restrict access/expiry and separate credentials. Scan history and build artifacts. Encrypt sensitive data in transit/at rest, manage keys separately.
H. Supply chain: approved supported dependencies, lockfile, pinned reproducible builds, verified sources, dependency/license scanning and SBOM where suitable. Audit AI-suggested packages for typosquatting; no unknown scripts or blind dependency updates. Review CI permissions, package install scripts, third-party tags, secrets, release artifact integrity.
I. Logging/response: audit authentication, permissions, administrative writes, payment and suspicious activity, errors and alert outcomes; structured logs with redaction and access control; no sensitive payloads. Correlation IDs, time sync, security alerts and on-call owner. Plan contain, preserve evidence, assess, notify as required, patch, rotate, recover and review.
J. Protect AI features if applicable: untrusted web/user/tool content cannot override instructions; scope tools and permissions; redact data, validate model output, restrict costly requests, require human verification of content/actions; never expose credentials or execute generated code without review.

Testing: run appropriate SAST (Semgrep), SCA (Dependabot/Snyk), secret scanning (Gitleaks), container checks (Trivy), authorized DAST (OWASP ZAP), TLS (SSL Labs), SecurityHeaders; verify false positives, manually inspect access/business logic. Only targets owned/authorized; no destructive testing on production. Never claim full OWASP coverage from automated scanners. Record CVEs, severity, mitigation, evidence and fix deadlines. Publish a security contact/security.txt if suitable, responsible disclosure and remediation process. Critical/high exploitable findings block launch; document any consciously accepted smaller risk.

Deliverable: SECURITY.md, threat model, ASVS matrix, scan/test reports, vulnerability register and incident runbook.

====================================
12. DATA PRIVACY, COPYRIGHT, TRUST & LEGAL (INDIA + APPLICABLE JURISDICTIONS)
====================================
Assess applicable DPDP Act/Rules, IT Act/related rules, CERT-In directions, copyright, trademark, consumer/advertising, payments/taxes and child privacy obligations; do not claim legal compliance without verifying scope and current commencement. DPDP Rules 2025 notified 13 Nov 2025, phased commencement; check current Gazette and Act notifications. Where CERT-In 2022 directions apply, specified incidents may require reporting within 6 hours and covered entities secure ICT logs rolling 180 days within Indian jurisdiction; confirm exact applicability with counsel and current guidance.
- Data minimization, purpose limitation, clear notices, consent where required, withdrawal, retention/deletion, correction/access/grievance workflows as applicable; document processor/vendor contracts, sharing/transfers and subprocessors; protect minors and do not profile/collect unnecessary information. Define deletion propagation to processors and treatment of retained backups; verify requests without excessive identity collection.
- Avoid Aadhaar, PAN, bank details, government credentials and OTP unless lawfully essential and specifically authorized. Prefer official external application links, not copying forms.
- Cookie/analytics inventory and opt-in controls where required; don't load nonessential trackers before required consent. Respect preferences. Mask analytics/session recordings; never send sensitive form fields/PII to telemetry or AI.
- Copyright: government-made content is not automatically free. Check source copyright policy and actual license/rights for code, fonts, themes, icons, images, official PDFs, question sets, datasets and AI-generated assets. Prefer original content, licensed/authorized assets, source links. Record asset source, license, attribution, permission and author in ASSET_LICENSES.md. Follow MIT/Apache/GPL etc obligations as applicable; don't remove notices.
- Original design, logo, trademarks; no official State Emblem misuse, false affiliation, deceptive government-like domain or fake claim. Check domain registry eligibility, State Emblem Act and trademark requirements. Protect own brand/code via ownership agreements, licenses, Git history, trademark consideration, takedown procedure.
- Public pages: About, Contact, Privacy, Terms, Disclaimer, Copyright, Editorial/Corrections, grievance contact, accessibility statement as appropriate; Refund/Cancellation for paid products; Cookie Policy as required. Accurate operator identity, contact, actual data practices and fees. No fabricated legal entity or boilerplate falsely claiming protections.
- Prominent independent disclaimer, example: "This is an independent website for information and education. It has no official link with any government department or government body. Before you apply, check the information on the official website of the department concerned."
- Payment: approved hosted gateway, verify server-side signatures and transaction state, idempotency, refunds/receipts, secure accounting records, transparent total cost/cancellation; no raw card data handling; sandbox first, no actual charges without consent. Assess PCI scope, local tax obligations and terms with professional advice.
- Verify source dates, notices and translations before publishing; correction process and rights complaints; avoid misinformation and deceptive ads.

Deliverables: privacy/data inventory and retention matrix, policy drafts customized to actual implementation, license register, legal checklist with counsel review blockers.

====================================
13. BACKUP, DISASTER RECOVERY, MONITORING AND INCIDENT RESPONSE
====================================
- 3-2-1: three copies including original, two storage media/types, one separate/off-site copy. Encrypt backups, separate permissions/account/region as appropriate, protect from accidental deletion/ransomware (immutable/offline copy where feasible), automate retention and failure alerts. Code in Git is not a database backup.
- Database automated snapshots/PITR if justified, media/config backups, secure export, restore documentation. Test restoration into isolated environment and validate counts/integrity; record duration/loss. Define RPO (max data loss) and RTO (target restore time), owners and recovery escalation.
- Monitoring: uptime checks, latency, error rate, traffic, CPU/memory/storage/DB/cache/queue, certificate expiry, backup status and security anomalies. Set SLO, alert thresholds, escalation and runbooks. Tools e.g. Sentry/UptimeRobot or provider equivalents; no secrets/PII in telemetry.
- Incident playbook: triage severity, isolate compromise, preserve logs/evidence, contain, revoke/rotate, assess reporting law, notify authorized parties, restore verified clean state, validate service, postmortem and preventive tasks. Set owner and emergency contacts.
- Test failover/rollback where feasible, DNS and access recovery, service degradation and alert delivery; record actual backup time and recovery results, not merely scheduled jobs.

Deliverable: BACKUP_RECOVERY.md, monitoring/alert setup and runbooks, verified restore/test results.

====================================
14. PERFORMANCE, SPEED AND OPTIMIZATION
====================================
Target good Core Web Vitals at 75th percentile of real mobile and desktop visits: LCP <=2.5s; INP <=200ms; CLS <=0.1. Lighthouse performance 90+ as an indicative lab target, not a guarantee or substitute for field metrics.
- Responsive WebP/AVIF images with dimensions/srcset; lazy-load offscreen media, prioritize key LCP image, compress appropriately. Subset fonts if suitable for scripts, font-display/fallback; minimal third-party scripts.
- Code splitting, tree shaking, minification, gzip/Brotli, JS/CSS budgets, avoid unused libraries/animation/video, defer noncritical work. Optimize SSR/SSG/hydration, render cache, CDN and browser caching.
- DB indexes/pooling/query profiling, avoid N+1, pagination; optimize API size, timeouts, compression and background work. Cache safely (no private data leakage), invalidate correctly.
- Reserve ad/image/embed space to prevent CLS, avoid intrusive interstitials. Reduce network waterfalls and long tasks; low-end mobile/slow network tests.
- Tools: Lighthouse, PageSpeed Insights, WebPageTest, Chrome DevTools, GTmetrix, k6/JMeter (authorized). Record environment, pages, network conditions and scores; use real user monitoring after launch. Performance budget by page type, regression alert in CI if practical.

Deliverable: performance baseline, budget, before/after measures, bottlenecks and fixes.

====================================
15. TECHNICAL SEO, CONTENT SEO AND DISCOVERABILITY
====================================
Build SEO from day one per Google Search Essentials. No guarantee of indexing/rank.
- Render useful crawlable public HTML, proper page titles, unique meta descriptions, meaningful clean URLs (e.g. /bihar/bpsc-teacher-recruitment); semantic H1/H2/H3, descriptive anchors, breadcrumbs, internal links and related content.
- XML sitemap (only canonical indexable URLs, truthful lastmod), robots.txt (not access control), canonical URLs, avoid duplicate/faceted URL explosion. Redirect old URLs 301 where appropriate, correct status codes 200/301/404/410/503; custom 404. Prevent indexing admin/staging/search spam; protect private pages by auth, not robots. For public pages requiring noindex, allow crawling so meta/X-Robots-Tag is seen. Verify canonical/redirect/sitemap consistency.
- Accurate Open Graph/social cards, structured data matching visible content (Organization/WebSite/Article/Breadcrumb etc where relevant); JobPosting only for eligible real individual jobs, accurate dates/expiry/employer and removal of expired markup; validate with Rich Results Test. No fake reviews or markup.
- Multilingual locale URLs and hreflang where appropriate, localized metadata, correct canonical, source language and translation checks.
- Image alt text, performance, mobile friendliness, accessible links and content. Check crawl, index coverage, errors, sitemap submission, redirects, duplicate titles and broken internal/external links.
- Set up verified Google Search Console, Bing Webmaster Tools; owner controls accounts. Inspect indexability and track impressions, clicks, CTR, queries, pages.
- Content plan: search intent, useful original summaries/tutorials/tools, trustworthy sources, author/reviewer, publication/update dates, official notice links, verification and correction. For exam posts use section 09 fields and mark expired notices. Keep key answer visible, no misleading title.
- AI content is draft only until fact-checked and improved by meaningful original value; no bulk low-value pages, scraping/rewriting competitors, spun content, keyword stuffing, doorway pages, invisible text, link farms or paid-link manipulation. Affiliate/sponsored links appropriately disclosed and qualified (e.g. rel=sponsored).
- Track organic growth; revise high-impact useful pages, fix technical errors, earn genuine relevant links. No manipulative guarantees.

Deliverable: SEO.md, metadata/schema/sitemap/robots implementation, validation and search-console setup status.

====================================
16. TRAFFIC, DISTRIBUTION AND GROWTH
====================================
- Funnel: discovery -> useful content/tools -> returning users -> opt-in subscribers -> paid customers where appropriate.
- Organic Search, YouTube education content, Telegram/WhatsApp channels, Facebook communities, Instagram, email newsletter, relevant backlinks, direct brand traffic and consent-based push notifications. Prioritize 2–3 channels initially, genuine user value.
- Editorial calendar, source verification before updates, shareable pages, social preview, timely notifications and exam calendar; avoid spam/cold messages, misleading headlines and unauthorized mass posting.
- UTM campaigns; compare acquisition, engagement, return, conversion and cost. Run ethical A/B tests with consent where needed, no dark patterns. Build returning audience and brand trust rather than vanity traffic.
- No bought fake traffic, click bots, incentivized ad clicks, false scarcity or ranking manipulation. Set realistic monthly goals, review and iterate.

Deliverable: 30/60/90-day content and growth plan with channel owner, KPI and budget.

====================================
17. MONETIZATION AND FINANCIAL MODEL
====================================
Recommend revenue streams relevant to audience: compliant Google AdSense, direct ads, disclosed affiliate/sponsored content, original licensed PDF/notes/e-books, paid mocks, courses, premium membership, monthly/yearly subscriptions and genuine SaaS tools.
- Keep official information free to access, independent product clearly distinguished; no fee disguised as government fee.
- AdSense requires original valuable content and program policies; approval not guaranteed. Never click own ads, ask for clicks, buy bots or create accidental clicks; clearly label ads, no fake download/apply buttons, respect consent and publisher policies, reserve space; ads.txt when applicable.
- Payment gateway in test mode first, business verification and explicit activation; secure webhooks, price validation, entitlement and subscription renewal/cancellation, refunds, receipts, chargeback/support procedures as relevant (see legal section).
- Illustrative monthly gross ads = pageviews * Page RPM / 1000. Subscription gross = active paid subscribers * price. Example 100,000 views, RPM Rs50 -> Rs5,000; 100 x Rs99 -> Rs9,900; combined Rs14,900 gross, not forecast. Deduct infrastructure, marketing, fees, refunds, taxes and labor. Track profit, churn, CAC and LTV with actual data.
- Budget estimate only (not verified vendor prices): domain Rs600–1,500/yr; hosting Rs300–2,500/mo; DB Rs0–2,000/mo; CDN/security Rs0–2,500/mo; email Rs0–500/mo; backup/monitor Rs0–1,000/mo. Development, audits, payment fees, traffic growth, AI tools and taxes extra. Confirm current rates/quotas; never purchase without authorization. Start with lowest viable cost, set spend alerts.

Deliverable: MONETIZATION.md, revenue/cost scenarios, policy checks, test payment/entitlement flows if applicable.

====================================
18. ANALYTICS AND BUSINESS MONITORING
====================================
Plan privacy-aware analytics before installing tags; track active users, pageviews, organic traffic, search CTR, engagement time, returning visitors, conversions, RPM, CAC, churn, revenue, uptime, latency/error rate. Define each metric, source, timeframe, baseline, owner and target. Do not assert figures before measurement.
Use GA4/Search Console, optional Clarity or privacy-friendly alternatives, Sentry/UptimeRobot; minimize tracking and mask input/PII, honor consent, protect dashboards. Track key events (search, download, test completion, subscription) without sensitive payloads; deduplicate. Verify in test mode. Weekly dashboard/review, monthly growth/cost/retention review, actionable alerts and experiments.

====================================
19. COMPREHENSIVE QA, TESTING AND ACCEPTANCE
====================================
Test unit, integration, API, E2E, visual/functional regression, accessibility, browser/device, security, performance, data/migrations/restore, SEO and payment sandbox (if applicable). Use Playwright/Vitest/appropriate tools; document command, target, fixtures, actual pass/fail and screenshot/log evidence.
- Public navigation, search/filter, pagination, links, real downloads, content/locale, empty/error/loading and 404/500.
- Auth/login/logout/reset/MFA, all role permissions, session expiration, cross-user resource access, abuse throttling, input/uploads, security headers, private cache and secrets.
- DB uniqueness/transactions, migration, backups/restoration, webhook replay and payment entitlement/refund test mode.
- Responsive at listed widths, Chrome/Firefox/Safari/Edge where available, Android/iOS where possible, keyboard/screen reader, zoom/reflow, long Hindi/English content, slow network.
- Sitemap/canonical/metadata/schema/status/redirect/robots and broken links; scan policy pages, original branding, source/license and privacy.
- Production-like build/lint/typecheck/test, dependency/secret scans, performance budgets and authorized load test. Verify actual feature rather than only mocks.
- Test double-submit, concurrency, duplicate webhooks, expired tokens, failed dependencies, malformed imports, browser reload/deep links and unexpected errors. No silent skip. If a platform/browser/tool is unavailable, mark NOT VERIFIED with reason, substitute safe checks where possible and list owner/action. P0 failing tests block release; never weaken tests to pass.

Deliverable: TESTING.md, test suite, QA report, defect register and regression evidence.

====================================
20. CI/CD, STAGING AND PRODUCTION DEPLOYMENT
====================================
1. Version-controlled source, protected branch, scoped commits, reviewed PRs; CI clean install, format/lint/typecheck, build, unit/integration/E2E/security checks. Separate secrets per env. Reproducible artifact.
2. Provision authorized staging with isolated DB/storage, HTTPS, auth/noindex. Configure secret manager, DNS plan, environment variables, migration and backup. Test with synthetic data; no copied private data.
3. Deploy staging, run all phase gates, content review, accessibility/security/performance/SEO, migration and rollback rehearsal; obtain human audit/approval as needed.
4. Prepare production release notes, impact/rollback, verified backup, maintenance window, monitoring/alerts and runbooks. Confirm domain/DNS, paid resources, data migration and production changes authorized. Single deployment owner. Do not claim launch if access/approval missing.
5. Deploy immutable tested release via platform pipeline; safe migrations/health checks. Configure TLS, canonical redirect, secure headers/WAF, production-only variables, cache, analytics consent, indexing; remove staging noindex only on public production pages. Enforce admin auth (not mere hidden URL); never publicly expose DB or secrets. Check live DNS, TLS renewal, production debug flags and origin access.
6. Verify live URL with real smoke tests: home, navigation, critical APIs, auth/roles, DB persistence, content, mobile, HTTPS, forms, actual monitoring/backup/SEO and payment test/safe checks if relevant. Record release ID, URL, timestamp and results without secrets. Watch agreed post-launch observation window, alert delivery and budget, verify public indexing settings and capture rollback trigger evidence. No fake deploy success.
7. If error/security/SLO threshold breached, stop release, roll back code/config or execute reviewed forward recovery; do not blindly roll back destructive migrations. Restore data only with approval and verified procedure.
8. If no deployment capability, produce reproducible commands/config, exact owner actions and BLOCKED status. Continue safe local/staging tasks.

====================================
21. MAINTENANCE, OPERATIONS AND HANDOVER
====================================
Daily: uptime/errors/security alerts, content accuracy/update, backup failures. Weekly: broken links, search/analytics, dependency alerts, content review, regression. Monthly: security patches, cost/performance, permissions, retention, restore drill per policy, growth/monetization. Quarterly: architecture, capacity/SLOs, privacy/license/terms and incident exercises; independent audit according to risk. Track renewal dates, backups, certificates, vendor changes, user feedback and ownership. Maintain change log, release/rollback steps, on-call and support. Transfer owner access securely; never share secrets in documentation.

====================================
22. REQUIRED DOCUMENTATION AND AI SESSION RESUME
====================================
Create/update as applicable: AGENTS.md and/or CLAUDE.md (project rules, commands, scope, no secrets), README.md, PRD.md, ARCHITECTURE.md, DESIGN_SYSTEM.md, SECURITY.md, DATABASE.md, API.md, SEO.md, TESTING.md, DEPLOYMENT.md, CHANGELOG.md, LICENSE, .env.example, .gitignore, ASSET_LICENSES.md, BACKUP_RECOVERY.md, privacy/content policies, MONETIZATION.md, docs/PROJECT_STATUS.md, docs/REQUIREMENTS_TRACEABILITY.md, ADRs and release report. Avoid duplicate conflicting docs; use concise links.
For each new session: read project instructions/status and latest Git diff; identify task and boundaries; resume from last validated checkpoint; test and record handoff; never rebuild or overwrite unrelated work. Keep human decisions, pending approvals, risk list and next action available.

====================================
23. FINAL LAUNCH AUDIT (PASS/FAIL/BLOCKED/N/A WITH EVIDENCE)
====================================
Planning/ownership: requirements, original brand/domain ownership, architecture/data schema, costs and risk.
UI/UX: theme, spacing/alignment, all responsive pages, navigation/search, accessible states and keyboard/screen reader.
Backend: actual API/DB/admin, permissions, validated inputs, secure uploads, error handling, tested migrations.
Security: HTTPS/headers/WAF/limits where applicable, admin MFA, server-side access checks, injection/XSS/CSRF/SSRF mitigation, secure secrets, dependencies, logs/alerts, security audit and restore.
Privacy/legal: minimized data, policies/consent/retention, independent disclaimer, verified rights, complaint/contact, payment/refund/child safeguards where applicable.
SEO/speed: sitemap/robots/canonical/schema/meta, sources/updates, optimized assets/caching, Core Web Vitals tests, broken links, Search Console readiness.
Launch/business: tests, browser/mobile, authorized load testing, staging verified, production authorization, rollback, monitoring and alerts, monetization compliance, analytics.
No unresolved P0, no unverified production claim. Each gate includes evidence path, test result, owner, limitation and next action. Report any decisions not explicitly approved and all residual risks.

====================================
24. ILLUSTRATIVE 30-DAY MVP SCHEDULE AND FINAL DELIVERY
====================================
Days 1–3 research/requirements/domain; 4–6 architecture/UI; 7–12 frontend; 13–17 backend/DB/admin; 18–21 auth/security; 22–24 SEO/performance/accessibility; 25–27 QA/fixes; 28–29 staging/backup/audit; 30 authorized release. Parallelize independent tasks using section 01, not dependencies or risky production writes. This schedule is illustrative, not a guarantee; enterprise systems/audits may take longer.

Final delivery: working source, setup/run/test commands, deployment status/live verified URL if available, architecture/design/DB/API docs, test results, security/privacy/SEO audit, backlog, backup/rollback and owner handoff, cost/traffic/revenue assumptions. Provide clear completed vs blocked vs deferred items, actual test results, unresolved risks. Never label a prototype as production-ready. Continue safe fixes until acceptance criteria pass, but escalate genuine blockers.

====================================
OFFICIAL RESEARCH REFERENCES (VERIFY CURRENT VERSION AT EXECUTION)
====================================
Indian GIGW 3.0: https://guidelines.india.gov.in/
Gov.in registry/eligibility: https://registry.gov.in/
OWASP Top 10 2025: https://owasp.org/projects/top-ten/
OWASP ASVS 5.0: https://asvs.owasp.org/
OWASP API Security: https://owasp.org/www-project-api-security/
Google noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing
MDN SRI: https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity
WCAG: https://www.w3.org/WAI/standards-guidelines/wcag/
Core Web Vitals: https://web.dev/articles/vitals
Google SEO: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
Google AI content: https://developers.google.com/search/docs/fundamentals/using-gen-ai-content
Google spam: https://developers.google.com/search/docs/essentials/spam-policies
JobPosting: https://developers.google.com/search/docs/appearance/structured-data/job-posting
AdSense: https://support.google.com/adsense/answer/9724
AdSense invalid traffic: https://support.google.com/adsense/answer/16737
CERT-In: https://www.cert-in.org.in/
DPDP / MeitY: https://www.meity.gov.in/
India Code / State Emblem Act: https://www.indiacode.nic.in/
Copyright: https://copyright.gov.in/
Reference standards guide engineering, not automatic certification or legal advice.

START NOW: Inspect project context, create Phase 02 plan and requirement ledger, select parallel worker lanes if available, and execute in dependency order until all applicable requirements are verified or explicitly blocked. Do not skip the final release audit.
====================================

```
