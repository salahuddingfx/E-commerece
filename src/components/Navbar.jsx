import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount } = useCart();

  const links = [
    { to: "/", label: "Home" },
    { to: "/shop", label: "Shop" },
    { to: "/about", label: "About" },
    { to: "/reviews", label: "Reviews" },
    { to: "/track-order", label: "Track Order" },
    { to: "/contact", label: "Contact" },
  ];

  const activeClass = ({ isActive }) =>
    `text-xs font-medium tracking-[0.14em] uppercase transition-colors duration-200 ${
      isActive ? "text-gold-500 font-semibold" : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-50">
      {/* Top Announcement Marquee */}
      <div className="bg-slate-900 py-2 overflow-hidden border-b border-slate-800">
        <div className="animate-marquee">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center shrink-0 gap-10 px-5 font-tech text-[11px] tracking-[0.16em] uppercase text-slate-300"
            >
              <span>
                Complimentary express shipping on orders over{" "}
                <strong className="text-gold-300 font-semibold">$50</strong>
              </span>
              <span className="text-gold-400">•</span>
              <span>
                Seasonal Archive: Up to{" "}
                <strong className="text-gold-300 font-semibold">40% Off</strong>{" "}
                Selected Pieces
              </span>
              <span className="text-gold-400">•</span>
              <span>30-Day Seamless Returns &amp; 2-Year Warranty</span>
              <span className="text-gold-400">•</span>
              <span>Track Orders via Order ID or Phone Number</span>
              <span className="text-gold-400">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Nav */}
      <nav className="bg-white/90 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Wordmark */}
            <Link to="/" className="flex items-center gap-2 group">
              <span className="text-lg sm:text-xl font-semibold tracking-[0.22em] uppercase text-slate-900">
                Shop<span className="text-gold-500">Verse</span>
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-9">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} className={activeClass}>
                  {link.label}
                </NavLink>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Link
                to="/cart"
                aria-label="Shopping Bag"
                className="relative flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-glacier-100 transition-colors"
              >
                <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
                <span className="hidden sm:inline text-xs font-medium tracking-wider uppercase">
                  Bag
                </span>
                {cartCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 bg-slate-900 text-white text-[10px] rounded-full flex items-center justify-center font-bold tabular-nums">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                aria-label="Toggle Menu"
                className="lg:hidden p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-glacier-100 transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="lg:hidden pb-5 pt-2 border-t border-slate-200 animate-fade-in">
              <div className="flex flex-col gap-1">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-3 py-2.5 rounded-lg text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
                        isActive
                          ? "text-gold-600 bg-glacier-100 font-semibold"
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
