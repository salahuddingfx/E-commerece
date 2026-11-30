import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Check,
  Truck,
  Package,
  ClipboardCheck,
  Phone,
  Hash,
  PackageX,
  Calendar,
  ChevronRight,
  Star,
} from "lucide-react";
import PageMeta from "../components/PageMeta";
import { trackOrders, submitReview } from "../services/api";
import { useSSE } from "../hooks/useSSE";
import toast from "react-hot-toast";

const demoOrders = [
  {
    id: "SV-DEMO123",
    phone: "01700000000",
    date: "2026-11-28",
    status: "shipped",
    estimatedDelivery: "Nov 30, 2026",
    total: "7,570",
    items: [
      { name: "Classic White Sneakers", qty: 1, price: 4990 },
      { name: "Organic Cotton T-Shirt", qty: 2, price: 1290 },
    ],
    tracking: [
      { step: "Order Placed", date: "Nov 28, 2026", done: true },
      { step: "Confirmed & Packing", date: "Nov 28, 2026", done: true },
      { step: "Handed to Courier", date: "Nov 29, 2026", done: true },
      { step: "Out for Delivery", date: "Nov 30, 2026", done: false },
      { step: "Delivered", date: "—", done: false },
    ],
  },
  {
    id: "SV-DEMO120",
    phone: "01700000000",
    date: "2026-11-24",
    status: "delivered",
    estimatedDelivery: "Delivered Nov 26, 2026",
    total: "6,800",
    items: [{ name: "Leather Crossbody Bag", qty: 1, price: 6800 }],
    tracking: [
      { step: "Order Placed", date: "Nov 24, 2026", done: true },
      { step: "Confirmed & Packing", date: "Nov 24, 2026", done: true },
      { step: "Handed to Courier", date: "Nov 25, 2026", done: true },
      { step: "Out for Delivery", date: "Nov 26, 2026", done: true },
      { step: "Delivered", date: "Nov 26, 2026", done: true },
    ],
  },
];

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get("orderId") || "";

  const [trackMode, setTrackMode] = useState("orderId");
  const [query, setQuery] = useState(initialOrderId);
  const [matchedOrders, setMatchedOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [searched, setSearched] = useState(false);

  // Verified Review form state (only enabled when order status === "delivered")
  const [reviewProduct, setReviewProduct] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const findOrders = (mode, value) => {
    const clean = value.trim();
    if (!clean) return [];
    const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]");
    const allOrders = [...savedOrders, ...demoOrders];

    if (mode === "orderId") {
      return allOrders.filter((o) => o.id.toUpperCase() === clean.toUpperCase());
    } else {
      const normalized = clean.replace(/[\s\-()]/g, "");
      return allOrders.filter(
        (o) => o.phone && o.phone.replace(/[\s\-()]/g, "") === normalized
      );
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      setTrackMode("orderId");
      setQuery(initialOrderId);
      (async () => {
        const apiFound = await trackOrders("orderId", initialOrderId);
        const found = apiFound !== null && apiFound.length > 0 ? apiFound : findOrders("orderId", initialOrderId);
        setMatchedOrders(found);
        setSelectedOrderId(found[0]?.id || "");
        setSearched(true);
      })();
    }
  }, [initialOrderId]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const apiFound = await trackOrders(trackMode, query);
    const found = apiFound !== null && apiFound.length > 0 ? apiFound : findOrders(trackMode, query);
    setMatchedOrders(found);
    setSelectedOrderId(found[0]?.id || "");
    setSearched(true);
  };

  // Live SSE sync: if admin updates order status, refresh the tracked order automatically
  useSSE({
    onOrdersUpdated: async () => {
      if (!searched || !query.trim()) return;
      const apiFound = await trackOrders(trackMode, query);
      if (apiFound !== null && apiFound.length > 0) {
        setMatchedOrders(apiFound);
      }
    },
  });

  const activeOrder =
    matchedOrders.find((o) => o.id === selectedOrderId) || matchedOrders[0] || null;

  const stepIcons = [ClipboardCheck, Package, Truck, Truck, Check];

  const getOrderTotal = (order) => {
    if (order.total) return order.total;
    const sum = order.items.reduce((acc, item) => acc + item.price * item.qty, 0);
    return sum.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900">
      <PageMeta
        title={activeOrder ? `Order ${activeOrder.id} — ${activeOrder.status.toUpperCase()}` : "Track Your Order"}
        description="Track your ShopVerse Bangladesh order status and history by Order ID or Phone Number."
      />
      {/* Header */}
      <section className="bg-white border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Shipment Status
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-bold text-slate-900 mb-3">
            Track Your Order
          </h1>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            Locate a single parcel by <span className="text-slate-900 font-medium">Order ID</span> or view your complete order history by <span className="text-slate-900 font-medium">Phone Number</span>.
          </p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* 2-Way Toggle Tabs */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-lg shadow-xs">
            <button
              type="button"
              onClick={() => {
                setTrackMode("orderId");
                setQuery("");
                setMatchedOrders([]);
                setSearched(false);
              }}
              className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 rounded-md text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-widest transition-colors ${
                trackMode === "orderId"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Hash className="w-3.5 h-3.5" />
              Order ID
            </button>
            <button
              type="button"
              onClick={() => {
                setTrackMode("phone");
                setQuery("");
                setMatchedOrders([]);
                setSearched(false);
              }}
              className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 rounded-md text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-widest transition-colors ${
                trackMode === "phone"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              Phone Number
            </button>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="mb-10">
          <div className="flex gap-2.5 sm:gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type={trackMode === "phone" ? "tel" : "text"}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  trackMode === "orderId"
                    ? "Enter Order ID (e.g. SV-DEMO123)"
                    : "Enter Phone Number (e.g. 01700000000)"
                }
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm shadow-xs"
              />
            </div>
            <button
              type="submit"
              className="px-5 sm:px-7 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors shrink-0"
            >
              Track
            </button>
          </div>
        </form>

        {/* Multi-Order History List (when 2+ orders match) */}
        {searched && matchedOrders.length > 1 && (
          <div className="mb-8 animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <p className="font-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Order History ({matchedOrders.length} Orders Found)
              </p>
              <span className="text-xs text-slate-400">Select an order to view timeline</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchedOrders.map((ord) => {
                const isSelected = activeOrder?.id === ord.id;
                const itemCount = ord.items.reduce((s, it) => s + it.qty, 0);
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => setSelectedOrderId(ord.id)}
                    className={`text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-white border-slate-900 ring-1 ring-slate-900 shadow-xs"
                        : "bg-white border-slate-200 hover:border-gold-400"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-tech text-sm font-semibold text-slate-900">
                          {ord.id}
                        </span>
                        <span
                          className={`font-tech text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                            ord.status === "delivered"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-gold-50 text-gold-600 border border-gold-300"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {ord.date}
                        </span>
                        <span>·</span>
                        <span>{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 flex items-center gap-2">
                      <span className="font-tech text-sm font-semibold text-slate-900">
                        ৳{getOrderTotal(ord)}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          isSelected ? "text-slate-900 translate-x-0.5" : "text-slate-300"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Order Timeline & Details */}
        {searched && activeOrder && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-xs">
              <div className="flex flex-wrap justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Order ID</p>
                  <p className="font-tech font-semibold text-gold-600 text-base mt-0.5 tabular-nums">
                    {activeOrder.id}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Phone</p>
                  <p className="font-tech font-medium text-slate-900 text-sm mt-0.5 tabular-nums">
                    {activeOrder.phone}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Date</p>
                  <p className="font-tech font-medium text-slate-900 text-sm mt-0.5 tabular-nums">
                    {activeOrder.date}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Status</p>
                  <span
                    className={`inline-block mt-0.5 px-2.5 py-0.5 text-[11px] font-semibold rounded uppercase tracking-wider border ${
                      activeOrder.status === "delivered"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-gold-50 border-gold-300 text-gold-600"
                    }`}
                  >
                    {activeOrder.status}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.14em]">Delivery</p>
                  <p className="font-medium text-slate-900 text-sm mt-0.5">
                    {activeOrder.estimatedDelivery}
                  </p>
                </div>
              </div>

              {/* Timeline */}
              <div className="relative">
                {activeOrder.tracking.map((t, i) => {
                  const Icon = stepIcons[i] || Check;
                  return (
                    <div key={t.step} className="flex gap-4 mb-6 last:mb-0">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                            t.done
                              ? "bg-slate-900 text-white"
                              : "bg-glacier-50 text-slate-400 border border-slate-200"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        {i < activeOrder.tracking.length - 1 && (
                          <div
                            className={`w-px h-8 mt-1 ${
                              t.done ? "bg-slate-900" : "bg-slate-200"
                            }`}
                          />
                        )}
                      </div>
                      <div className="pt-1.5">
                        <p className={`text-sm font-medium ${t.done ? "text-slate-900" : "text-slate-400"}`}>
                          {t.step}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{t.date}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Items */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Order Items
                </h3>
                <span className="font-tech text-xs font-semibold text-slate-900">
                  Total: ৳{getOrderTotal(activeOrder)}
                </span>
              </div>
              <div className="space-y-3">
                {activeOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-slate-600">
                      {item.name} × {item.qty}
                    </span>
                    <span className="font-tech font-medium text-slate-900 tabular-nums">
                      ৳{(item.price * item.qty).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Review Form (Unlocked ONLY when Order is Delivered) */}
            {activeOrder.status === "delivered" && (
              <div className="bg-white rounded-xl p-6 border border-gold-300 shadow-xs">
                <p className="font-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600 mb-1">
                  Verified Delivery Unlocked
                </p>
                <h3 className="text-base font-semibold text-slate-900 mb-4">
                  Write a Verified Product Review
                </h3>
                {reviewSubmitted ? (
                  <p className="text-sm text-emerald-700 font-medium">
                    Thank you! Your verified review has been published to the Reviews page.
                  </p>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const chosenProduct = reviewProduct || activeOrder.items[0]?.name || "";
                      const res = await submitReview({
                        orderId: activeOrder.id,
                        phone: activeOrder.phone,
                        product: chosenProduct,
                        rating: reviewRating,
                        title: reviewTitle,
                        comment: reviewComment,
                      });
                      if (res.success) {
                        toast.success("Verified review published!");
                        setReviewSubmitted(true);
                        setReviewTitle("");
                        setReviewComment("");
                      } else {
                        toast.error(res.error || "Could not submit review");
                      }
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={reviewProduct || activeOrder.items[0]?.name || ""}
                        onChange={(e) => setReviewProduct(e.target.value)}
                        className="px-3.5 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-sm text-slate-900"
                      >
                        {activeOrder.items.map((it, i) => (
                          <option key={i} value={it.name}>
                            {it.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-1.5 px-3.5 py-2 bg-glacier-50 border border-slate-200 rounded-lg">
                        <span className="text-xs text-slate-500 mr-1">Rating:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-0.5"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= reviewRating
                                  ? "text-gold-400 fill-gold-400"
                                  : "text-slate-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="text"
                      required
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Review headline (e.g. Excellent quality)"
                      className="w-full px-3.5 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-sm"
                    />
                    <textarea
                      rows={3}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your experience with the delivered product..."
                      className="w-full px-3.5 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-sm resize-none"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
                    >
                      Publish Verified Review
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* Not found */}
        {searched && matchedOrders.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
            <PackageX className="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <h2 className="text-lg font-medium text-slate-900 mb-1">No Order Found</h2>
            <p className="text-sm text-slate-500 mb-2">
              No shipment matched <strong className="text-slate-900">{query}</strong>.
            </p>
            <p className="text-xs text-slate-400">
              Demo credentials: <span className="font-tech text-slate-700 font-medium">SV-DEMO123</span> or <span className="font-tech text-slate-700 font-medium">01700000000</span>
            </p>
          </div>
        )}

        {/* Initial state */}
        {!searched && (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
            <Truck className="w-10 h-10 mx-auto mb-4 text-gold-500" strokeWidth={1.5} />
            <p className="text-sm font-medium text-slate-800">
              Enter your {trackMode === "orderId" ? "Order ID" : "Phone Number"} above to check status
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Demo: <span className="font-tech text-gold-600 font-semibold">SV-DEMO123</span> or <span className="font-tech text-gold-600 font-semibold">01700000000</span> (shows 2 orders!)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
