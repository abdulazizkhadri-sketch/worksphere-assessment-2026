import Link from "next/link";

const memberStats = [
  { title: "Assigned Tasks", value: "8" },
  { title: "Completed Tasks", value: "5" },
  { title: "Pending Tasks", value: "3" },
  { title: "Active Projects", value: "2" },
];

export default function TeamMemberDashboard() {
  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Team Member Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          View your assigned tasks and track your work progress.
        </p>
      </header>

      <section
        aria-label="Team member statistics"
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {memberStats.map((stat) => (
          <article
            key={stat.title}
            className="rounded-xl bg-white p-6 shadow-sm"
          >
            <p className="text-sm text-slate-500">{stat.title}</p>

            <h2 className="mt-3 text-2xl font-bold text-slate-900">
              {stat.value}
            </h2>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-xl bg-white p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          My Tasks
        </h2>

        <p className="mt-3 text-slate-500">
          View your projects and manage your assigned tasks.
        </p>

        <Link
          href="/projects"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          View My Projects
        </Link>
      </section>
    </div>
  );
}