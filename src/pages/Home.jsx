import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  CreditCard,
  Star,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import fallbackProducts, { reviewsData } from "../data/products";
import ProductCard from "../components/ProductCard";
import PageMeta from "../components/PageMeta";
import { ImageWithSkeleton } from "../components/Skeletons";
import { fetchProducts } from "../services/api";
import { useSSE } from "../hooks/useSSE";
import { useSettings } from "../context/SettingsContext";

const defaultHeroSlides = [
  {
    eyebrow: "Autumn / Winter 2026",
    title: "Quiet Luxury,",
    highlight: "Tailored Daily",
    desc: "Handcrafted essentials and architectural silhouettes designed for enduring presence.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600",
    ctaText: "Explore Collection",
    ctaLink: "/shop",
  },
  {
    eyebrow: "Acoustics & Wearables",
    title: "Precision Meets",
    highlight: "Pure Sound",
    desc: "Minimalist wireless audio and precision timepieces engineered with tactile materials.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600",
    ctaText: "Shop Electronics",
    ctaLink: "/shop?category=Electronics",
  },
  {
    eyebrow: "Private Archive Sale",
    title: "Artisan Leather",
    highlight: "& Footwear",
    desc: "Full-grain leather goods and sculpted footwear — now up to 40% off for a limited window.",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600",
    ctaText: "View Archive",
    ctaLink: "/shop?category=Bags",
  },
];

const features = [
  { icon: Truck, title: "Nationwide Delivery", desc: "Free over ৳3,000" },
  { icon: ShieldCheck, title: "100% Authentic", desc: "Verified quality" },
  { icon: RefreshCw, title: "7-Day Returns", desc: "Instant check on delivery" },
  { icon: CreditCard, title: "Flexible Payment", desc: "COD, bKash, Nagad & Card" },
];

const heroCategories = [
  { name: "Electronics", image: "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=500", count: 3 },
  { name: "Clothing", image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=500", count: 3 },
  { name: "Footwear", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500", count: 1 },
  { name: "Accessories", image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500", count: 2 },
  { name: "Bags", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500", count: 1 },
  { name: "Home & Living", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500", count: 2 },
  { name: "Audio", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500", count: 2, filter: "Electronics" },
  { name: "Timepieces", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500", count: 1, filter: "Accessories" },
];

export default function Home() {
  const [products, setProducts] = useState(fallbackProducts);
  const { hero_slides, promo_banner } = useSettings();
  const activeSlides = hero_slides?.length > 0 ? hero_slides : defaultHeroSlides;

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  useSSE({
    onProductsUpdated: () => {
      fetchProducts().then(setProducts);
    },
  });

  const featured = products.slice(0, 6);
  const trending = products.slice(4, 10);

  return (
    <div className="bg-white text-slate-900">
      <PageMeta
        title="Modern Lifestyle & Luxury Essentials"
        description="ShopVerse Bangladesh — Discover curated footwear, leather bags, electronics, apparel, and home living with fast delivery across all 64 districts."
      />
      {/* Multi-Slide Editorial Hero */}
      <section className="relative border-b border-slate-200">
        <Swiper
          modules={[Autoplay, Navigation, Pagination, EffectFade]}
          effect="fade"
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          navigation
          pagination={{ clickable: true }}
          loop
          className="h-135 md:h-155"
        >
          {activeSlides.map((slide, idx) => (
            <SwiperSlide key={idx}>
              <div className="relative w-full h-full flex items-center">
                <img
                  src={slide.image}
                  alt={slide.highlight}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/60" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
                  <div className="max-w-xl">
                    <p className="font-tech text-[11px] font-medium uppercase tracking-[0.22em] text-gold-300 mb-4">
                      {slide.eyebrow}
                    </p>
                    <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.08] mb-5 text-white">
                      {slide.title}
                      <br />
                      <span className="text-gold-300">{slide.highlight}</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-200 mb-8 max-w-md leading-relaxed">
                      {slide.desc}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Link
                        to={slide.ctaLink}
                        className="inline-flex items-center gap-2 bg-white text-slate-900 px-7 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-300 transition-colors shadow-lg"
                      >
                        {slide.ctaText} <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to="/track-order"
                        className="inline-flex items-center gap-2 border border-white/35 bg-slate-900/40 backdrop-blur-md text-white px-7 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-white/15 transition-colors"
                      >
                        Track Order
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Value Pillars (Glacier Gray Strip) */}
      <section className="bg-glacier-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-xs">
                  <f.icon className="w-4 h-4 text-gold-500" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-xs uppercase tracking-wider">{f.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Lookbook */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-500 mb-2">
              Departments
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900">
              Curated Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 hover:text-gold-600 flex items-center gap-1.5 transition-colors"
          >
            Browse All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={24}
          slidesPerView={2}
          loop
          navigation
          autoplay={{ delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          breakpoints={{
            640: { slidesPerView: 3 },
            768: { slidesPerView: 4 },
            1024: { slidesPerView: 5 },
            1280: { slidesPerView: 6 },
          }}
        >
          {heroCategories.map((cat) => (
            <SwiperSlide key={cat.name} className="py-2">
              <Link
                to={`/shop?category=${encodeURIComponent(cat.filter || cat.name)}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-full overflow-hidden border-2 border-slate-200 group-hover:border-gold-500 p-1 bg-white transition-all duration-300 shadow-xs group-hover:shadow-md">
                  <ImageWithSkeleton
                    src={cat.image}
                    alt={cat.name}
                    wrapperClassName="w-full h-full rounded-full bg-glacier-100"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-900 group-hover:text-gold-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="font-tech text-[11px] text-slate-500 mt-0.5">
                  {cat.count} {cat.count === 1 ? "piece" : "pieces"}
                </p>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Featured Products Slider (Glacier Gray Section) */}
      <section className="bg-glacier-100 border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
                Selection
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900">
                Featured Pieces
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 hover:text-gold-600 flex items-center gap-1.5 transition-colors"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            navigation
            autoplay={{ delay: 4500, disableOnInteraction: false }}
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 4 },
            }}
          >
            {featured.map((product) => (
              <SwiperSlide key={product.id} className="pb-2">
                <ProductCard product={product} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* Editorial Split Banner (Controlled from Admin) */}
      {promo_banner?.enabled && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 rounded-xl overflow-hidden border border-slate-200 bg-glacier-50">
            <div className="p-10 md:p-14 flex flex-col justify-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-3">
                {promo_banner.eyebrow}
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4">
                {promo_banner.title} <span className="text-gold-500">{promo_banner.highlight}</span>
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed mb-8 max-w-md">
                {promo_banner.desc}
              </p>
              <div>
                <Link
                  to={promo_banner.ctaLink || "/shop"}
                  className="inline-flex items-center gap-2 bg-slate-900 text-white px-7 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
                >
                  {promo_banner.ctaText || "Shop Now"} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="aspect-16/10 lg:aspect-auto">
              <img
                src={promo_banner.image}
                alt={promo_banner.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* Trending Slider */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex justify-between items-end mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
              In Demand
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900">
              Trending Now
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 hover:text-gold-600 flex items-center gap-1.5 transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={20}
          slidesPerView={1}
          navigation
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 4 },
          }}
        >
          {trending.map((product) => (
            <SwiperSlide key={product.id} className="pb-2">
              <ProductCard product={product} />
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Client Reviews Slider */}
      <section className="bg-glacier-50 border-t border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
                Testimonials
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900">
                Client Impressions
              </h2>
            </div>
            <Link
              to="/reviews"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 hover:text-gold-600 flex items-center gap-1.5 transition-colors"
            >
              All Reviews <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            loop
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="pb-12"
          >
            {reviewsData.map((review) => (
              <SwiperSlide key={review.id} className="h-auto">
                <div className="bg-white border border-slate-200 rounded-xl p-6 h-full flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < review.rating
                                ? "text-gold-400 fill-gold-400"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-tech text-[10px] uppercase tracking-wider text-gold-600 bg-glacier-50 border border-slate-200 px-2 py-0.5 rounded">
                        {review.product}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      {review.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      “{review.comment}”
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div className="w-8 h-8 rounded-full bg-glacier-100 border border-slate-200 text-slate-700 flex items-center justify-center font-tech font-semibold text-xs">
                      {review.avatar}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{review.name}</p>
                      <p className="font-tech text-[10px] uppercase tracking-wider text-slate-400">
                        Verified Client
                      </p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>
    </div>
  );
}
