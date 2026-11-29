import { Link, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Truck,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";
import PageMeta from "../components/PageMeta";

export default function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order || {
    id: "SV-DEMO123",
    phone: "01700000000",
    customerName: "Valued Client",
    estimatedDelivery: "24–48 hours",
    total: "6,280",
    items: [],
  };

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900 py-20 px-4">
      <PageMeta title={`Order Confirmed (${order.id})`} />
      <div className="max-w-xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 text-center shadow-xs animate-fade-in">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gold-50 border border-gold-300 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-gold-500" strokeWidth={1.75} />
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Order Confirmed
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-slate-900 mb-3">
            Thank You for Your Order
          </h1>
          <p className="text-sm text-slate-500 mb-8 leading-relaxed">
            Your order has been received and is now being prepared by our fulfillment team.
          </p>

          {/* Order Info Card */}
          <div className="bg-glacier-50 border border-slate-200 rounded-xl p-6 mb-8 text-left space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Order ID</p>
                <p className="font-tech font-semibold text-gold-600 text-base mt-0.5 tabular-nums">{order.id}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Phone Number</p>
                <p className="font-medium text-slate-900 mt-0.5 tabular-nums">{order.phone}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Estimated Delivery</p>
                <p className="font-medium text-slate-900 mt-0.5">{order.estimatedDelivery}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Total</p>
                <p className="font-tech font-semibold text-slate-900 text-base mt-0.5 tabular-nums">৳{order.total}</p>
              </div>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="border-t border-slate-200 pt-4 space-y-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Items Ordered
                </p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-slate-600">
                      {item.name} × {item.qty}
                    </span>
                    <span className="font-tech text-slate-900 font-medium tabular-nums">
                      ৳{(item.price * item.qty).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={`/track-order?orderId=${order.id}`}
              className="inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-7 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
            >
              <Truck className="w-4 h-4" />
              Track Order
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white text-slate-900 px-7 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:border-slate-400 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              Continue Shopping
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
