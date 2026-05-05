# VIPIN YADAV

**Backend Platform Engineer · Distributed Systems & API Reliability · 5+ Years**

Bengaluru, India · +91 90969 07167 · vyvipin@gmail.com · linkedin.com/in/vipin-yadav-70651a216 · github.com/vipin230

## Professional Summary

Backend Platform Engineer with 5 years of experience, including 4+ years at Progress Software (Chef), promoted twice — SE I to SE II within 2 years, then to Senior Engineer I — architecting and scaling distributed Go microservices on Kubernetes. Service owner for mission-critical platform primitives: centralized IAM (10+ downstream consumers), License Management, Platform Logging, and Message Broker infrastructure. Specializes in API reliability, distributed caching, IAM systems, and real-time data pipelines. Built and shipped AI-assisted developer tooling adopted across Chef 360 backend repos.

## Technical Skills

**Languages:** Go (Golang), Python, SQL, Bash
**Backend Frameworks:** GoFiber, GORM, golang-migrate, Cobra/Viper, Swagger / OpenAPI
**Auth & Security:** JWT, OAuth 2.0, SAML / SSO, response signing, API gateway middleware
**Data & Storage:** PostgreSQL, Redis, KeyDB, RabbitMQ, MinIO / S3, DynamoDB
**Platform & Cloud:** Kubernetes, Helm, Docker, Replicated / KOTS, AWS, CI/CD, Buildkite, GitHub Actions
**Observability:** Prometheus, structured logging, real-time log streaming, instrumentation pipelines
**AI & Automation:** GitHub Copilot, MCP integrations (Jira, GitHub), LLM-assisted code generation, Python (Flask / FastAPI) for GPT-powered tooling

## Professional Experience

### Senior Engineer I — Chef 360 Platform
*Progress Software (Chef) · Bengaluru, India · Dec 2025 – Present*

- Engineered the **Message Broker Worker Service** — concurrent fan-out event delivery with configurable auth (Bearer / HMAC / API Key), exponential-backoff retries, dead-letter handling for failed deliveries, and wildcard topic-matching with cache invalidation to keep routing latency low at scale.
- Architected the **Platform Log Service** — MinIO-backed log ingestion with a real-time HTTP streaming API, configurable worker pooling, a services-query endpoint, and a concurrent connection limiter preventing consumer overload during traffic spikes.
- Extended the **API Gateway** response-signing middleware with a header-based bypass for streaming routes, unblocking real-time log delivery at the platform edge without breaking existing security contracts.
- Standardized cross-team API development by owning **OpenAPI specifications** across four services — established shared schema libraries, repository conventions, and a lint/generate CI pipeline adopted as the org-wide API contract standard.

**Stack:** Go · GoFiber · MinIO · RabbitMQ · PostgreSQL · Redis/KeyDB · Kubernetes · OpenAPI · Prometheus

### Software Engineer II — Chef 360 Platform
*Progress Software (Chef) · Bengaluru, India · Dec 2023 – Nov 2025*

- Built the **User Accounts Service** from scratch — the platform's central IAM layer (JWT, SSO, device login, RBAC, multi-tenant org management) on PostgreSQL with versioned migrations; now a direct dependency for 10+ services across the Chef 360 fleet.
- Designed the **license billing-gate** in License Management — service-to-service entitlement verification adopted by License Proxy, License Common, and all downstream consumers as the platform-wide commercial access control standard.
- Introduced a **distributed cache layer** (Redis/KeyDB, redsync locks, write-path invalidation) into User Accounts, eliminating redundant DB roundtrips on hot authentication paths and reducing p99 latency.
- Stabilized the **Node Management Agent** on Linux and Windows — fixed critical production crashes across nil-pointer faults, retry logic, TOML parsing, and enrollment checks — and implemented Ed25519 credential self-rotation, eliminating a class of agent authentication failures in production.
- Extended the **Replicated/KOTS embedded-cluster installer** with packaging for new platform services, unblocking on-prem customer upgrades across Chef 360 release cycles.

**Stack:** Go · GoFiber · GORM · PostgreSQL · golang-migrate · JWT · Redis/KeyDB · RabbitMQ · MinIO · Kubernetes · Helm · Docker · Replicated/KOTS · Prometheus

### Software Engineer I — Chef Automate, SaaS & Commercial Licensing
*Progress Software (Chef) · Bengaluru, India · Jan 2022 – Nov 2023*

- Delivered **enterprise SSO** for Chef Automate — full SAML integration, session management with fallback recovery, admin UI, and end-to-end tests — enabling enterprise customers to authenticate through their own identity providers for the first time.
- Owned the **Omnitruck Service** (Go on AWS — DynamoDB, S3, Secrets Manager), which serves every Chef software installation worldwide; migrated credentials to Secrets Manager and resolved three production download failures within a single release cycle.
- Shipped **JWT-based commercial license validation** in the License Service with migration scripts for legacy mappings, completing the trial-to-commercial transition for the Chef customer base.

**Stack:** Go · AWS (DynamoDB, S3, Secrets Manager, SQS) · SAML · JWT · Docker · Buildkite

### Frontend Developer
*Xoriant Solutions (Client Project) · Pune, India · Aug 2021 – Dec 2021*

- Built a **React** UI for a customer infrastructure-monitoring dashboard — displaying pods and EC2 instances with live hardware metrics (CPU, memory, disk) and real-time machine state.
- Integrated REST APIs to surface instance and hardware metrics; resolved cross-browser rendering issues to ensure consistent behavior across Chrome, Firefox, and Safari.

**Stack:** React · JavaScript · HTML/CSS · REST APIs

## Selected Projects

**AI-Powered Development Workflow — Backend Track** · *Internal AI Hackathon, 2025 → adopted across Chef 360 backend repos*
Established a Model Context Protocol (MCP) bridge between Jira and GitHub Copilot, enabling context-aware code generation that pulls acceptance criteria directly from tickets. Authored AI development guidelines and workflow configurations across 10+ repos — now the default workflow for new service development at Chef 360.
*Stack: GitHub Copilot · Atlassian MCP · OpenAPI · Go · Replicated/KOTS · GitHub Actions*

**LogGPT — AI Log-Analysis Tool** · *Internal AI Hackathon, 2025*
Built end-to-end in 48 hours — ingests log files, extracts error patterns using regex and GPT, and generates remediation suggestions with recommended fixes.
*Stack: Python · Flask · OpenAI GPT*

**AI-Powered Data Quality Assistant** · *Personal Project, 2026 — [github.com/vipin230/ai-data-quality-assistant](https://github.com/vipin230/ai-data-quality-assistant)*
Tool that enables non-technical users to define and run data quality rules on PostgreSQL tables using plain-English prompts. AI reads table schema and sample rows, suggests Great Expectations checks, and renders results in a pass/fail dashboard. Built with connection pooling, response caching, and LLM retry logic for production reliability.
*Stack: Next.js (TypeScript) · FastAPI (Python) · PostgreSQL / Supabase · Great Expectations · OpenAI*

## Education

**B.E., Computer Technology** (Computer Science & Engineering) — RTM Nagpur University  ·  2017 – 2021

## Additional

**Open to:** Bengaluru · Hybrid · Remote   |   **Languages:** English (Professional) · Hindi (Native)   |   **GitHub:** github.com/vipin230
