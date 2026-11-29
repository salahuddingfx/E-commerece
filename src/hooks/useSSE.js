import { useEffect, useRef } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "";

/**
 * Subscribe to Server-Sent Events (SSE) from /api/events.
 * Automatically reconnects if the connection closes.
 */
export function useSSE({ onProductsUpdated, onOrdersUpdated } = {}) {
  const productsCbRef = useRef(onProductsUpdated);
  const ordersCbRef = useRef(onOrdersUpdated);

  productsCbRef.current = onProductsUpdated;
  ordersCbRef.current = onOrdersUpdated;

  useEffect(() => {
    if (typeof EventSource === "undefined") return;

    const source = new EventSource(`${API_BASE}/api/events`);

    const handleProducts = (e) => {
      try {
        const data = JSON.parse(e.data);
        productsCbRef.current?.(data);
      } catch {
        productsCbRef.current?.({});
      }
    };

    const handleOrders = (e) => {
      try {
        const data = JSON.parse(e.data);
        ordersCbRef.current?.(data);
      } catch {
        ordersCbRef.current?.({});
      }
    };

    source.addEventListener("products_updated", handleProducts);
    source.addEventListener("orders_updated", handleOrders);

    return () => {
      source.removeEventListener("products_updated", handleProducts);
      source.removeEventListener("orders_updated", handleOrders);
      source.close();
    };
  }, []);
}
