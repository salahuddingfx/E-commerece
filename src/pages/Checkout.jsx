import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Lock,
  Truck,
  Check,
  ShoppingCart,
  Banknote,
  Smartphone,
  CreditCard,
  Sparkles,
  MapPin,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { bdLocations, detectLocationFromAddress } from "../data/bdLocations";
import { createOrder, validateCoupon } from "../services/api";
import toast from "react-hot-toast";
import PageMeta from "../components/PageMeta";

const paymentMethods = [
  { id: "cod", label: "Cash on Delivery", desc: "Pay in cash upon parcel arrival", icon: Banknote },
  { id: "bkash", label: "bKash / Nagad", desc: "Instant mobile wallet payment", icon: Smartphone },
  { id: "card", label: "Debit / Credit Card", desc: "Visa, Mastercard, NexusPay", icon: CreditCard },
];

export default function Checkout() {
  const { items, cartTotal, dispatch } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [autoDetected, setAutoDetected] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    fullAddress: "",
    division: "Dhaka",
    district: "Dhaka",
    upazila: "Banani",
    phone: "",
    mfsNumber: "",
    trxId: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    nameOnCard: "",
  });

  const divisions = Object.keys(bdLocations);
  const districts = Object.keys(bdLocations[formData.division] || {});
  const upazilas = bdLocations[formData.division]?.[formData.district] || [];

  const deliveryFee =
    cartTotal >= 3000 ? 0 : formData.district === "Dhaka" ? 80 : 130;
  const discount = appliedCoupon?.discountAmount || 0;
  const total = Math.max(0, cartTotal - discount) + deliveryFee;

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    const res = await validateCoupon(promoInput.trim(), cartTotal);
    if (res.valid) {
      setAppliedCoupon(res);
      toast.success(`Offer ${res.code} applied (-৳${res.discountAmount.toLocaleString()})`);
    } else {
      setAppliedCoupon(null);
      toast.error(res.error || "Invalid offer code");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "fullAddress") {
      const detected = detectLocationFromAddress(value);
      if (detected) {
        setFormData((prev) => ({
          ...prev,
          fullAddress: value,
          division: detected.division,
          district: detected.district,
          upazila: detected.upazila,
        }));
        setAutoDetected(true);
        return;
      }
      setAutoDetected(false);
    }

    if (name === "division") {
      const nextDistricts = Object.keys(bdLocations[value] || {});
      const firstDistrict = nextDistricts[0] || "";
      const firstUpazila = bdLocations[value]?.[firstDistrict]?.[0] || "";
      setAutoDetected(false);
      setFormData((prev) => ({
        ...prev,
        division: value,
        district: firstDistrict,
        upazila: firstUpazila,
      }));
      return;
    }

    if (name === "district") {
      const firstUpazila = bdLocations[formData.division]?.[value]?.[0] || "";
      setAutoDetected(false);
      setFormData((prev) => ({
        ...prev,
        district: value,
        upazila: firstUpazila,
      }));
      return;
    }

    if (name === "upazila") {
      setAutoDetected(false);
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const formattedAddress = [
    formData.fullAddress.trim(),
    formData.upazila,
    formData.district,
    `${formData.division} Division`,
    "Bangladesh",
  ]
    .filter(Boolean)
    .join(", ");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      const paymentLabel =
        paymentMethods.find((m) => m.id === paymentMethod)?.label || "Cash on Delivery";

      const apiOrder = await createOrder({
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone.trim() || "01700000000",
        email: formData.email,
        division: formData.division,
        district: formData.district,
        upazila: formData.upazila,
        fullAddress: formattedAddress,
        paymentMethod: paymentLabel,
        mfsNumber: formData.mfsNumber || null,
        trxId: formData.trxId || null,
        deliveryFee,
        total,
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          qty: item.quantity,
          price: item.price,
          image: item.image,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
        })),
      });

      const orderId = apiOrder?.id || `SV-${Date.now().toString(36).toUpperCase()}`;
      const newOrder = apiOrder || {
        id: orderId,
        phone: formData.phone.trim() || "01700000000",
        customerName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        address: formattedAddress,
        paymentMethod: paymentLabel,
        date: new Date().toISOString().split("T")[0],
        status: "processing",
        estimatedDelivery:
          formData.district === "Dhaka" ? "24–48 hours" : "2–4 business days",
        total: total.toLocaleString(),
        items: items.map((item) => ({
          name: item.name,
          qty: item.quantity,
          price: item.price,
          image: item.image,
        })),
        tracking: [
          { step: "Order Placed", date: "Just now", done: true },
          { step: "Confirmed & Packing", date: "In progress", done: true },
          { step: "Handed to Courier", date: "Pending", done: false },
          { step: "Out for Delivery", date: "Pending", done: false },
          { step: "Delivered", date: "Pending", done: false },
        ],
      };

      const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      localStorage.setItem("orders", JSON.stringify([newOrder, ...existingOrders]));

      dispatch({ type: "CLEAR_CART" });
      toast.success("Order confirmed");
      navigate("/order-success", { state: { order: newOrder } });
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-glacier-50 text-slate-900 flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="w-10 h-10 text-slate-300 mx-auto mb-4" />
          <h2 className="font-editorial text-3xl font-semibold mb-3">Your cart is empty</h2>
          <Link to="/shop" className="text-xs uppercase tracking-[0.14em] text-gold-600 hover:underline font-semibold">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const steps = ["Delivery", "Payment", "Review"];

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900">
      <PageMeta title="Checkout" description="Complete your order with Cash on Delivery, bKash, Nagad, or Card across all 64 districts in Bangladesh." />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Steps indicator */}
        <div className="max-w-md mx-auto flex items-center justify-between gap-1.5 sm:gap-3 mb-8 sm:mb-10">
          {steps.map((s, i) => (
            <div
              key={s}
              className={`flex items-center gap-1.5 sm:gap-2.5 ${
                i < steps.length - 1 ? "flex-1" : "shrink-0"
              }`}
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-semibold transition-colors ${
                  step > i + 1
                    ? "bg-emerald-600 text-white"
                    : step === i + 1
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-400 border border-slate-200"
                }`}
              >
                {step > i + 1 ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : i + 1}
              </div>
              <span
                className={`text-[10px] sm:text-xs uppercase tracking-[0.06em] sm:tracking-[0.12em] font-medium whitespace-nowrap ${
                  step >= i + 1 ? "text-slate-900" : "text-slate-400"
                }`}
              >
                {s}
              </span>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 min-w-3 h-px ${
                    step > i + 1 ? "bg-emerald-600" : "bg-slate-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-3">
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-xs">
              {step === 1 && (
                <>
                  <h2 className="text-base font-semibold text-slate-900 mb-6 flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-gold-500" />
                    Delivery Details (All 64 Districts)
                  </h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        name="firstName"
                        placeholder="First name"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                      <input
                        name="lastName"
                        placeholder="Last name"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        name="phone"
                        type="tel"
                        placeholder="Phone (e.g. 017XXXXXXXX)"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                      <input
                        name="email"
                        type="email"
                        placeholder="Email (optional)"
                        value={formData.email}
                        onChange={handleChange}
                        className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                    </div>

                    {/* Full Address with Smart Auto-Pick */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          Full Address
                        </label>
                        {autoDetected && (
                          <span className="inline-flex items-center gap-1 font-tech text-[10px] font-semibold text-gold-600 bg-gold-50 border border-gold-300 px-2 py-0.5 rounded">
                            <Sparkles className="w-3 h-3" />
                            Auto-picked: {formData.upazila}, {formData.district}
                          </span>
                        )}
                      </div>
                      <textarea
                        name="fullAddress"
                        rows={2}
                        placeholder="House, Road, Flat, Area (e.g. House 42, Road 11, Banani, Dhaka or Zindabazar, Sylhet)"
                        value={formData.fullAddress}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm resize-none"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Tip: Typing your area/district in the full address automatically selects Division, District &amp; Upazila below.
                      </p>
                    </div>

                    {/* Cascading Division -> District -> Sub-District */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-1.5">
                          Division
                        </label>
                        <select
                          name="division"
                          value={formData.division}
                          onChange={handleChange}
                          className="w-full px-3 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-gold-500 text-sm"
                        >
                          {divisions.map((div) => (
                            <option key={div} value={div}>
                              {div}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-1.5">
                          District (Zilla)
                        </label>
                        <select
                          name="district"
                          value={formData.district}
                          onChange={handleChange}
                          className="w-full px-3 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-gold-500 text-sm"
                        >
                          {districts.map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-1.5">
                          Sub-District / Thana
                        </label>
                        <select
                          name="upazila"
                          value={formData.upazila}
                          onChange={handleChange}
                          className="w-full px-3 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-gold-500 text-sm"
                        >
                          {upazilas.map((upa) => (
                            <option key={upa} value={upa}>
                              {upa}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Live Formatted Address Preview */}
                    <div className="p-3.5 rounded-lg bg-glacier-50 border border-slate-200 flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-600 leading-relaxed">
                        <span className="font-semibold text-slate-900 block mb-0.5">
                          Delivery Destination:
                        </span>
                        {formattedAddress}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="text-base font-semibold text-slate-900 mb-6 flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-gold-500" />
                    Select Payment Method
                  </h2>

                  <div className="space-y-3 mb-6">
                    {paymentMethods.map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-colors ${
                            active
                              ? "border-slate-900 bg-glacier-50"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              active ? "bg-slate-900 text-white" : "bg-glacier-100 text-slate-600"
                            }`}
                          >
                            <method.icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-900">{method.label}</p>
                            <p className="text-xs text-slate-500">{method.desc}</p>
                          </div>
                          <div
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              active ? "border-slate-900" : "border-slate-300"
                            }`}
                          >
                            {active && <div className="w-2 h-2 rounded-full bg-slate-900" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === "bkash" && (
                    <div className="space-y-4 p-4 rounded-xl bg-glacier-50 border border-slate-200">
                      <p className="text-xs text-slate-600">
                        Send <strong className="font-tech text-slate-900">৳{total.toLocaleString()}</strong> to bKash/Nagad Merchant: <strong className="font-tech text-gold-600">01711-000000</strong>
                      </p>
                      <input
                        name="mfsNumber"
                        type="tel"
                        placeholder="Your bKash / Nagad Number"
                        value={formData.mfsNumber}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                      <input
                        name="trxId"
                        placeholder="Transaction ID (TrxID)"
                        value={formData.trxId}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                    </div>
                  )}

                  {paymentMethod === "card" && (
                    <div className="space-y-4">
                      <input
                        name="nameOnCard"
                        placeholder="Name on card"
                        value={formData.nameOnCard}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                      <input
                        name="cardNumber"
                        placeholder="Card number"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          name="expiry"
                          placeholder="MM/YY"
                          value={formData.expiry}
                          onChange={handleChange}
                          required
                          className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                        />
                        <input
                          name="cvv"
                          placeholder="CVV"
                          value={formData.cvv}
                          onChange={handleChange}
                          required
                          className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="text-base font-semibold text-slate-900 mb-6">Review Order</h2>
                  <div className="space-y-4 mb-6">
                    <div className="bg-glacier-50 border border-slate-200 rounded-lg p-4">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600 mb-1.5">
                        Deliver To
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {formData.firstName} {formData.lastName} · <span className="font-tech">{formData.phone}</span><br />
                        {formattedAddress}
                      </p>
                    </div>
                    <div className="bg-glacier-50 border border-slate-200 rounded-lg p-4">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600 mb-1.5">
                        Payment Method
                      </h3>
                      <p className="text-sm text-slate-700">
                        {paymentMethods.find((m) => m.id === paymentMethod)?.label}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={`${item.id}-${item.selectedSize}`} className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-12 h-14 rounded object-cover border border-slate-200"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                          <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-tech text-sm font-medium text-slate-900 tabular-nums">
                          ৳{(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 mt-8">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="w-full sm:w-auto px-6 py-3 border border-slate-200 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] text-slate-700 hover:bg-glacier-50 transition-colors"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  className="w-full sm:w-auto sm:ml-auto px-7 py-3.5 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
                >
                  {step === 3 ? `Confirm Order · ৳${total.toLocaleString()}` : "Continue"}
                </button>
              </div>
            </div>
          </form>

          {/* Summary sidebar */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl p-6 border border-slate-200 sticky top-24 shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 mb-4">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm tabular-nums font-tech">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Subtotal ({items.length} items)</span>
                  <span className="text-slate-900 font-medium">৳{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">
                    Delivery ({formData.district})
                  </span>
                  <span className={deliveryFee === 0 ? "text-gold-600 font-medium" : "text-slate-900 font-medium"}>
                    {deliveryFee === 0 ? "Complimentary" : `৳${deliveryFee.toLocaleString()}`}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span className="font-sans">Offer ({appliedCoupon.code})</span>
                    <span>-৳{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-3 flex justify-between font-semibold text-base">
                  <span className="text-slate-900 font-sans">Total</span>
                  <span className="text-slate-900">৳{total.toLocaleString()}</span>
                </div>
              </div>

              {/* Promo / Offer Code */}
              <div className="mt-5 pt-4 border-t border-slate-200">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-2">
                  Offer / Promo Code
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="e.g. WELCOME10"
                    className="flex-1 px-3 py-2 bg-glacier-50 border border-slate-200 rounded-lg text-xs font-tech uppercase focus:outline-none focus:border-gold-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 py-2 bg-slate-900 text-white rounded-lg text-[11px] font-semibold uppercase tracking-wider hover:bg-gold-500 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
