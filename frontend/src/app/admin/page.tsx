import Link from "next/link";

const adminStats = [
  { title: "Total Organizations", value: "12" },
  { title: "Total Users", value: "148" },
  { title: "Active Projects", value: "36" },
  { title: "System Status", value: "Active" },
];

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Platform Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Manage organizations, users, and platform activity.
        </p>
      </header>

      <section
        aria-label="Platform statistics"
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {adminStats.map((stat) => (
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
          Administration
        </h2>

        <p className="mt-3 text-slate-500">
          Platform administration overview.
        </p>

        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          Back to Main Dashboard
        </Link>
      </section>
    </div>
  );
}