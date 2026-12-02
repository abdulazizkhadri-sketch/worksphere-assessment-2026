"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FormField from "@/components/FormField";
import Button from "@/components/Button";
import PageHeader from "@/components/PageHeader";

type Project = {
  id: number;
  organization_id: number;
  name: string;
  description: string;
  team: string;
  progress: number;
  status: string;
};

const API_URL = "http://localhost:5000/api/projects";
const ORGANIZATION_ID = 1;

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [team, setTeam] = useState("");

  function getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  async function fetchProjects() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}?organization_id=${ORGANIZATION_ID}`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load projects");
      }

      const data = await response.json();
      setProjects(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  function resetForm() {
    setName("");
    setDescription("");
    setTeam("");
    setEditingId(null);
    setShowForm(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !description.trim() || !team.trim()) {
      return;
    }

    const projectData = {
      organization_id: ORGANIZATION_ID,
      name: name.trim(),
      description: description.trim(),
      team: team.trim(),
    };

    try {
      setError("");

      const response =
        editingId !== null
          ? await fetch(`${API_URL}/${editingId}`, {
              method: "PUT",
              headers: getAuthHeaders(),
              body: JSON.stringify(projectData),
            })
          : await fetch(API_URL, {
              method: "POST",
              headers: getAuthHeaders(),
              body: JSON.stringify(projectData),
            });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to save project");
      }

      resetForm();
      await fetchProjects();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  function handleEdit(project: Project) {
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description || "");
    setTeam(project.team || "");
    setShowForm(true);
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(
        `${API_URL}/${id}?organization_id=${ORGANIZATION_ID}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete project");
      }

      await fetchProjects();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title="Projects"
        description="Create, manage and track your team's projects."
      >
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Close Form" : "Create New Project"}
        </Button>
      </PageHeader>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg bg-red-100 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {showForm && (
        <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            {editingId !== null ? "Edit Project" : "Create New Project"}
          </h2>

          <form onSubmit={handleSubmit}>
            <FormField
              id="project-name"
              label="Project Name"
              type="text"
              placeholder="Enter project name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />

            <div className="mb-4">
              <label
                htmlFor="project-description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Project Description
              </label>

              <textarea
                id="project-description"
                className="w-full rounded-lg border border-slate-300 p-3 focus:border-blue-500 focus:outline-none"
                placeholder="Enter project description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
              />
            </div>

            <FormField
              id="project-team"
              label="Team Name"
              type="text"
              placeholder="Enter team name"
              value={team}
              onChange={(event) => setTeam(event.target.value)}
              required
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit">
                {editingId !== null ? "Update Project" : "Create Project"}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={resetForm}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-gray-500">
          Loading projects...
        </p>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {project.name}
                  </h2>

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                    {project.status}
                  </span>
                </div>

                <p className="mb-4 text-sm text-gray-600">
                  {project.description}
                </p>

                <p className="mb-4 text-sm font-medium text-gray-700">
                  Team: {project.team}
                </p>

                <div className="mb-5">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium text-gray-900">
                      {project.progress}%
                    </span>
                  </div>

                  <div
                    className="h-2 w-full rounded-full bg-gray-200"
                    role="progressbar"
                    aria-label={`${project.name} progress`}
                    aria-valuenow={project.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-2 rounded-full bg-blue-600"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/projects/${project.id}`}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    View Project
                  </Link>

                  <Button
                    variant="secondary"
                    onClick={() => handleEdit(project)}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="danger"
                    onClick={() => handleDelete(project.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {projects.length === 0 && (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <h2 className="text-lg font-semibold text-gray-800">
                No projects found
              </h2>
              <p className="mt-2 text-gray-500">
                Create your first project to get started.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}