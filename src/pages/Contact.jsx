import { useState } from "react";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import toast from "react-hot-toast";
import PageMeta from "../components/PageMeta";
import { submitContact } from "../services/api";
import { useSettings } from "../context/SettingsContext";

export default function Contact() {
  const { contact_footer } = useSettings();
  const cf = contact_footer || {};

  const contactInfo = [
    {
      icon: Mail,
      title: "Email",
      details: [cf.email1, cf.email2].filter(Boolean),
    },
    {
      icon: Phone,
      title: "Telephone",
      details: [cf.phone1, cf.phone2].filter(Boolean),
    },
    {
      icon: MapPin,
      title: "Dhaka Flagship Studio",
      details: [cf.addressLine1, cf.addressLine2].filter(Boolean),
    },
    {
      icon: Clock,
      title: "Hours",
      details: [cf.hoursLine1, cf.hoursLine2].filter(Boolean),
    },
  ];
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitContact(form);
    toast.success("Message received. Our team will respond within 24 hours.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="bg-glacier-50 text-slate-900 min-h-screen">
      <PageMeta
        title="Contact Us"
        description="Reach ShopVerse Bangladesh client services in Banani, Dhaka by phone, email, or inquiry form."
      />
      {/* Header */}
      <section className="bg-white border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 mb-2">
            Client Services
          </p>
          <h1 className="font-editorial text-4xl md:text-5xl font-semibold text-slate-900 mb-3">
            Contact Us
          </h1>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            Questions about sizing, orders, or private appointments? Reach our concierge team directly.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact Info */}
          <div className="space-y-4">
            {contactInfo.map((info) => (
              <div
                key={info.title}
                className="flex gap-4 p-5 bg-white rounded-xl border border-slate-200 shadow-xs"
              >
                <div className="w-10 h-10 shrink-0 rounded-lg bg-glacier-50 border border-slate-200 flex items-center justify-center">
                  <info.icon className="w-4 h-4 text-gold-500" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-900 mb-1">
                    {info.title}
                  </h3>
                  {info.details.map((d) => (
                    <p key={d} className="text-sm text-slate-600">
                      {d}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-xs"
            >
              <h2 className="font-editorial text-2xl font-semibold text-slate-900 mb-6">
                Send an Inquiry
              </h2>
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                      className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                    className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm"
                    placeholder="Order inquiry, sizing, etc."
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                    className="w-full px-4 py-3 bg-glacier-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 text-sm resize-none"
                    placeholder="How can we assist you?"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 text-white py-3.5 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-gold-500 transition-colors"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
