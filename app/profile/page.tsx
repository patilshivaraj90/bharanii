import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { readSessionToken } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { formatPhone } from "@/lib/phone";
import SetPasswordForm from "@/components/SetPasswordForm";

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

  const stored = await getUserById(user.id);
  const hasPassword = Boolean(stored?.passwordHash);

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
          {user.phone && <p className="note">{formatPhone(user.phone)}</p>}
          {user.email && <p className="note">{user.email}</p>}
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

      <div className="dash-card" style={{ marginTop: 24 }}>
        <span className="eyebrow">Password</span>
        <p className="dash-name">
          {hasPassword ? "Change your password" : "Set a password"}
        </p>
        <p className="note" style={{ marginBottom: 14 }}>
          {hasPassword
            ? "Use your mobile number or email and this password to log in."
            : "You log in with WhatsApp OTP now. Set a password to log in with your mobile number and password too."}
        </p>
        <SetPasswordForm hasPassword={hasPassword} />
      </div>
    </section>
  );
}
