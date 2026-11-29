import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Star,
  Heart,
  ShoppingCart,
  Zap,
  Truck,
  RefreshCw,
  ShieldCheck,
  Minus,
  Plus,
  CheckCircle2,
} from "lucide-react";
import fallbackProducts from "../data/products";
import ProductCard from "../components/ProductCard";
import PageMeta from "../components/PageMeta";
import { ImageWithSkeleton } from "../components/Skeletons";
import { fetchProducts } from "../services/api";
import { useSSE } from "../hooks/useSSE";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export default function ProductDetail() {
  const { id } = useParams();
  const [allProducts, setAllProducts] = useState(fallbackProducts);
  const product = allProducts.find((p) => p.id === parseInt(id));
  const { items, dispatch } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts().then(setAllProducts);
  }, []);

  useSSE({
    onProductsUpdated: () => {
      fetchProducts().then(setAllProducts);
    },
  });

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  if (!product) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex items-center justify-center">
        <PageMeta title="Product Not Found" />
        <div className="text-center">
          <h2 className="font-editorial text-3xl font-semibold mb-3">Piece Not Found</h2>
          <Link to="/shop" className="text-xs uppercase tracking-[0.14em] text-gold-600 hover:underline">
            Return to Shop
          </Link>
        </div>
      </div>
    );
  }

  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const activeSize = selectedSize || product.sizes[0];
  const activeColor = selectedColor || product.colors[0];

  const cartItemIndex = items.findIndex(
    (item) =>
      item.id === product.id &&
      item.selectedSize === activeSize &&
      item.selectedColor === activeColor
  );
  const cartItem = cartItemIndex >= 0 ? items[cartItemIndex] : null;
  const displayQty = cartItem ? cartItem.quantity : quantity;

  const qtyInCart = items
    .filter((item) => item.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);

  const handleDecrease = () => {
    if (cartItem) {
      if (cartItem.quantity <= 1) {
        dispatch({ type: "REMOVE_FROM_CART", payload: cartItemIndex });
        setQuantity(1);
        toast.success(`${product.name} removed from cart`);
      } else {
        dispatch({
          type: "UPDATE_QUANTITY",
          payload: { index: cartItemIndex, quantity: cartItem.quantity - 1 },
        });
      }
    } else {
      setQuantity(Math.max(1, quantity - 1));
    }
  };

  const handleIncrease = () => {
    if (cartItem) {
      dispatch({
        type: "UPDATE_QUANTITY",
        payload: { index: cartItemIndex, quantity: cartItem.quantity + 1 },
      });
    } else {
      setQuantity(quantity + 1);
    }
  };

  const handleAddToCart = () => {
    if (cartItem) {
      dispatch({
        type: "UPDATE_QUANTITY",
        payload: { index: cartItemIndex, quantity: cartItem.quantity + 1 },
      });
    } else {
      dispatch({
        type: "ADD_TO_CART",
        payload: {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          selectedSize: activeSize,
          selectedColor: activeColor,
          quantity,
        },
      });
    }
    toast.success(`${product.name} updated in cart`);
  };

  const handleBuyNow = () => {
    if (!cartItem) {
      dispatch({
        type: "ADD_TO_CART",
        payload: {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          selectedSize: activeSize,
          selectedColor: activeColor,
          quantity,
        },
      });
    }
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <PageMeta
        title={`${product.name} — ৳${product.price.toLocaleString()}`}
        description={product.description}
      />
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-slate-400">
          <Link to="/" className="hover:text-slate-900 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-slate-900 transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-slate-900 font-medium">{product.name}</span>
        </div>
      </div>

      {/* Product */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <ImageWithSkeleton
              src={product.images[selectedImage]}
              alt={product.name}
              loading="eager"
              wrapperClassName="aspect-4/5 rounded-xl bg-glacier-100 border border-slate-200 mb-3"
              className="w-full h-full object-cover"
            />
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-20 h-24 rounded-lg overflow-hidden border transition-all ${
                      selectedImage === i
                        ? "border-slate-900 ring-1 ring-slate-900"
                        : "border-slate-200 opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600 mb-2">
              {product.category}
            </p>
            <h1 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900 mb-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating)
                        ? "text-gold-400 fill-gold-400"
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            <div className="font-tech flex items-baseline gap-3 mb-6 pb-6 border-b border-slate-200 tabular-nums">
              <span className="text-2xl font-semibold text-slate-900">
                ৳{product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    ৳{product.originalPrice.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-gold-600">
                    Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-slate-600 mb-8 leading-relaxed">{product.description}</p>

            {/* Size */}
            {product.sizes.length > 1 && (
              <div className="mb-6">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 mb-3">
                  Size
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-lg border text-xs font-medium transition-colors ${
                        (selectedSize || product.sizes[0]) === size
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-glacier-50 text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color */}
            <div className="mb-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 mb-3">
                Finish — <span className="text-slate-900">{selectedColor || product.colors[0]}</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border text-xs font-medium transition-colors ${
                      (selectedColor || product.colors[0]) === color
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-glacier-50 text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Quantity
                </h3>
                {cartItem && (
                  <span className="font-tech text-[10px] font-semibold uppercase tracking-wider text-gold-600 bg-gold-50 border border-gold-300 px-2 py-0.5 rounded">
                    Synced with Cart
                  </span>
                )}
              </div>
              <div className="inline-flex items-center border border-slate-200 bg-glacier-50 rounded-lg">
                <button
                  onClick={handleDecrease}
                  aria-label="Decrease quantity"
                  className="p-3 text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-tech w-10 text-center text-sm font-semibold text-slate-900 tabular-nums">
                  {displayQty}
                </span>
                <button
                  onClick={handleIncrease}
                  aria-label="Increase quantity"
                  className="p-3 text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* In-Cart Live Status Banner */}
            {qtyInCart > 0 && (
              <div className="mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-gold-50 border border-gold-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0" />
                  <p className="text-xs font-medium text-slate-900">
                    You already have{" "}
                    <span className="font-tech font-bold text-gold-600">
                      {qtyInCart} {qtyInCart === 1 ? "piece" : "pieces"}
                    </span>{" "}
                    of this item in your cart.
                  </p>
                </div>
                <Link
                  to="/cart"
                  className="font-tech text-[11px] font-semibold uppercase tracking-wider text-slate-900 hover:text-gold-600 underline shrink-0"
                >
                  View Cart →
                </Link>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                className="flex-1 min-w-40 flex items-center justify-center gap-2 border border-slate-900 bg-white text-slate-900 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-glacier-50 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 min-w-40 flex items-center justify-center gap-2 bg-slate-900 text-white py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
              >
                <Zap className="w-4 h-4" />
                Order Now
              </button>
              <button
                aria-label="Save to wishlist"
                className="p-3.5 border border-slate-200 bg-glacier-50 rounded-lg text-slate-500 hover:text-gold-600 hover:border-gold-400 transition-colors"
              >
                <Heart className="w-5 h-5" />
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-4 py-6 border-t border-slate-200">
              {[
                { icon: Truck, text: "Free over ৳3,000" },
                { icon: RefreshCw, text: "7-Day Returns" },
                { icon: ShieldCheck, text: "COD & bKash" },
              ].map((badge) => (
                <div key={badge.text} className="flex flex-col items-center text-center gap-1.5">
                  <badge.icon className="w-4 h-4 text-gold-500" strokeWidth={1.75} />
                  <span className="text-[11px] text-slate-600">{badge.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-16 border-t border-slate-200 pt-10">
          <div className="flex gap-8 border-b border-slate-200 mb-8">
            {["description", "reviews", "shipping"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors border-b-2 ${
                  activeTab === tab
                    ? "border-slate-900 text-slate-900"
                    : "border-transparent text-slate-400 hover:text-slate-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "description" && (
            <div className="text-sm text-slate-600 space-y-4 max-w-2xl leading-relaxed">
              <p>{product.description}</p>
              <ul className="list-disc list-inside space-y-2 text-slate-500">
                <li>Crafted from ethically sourced, enduring materials</li>
                <li>Individually inspected for finish and proportion</li>
                <li>Presented in signature protective packaging</li>
              </ul>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="py-6 text-slate-600 text-sm">
              <p className="font-medium text-slate-900 mb-1">
                {product.reviews} verified client reviews
              </p>
              <p>
                Average rating: <span className="text-gold-600 font-semibold">{product.rating} / 5.0</span>
              </p>
              <Link to="/reviews" className="text-xs uppercase tracking-[0.14em] text-gold-600 hover:underline mt-4 inline-block font-semibold">
                Read Client Reviews →
              </Link>
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="text-sm text-slate-600 space-y-2.5 max-w-xl">
              <p><strong className="text-slate-900">Complimentary Delivery:</strong> On orders over ৳3,000 anywhere in Bangladesh</p>
              <p><strong className="text-slate-900">Inside Dhaka:</strong> 24–48 hours (৳80 under ৳3,000)</p>
              <p><strong className="text-slate-900">Outside Dhaka (All 64 Districts):</strong> 2–4 business days (৳130 under ৳3,000)</p>
              <p><strong className="text-slate-900">Returns:</strong> Instant check on delivery &amp; 7-day easy exchange</p>
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="font-editorial text-2xl md:text-3xl font-semibold text-slate-900 mb-8">
              Complementing Pieces
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
