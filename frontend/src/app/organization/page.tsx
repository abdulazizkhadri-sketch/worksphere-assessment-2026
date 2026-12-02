import Link from "next/link";

const organizationStats = [
  { title: "Total Projects", value: "12" },
  { title: "Total Members", value: "24" },
  { title: "Active Projects", value: "8" },
  { title: "Completed Projects", value: "4" },
];

export default function OrganizationDashboard() {
  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Organization Owner Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Manage your organization, projects, and team members.
        </p>
      </header>

      <section
        aria-label="Organization statistics"
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {organizationStats.map((stat) => (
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
          Organization Management
        </h2>

        <p className="mt-3 text-slate-500">
          View and manage your organization's projects and activities.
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