import { useState, useEffect } from "react";
import { Star, ThumbsUp, MessageSquare, CheckCircle2 } from "lucide-react";
import { reviewsData as fallbackReviews } from "../data/products";
import PageMeta from "../components/PageMeta";
import { fetchReviews } from "../services/api";
import { useSSE } from "../hooks/useSSE";

const ratingBreakdown = [
  { stars: 5, pct: 68 },
  { stars: 4, pct: 22 },
  { stars: 3, pct: 7 },
  { stars: 2, pct: 2 },
  { stars: 1, pct: 1 },
];

export default function Reviews() {
  const [filter, setFilter] = useState("all");
  const [reviews, setReviews] = useState(fallbackReviews);

  useEffect(() => {
    fetchReviews().then(setReviews);
  }, []);

  useSSE({
    onReviewsUpdated: () => {
      fetchReviews().then(setReviews);
    },
  });

  const filtered =
    filter === "all"
      ? reviews
      : reviews.filter((r) => Number(r.rating) === parseInt(filter));

  return (
    <div className="bg-glacier-50 text-slate-900 min-h-screen">
      <PageMeta
        title="Client Reviews"
        description="Read verified client reviews and ratings for ShopVerse Bangladesh products."
      />
      {/* Header */}
      <section className="bg-white border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Verified Feedback
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-semibold text-slate-900 mb-3">
            Client Reviews
          </h1>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            Unfiltered impressions from verified ShopVerse clients.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* Summary sidebar */}
          <div>
            <div className="bg-white rounded-xl p-6 border border-slate-200 sticky top-24 shadow-xs">
              <div className="text-center mb-6">
                <p className="font-editorial text-5xl font-semibold text-slate-900 tabular-nums">4.7</p>
                <div className="flex justify-center gap-0.5 my-2.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-gold-400 fill-gold-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-500">Based on {reviews.length} reviews</p>
              </div>

              <div className="space-y-2 mb-6">
                {ratingBreakdown.map((r) => (
                  <button
                    key={r.stars}
                    onClick={() => setFilter(filter === String(r.stars) ? "all" : String(r.stars))}
                    className={`w-full flex items-center gap-2 text-xs py-1.5 px-2.5 rounded-lg transition-colors ${
                      filter === String(r.stars)
                        ? "bg-gold-50 border border-gold-300"
                        : "hover:bg-glacier-50"
                    }`}
                  >
                    <span className="w-3 text-right text-slate-700 tabular-nums">{r.stars}</span>
                    <Star className="w-3.5 h-3.5 text-gold-400 fill-gold-400 shrink-0" />
                    <div className="flex-1 h-1.5 bg-glacier-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gold-400 rounded-full"
                        style={{ width: `${r.pct}%` }}
                      />
                    </div>
                    <span className="text-slate-500 w-9 text-right tabular-nums">{r.pct}%</span>
                  </button>
                ))}
              </div>

              {filter !== "all" && (
                <button
                  onClick={() => setFilter("all")}
                  className="w-full text-xs uppercase tracking-[0.12em] text-gold-600 hover:text-gold-500 font-semibold"
                >
                  Show All Reviews
                </button>
              )}
            </div>
          </div>

          {/* Reviews list */}
          <div className="lg:col-span-3 space-y-4">
            {filtered.length > 0 ? (
              filtered.map((review) => (
                <div
                  key={review.id}
                  className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-glacier-100 border border-slate-200 text-slate-700 flex items-center justify-center font-semibold text-xs">
                        {review.avatar}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-slate-900">{review.name}</h3>
                        <p className="text-[11px] text-slate-400">
                          {new Date(review.date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating ? "text-gold-400 fill-gold-400" : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-block text-[10px] uppercase tracking-[0.12em] bg-glacier-50 border border-slate-200 text-gold-600 px-2.5 py-1 rounded font-medium">
                      {review.product}
                    </span>
                    {review.order_code && (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-1 rounded font-medium">
                        <CheckCircle2 className="w-3 h-3" /> Verified Purchase
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 mb-1.5">{review.title}</h4>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">{review.comment}</p>

                  <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-gold-600 transition-colors">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    Helpful ({review.helpful})
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-slate-500 bg-white rounded-xl border border-slate-200">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-900">No reviews with this rating yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
