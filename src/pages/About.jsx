import { Heart, Globe, Zap, Users } from "lucide-react";
import PageMeta from "../components/PageMeta";

const values = [
  {
    icon: Heart,
    title: "Craftsmanship",
    desc: "Every piece is vetted for material integrity, enduring finish, and balanced proportion.",
  },
  {
    icon: Globe,
    title: "Responsibility",
    desc: "Committed to traceable sourcing, minimal packaging, and lower-impact logistics.",
  },
  {
    icon: Zap,
    title: "Precision",
    desc: "Thoughtful engineering across every category, from tactile leather to acoustic hardware.",
  },
  {
    icon: Users,
    title: "Client Care",
    desc: "Dedicated personal support and effortless post-purchase service worldwide.",
  },
];

const stats = [
  { value: "50K+", label: "Global Clients" },
  { value: "2,000+", label: "Curated Pieces" },
  { value: "150+", label: "Partner Ateliers" },
  { value: "4.9", label: "Client Rating" },
];

const team = [
  { name: "Arafat Chowdhury", role: "Founder & CEO", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300" },
  { name: "Tasnim Tabassum", role: "Creative Director", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300" },
  { name: "Mahmudul Hasan", role: "Head of Engineering", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300" },
  { name: "Zarin Tasnim", role: "Brand Strategy", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300" },
];

export default function About() {
  return (
    <div className="bg-white text-slate-900">
      <PageMeta
        title="About Us"
        description="Learn about ShopVerse Bangladesh — our heritage, craftsmanship standards, and Dhaka flagship studio."
      />
      {/* Header */}
      <section className="bg-glacier-50 border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Our Heritage
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-semibold text-slate-900 mb-4">
            About ShopVerse
          </h1>
          <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Founded on the belief that everyday objects should carry enduring quality, quiet proportion, and honest materials.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
              Established 2020
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-slate-900 mb-6">
              Our Story
            </h2>
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                ShopVerse began in 2020 with a focused premise: bring together thoughtfully engineered essentials under one roof without unnecessary markup.
              </p>
              <p>
                What started as a small seasonal edit has evolved into a global destination featuring independent ateliers and heritage workshops across apparel, leather, audio, and home.
              </p>
              <p>
                Every item in our catalogue is evaluated in-house for tactile quality, longevity, and repairability before it ever reaches our clients.
              </p>
            </div>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800"
              alt="ShopVerse Studio"
              loading="lazy"
              decoding="async"
              className="w-full h-96 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-glacier-100 border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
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
          {values.map((v) => (
            <div
              key={v.title}
              className="p-6 rounded-xl bg-glacier-50 border border-slate-200"
            >
              <div className="w-10 h-10 mb-4 rounded-lg bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                <v.icon className="w-4 h-4 text-gold-500" strokeWidth={1.75} />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm mb-2">{v.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{v.desc}</p>
            </div>
          ))}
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
            {team.map((person) => (
              <div key={person.name} className="text-center">
                <img
                  src={person.image}
                  alt={person.name}
                  loading="lazy"
                  decoding="async"
                  className="w-28 h-28 mx-auto rounded-full object-cover mb-4 border border-slate-200"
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
