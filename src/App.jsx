import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Reviews from "./pages/Reviews";
import TrackOrder from "./pages/TrackOrder";
import PolicyPage from "./pages/PolicyPage";
import ScrollToTop from "./components/ScrollToTop";

function App() {
  return (
    <CartProvider>
      <Router>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen bg-white text-slate-900">
          <Navbar />
          <main className="flex-1">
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
