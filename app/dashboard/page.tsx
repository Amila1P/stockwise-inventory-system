import { getSession } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getSession();

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Logged in as <strong>{session?.name ?? "nobody"}</strong> (
        {session?.role ?? "no role"})
      </p>
    </div>
  );
}