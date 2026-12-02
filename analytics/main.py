import os
from pathlib import Path

import psycopg2
import jwt

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from psycopg2.extras import RealDictCursor

backend_env = Path(__file__).resolve().parent.parent / "Backend" / ".env"
load_dotenv(backend_env)

app = FastAPI(
    title="WorkSphere Analytics API",
    description="Analytics service for WorkSphere",
    version="1.0.0"
)


def get_database_connection():
    return psycopg2.connect(
        host=os.getenv("DB_HOST"),
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        port=os.getenv("DB_PORT", "5432")
    )


def get_current_user(authorization: str):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication token required")

    token = authorization.split(" ", 1)[1]

    try:
        return jwt.decode(
            token,
            os.getenv("JWT_SECRET"),
            algorithms=["HS256"]
        )
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


@app.get("/")
def home():
    return {"message": "WorkSphere Analytics API is running"}


@app.get("/health")
def health():
    try:
        connection = get_database_connection()
        connection.close()
        return {"status": "healthy", "database": "connected"}
    except Exception:
        raise HTTPException(status_code=500, detail="Database connection failed")


@app.get("/analytics/overview")
def analytics_overview(authorization: str = Header(None)):
    user = get_current_user(authorization)
    organization_id = user.get("organizationId")

    if not organization_id:
        raise HTTPException(status_code=403, detail="Organization access denied")

    connection = None

    try:
        connection = get_database_connection()

        with connection.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                SELECT COUNT(*) AS total_projects,
                       COALESCE(AVG(progress), 0) AS average_progress
                FROM projects
                WHERE organization_id = %s
                """,
                (organization_id,)
            )
            project_data = cursor.fetchone()

            cursor.execute(
                """
                SELECT COUNT(*) AS total_tasks,
                       COUNT(*) FILTER (WHERE LOWER(status) = 'completed') AS completed_tasks,
                       COUNT(*) FILTER (WHERE LOWER(status) = 'in progress') AS in_progress_tasks,
                       COUNT(*) FILTER (WHERE LOWER(status) = 'to do') AS pending_tasks
                FROM tasks t
                JOIN projects p ON t.project_id = p.id
                WHERE p.organization_id = %s
                """,
                (organization_id,)
            )
            task_data = cursor.fetchone()

        return {
            "organization_id": organization_id,
            "projects": project_data,
            "tasks": task_data
        }

    except Exception as error:
        print("Analytics error:", error)
        raise HTTPException(status_code=500, detail="Unable to generate analytics")

    finally:
        if connection:
            connection.close()