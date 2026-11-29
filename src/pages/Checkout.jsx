import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Truck, Check, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export default function Checkout() {
  const { items, cartTotal, dispatch } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "US",
    phone: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    nameOnCard: "",
  });

  const shipping = cartTotal > 50 ? 0 : 9.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      const orderId = `SV-${Date.now().toString(36).toUpperCase()}`;
      const newOrder = {
        id: orderId,
        phone: formData.phone.trim() || "01700000000",
        customerName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        address: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zip}`,
        date: new Date().toISOString().split("T")[0],
        status: "processing",
        estimatedDelivery: "5–7 business days",
        total: total.toFixed(2),
        items: items.map((item) => ({
          name: item.name,
          qty: item.quantity,
          price: item.price,
          image: item.image,
        })),
        tracking: [
          { step: "Order Placed", date: "Just now", done: true },
          { step: "Processing", date: "In progress", done: true },
          { step: "Shipped", date: "Pending", done: false },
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
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-4" />
          <h2 className="font-editorial text-3xl font-semibold mb-3">Your bag is empty</h2>
          <Link to="/shop" className="text-xs uppercase tracking-[0.14em] text-gold-600 hover:underline font-semibold">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const steps = ["Shipping", "Payment", "Review"];

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                  step > i + 1
                    ? "bg-emerald-600 text-white"
                    : step === i + 1
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-400 border border-slate-200"
                }`}
              >
                {step > i + 1 ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span
                className={`text-xs uppercase tracking-[0.12em] font-medium ${
                  step >= i + 1 ? "text-slate-900" : "text-slate-400"
                }`}
              >
                {s}
              </span>
              {i < steps.length - 1 && (
                <div
                  className={`w-10 h-px ${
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
                    Shipping Information
                  </h2>
                  <div className="space-y-4">
                    <input
                      name="email"
                      type="email"
                      placeholder="Email address"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-4">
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
                    <input
                      name="phone"
                      type="tel"
                      placeholder="Phone number (used for order tracking)"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                    />
                    <input
                      name="address"
                      placeholder="Street address"
                      value={formData.address}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                    />
                    <div className="grid grid-cols-3 gap-4">
                      <input
                        name="city"
                        placeholder="City"
                        value={formData.city}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                      <input
                        name="state"
                        placeholder="State"
                        value={formData.state}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                      <input
                        name="zip"
                        placeholder="ZIP code"
                        value={formData.zip}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      />
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="text-base font-semibold text-slate-900 mb-6 flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-gold-500" />
                    Payment Details
                  </h2>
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
                  <p className="flex items-center gap-2 text-xs text-slate-500 mt-4">
                    <Lock className="w-3.5 h-3.5 text-gold-500" />
                    256-bit SSL encrypted payment processing
                  </p>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="text-base font-semibold text-slate-900 mb-6">Review Order</h2>
                  <div className="space-y-4 mb-6">
                    <div className="bg-glacier-50 border border-slate-200 rounded-lg p-4">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600 mb-1.5">
                        Ship To
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {formData.firstName} {formData.lastName} · {formData.phone}<br />
                        {formData.address}<br />
                        {formData.city}, {formData.state} {formData.zip}
                      </p>
                    </div>
                    <div className="bg-glacier-50 border border-slate-200 rounded-lg p-4">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600 mb-1.5">
                        Payment Method
                      </h3>
                      <p className="text-sm text-slate-700">
                        Card ending in {formData.cardNumber.slice(-4) || "****"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={`${item.id}-${item.selectedSize}`} className="flex items-center gap-3">
                        <img src={item.image} alt="" className="w-12 h-14 rounded object-cover border border-slate-200" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                          <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-medium text-slate-900 tabular-nums">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="flex justify-between mt-8">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="px-6 py-3 border border-slate-200 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] text-slate-700 hover:bg-glacier-50 transition-colors"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  className="ml-auto px-7 py-3.5 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
                >
                  {step === 3 ? `Place Order · $${total.toFixed(2)}` : "Continue"}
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
              <div className="space-y-3 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal ({items.length} items)</span>
                  <span className="text-slate-900 font-medium">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Shipping</span>
                  <span className={shipping === 0 ? "text-gold-600 font-medium" : "text-slate-900 font-medium"}>
                    {shipping === 0 ? "Complimentary" : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Tax</span>
                  <span className="text-slate-900 font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-200 pt-3 flex justify-between font-semibold text-base">
                  <span className="text-slate-900">Total</span>
                  <span className="text-slate-900">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
