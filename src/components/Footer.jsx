import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Clock, ArrowRight } from "lucide-react";
import { useSettings } from "../context/SettingsContext";

const socialLinks = [
  {
    name: "Facebook",
    href: "#",
    hoverBg: "hover:border-[#1877F2]/40 hover:bg-[#1877F2]/5",
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#1877F2">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "#",
    hoverBg: "hover:border-[#E4405F]/40 hover:bg-[#E4405F]/5",
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="url(#ig-grad)">
        <defs>
          <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FD5949" />
            <stop offset="50%" stopColor="#D6249F" />
            <stop offset="100%" stopColor="#285AEB" />
          </linearGradient>
        </defs>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    name: "Twitter",
    href: "#",
    hoverBg: "hover:border-[#1DA1F2]/40 hover:bg-[#1DA1F2]/5",
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#1DA1F2">
        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "#",
    hoverBg: "hover:border-[#FF0000]/40 hover:bg-[#FF0000]/5",
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#FF0000">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const { contact_footer } = useSettings();
  const cf = contact_footer || {};

  const activeSocials = socialLinks.filter((s) => {
    const url = cf[s.name.toLowerCase()];
    return url && url.trim() !== "";
  });

  return (
    <footer className="bg-glacier-100 border-t border-slate-200">
      {/* Newsletter Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
                Private Client Dispatch
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Receive early access to seasonal releases and private invitations.
              </p>
            </div>
            <form className="flex w-full md:w-auto" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Email address"
                className="w-full md:w-72 px-4 py-3 bg-glacier-50 border border-slate-200 rounded-l-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 transition-colors"
              />
              <button className="px-5 bg-slate-900 text-white rounded-r-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors flex items-center gap-1.5 shrink-0">
                Join <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-block mb-4">
              <span className="text-lg font-semibold tracking-[0.22em] uppercase text-slate-900">
                Shop<span className="text-gold-500">Verse</span>
              </span>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {cf.brandDesc}
            </p>
            <div className="flex gap-2.5">
              {activeSocials.map((item) => (
                <a
                  key={item.name}
                  href={cf[item.name.toLowerCase()] || item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.name}
                  className={`w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center transition-all duration-200 shadow-xs ${item.hoverBg}`}
                >
                  {item.svg}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-900 mb-5">
              Navigation
            </h4>
            <ul className="space-y-3 text-sm">
              {[
                { to: "/shop", label: "Shop Collection" },
                { to: "/about", label: "Our Story" },
                { to: "/reviews", label: "Client Reviews" },
                { to: "/track-order", label: "Track Order" },
                { to: "/contact", label: "Contact" },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-600 hover:text-gold-600 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Care */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-900 mb-5">
              Client Care
            </h4>
            <ul className="space-y-3 text-sm">
              {[
                { to: "/shipping-policy", label: "Shipping & Delivery" },
                { to: "/returns-policy", label: "Returns & Refunds" },
                { to: "/faq", label: "FAQ" },
                { to: "/size-guide", label: "Size Guide" },
                { to: "/privacy-policy", label: "Privacy Policy" },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-slate-600 hover:text-gold-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-900 mb-5">
              Boutique & Support
            </h4>
            <div className="space-y-3.5 text-sm text-slate-600">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gold-500 shrink-0" />
                <span>{cf.email1}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gold-500 shrink-0" />
                <span>{cf.phone1}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <span>
                  {cf.addressLine1}
                  <br />
                  {cf.addressLine2}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-gold-500 shrink-0" />
                <span>{cf.hoursLine1}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-200 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500">
            {cf.copyright}
          </p>
          <div className="flex gap-6 text-xs text-slate-500">
            <Link to="/terms" className="hover:text-slate-900 transition-colors">Terms</Link>
            <Link to="/privacy-policy" className="hover:text-slate-900 transition-colors">Privacy</Link>
            <Link to="/cookie-policy" className="hover:text-slate-900 transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
