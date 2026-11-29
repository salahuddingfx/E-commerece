import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

const Home = lazy(() => import("./pages/Home"));
const Shop = lazy(() => import("./pages/Shop"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Reviews = lazy(() => import("./pages/Reviews"));
const TrackOrder = lazy(() => import("./pages/TrackOrder"));
const PolicyPage = lazy(() => import("./pages/PolicyPage"));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-glacier-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-gold-500 animate-spin" />
        <span className="font-tech text-[11px] uppercase tracking-[0.2em] text-slate-400">
          Loading
        </span>
      </div>
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <Router>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen bg-white text-slate-900">
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-success" element={<OrderSuccess />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/reviews" element={<Reviews />} />
                <Route path="/track-order" element={<TrackOrder />} />
                <Route path="/privacy-policy" element={<PolicyPage policyKey="privacy-policy" />} />
                <Route path="/terms" element={<PolicyPage policyKey="terms" />} />
                <Route path="/shipping-policy" element={<PolicyPage policyKey="shipping-policy" />} />
                <Route path="/returns-policy" element={<PolicyPage policyKey="returns-policy" />} />
                <Route path="/cookie-policy" element={<PolicyPage policyKey="cookie-policy" />} />
                <Route path="/size-guide" element={<PolicyPage policyKey="size-guide" />} />
                <Route path="/faq" element={<PolicyPage policyKey="faq" />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              borderRadius: "8px",
              background: "#0f172a",
              color: "#ffffff",
              border: "1px solid rgba(197, 155, 39, 0.35)",
              fontSize: "13px",
            },
          }}
        />
      </Router>
    </CartProvider>
  );
}

export default App;
