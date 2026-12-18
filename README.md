# Homework68 — Dockerized Express & MongoDB Application

![Node.js](https://img.shields.io/badge/Node.js-LTS-339933?logo=node.js)
![Express](https://img.shields.io/badge/Express.js-5.x-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47A248?logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript)
![Tests](https://img.shields.io/badge/Tests-Passed-brightgreen)

## Overview

Homework68 is a containerized full-stack Node.js application developed as part of the Hillel IT School course.

The project extends Homework67 by introducing Docker containerization, Docker Compose orchestration, isolated development and production environments, persistent MongoDB storage, automated hot reload, health monitoring, and a system administration dashboard.

The application preserves the functionality implemented in previous assignments, including authentication, role-based authorization, MongoDB CRUD operations, aggregation pipelines, cursor-based data processing, analytics, and performance benchmarking.

## Features

### Docker Integration

- Official Node.js LTS Docker image.
- Official MongoDB 8.0 Docker image.
- Multi-container architecture with Docker Compose.
- Dedicated Docker networks.
- Persistent MongoDB volumes.
- Automatic container restart policies.
- Application and database healthchecks.
- Docker log rotation.
- Environment-based configuration.
- Separate development and production environments.
- Non-root application execution in production.

### Development Environment

- Nodemon automatic application restart.
- File synchronization using Docker bind mounts.
- Legacy file watching for Windows compatibility.
- Dedicated volume for Node.js dependencies.
- Automatic code updates without rebuilding or restarting the container.

### Authentication and Authorization

- User registration and login.
- Passport.js Local Strategy.
- Password hashing with bcrypt.
- Session-based authentication.
- Role-based access control.
- Administrator initialization.
- Protected routes.
- Configurable session cookies.
- Separate development and production session cookie names.

### MongoDB

- Mongoose ODM.
- Article CRUD operations.
- Bulk insert, update, and delete operations.
- Search, filtering, sorting, and pagination.
- Field projection.
- Database indexes.
- Aggregation pipelines.
- Cursor-based processing.
- Streaming JSON, CSV, and NDJSON exports.
- Database seeding.
- Persistent data storage.

### Analytics and Benchmarking

- Article statistics.
- Category and author analytics.
- Content length analysis.
- Performance benchmarking.
- Array-based versus cursor-based processing.
- Aggregation performance comparison.
- Execution time and memory consumption measurements.
- Dedicated benchmark collection with 10,000 documents.

### System Dashboard

- Application health status.
- MongoDB connection status.
- Database ping and latency.
- Node.js version.
- Application uptime.
- Operating system information.
- CPU core count.
- Hostname and architecture.
- Docker environment detection.
- Process memory usage.
- Memory usage visualization.
- Automatic dashboard updates.
- Administrator-only access.

### User Interface

- EJS and Pug template engines.
- Responsive dashboard layout.
- Dropdown navigation menus.
- Mobile navigation.
- Light and dark themes.
- Persistent theme preferences.
- Active navigation highlighting.
- Safe theme redirection with query parameter preservation.

## Technology Stack

| Technology          | Purpose                      |
| ------------------- | ---------------------------- |
| Node.js             | JavaScript runtime           |
| Express.js          | Web application framework    |
| MongoDB             | NoSQL database               |
| Mongoose            | Object data modeling         |
| Docker              | Application containerization |
| Docker Compose      | Container orchestration      |
| Nodemon             | Development hot reload       |
| Passport.js         | Authentication               |
| Express Session     | Session management           |
| bcryptjs            | Password hashing             |
| EJS                 | Server-side rendering        |
| Pug                 | Server-side rendering        |
| Supertest           | HTTP integration testing     |
| Node.js Test Runner | Automated testing            |
| CSS3                | Responsive user interface    |

## Project Structure

```text
Homework68/
├── public/
│   ├── css/
│   └── js/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seeds/
│   ├── services/
│   ├── utils/
│   └── app.js
├── tests/
├── views/
│   ├── ejs/
│   └── pug/
├── .dockerignore
├── .env.example
├── .env.production.example
├── .gitignore
├── compose.yaml
├── compose.prod.yaml
├── Dockerfile
├── Dockerfile.prod
├── nodemon.json
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Docker Architecture

The project uses two independent Docker Compose environments.

```mermaid
flowchart TD
    Browser[Web Browser]

    Browser -->|localhost:3000| DevApp
    Browser -->|localhost:3001| ProdApp

    subgraph Development
        DevApp[Express + Nodemon]
        DevDB[(MongoDB 8.0)]
        DevVolume[(Development Volume)]
        Source[Local Source Code]

        Source -->|Bind Mount| DevApp
        DevApp --> DevDB
        DevDB --> DevVolume
    end

    subgraph Production
        ProdApp[Express + Node.js]
        ProdDB[(Authenticated MongoDB 8.0)]
        ProdVolume[(Production Volume)]

        ProdApp --> ProdDB
        ProdDB --> ProdVolume
    end
```

## Development vs Production

| Feature                     | Development | Production |
| --------------------------- | ----------- | ---------- |
| Application port            | 3000        | 3001       |
| NODE_ENV                    | development | production |
| Runtime                     | Nodemon     | Node.js    |
| Hot reload                  | Enabled     | Disabled   |
| Source code bind mount      | Yes         | No         |
| Development dependencies    | Included    | Excluded   |
| MongoDB authentication      | No          | Yes        |
| Persistent database storage | Yes         | Yes        |
| Healthchecks                | Enabled     | Enabled    |
| Log rotation                | Enabled     | Enabled    |
| Non-root application user   | No          | Yes        |
| Docker network              | Dedicated   | Dedicated  |

Both environments can run simultaneously and use independent databases.

## Prerequisites

Before running the project, install:

- Git.
- Docker Desktop.
- Docker Compose V2.
- Node.js LTS and npm for local development and testing.

Verify Docker installation:

```bash
docker --version
docker compose version
docker info
```

Docker Desktop must be running before starting the application.

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/mmf2003/Homework68.git
cd Homework68
```

### 2. Configure Development Environment

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux or macOS:

```bash
cp .env.example .env
```

Configure the environment variables in `.env`:

```dotenv
PORT=3000
NODE_ENV=development
DOCKER_ENV=false

SESSION_SECRET=replace_with_a_random_secret_at_least_32_characters
SESSION_MAX_AGE=604800000
SESSION_COOKIE_NAME=sessionId
COOKIE_SECURE=false

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_your_admin_password

MONGODB_URI=mongodb://localhost:27017/homework68
```

Docker Compose automatically overrides the MongoDB connection URI and Docker runtime variables.

Generate a secure random secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Replace all placeholder secrets before starting the application.

### 3. Start Development Environment

```bash
npm run docker:dev
```

Alternatively:

```bash
docker compose up -d --build
```

Check container status:

```bash
docker compose ps
```

Open the application:

http://localhost:3000

### 4. Seed the Database

Populate the articles collection:

```bash
docker compose exec app npm run seed:articles
```

Generate benchmark data:

```bash
docker compose exec app npm run seed:benchmark
```

The benchmark collection contains 10,000 documents after successful seeding.

## Hot Reload

The development environment uses Nodemon and Docker bind mounts.

Source code changes are synchronized automatically with the running container.

To verify hot reload:

1. Open http://localhost:3000/docker-test.
2. Modify the response message in `src/app.js`.
3. Save the file.
4. Refresh the browser.
5. Verify that the updated response is displayed.

Monitor application logs:

```bash
docker compose logs -f app
```

Nodemon automatically restarts the Node.js process when watched files change. The Docker container itself does not need to be restarted.

## Production Environment

### 1. Configure Production Variables

Windows PowerShell:

```powershell
Copy-Item .env.production.example .env.production
```

Linux or macOS:

```bash
cp .env.production.example .env.production
```

Example configuration:

```dotenv
NODE_ENV=production
PORT=3000
DOCKER_ENV=true

SESSION_SECRET=replace_with_secure_random_secret
SESSION_MAX_AGE=604800000
SESSION_COOKIE_NAME=homework68ProdSession
COOKIE_SECURE=false

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_secure_password

MONGO_USER=homework68
MONGO_PASSWORD=replace_with_random_hex_password
```

Generate independent random values for the session secret, administrator password, and MongoDB password.

### 2. Validate Configuration

```bash
docker compose --env-file .env.production -f compose.prod.yaml config --quiet
```

### 3. Start Production Environment

```bash
npm run docker:prod
```

Alternatively:

```bash
docker compose --env-file .env.production -f compose.prod.yaml up -d --build
```

Open the production application:

http://localhost:3001

### 4. Seed Production Database

```bash
docker compose --env-file .env.production -f compose.prod.yaml exec app npm run seed:articles
```

```bash
docker compose --env-file .env.production -f compose.prod.yaml exec app npm run seed:benchmark
```

### 5. Verify Non-Root Execution

```bash
docker exec homework68-prod-app whoami
```

Expected output:

```text
node
```

## Application Routes

### Main Pages

| Method | Route            | Description             |
| ------ | ---------------- | ----------------------- |
| GET    | `/`              | Application entry point |
| GET    | `/users`         | Users page              |
| GET    | `/articles`      | Articles page           |
| GET    | `/auth/login`    | Login page              |
| GET    | `/auth/register` | Registration page       |
| GET    | `/auth/profile`  | User profile            |
| GET    | `/protected`     | Protected resource      |
| POST   | `/auth/logout`   | Logout                  |
| POST   | `/theme`         | Change color theme      |

### MongoDB Pages

| Method | Route                    | Description             |
| ------ | ------------------------ | ----------------------- |
| GET    | `/database/articles`     | MongoDB articles        |
| GET    | `/database/articles/:id` | Article details         |
| GET    | `/database/analytics`    | Analytics dashboard     |
| GET    | `/database/admin`        | Database administration |
| GET    | `/database/benchmark`    | Performance dashboard   |

### MongoDB REST API

| Method | Route                         | Description              |
| ------ | ----------------------------- | ------------------------ |
| GET    | `/database/api/articles`      | List articles            |
| GET    | `/database/api/articles/:id`  | Get article              |
| POST   | `/database/api/articles`      | Create article           |
| POST   | `/database/api/articles/bulk` | Create multiple articles |
| PATCH  | `/database/api/articles/:id`  | Update article           |
| PATCH  | `/database/api/articles/bulk` | Update multiple articles |
| PUT    | `/database/api/articles/:id`  | Replace article          |
| DELETE | `/database/api/articles/:id`  | Delete article           |
| DELETE | `/database/api/articles/bulk` | Delete multiple articles |

Write operations require administrator privileges.

### Analytics and Streaming API

| Method | Route                                | Description           |
| ------ | ------------------------------------ | --------------------- |
| GET    | `/database/api/analytics/summary`    | General statistics    |
| GET    | `/database/api/analytics/categories` | Category statistics   |
| GET    | `/database/api/analytics/authors`    | Author statistics     |
| GET    | `/database/api/analytics/content`    | Content analysis      |
| GET    | `/database/api/cursor/articles`      | NDJSON stream         |
| GET    | `/database/api/cursor/export/csv`    | CSV export            |
| GET    | `/database/api/cursor/export/json`   | JSON export           |
| GET    | `/database/api/benchmark`            | Performance benchmark |

### System Monitoring API

| Method | Route                | Access        |
| ------ | -------------------- | ------------- |
| GET    | `/health`            | Public        |
| GET    | `/ready`             | Public        |
| GET    | `/docker-test`       | Public        |
| GET    | `/system`            | Administrator |
| GET    | `/api/system/status` | Administrator |

## Healthchecks

The application provides two independent health monitoring endpoints.

### Liveness

```text
GET /health
```

Verifies that the Express application is running.

Expected HTTP status:

```text
200 OK
```

### Readiness

```text
GET /ready
```

Verifies that the application is ready to process database-dependent requests.

Possible responses:

| Status                  | Description                            |
| ----------------------- | -------------------------------------- |
| 200 OK                  | Application and database are available |
| 503 Service Unavailable | Database is unavailable                |

Check both environments:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/ready

curl http://localhost:3001/health
curl http://localhost:3001/ready
```

On Windows, use `curl.exe` if PowerShell aliases the `curl` command.

## System Dashboard

The administrator dashboard is available at:

- Development: http://localhost:3000/system
- Production: http://localhost:3001/system

The dashboard provides application runtime information, MongoDB connectivity, database latency, uptime, memory consumption, and environment information.

System information is restricted to authenticated administrators.

The dashboard does not require access to the Docker daemon or Docker socket.

## Persistent Storage

Docker named volumes preserve MongoDB data when containers are stopped, removed, or recreated.

Development volumes:

```text
mongodb_data
node_modules
```

Production volume:

```text
mongodb_production_data
```

List available volumes:

```bash
docker volume ls
```

Stop development containers:

```bash
npm run docker:dev:down
```

Stop production containers:

```bash
npm run docker:prod:down
```

Database contents are preserved during normal shutdown.

**Warning:** Running `docker compose down -v` removes associated named volumes and may permanently delete database contents.

## Automated Testing

The project uses the built-in Node.js Test Runner and Supertest.

The test suite includes:

- Authentication and authorization tests.
- Session and cookie tests.
- Controller and middleware tests.
- MongoDB service tests.
- CRUD validation tests.
- Aggregation and cursor tests.
- Benchmark tests.
- System monitoring tests.
- Health and readiness endpoint tests.
- System Dashboard rendering tests.
- Navigation tests.
- Theme switching regression tests.
- Docker environment and configuration tests.

MongoDB-dependent system unit tests use mocked connection states to avoid modifying application data.

### Install Local Dependencies

```bash
npm ci
```

Ensure that the local `.env` file contains valid application settings.

### Run All Tests

```bash
npm test
```

### Run System and Docker Tests

```bash
node --test tests/systemService.test.js tests/systemRoutes.test.js tests/systemView.test.js tests/systemTheme.test.js tests/dockerEnvironment.test.js
```

### Run Code Coverage

```bash
npm run test:coverage
```

### Run Tests Inside Docker

```bash
docker compose exec app npm test
```

### Run Code Coverage Inside Docker

```bash
docker compose exec app npm run test:coverage
```

The complete test suite was successfully verified during development.

## Available npm Scripts

| Command                    | Description                      |
| -------------------------- | -------------------------------- |
| `npm start`                | Start the application            |
| `npm run dev`              | Start Nodemon development server |
| `npm test`                 | Run automated tests              |
| `npm run test:coverage`    | Generate code coverage report    |
| `npm run seed:articles`    | Seed articles                    |
| `npm run seed:benchmark`   | Generate benchmark documents     |
| `npm run docker:dev`       | Start development containers     |
| `npm run docker:dev:down`  | Stop development containers      |
| `npm run docker:prod`      | Start production containers      |
| `npm run docker:prod:down` | Stop production containers       |
| `npm run docker:prod:logs` | Monitor production logs          |

## Useful Docker Commands

```bash
# List running containers
docker ps

# List Docker images
docker images

# List Docker volumes
docker volume ls

# List Docker networks
docker network ls

# Monitor resource consumption
docker stats

# View development logs
docker compose logs -f app

# View MongoDB logs
docker compose logs -f mongodb

# Open a shell inside the application container
docker compose exec app sh

# Rebuild development containers
docker compose up -d --build

# Inspect application container
docker inspect homework68-app
```

## Security

The project implements the following security measures:

- Password hashing.
- Session-based authentication.
- Role-based authorization.
- Administrator-only management endpoints.
- HttpOnly session cookies.
- SameSite cookie protection.
- Configurable Secure Cookies.
- Safe internal URL redirection.
- Environment-based secret management.
- Exclusion of secret files from Git and Docker images.
- MongoDB authentication in production.
- Non-root production application execution.
- Localhost-only application port binding.
- No publicly exposed MongoDB port.

### Production Deployment Limitations

The production configuration is intended for local educational demonstration.

Before deploying the application to a public server, additional security measures are required:

- HTTPS and reverse proxy configuration.
- Secure Cookies enabled.
- Persistent session storage instead of MemoryStore.
- A dedicated MongoDB application user with restricted privileges.
- External secret management.
- Database backups.
- Production monitoring and alerting.

## Assignment Requirements

| Requirement                                 | Status    |
| ------------------------------------------- | --------- |
| Create an Express application               | Completed |
| Create a Dockerfile                         | Completed |
| Use the official Node.js LTS image          | Completed |
| Configure the application working directory | Completed |
| Install application dependencies            | Completed |
| Expose port 3000                            | Completed |
| Configure the container startup command     | Completed |
| Create Docker Compose configuration         | Completed |
| Add MongoDB service                         | Completed |
| Configure MongoDB environment variables     | Completed |
| Configure service dependencies              | Completed |
| Configure source code volumes               | Completed |
| Implement automatic code updates            | Completed |
| Verify application container execution      | Completed |
| Provide deployment and testing instructions | Completed |

## Additional Improvements

Beyond the original assignment requirements, the project includes:

- Separate development and production environments.
- Persistent database volumes.
- MongoDB authentication.
- Docker healthchecks.
- Log rotation.
- Non-root production containers.
- System monitoring dashboard.
- Responsive dropdown navigation.
- Automated regression tests.
- Code coverage reporting.

## Author

**Alexandr**

GitHub: https://github.com/mmf2003/Homework68.git
