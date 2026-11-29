import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowRight, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import PageMeta from "../components/PageMeta";

export default function Cart() {
  const { items, cartTotal, dispatch } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-glacier-50 text-slate-900 flex items-center justify-center">
        <PageMeta title="Shopping Cart" />
        <div className="text-center px-4">
          <div className="w-16 h-16 mx-auto mb-6 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs">
            <ShoppingCart className="w-7 h-7 text-gold-500" strokeWidth={1.5} />
          </div>
          <h2 className="font-editorial text-3xl font-semibold text-slate-900 mb-2">Your cart is empty</h2>
          <p className="text-sm text-slate-500 mb-8">Explore our collections to add pieces to your cart.</p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-slate-900 text-white px-7 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
          >
            Explore Collection <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const shipping = cartTotal >= 3000 ? 0 : 100;
  const total = cartTotal + shipping;

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900">
      <PageMeta title={`Shopping Cart (${items.reduce((s, i) => s + i.quantity, 0)})`} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900 mb-8">
          Shopping Cart
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <div
                key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                className="bg-white rounded-xl p-4 sm:p-5 flex gap-4 border border-slate-200"
              >
                <Link to={`/product/${item.id}`} className="shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="w-24 h-28 object-cover rounded-lg border border-slate-200"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex justify-between gap-2">
                    <div>
                      <Link to={`/product/${item.id}`}>
                        <h3 className="text-sm font-medium text-slate-900 hover:text-gold-600 transition-colors">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-slate-500 mt-1">
                        {item.selectedSize} · {item.selectedColor}
                      </p>
                    </div>
                    <p className="font-tech text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-slate-200 bg-glacier-50 rounded-lg">
                      <button
                        onClick={() =>
                          dispatch({
                            type: "UPDATE_QUANTITY",
                            payload: { index, quantity: item.quantity - 1 },
                          })
                        }
                        className="p-2 text-slate-500 hover:text-slate-900 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-medium text-slate-900 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          dispatch({
                            type: "UPDATE_QUANTITY",
                            payload: { index, quantity: item.quantity + 1 },
                          })
                        }
                        className="p-2 text-slate-500 hover:text-slate-900 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() =>
                        dispatch({ type: "REMOVE_FROM_CART", payload: index })
                      }
                      aria-label="Remove item"
                      className="text-slate-400 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={() => dispatch({ type: "CLEAR_CART" })}
              className="text-xs uppercase tracking-[0.12em] text-slate-500 hover:text-red-500 transition-colors"
            >
              Clear Cart
            </button>
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-xl p-6 border border-slate-200 sticky top-24 shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 mb-5">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm tabular-nums font-tech">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Subtotal</span>
                  <span className="text-slate-900 font-medium">৳{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Delivery</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-gold-600 font-medium">Complimentary</span>
                    ) : (
                      `৳${shipping.toLocaleString()}`
                    )}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-4 flex justify-between text-base">
                  <span className="font-sans font-semibold text-slate-900">Total</span>
                  <span className="font-semibold text-slate-900">৳{total.toLocaleString()}</span>
                </div>
              </div>

              {shipping > 0 && (
                <p className="text-xs text-slate-500 mt-3">
                  Add <span className="font-tech text-gold-600 font-medium">৳{(3000 - cartTotal).toLocaleString()}</span> more for complimentary nationwide delivery.
                </p>
              )}

              <Link
                to="/checkout"
                className="mt-6 w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop"
                className="mt-3 w-full flex items-center justify-center text-xs uppercase tracking-[0.12em] text-slate-500 hover:text-slate-900 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
