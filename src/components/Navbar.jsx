import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingCart, Menu, X, Search, Truck } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery("");
  };

  const links = [
    { to: "/", label: "Home" },
    { to: "/shop", label: "Shop" },
    { to: "/about", label: "About" },
    { to: "/reviews", label: "Reviews" },
    { to: "/contact", label: "Contact" },
  ];

  const activeClass = ({ isActive }) =>
    `relative py-1 text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors duration-200 ${
      isActive
        ? "text-slate-900 after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-gold-500"
        : "text-slate-500 hover:text-slate-900 after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[1.5px] after:bg-slate-900 after:transition-all after:duration-200"
    }`;

  return (
    <header className="sticky top-0 z-50">
      {/* Top Announcement Marquee */}
      <div className="bg-slate-900 py-1.5 overflow-hidden border-b border-slate-800">
        <div className="animate-marquee">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center shrink-0 gap-10 px-5 font-tech text-[10px] tracking-[0.18em] uppercase text-slate-300"
            >
              <span>
                Complimentary delivery nationwide on orders over{" "}
                <strong className="text-gold-300 font-semibold">৳3,000</strong>
              </span>
              <span className="text-gold-400">•</span>
              <span>
                Dhaka 24–48H Express &amp;{" "}
                <strong className="text-gold-300 font-semibold">64 Districts</strong>{" "}
                Coverage
              </span>
              <span className="text-gold-400">•</span>
              <span>Cash on Delivery, bKash, Nagad &amp; Cards Accepted</span>
              <span className="text-gold-400">•</span>
              <span>Track Orders via Order ID or Phone Number</span>
              <span className="text-gold-400">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Nav */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl border-slate-200 shadow-sm shadow-slate-900/5"
            : "bg-white/90 backdrop-blur-md border-slate-200/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-[72px]">
            {/* Brand Mark + Wordmark */}
            <Link to="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-8 h-8 rounded-md bg-slate-900 flex items-center justify-center border border-slate-800 group-hover:border-gold-500 transition-colors">
                <span className="font-tech text-xs font-bold tracking-tight text-gold-300">
                  SV
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-base sm:text-lg font-bold tracking-[0.26em] uppercase text-slate-900 leading-none">
                  Shop<span className="text-gold-500">Verse</span>
                </span>
                <span className="font-tech text-[9px] tracking-[0.28em] uppercase text-slate-400 mt-1 hidden sm:block">
                  Dhaka · Bangladesh
                </span>
              </div>
            </Link>

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-9">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} className={activeClass}>
                  {link.label}
                </NavLink>
              ))}
            </div>

            {/* Right Utility Bar */}
            <div className="flex items-center gap-2">
              {/* Search Toggle */}
              <button
                type="button"
                aria-label="Search store"
                onClick={() => setSearchOpen(!searchOpen)}
                className={`p-2.5 rounded-lg border transition-colors ${
                  searchOpen
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-glacier-50 text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                <Search className="w-4 h-4" strokeWidth={1.75} />
              </button>

              {/* Track Order Quick Link */}
              <Link
                to="/track-order"
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-glacier-50 border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-gold-400 transition-colors"
              >
                <Truck className="w-4 h-4 text-gold-500" strokeWidth={1.75} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                  Track
                </span>
              </Link>

              {/* Shopping Cart Pill */}
              <Link
                to="/cart"
                aria-label="Shopping Cart"
                className="relative flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-slate-900 text-white hover:bg-gold-500 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" strokeWidth={1.75} />
                <span className="hidden sm:inline text-[11px] font-semibold tracking-[0.14em] uppercase">
                  Cart
                </span>
                {cartCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 bg-gold-300 text-slate-900 text-[10px] rounded-full flex items-center justify-center font-tech font-bold tabular-nums">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                aria-label="Toggle Menu"
                className="lg:hidden p-2.5 rounded-lg border border-slate-200 bg-glacier-50 text-slate-700 hover:text-slate-900 transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Expandable Search Bar */}
          {searchOpen && (
            <div className="py-3.5 border-t border-slate-200 animate-fade-in">
              <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-xl mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search sneakers, leather bags, audio..."
                    className="w-full pl-10 pr-4 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
                >
                  Search
                </button>
              </form>
            </div>
          )}

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="lg:hidden pb-5 pt-3 border-t border-slate-200 animate-fade-in">
              <div className="flex flex-col gap-1">
                {[...links, { to: "/track-order", label: "Track Order" }].map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-[0.14em] uppercase transition-colors ${
                        isActive
                          ? "text-gold-600 bg-glacier-100"
                          : "text-slate-600 hover:text-slate-900 hover:bg-glacier-50"
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
