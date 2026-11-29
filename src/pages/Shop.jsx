import { useState, useMemo, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  Star,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ShoppingCart,
  Zap,
} from "lucide-react";
import fallbackProducts, { categories } from "../data/products";
import ProductCard from "../components/ProductCard";
import PageMeta from "../components/PageMeta";
import { ProductCardSkeleton } from "../components/Skeletons";
import { fetchProducts } from "../services/api";
import { useSSE } from "../hooks/useSSE";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

const priceRanges = [
  { id: "all", label: "All Prices", min: 0, max: 20000 },
  { id: "under-3k", label: "Under ৳3,000", min: 0, max: 3000 },
  { id: "3k-7k", label: "৳3,000 – ৳7,000", min: 3000, max: 7000 },
  { id: "over-7k", label: "Over ৳7,000", min: 7000, max: 20000 },
];

const badges = ["All", "Sale", "New", "Bestseller", "Eco", "Popular"];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";
  const { dispatch } = useCart();
  const navigate = useNavigate();

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("featured");
  const [gridView, setGridView] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Creative multi-facet filters
  const [pricePreset, setPricePreset] = useState("all");
  const [maxPrice, setMaxPrice] = useState(15000);
  const [selectedBadge, setSelectedBadge] = useState("All");
  const [minRating, setMinRating] = useState(0);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(8);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "All");
  }, [searchParams]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, sort, pricePreset, maxPrice, selectedBadge, minRating, perPage]);

  const [allProducts, setAllProducts] = useState(fallbackProducts);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let active = true;
    fetchProducts().then((list) => {
      if (active) {
        setAllProducts(list);
        setLoadingProducts(false);
      }
    });
    return () => { active = false; };
  }, []);

  useSSE({
    onProductsUpdated: () => {
      fetchProducts().then(setAllProducts);
    },
  });

  const categoryCounts = useMemo(() => {
    const counts = { All: allProducts.length };
    allProducts.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [allProducts]);

  const filtered = useMemo(() => {
    let result = [...allProducts];

    if (category !== "All") {
      result = result.filter((p) => p.category === category);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    const activeRange = priceRanges.find((r) => r.id === pricePreset);
    if (activeRange && pricePreset !== "all") {
      result = result.filter(
        (p) => p.price >= activeRange.min && p.price <= activeRange.max
      );
    }
    if (maxPrice < 15000) {
      result = result.filter((p) => p.price <= maxPrice);
    }
    if (selectedBadge !== "All") {
      result = result.filter((p) => p.badge === selectedBadge);
    }
    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating);
    }

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [allProducts, search, category, sort, pricePreset, maxPrice, selectedBadge, minRating]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, currentPage, perPage]);

  const activeFiltersCount =
    (category !== "All" ? 1 : 0) +
    (search.trim() ? 1 : 0) +
    (pricePreset !== "all" ? 1 : 0) +
    (maxPrice < 15000 ? 1 : 0) +
    (selectedBadge !== "All" ? 1 : 0) +
    (minRating > 0 ? 1 : 0);

  const resetAllFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("featured");
    setPricePreset("all");
    setMaxPrice(15000);
    setSelectedBadge("All");
    setMinRating(0);
    setSearchParams({});
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900">
      <PageMeta
        title={category !== "All" ? `${category} Collection` : "Shop All Collections"}
        description={`Browse ${filtered.length} curated ${category !== "All" ? category.toLowerCase() : ""} products in BDT with nationwide delivery across Bangladesh.`}
      />
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="font-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Catalogue
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-bold text-slate-900">
            All Collections
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category Pills with Live Counts */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCategory(c);
                setSearchParams(c !== "All" ? { category: c } : {});
              }}
              className={`px-4 py-2 rounded-lg text-xs font-medium uppercase tracking-widest transition-colors flex items-center gap-2 ${
                category === c
                  ? "bg-slate-900 text-white font-semibold"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-slate-400 hover:text-slate-900"
              }`}
            >
              <span>{c}</span>
              <span
                className={`font-tech text-[10px] ${
                  category === c ? "text-gold-300" : "text-slate-400"
                }`}
              >
                {categoryCounts[c] || 0}
              </span>
            </button>
          ))}
        </div>

        {/* Main Toolbar */}
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 mb-5 shadow-xs">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search sneakers, watches, leather bags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
              />
            </div>

            {/* Creative Filters Drawer Toggle */}
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                showFilters || activeFiltersCount > 0
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-glacier-50 text-slate-700 border-slate-200 hover:border-slate-400"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="font-tech px-1.5 py-0.5 text-[10px] rounded bg-gold-300 text-slate-900 font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Sort */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-glacier-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-gold-500"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            {/* Per Page */}
            <select
              value={perPage}
              onChange={(e) => setPerPage(Number(e.target.value))}
              aria-label="Items per page"
              className="font-tech bg-glacier-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs text-slate-700 focus:outline-none focus:border-gold-500"
            >
              <option value={4}>4 / page</option>
              <option value={8}>8 / page</option>
              <option value={12}>12 / page</option>
            </select>

            {/* Grid / List Toggle */}
            <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-glacier-50">
              <button
                onClick={() => setGridView(true)}
                aria-label="Grid view"
                className={`p-2.5 transition-colors ${
                  gridView ? "bg-white text-slate-900 shadow-xs" : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setGridView(false)}
                aria-label="List view"
                className={`p-2.5 transition-colors ${
                  !gridView ? "bg-white text-slate-900 shadow-xs" : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Expandable Creative Filter Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
              {/* Price Presets + Range Slider */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="font-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Price Range
                  </p>
                  <span className="font-tech text-xs font-semibold text-gold-600">
                    Up to ৳{maxPrice.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min={1500}
                  max={15000}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer mb-3"
                />
                <div className="flex flex-wrap gap-1.5">
                  {priceRanges.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setPricePreset(r.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                        pricePreset === r.id
                          ? "bg-slate-900 text-white"
                          : "bg-glacier-50 text-slate-600 border border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Collection / Badge Filter */}
              <div>
                <p className="font-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2.5">
                  Collection Tag
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {badges.map((badge) => (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => setSelectedBadge(badge)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        selectedBadge === badge
                          ? "bg-slate-900 text-white"
                          : "bg-glacier-50 text-slate-600 border border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      {badge}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating Filter */}
              <div>
                <p className="font-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2.5">
                  Minimum Rating
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { value: 0, label: "All Ratings" },
                    { value: 4.5, label: "4.5★ & up" },
                    { value: 4.0, label: "4.0★ & up" },
                  ].map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setMinRating(r.value)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        minRating === r.value
                          ? "bg-slate-900 text-white"
                          : "bg-glacier-50 text-slate-600 border border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      {r.value > 0 && <Star className="w-3 h-3 text-gold-400 fill-gold-400" />}
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Active Filter Chips Bar */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="font-tech text-[10px] uppercase tracking-wider text-slate-400 mr-1">
              Active:
            </span>
            {category !== "All" && (
              <button
                onClick={() => {
                  setCategory("All");
                  setSearchParams({});
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs text-slate-700 hover:border-slate-400"
              >
                {category} <X className="w-3 h-3" />
              </button>
            )}
            {pricePreset !== "all" && (
              <button
                onClick={() => setPricePreset("all")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs text-slate-700 hover:border-slate-400"
              >
                {priceRanges.find((r) => r.id === pricePreset)?.label} <X className="w-3 h-3" />
              </button>
            )}
            {maxPrice < 15000 && (
              <button
                onClick={() => setMaxPrice(15000)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs text-slate-700 hover:border-slate-400"
              >
                Max ৳{maxPrice.toLocaleString()} <X className="w-3 h-3" />
              </button>
            )}
            {selectedBadge !== "All" && (
              <button
                onClick={() => setSelectedBadge("All")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs text-slate-700 hover:border-slate-400"
              >
                Tag: {selectedBadge} <X className="w-3 h-3" />
              </button>
            )}
            {minRating > 0 && (
              <button
                onClick={() => setMinRating(0)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs text-slate-700 hover:border-slate-400"
              >
                {minRating}★+ <X className="w-3 h-3" />
              </button>
            )}
            <button
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-gold-600 hover:text-gold-500 ml-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset All
            </button>
          </div>
        )}

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="font-tech text-xs uppercase tracking-[0.12em] text-slate-500 tabular-nums">
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * perPage + 1}–
            {Math.min(currentPage * perPage, filtered.length)} of {filtered.length}{" "}
            {filtered.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        {/* Products Grid or List */}
        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <ProductCardSkeleton key={n} />
            ))}
          </div>
        ) : paginatedProducts.length > 0 ? (
          gridView ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group flex flex-col sm:flex-row bg-white rounded-xl overflow-hidden border border-slate-200 hover:border-gold-400 transition-all shadow-xs"
                >
                  <div className="sm:w-52 aspect-square sm:aspect-4/3 bg-glacier-100 shrink-0 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-gold-600 font-medium">
                          {product.category}
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-gold-400 fill-gold-400" />
                          <span className="font-tech text-xs text-slate-600">{product.rating}</span>
                        </div>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 group-hover:text-gold-600 transition-colors mb-2">
                        {product.name}
                      </h3>
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {product.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                      <div className="font-tech flex items-baseline gap-2">
                        <span className="text-base font-semibold text-slate-900">
                          ৳{product.price.toLocaleString()}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs text-slate-400 line-through">
                            ৳{product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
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
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-900 bg-white text-slate-900 rounded-lg text-xs font-semibold uppercase tracking-widest hover:bg-glacier-50 transition-colors"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" /> Add
                        </button>
                        <button
                          onClick={(e) => {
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
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-widest hover:bg-gold-500 transition-colors"
                        >
                          <Zap className="w-3.5 h-3.5" /> Order Now
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-24 border border-slate-200 rounded-xl bg-white">
            <Search className="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-1">No matching pieces</h3>
            <p className="text-sm text-slate-500 mb-5">Try clearing your filters or searching another term.</p>
            <button
              onClick={resetAllFilters}
              className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200">
            <p className="font-tech text-xs text-slate-500">
              Page <strong className="text-slate-900">{currentPage}</strong> of{" "}
              <strong className="text-slate-900">{totalPages}</strong>
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="p-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-400 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`font-tech min-w-9.5 h-9.5 rounded-lg text-xs font-semibold transition-colors ${
                    currentPage === page
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="p-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-400 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
