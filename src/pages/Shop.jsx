import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, LayoutGrid, List } from "lucide-react";
import products, { categories } from "../data/products";
import ProductCard from "../components/ProductCard";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("featured");
  const [gridView, setGridView] = useState(true);

  const filtered = useMemo(() => {
    let result = [...products];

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
  }, [search, category, sort]);

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Catalogue
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-semibold text-slate-900">
            All Collections
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCategory(c);
                setSearchParams(c !== "All" ? { category: c } : {});
              }}
              className={`px-4 py-2 rounded-lg text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                category === c
                  ? "bg-slate-900 text-white font-semibold"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-slate-400 hover:text-slate-900"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Filters Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 mb-8 shadow-xs">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search pieces..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="text-slate-400 w-4 h-4 hidden sm:block" />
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
            </div>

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
        </div>

        {/* Results count */}
        <p className="text-xs uppercase tracking-[0.14em] text-slate-500 mb-6 tabular-nums">
          {filtered.length} {filtered.length === 1 ? "Piece" : "Pieces"}
        </p>

        {/* Products Grid */}
        {filtered.length > 0 ? (
          <div
            className={
              gridView
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                : "grid grid-cols-1 md:grid-cols-2 gap-6"
            }
          >
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 border border-slate-200 rounded-xl bg-white">
            <Search className="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-1">No matching pieces</h3>
            <p className="text-sm text-slate-500">Try clearing your filters or searching another term.</p>
          </div>
        )}
      </div>
    </div>
  );
}
