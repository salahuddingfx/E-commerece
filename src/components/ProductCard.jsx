import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Star, Zap } from "lucide-react";
import { useCart } from "../context/CartContext";
import { ImageWithSkeleton } from "./Skeletons";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const { items, dispatch } = useCart();
  const navigate = useNavigate();

  const qtyInCart = items
    .filter((item) => item.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch({
      type: "ADD_TO_CART",
      payload: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        selectedSize: product.sizes[0],
        selectedColor: product.colors[0],
      },
    });
    toast.success(`${product.name} added to cart`);
  };

  const handleOrderNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch({
      type: "ADD_TO_CART",
      payload: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        selectedSize: product.sizes[0],
        selectedColor: product.colors[0],
      },
    });
    navigate("/checkout");
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link
      to={`/product/${product.id}`}
      className="group block bg-white rounded-xl overflow-hidden border border-slate-200/80 hover:border-gold-400 hover:shadow-lg hover:shadow-slate-900/5 transition-all duration-300"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden aspect-4/5 bg-glacier-100">
        <ImageWithSkeleton
          src={product.image}
          alt={product.name}
          wrapperClassName="w-full h-full"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />

        {/* Minimal Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className="font-tech px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] bg-white/95 backdrop-blur-md text-slate-900 border border-slate-200 rounded shadow-xs">
              {product.badge}
            </span>
          )}
          {qtyInCart > 0 && (
            <span className="font-tech px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] bg-gold-400 text-slate-900 rounded shadow-xs">
              {qtyInCart} in cart
            </span>
          )}
        </div>

        {discount > 0 && (
          <span className="font-tech absolute top-3 right-3 px-2 py-1 text-[10px] font-semibold tracking-wider bg-slate-900 text-white rounded tabular-nums">
            -{discount}%
          </span>
        )}

        {/* Quick Add + Direct Order Bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex gap-2">
          <button
            onClick={handleAddToCart}
            className="flex-1 py-2.5 px-3 bg-white/95 hover:bg-slate-900 text-slate-900 hover:text-white backdrop-blur-md border border-slate-200 hover:border-slate-900 rounded-lg text-[11px] font-semibold uppercase tracking-[0.1em] flex items-center justify-center gap-1.5 transition-colors shadow-md"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
          <button
            onClick={handleOrderNow}
            className="flex-1 py-2.5 px-3 bg-slate-900/95 hover:bg-gold-500 text-white backdrop-blur-md rounded-lg text-[11px] font-semibold uppercase tracking-[0.1em] flex items-center justify-center gap-1.5 transition-colors shadow-md"
          >
            <Zap className="w-3.5 h-3.5" />
            Order Now
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-[11px] text-slate-500 uppercase tracking-[0.12em] font-medium">
            {product.category}
          </p>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 text-gold-400 fill-gold-400" />
            <span className="text-[11px] text-slate-600 tabular-nums">{product.rating}</span>
          </div>
        </div>

        <h3 className="text-sm font-medium text-slate-900 mb-2 line-clamp-1 group-hover:text-gold-600 transition-colors">
          {product.name}
        </h3>

        <div className="font-tech flex items-baseline gap-2 tabular-nums">
          <span className="text-sm font-semibold text-slate-900">
            ৳{product.price.toLocaleString()}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-slate-400 line-through">
              ৳{product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
