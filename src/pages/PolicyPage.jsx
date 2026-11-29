import { Link } from "react-router-dom";
import { policiesData, policyNavList } from "../data/policies";
import PageMeta from "../components/PageMeta";

export default function PolicyPage({ policyKey }) {
  const policy = policiesData[policyKey] || policiesData["privacy-policy"];

  return (
    <div className="min-h-screen bg-glacier-50 text-slate-900">
      <PageMeta title={policy.title} description={policy.intro} />
      {/* Header */}
      <section className="bg-white border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            {policy.eyebrow}
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-semibold text-slate-900 mb-2">
            {policy.title}
          </h1>
          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
            Last updated: {policy.updated}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-slate-200 p-3 sticky top-24 shadow-xs">
              <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Client Care & Legal
              </p>
              <nav className="space-y-1">
                {policyNavList.map((item) => {
                  const active = item.slug === policy.slug;
                  return (
                    <Link
                      key={item.slug}
                      to={`/${item.slug}`}
                      className={`block px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? "bg-slate-900 text-white font-semibold"
                          : "text-slate-600 hover:bg-glacier-50 hover:text-slate-900"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Policy Content */}
          <main className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
              <p className="text-base text-slate-600 leading-relaxed border-b border-slate-200 pb-6">
                {policy.intro}
              </p>

              <div className="space-y-8">
                {policy.sections.map((section, idx) => (
                  <div key={idx}>
                    <h2 className="text-base font-semibold text-slate-900 mb-2.5">
                      {section.heading}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {section.body}
                    </p>

                    {section.table && (
                      <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-glacier-50 border-b border-slate-200 text-slate-700 uppercase tracking-wider">
                            <tr>
                              {section.table.headers.map((h) => (
                                <th key={h} className="px-4 py-3 font-semibold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {section.table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-glacier-50/60">
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 tabular-nums ${
                                      cIdx === 0 ? "font-semibold text-slate-900" : "text-slate-600"
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Need further clarification? Our concierge team is happy to assist.
                </p>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors shrink-0"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
