# Vipin Yadav
Senior Software Engineer · Go, Distributed Systems & Cloud Platforms  
Bengaluru, India • +91 90969 07167 • vyvipin@gmail.com  
linkedin.com/in/vipin-yadav-70651a216 • github.com/vipin230 • vipin230.github.io  
Backend engineer with 5+ years of experience and two promotions at Progress Software. Built Go services for
identity, usage metering and event delivery on Chef 360.

## Professional Experience


### Senior Engineer I | Progress Software (Chef), Bengaluru Dec 2025 – Present
- Shipped FlexCredit, a Go pipeline for metering AI and automation usage. Prevented duplicate counts on retries with tenant-scoped message IDs and PostgreSQL advisory locks. Rebuilt daily Parquet exports in DuckDB when events arrived late.
- Built a concurrent RabbitMQ worker with wildcard routing, retries and dead-letter queues. Contributed to Helm configuration for KEDA autoscaling on Kubernetes.
- Built real-time HTTP log streaming backed by MinIO. Limited worker concurrency and connections to protect consumers during traffic spikes.
- Standardized OpenAPI contracts across four services with shared schemas and automated CI checks.
- Connected Jira to GitHub Copilot through MCP and wrote workflow guidelines and configurations adopted across 10+ Chef 360 backend repositories.


### Software Engineer II | Progress Software (Chef), Bengaluru Dec 2023 – Nov 2025
- Built the PostgreSQL identity service used by 10+ Chef 360 services for multi-tenant access control, single sign-on and device login. Reduced p99 authentication latency with Redis and KeyDB caching.
- Designed the shared entitlement check that Chef 360 services use to enforce commercial access rules.
- Fixed production crashes in the Linux and Windows node agent and automated credential rotation.


### Software Engineer I | Progress Software (Chef), Bengaluru Jan 2022 – Nov 2023
- Delivered SAML single sign-on for Chef Automate, including session recovery, the administration interface and end-to-end tests.
- Owned Omnitruck, a Go service on AWS for Chef downloads. Resolved three production download failures in one release cycle and migrated credentials to AWS Secrets Manager.


### Frontend Developer | Xoriant Solutions, Pune Aug 2021 – Dec 2021
- Built a React dashboard using REST APIs to display live metrics for Kubernetes pods and EC2 instances.

## Technical Skills

- Languages and APIs Go (Golang), Python, SQL, JavaScript, TypeScript, REST, OpenAPI, GoFiber
- Data and messaging PostgreSQL, Redis, RabbitMQ, DynamoDB, DuckDB, Parquet, MinIO
- Cloud and delivery AWS, Docker, Kubernetes, Helm, KEDA, KOTS, GitHub Actions, Buildkite, Prometheus
- Identity and security OAuth 2.0, JWT, SAML, SSO, RBAC, HMAC

## Personal Project

PostgreSQL Data Quality Assistant — Built a FastAPI and Next.js app that turns plain-English requests into
suggested data checks and displays results. github.com/vipin230/ai-data-quality-assistant

## Education

B.E. in Computer Technology, Distinction | RTM Nagpur University | 2017 – 2021
