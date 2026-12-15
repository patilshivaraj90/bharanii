import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { readSessionToken } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Bharanii account profile.",
};

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("bharanii_session")?.value;
  const user = token ? readSessionToken(token) : null;

  if (!user) {
    redirect("/login");
  }

  return (
    <section>
      <span className="eyebrow">My account</span>
      <h2 className="pf">
        Your <span className="gt">profile</span>
      </h2>
      <p className="lead">Your account details.</p>
      <div className="dash-grid">
        <div className="dash-card">
          <span className="eyebrow">Profile</span>
          <p className="dash-name">{user.name}</p>
          <p className="note">{user.email}</p>
        </div>
        <div className="dash-card">
          <span className="eyebrow">Account</span>
          <div className="dash-links">
            <Link href="/dashboard" className="dash-link">
              Back to dashboard
            </Link>
            <Link href="/products" className="dash-link">
              Browse products
            </Link>
            <Link href="/contact" className="dash-link">
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
