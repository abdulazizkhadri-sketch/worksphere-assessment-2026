"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

type Project = {
  id: number;
  name: string;
  description: string;
  team: string;
  status: string;
  progress: number;
};

type Task = {
  id: number;
  project_id: number;
  title: string;
  description: string;
  assigned_to: number | null;
  priority: string;
  status: string;
};

const PROJECTS_API = "http://localhost:5000/api/projects";
const TASKS_API = "http://localhost:5000/api/tasks";

function ProjectDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function getAuthHeaders() {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  async function handleResponse(response: Response) {
    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
      throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || "Request failed");
    }

    return response.json();
  }

  async function loadProjectDetails() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      const userString = localStorage.getItem("user");

      if (!token) {
        router.push("/login");
        return;
      }

      const user = userString ? JSON.parse(userString) : null;
      const organizationId = user?.organization_id;

      if (!organizationId) {
        throw new Error("Organization information is missing. Please log in again.");
      }

      const headers = getAuthHeaders();

      const projectResponse = await fetch(
        `${PROJECTS_API}/${projectId}?organization_id=${organizationId}`,
        { headers }
      );

      const projectData = await handleResponse(projectResponse);

      setProject(projectData.project || projectData);

      const tasksResponse = await fetch(
        `${TASKS_API}?project_id=${projectId}`,
        { headers }
      );

      const tasksData = await handleResponse(tasksResponse);

      setTasks(
        Array.isArray(tasksData) ? tasksData : tasksData.tasks || []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load project"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      loadProjectDetails();
    }
  }, [projectId]);

  async function addTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      setError("");

      const response = await fetch(TASKS_API, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          project_id: Number(projectId),
          title,
          description,
          priority,
          status: "To Do",
        }),
      });

      await handleResponse(response);

      setTitle("");
      setDescription("");
      setPriority("Medium");

      await loadProjectDetails();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create task"
      );
    }
  }

  async function updateTaskStatus(taskId: number, status: string) {
    try {
      setError("");

      const response = await fetch(`${TASKS_API}/${taskId}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });

      await handleResponse(response);

      await loadProjectDetails();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update task"
      );
    }
  }

  async function deleteTask(taskId: number) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${TASKS_API}/${taskId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      await handleResponse(response);

      await loadProjectDetails();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete task"
      );
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600">
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8">
        <p className="text-red-600">
          {error || "Failed to load project"}
        </p>

        <button
          onClick={loadProjectDetails}
          className="mt-4 rounded bg-blue-600 px-4 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <Link
        href="/projects"
        className="mb-6 inline-block text-blue-600 hover:underline"
      >
        ← Back to Projects
      </Link>

      <div className="mb-8 rounded-xl bg-white p-6 shadow">
        <h1 className="mb-3 text-3xl font-bold text-gray-900">
          {project.name}
        </h1>

        <p className="mb-4 text-gray-600">
          {project.description}
        </p>

        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <p>
            <strong>Team:</strong> {project.team}
          </p>

          <p>
            <strong>Status:</strong> {project.status}
          </p>

          <p>
            <strong>Progress:</strong> {project.progress}%
          </p>
        </div>

        <div className="h-3 w-full rounded-full bg-gray-200">
          <div
            className="h-3 rounded-full bg-blue-600"
            style={{
              width: `${Math.min(100, Math.max(0, project.progress || 0))}%`,
            }}
          />
        </div>
      </div>

      {error && (
        <p
          className="mb-5 rounded-lg bg-red-100 p-3 text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="mb-8 rounded-xl bg-white p-6 shadow">
        <h2 className="mb-5 text-2xl font-bold text-gray-900">
          Create New Task
        </h2>

        <form onSubmit={addTask} className="space-y-4">
          <div>
            <label
              htmlFor="taskTitle"
              className="mb-2 block font-medium text-gray-700"
            >
              Task Title
            </label>

            <input
              id="taskTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
              className="w-full rounded-lg border border-gray-300 p-3"
            />
          </div>

          <div>
            <label
              htmlFor="taskDescription"
              className="mb-2 block font-medium text-gray-700"
            >
              Description
            </label>

            <textarea
              id="taskDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter task description"
              className="w-full rounded-lg border border-gray-300 p-3"
              rows={3}
            />
          </div>

          <div>
            <label
              htmlFor="priority"
              className="mb-2 block font-medium text-gray-700"
            >
              Priority
            </label>

            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            Create Task
          </button>
        </form>
      </div>

      <div className="rounded-xl bg-white p-6 shadow">
        <h2 className="mb-5 text-2xl font-bold text-gray-900">
          Project Tasks ({tasks.length})
        </h2>

        {tasks.length === 0 ? (
          <p className="text-gray-500">
            No tasks found for this project.
          </p>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 p-4"
              >
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {task.title}
                  </h3>

                  <p className="mt-1 text-sm text-gray-600">
                    {task.description}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Priority: {task.priority}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={task.status}
                    onChange={(e) =>
                      updateTaskStatus(task.id, e.target.value)
                    }
                    className="rounded-lg border border-gray-300 p-2"
                    aria-label={`Status for ${task.title}`}
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center">
          Loading project...
        </div>
      }
    >
      <ProjectDetailsContent />
    </Suspense>
  );
}