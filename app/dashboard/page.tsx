import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { readSessionToken } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Bharanii account dashboard.",
};

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("bharanii_session")?.value;
  const user = token ? readSessionToken(token) : null;

  if (!user) {
    redirect("/login");
  }

  const firstName = (user.name || user.email).split(" ")[0];

  return (
    <section>
      <span className="eyebrow">My account</span>
      <h2 className="pf">
        Hello, <span className="gt">{firstName}</span>
      </h2>
      <p className="lead">Welcome to your dashboard.</p>
      <div className="dash-grid">
        <div className="dash-card">
          <span className="eyebrow">Account</span>
          <p className="dash-name">{user.name}</p>
          <div className="dash-links">
            <Link href="/profile" className="dash-link">
              Open profile
            </Link>
          </div>
        </div>
        <div className="dash-card">
          <span className="eyebrow">Quick links</span>
          <div className="dash-links">
            <Link href="/products" className="dash-link">
              Browse products
            </Link>
            <Link href="/products?category=chutney" className="dash-link">
              Shop chutneys
            </Link>
            <Link href="/contact" className="dash-link">
              Contact us
            </Link>
          </div>
        </div>
      </div>
      <div className="dash-actions">
        <LogoutButton />
      </div>
    </section>
  );
}
