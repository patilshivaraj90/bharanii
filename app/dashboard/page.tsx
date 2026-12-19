import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { readSessionToken } from "@/lib/auth";
import { getUserOrders } from "@/lib/db";
import LogoutButton from "@/components/LogoutButton";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Bharanii account dashboard.",
};

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("bharanii_session")?.value;
  const user = token ? readSessionToken(token) : null;

  if (!user) {
    redirect("/login");
  }

  const firstName = (user.name || user.email || user.phone).split(" ")[0];
  const orders = await getUserOrders(user.id);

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

      <div style={{ marginTop: 40 }}>
        <span className="eyebrow">Order history</span>
        <h3 className="pf" style={{ fontSize: "1.6rem" }}>
          Your orders
        </h3>
        {orders.length === 0 ? (
          <div className="dash-card" style={{ marginTop: 16 }}>
            <p className="note">You have not placed any orders yet.</p>
            <div className="dash-links">
              <Link href="/products" className="dash-link">
                Browse products
              </Link>
            </div>
          </div>
        ) : (
          <div className="orders">
            {orders.map((order) => (
              <div className="order" key={order._id}>
                <div className="order-head">
                  <div>
                    <b className="order-id">Order #{order._id.slice(-6)}</b>
                    <div className="order-date">
                      {formatDate(order.createdAt)}
                    </div>
                  </div>
                  <span className="order-status">
                    {order.status || "new"}
                  </span>
                </div>
                <ul className="order-items">
                  {order.items.map((item, index) => (
                    <li key={index}>
                      <span>
                        {item.name} ({item.size}) × {item.quantity}
                      </span>
                      <span>₹{item.unitPrice * item.quantity}</span>
                    </li>
                  ))}
                </ul>
                <div className="order-foot">
                  <span>Total</span>
                  <span>₹{order.total}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dash-actions">
        <LogoutButton />
      </div>
    </section>
  );
}
