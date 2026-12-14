import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a Bharanii account.",
};

export default function RegisterPage() {
  return (
    <section>
      <span className="eyebrow">Join Bharanii</span>
      <h2 className="pf">
        Create an <span className="gt">account</span>
      </h2>
      <p className="lead">
        Save your details for faster checkout next time.
      </p>
      <div style={{ maxWidth: 460, margin: "0 auto" }}>
        <AuthForm mode="register" />
      </div>
    </section>
  );
}
