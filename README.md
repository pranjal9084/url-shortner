# Linklytics — URL Shortener & Analytics

![Java](https://img.shields.io/badge/Java-17-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-6DB33F) ![React](https://img.shields.io/badge/React-Frontend-61DAFB) ![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1) ![JWT](https://img.shields.io/badge/Auth-JWT-8B5CF6)

**Simplify URLs, amplify every click.**

Linklytics is a full-stack URL shortening and analytics application that converts long URLs into shareable short links and helps authenticated users monitor engagement through a centralized dashboard. Built with Java, Spring Boot, React and MySQL, it demonstrates REST API development, authentication, relational persistence and HTTP redirection.

![Linklytics home page](docs/screenshots/home.webp)

## Features

- **URL shortening:** Generate compact, eight-character short codes.
- **HTTP 302 redirection:** Redirect visitors to the original destination while recording visits.
- **JWT authentication:** Sign in and manage account-specific links and analytics.
- **Analytics dashboard:** View total links, all-time clicks and clicks within a selected date range.
- **Per-link analytics:** Inspect daily click activity for individual URLs.
- **Search and copy:** Filter links by URL or short code and copy shortened URLs in one click.

## Screenshots

### Analytics dashboard
![Dashboard](docs/screenshots/dashboard.webp)

### Individual link analytics
![Link analytics](docs/screenshots/link-analytics.webp)

### Application features
![Features](docs/screenshots/features.webp)

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, JavaScript |
| Backend | Java 17, Spring Boot 4.1.0, Spring MVC |
| Security | Spring Security, JWT (JJWT 0.12.6) |
| Persistence | Spring Data JPA, MySQL Connector/J, MySQL |
| Build | Maven, Maven Wrapper |
| Utilities | Lombok, Spring Boot Actuator |

## Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React frontend]
    F -->|REST API / JWT| B[Spring Boot]
    V[Short-link visitor] -->|GET /shortCode| B
    B -->|JPA| D[(MySQL)]
    B -->|HTTP 302| V
    V --> O[Original destination]
```

### How it works

1. A user signs in and submits a long URL.
2. The backend generates a short code and persists the URL mapping.
3. A visitor opens the short URL; the backend resolves the destination and records the visit.
4. The backend returns an HTTP 302 response, directing the browser to the original URL.
5. The dashboard displays aggregate and per-link click activity.

## Repository structure

```text
url-shortner/
├── .mvn/wrapper/       # Maven wrapper configuration
├── frontend/           # React application
├── src/                # Spring Boot source and resources
├── mvnw                # Linux/macOS Maven wrapper
├── mvnw.cmd            # Windows Maven wrapper
└── pom.xml             # Backend dependencies and build configuration
```

## Getting started

### Prerequisites

- JDK 17
- MySQL Server
- Node.js and npm (use the version required by the frontend)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/pranjal9084/url-shortner.git
cd url-shortner
```

### 2. Configure MySQL

Create a local database and a dedicated application user. The following names are examples; adjust them to match your configuration.

```sql
CREATE DATABASE linklytics;
CREATE USER 'linklytics_user'@'localhost' IDENTIFIED BY 'REPLACE_WITH_PASSWORD';
GRANT ALL PRIVILEGES ON linklytics.* TO 'linklytics_user'@'localhost';
```

Configure the Spring Boot datasource using environment variables. Example for PowerShell:

```powershell
$env:SPRING_DATASOURCE_URL="jdbc:mysql://localhost:3306/linklytics"
$env:SPRING_DATASOURCE_USERNAME="linklytics_user"
$env:SPRING_DATASOURCE_PASSWORD="REPLACE_WITH_PASSWORD"
```

Check the application's existing configuration for the JWT secret, schema initialization and frontend origin settings. Supply a strong JWT secret using the property expected by the application. Never commit credentials or secrets.

### 3. Run the backend

Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

Linux/macOS:

```bash
chmod +x mvnw
./mvnw spring-boot:run
```

Backend address: `http://localhost:8080` (assuming the default port).

### 4. Run the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run
```

Use the development script listed by `npm run` (typically `npm run dev` for Vite or `npm start` for Create React App). Open the URL printed by the development server. Ensure the frontend API base URL points to the backend and the backend permits the local frontend origin if required.

## AWS deployment plan

The following is a proposed low-cost deployment, not a claim that the application is already hosted.

```mermaid
flowchart TD
    U[Browser] -->|HTTPS| C[CloudFront]
    C -->|Frontend assets| S[Private S3 bucket]
    C -->|API and short links| N[Nginx on EC2]
    N --> B[Spring Boot]
    B --> D[(MySQL on EC2)]
```

- **EC2:** Run the Spring Boot JAR as a systemd service alongside MySQL and Nginx.
- **S3:** Store the React production build in a private bucket.
- **CloudFront:** Serve the frontend over HTTPS using Origin Access Control for S3; configure a separate backend origin with HTTPS for authenticated traffic.
- **Routing:** Route actual API paths and short-link paths to the backend. Existing root-level short codes need an explicit routing strategy (for example, introduce `/r/` in both backend and frontend or use a suitable CloudFront behavior).
- **Caching:** Disable caching for authenticated API responses and short-link redirects so visits reach the backend.
- **Security:** Keep MySQL and Spring Boot ports private; restrict SSH and direct origin access; store credentials outside Git.
- **Configuration:** Replace hardcoded `localhost` URLs with deployment-aware API and public short-link URLs. Configure SPA routing without swallowing backend errors.
- **Cost:** Check AWS account credits, eligible instance types and billing alerts before provisioning. EC2, storage and public IP addresses can incur charges; Free Tier is not a permanent zero-cost guarantee.

## Future improvements

- Automated CI/CD with GitHub Actions.
- Rate limiting and abuse prevention for public URL shortening.
- Database migrations and automated backups.
- Integration tests for authentication, redirects and analytics.
- Production monitoring and deployment health checks.

## Author

**Pranjal Gupta** — [GitHub](https://github.com/pranjal9084)
