"use client";

import { useCart } from "./CartProvider";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Toast() {
  const { toast } = useCart();
  const pathname = usePathname();
  const [message, setMessage] = useState(toast);

  useEffect(() => {
    setMessage(toast);
  }, [toast]);

  useEffect(() => {
    setMessage("");
  }, [pathname]);

  return (
    <div className={`toast${message ? " show" : ""}`} role="status">
      {message}
    </div>
  );
}
