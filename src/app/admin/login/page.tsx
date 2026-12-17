import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminEnabled, isAdmin } from "@/lib/auth";
import { loginAction } from "../actions";
import { Flash } from "@/components/admin/Flash";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

type Props = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <div className="card form-narrow" style={{ margin: "2rem auto" }}>
      <h1 style={{ fontSize: "1.5rem" }}>Admin sign in</h1>
      {!adminEnabled() ? (
        <div className="notice notice-warn">
          Admin is disabled. Set <code>ADMIN_PASSWORD</code> in <code>.env.local</code> and restart the server.
        </div>
      ) : (
        <form action={loginAction} className="stack">
          <Flash error={error} />
          <div>
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" autoFocus />
          </div>
          <button type="submit" className="btn btn-primary">
            Sign in
          </button>
        </form>
      )}
    </div>
  );
}
