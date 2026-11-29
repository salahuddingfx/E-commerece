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
import products from "../data/products";
import ProductCard from "../components/ProductCard";

const heroSlides = [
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
  { icon: Truck, title: "Express Delivery", desc: "Complimentary over $50" },
  { icon: ShieldCheck, title: "Certified Authenticity", desc: "2-year quality guarantee" },
  { icon: RefreshCw, title: "Seamless Returns", desc: "30-day return window" },
  { icon: CreditCard, title: "Encrypted Checkout", desc: "Protected global payments" },
];

const heroCategories = [
  { name: "Electronics", image: "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600", count: 3 },
  { name: "Clothing", image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600", count: 3 },
  { name: "Accessories", image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600", count: 2 },
  { name: "Home & Living", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600", count: 2 },
];

export default function Home() {
  const featured = products.slice(0, 6);
  const trending = products.slice(4, 10);

  return (
    <div className="bg-white text-slate-900">
      {/* Multi-Slide Editorial Hero */}
      <section className="relative border-b border-slate-200">
        <Swiper
          modules={[Autoplay, Navigation, Pagination, EffectFade]}
          effect="fade"
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          navigation
          pagination={{ clickable: true }}
          loop
          className="h-[540px] md:h-[620px]"
        >
          {heroSlides.map((slide, idx) => (
            <SwiperSlide key={idx}>
              <div className="relative w-full h-full flex items-center">
                <img
                  src={slide.image}
                  alt={slide.highlight}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-transparent" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
                  <div className="max-w-xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-300 mb-4">
                      {slide.eyebrow}
                    </p>
                    <h1 className="font-editorial text-5xl sm:text-6xl md:text-7xl font-semibold leading-[1.05] mb-5 text-white">
                      {slide.title}
                      <br />
                      <span className="italic text-gold-300">{slide.highlight}</span>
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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {heroCategories.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group relative rounded-xl overflow-hidden aspect-[3/4] border border-slate-200 hover:border-gold-400 transition-colors"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <h3 className="text-white font-medium text-base group-hover:text-gold-300 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-slate-300 text-xs mt-0.5">{cat.count} pieces</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-gold-300 group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          ))}
        </div>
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

      {/* Editorial Split Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 rounded-xl overflow-hidden border border-slate-200 bg-glacier-50">
          <div className="p-10 md:p-14 flex flex-col justify-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-3">
              Seasonal Archive
            </p>
            <h2 className="font-editorial text-3xl md:text-5xl font-semibold text-slate-900 leading-tight mb-4">
              Crafted for <span className="italic text-gold-500">Longevity</span>
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-8 max-w-md">
              Enjoy up to 40% off selected leather goods, precision electronics, and organic wardrobe staples during our seasonal archive event.
            </p>
            <div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-slate-900 text-white px-7 py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
              >
                Shop the Archive <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="aspect-[16/10] lg:aspect-auto">
            <img
              src="https://images.unsplash.com/photo-1483985988635-76728e1935b8?w=1000"
              alt="Seasonal Archive"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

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

      {/* Editorial Quote */}
      <section className="bg-glacier-50 border-t border-slate-200 py-20">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="flex justify-center gap-1 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 text-gold-400 fill-gold-400" />
            ))}
          </div>
          <blockquote className="font-editorial text-2xl md:text-3xl text-slate-800 italic leading-relaxed mb-6">
            “Every detail from the stitching to the packaging feels intentional. ShopVerse has become my first stop for timeless essentials.”
          </blockquote>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
            Sarah Johnson — Verified Client
          </p>
        </div>
      </section>
    </div>
  );
}
