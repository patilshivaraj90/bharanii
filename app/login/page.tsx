import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Bharanii account.",
};

export default function LoginPage() {
  return (
    <section>
      <span className="eyebrow">Welcome back</span>
      <h2 className="pf">
        Log <span className="gt">in</span>
      </h2>
      <p className="lead">
        Log in with a WhatsApp OTP or with your password.
      </p>
      <div style={{ maxWidth: 460, margin: "0 auto" }}>
        <AuthForm mode="login" />
      </div>
    </section>
  );
}
