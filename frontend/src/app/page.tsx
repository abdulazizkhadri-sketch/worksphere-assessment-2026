import Link from "next/link";

const stats = [
  { title: "Total Projects", value: "12" },
  { title: "Total Tasks", value: "148" },
  { title: "Completed Tasks", value: "96" },
  { title: "Team Members", value: "24" },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            WorkSphere Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Welcome back! Here's your workspace overview.
          </p>
        </div>

        <Link
          href="/projects"
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          View Projects →
        </Link>
      </header>

      <section
        aria-label="Workspace statistics"
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((stat) => (
          <div key={stat.title} className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">{stat.title}</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {stat.value}
            </h2>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-xl bg-white p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          Welcome to WorkSphere
        </h2>

        <p className="mt-3 text-slate-500">
          Manage projects, organize tasks, collaborate with teams
          and track your organization's progress.
        </p>

        <Link
          href="/projects"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          Manage Projects
        </Link>
      </section>
    </div>
  );
}