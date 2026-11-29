import { useEffect, useRef } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "";

/**
 * Subscribe to Server-Sent Events (SSE) from /api/events.
 * Automatically reconnects if the connection closes.
 */
export function useSSE({ onProductsUpdated, onOrdersUpdated, onSettingsUpdated } = {}) {
  const productsCbRef = useRef(onProductsUpdated);
  const ordersCbRef = useRef(onOrdersUpdated);
  const settingsCbRef = useRef(onSettingsUpdated);

  productsCbRef.current = onProductsUpdated;
  ordersCbRef.current = onOrdersUpdated;
  settingsCbRef.current = onSettingsUpdated;

  useEffect(() => {
    if (typeof EventSource === "undefined") return;

    const source = new EventSource(`${API_BASE}/api/events`);

    const handleProducts = (e) => {
      try {
        productsCbRef.current?.(JSON.parse(e.data));
      } catch {
        productsCbRef.current?.({});
      }
    };

    const handleOrders = (e) => {
      try {
        ordersCbRef.current?.(JSON.parse(e.data));
      } catch {
        ordersCbRef.current?.({});
      }
    };

    const handleSettings = (e) => {
      try {
        settingsCbRef.current?.(JSON.parse(e.data));
      } catch {
        settingsCbRef.current?.({});
      }
    };

    source.addEventListener("products_updated", handleProducts);
    source.addEventListener("orders_updated", handleOrders);
    source.addEventListener("settings_updated", handleSettings);

    return () => {
      source.removeEventListener("products_updated", handleProducts);
      source.removeEventListener("orders_updated", handleOrders);
      source.removeEventListener("settings_updated", handleSettings);
      source.close();
    };
  }, []);
}
