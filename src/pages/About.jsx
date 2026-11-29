import { Heart, Globe, Zap, Users } from "lucide-react";
import PageMeta from "../components/PageMeta";
import { ImageWithSkeleton } from "../components/Skeletons";
import { useSettings } from "../context/SettingsContext";

const valueIcons = [Heart, Globe, Zap, Users];

export default function About() {
  const { about_page } = useSettings();
  const about = about_page || {};

  return (
    <div className="bg-white text-slate-900">
      <PageMeta
        title={about.title || "About Us"}
        description={about.subtitle}
      />

      {/* Header */}
      <section className="bg-glacier-50 border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            {about.eyebrow}
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-semibold text-slate-900 mb-4">
            {about.title}
          </h1>
          <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            {about.subtitle}
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
              {about.storyLabel}
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900 mb-6">
              {about.storyTitle}
            </h2>
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              {about.storyP1 && <p>{about.storyP1}</p>}
              {about.storyP2 && <p>{about.storyP2}</p>}
              {about.storyP3 && <p>{about.storyP3}</p>}
            </div>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-200">
            <ImageWithSkeleton
              src={about.storyImage}
              alt={about.storyTitle || "Our Story"}
              wrapperClassName="w-full h-96 bg-glacier-100"
              className="w-full h-96 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-glacier-100 border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {(about.stats || []).map((stat, i) => (
              <div key={i} className="text-center">
                <p className="font-editorial text-4xl font-semibold text-slate-900 mb-1 tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Principles
          </p>
          <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900">
            Core Values
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {(about.values || []).map((v, i) => {
            const Icon = valueIcons[i % valueIcons.length];
            return (
              <div
                key={i}
                className="p-6 rounded-xl bg-glacier-50 border border-slate-200"
              >
                <div className="w-10 h-10 mb-4 rounded-lg bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                  <Icon className="w-4 h-4 text-gold-500" strokeWidth={1.75} />
                </div>
                <h3 className="font-semibold text-slate-900 text-sm mb-2">{v.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Team */}
      <section className="bg-glacier-50 border-t border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
              Leadership
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900">
              The Team
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {(about.team || []).map((person, i) => (
              <div key={i} className="text-center">
                <ImageWithSkeleton
                  src={person.image}
                  alt={person.name}
                  wrapperClassName="w-28 h-28 mx-auto rounded-full mb-4 border border-slate-200 bg-glacier-100"
                  className="w-28 h-28 object-cover"
                />
                <h3 className="font-medium text-slate-900 text-sm">{person.name}</h3>
                <p className="text-xs text-gold-600 mt-0.5">{person.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
