# WorkSphere
### Multi-Tenant Project Management & Workflow Automation Platform

WorkSphere is a web-based project management and workflow automation platform designed to help organizations manage projects, tasks, teams and workflows through a centralized system.

It provides secure organization-level data separation, role-based access control, project tracking, background job processing and analytics.

## Key Features

- **Multi-Tenant Architecture:** Supports multiple organizations with organization-level data isolation.
- **Authentication:** Secure user authentication using JSON Web Tokens (JWT).
- **Role-Based Access Control:** Different permissions for owners, managers and members.
- **Project Management:** Create, update and manage projects.
- **Task Management:** Assign tasks, set priorities and track task status.
- **Analytics Dashboard:** Monitor projects, tasks, completed work and team members.
- **Background Processing:** Redis and BullMQ for asynchronous job processing.
- **REST API:** Backend services for application functionality.
- **Containerization:** Docker Compose for running application services.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT |
| Analytics | Python, FastAPI |
| Background Jobs | Redis, BullMQ |
| Testing | Jest, Supertest, Pytest |
| Deployment Environment | Docker, Docker Compose |
| Version Control | Git, GitHub |

## System Architecture

WorkSphere follows a modular architecture consisting of:

1. Frontend application for user interaction.
2. Backend API for authentication and business logic.
3. PostgreSQL database for persistent storage.
4. Python analytics service for project and task insights.
5. Redis and background worker for asynchronous processing.

## Project Structure

```text
WorkSphere/
│
├── Backend/
│   ├── routes/
│   ├── middleware/
│   ├── workers/
│   ├── queues/
│   ├── migrations/
│   └── test/
│
├── frontend/
│   └── src/
│
├── analytics/
│   ├── main.py
│   └── test_main.py
│
├── docker-compose.yml
└── README.md
```

## Running the Project

### Prerequisites

- Node.js
- Python
- Docker Desktop
- PostgreSQL database

### Start Application

Clone the repository:

```bash
git clone https://github.com/abdulazizkhadri-sketch/worksphere-assessment-2026.git
```

Navigate into the project:

```bash
cd worksphere-assessment-2026
```

Configure the required environment variables in the appropriate environment file.

Build and start the services:

```bash
docker compose up --build -d
```

### Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| Analytics API | http://localhost:8000 |

## Testing

The project includes automated tests for:

- Backend API functionality.
- Authentication and authorization.
- Database integration.
- Tenant-level data isolation.
- Analytics API behavior.
- Invalid requests and failure scenarios.

Backend tests:

```bash
cd Backend
npm test
```

Analytics tests:

```bash
cd analytics
python -m pytest -v
```

## Project Objective

The primary objective of WorkSphere is to demonstrate how a modular, multi-tenant project management platform can be designed using modern web technologies, backend services, database management and workflow automation.

## Future Enhancements

- Real-time notifications.
- Advanced reporting and analytics.
- Enhanced workflow automation.
- Cloud deployment.
- Additional integrations.

## Author

Developed as an engineering final-year project.

**Project:** WorkSphere  
**Category:** Full-Stack Web Application / Software Engineering
