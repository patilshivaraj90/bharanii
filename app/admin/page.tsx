import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, readAdminToken } from "@/lib/admin-auth";
import { getAllOrders } from "@/lib/db";
import AdminLoginForm from "@/components/AdminLoginForm";
import AdminLogoutButton from "@/components/AdminLogoutButton";

export const metadata: Metadata = {
  title: "Admin",
  description: "Bharanii admin orders.",
};

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  const admin = token ? readAdminToken(token) : null;

  if (!admin) {
    return (
      <section>
        <span className="eyebrow">Admin</span>
        <h2 className="pf">
          Admin <span className="gt">login</span>
        </h2>
        <p className="lead">Log in to see all orders placed on the site.</p>
        <AdminLoginForm />
      </section>
    );
  }

  const orders = await getAllOrders();
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <section>
      <div className="adm-top">
        <div>
          <span className="eyebrow">Admin</span>
          <h2 className="pf">
            All <span className="gt">orders</span>
          </h2>
          <p className="lead">
            {orders.length} order{orders.length === 1 ? "" : "s"} · Total ₹
            {revenue}
          </p>
        </div>
        <AdminLogoutButton />
      </div>

      {orders.length === 0 ? (
        <div className="dash-card" style={{ marginTop: 24 }}>
          <p className="note">No orders yet.</p>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <strong>#{order._id.slice(-6)}</strong>
                    <small>{formatDate(order.createdAt)}</small>
                  </td>
                  <td>
                    {order.name || "—"}
                    <small>{order.email || "—"}</small>
                    {order.phone && <small>{order.phone}</small>}
                  </td>
                  <td>
                    <ul className="adm-items">
                      {order.items.map((item, index) => (
                        <li key={index}>
                          {item.name} ({item.size}) × {item.quantity} — ₹
                          {item.unitPrice * item.quantity}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>
                    <strong>₹{order.total}</strong>
                  </td>
                  <td>
                    <span className="order-status">
                      {order.status || "new"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
