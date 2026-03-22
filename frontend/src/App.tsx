import React, { useState, useEffect, useCallback } from "react";
import doctorImg from "./doctor.jpg";

const API = "http://localhost:8000/api";

// ── Types ─────────────────────────────────────────────────────────────────────
interface Patient     { id?: number; name: string; contact_info: string; address: string; }
interface Doctor      { id?: number; name: string; specialty: string; contact_info: string; }
interface Appointment { id?: number; appointment_date: string; appointment_time: string; patient: number; doctor: number; }
type Page = "home" | "dashboard" | "appointments" | "patients" | "doctors";

// ── API ───────────────────────────────────────────────────────────────────────
async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(`${API}${path}`, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) throw new Error(await res.text());
  if (res.status === 204) return null;
  return res.json();
}

// ── Icons ─────────────────────────────────────────────────────────────────────
const I = {
  cross:    (c="w-5 h-5") => <svg className={c} viewBox="0 0 24 24" fill="currentColor"><path d="M10 2h4v6h6v4h-6v6h-4v-6H4v-4h6z"/></svg>,
  calendar: (c="w-5 h-5") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/></svg>,
  user:     (c="w-5 h-5") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>,
  doctor:   (c="w-5 h-5") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z"/></svg>,
  plus:     (c="w-4 h-4") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>,
  pencil:   (c="w-4 h-4") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"/></svg>,
  trash:    (c="w-4 h-4") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>,
  close:    (c="w-5 h-5") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>,
  clock:    (c="w-3.5 h-3.5") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>,
  phone:    (c="w-3.5 h-3.5") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/></svg>,
  pin:      (c="w-3.5 h-3.5") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/></svg>,
  search:   (c="w-4 h-4") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z"/></svg>,
  warn:     (c="w-6 h-6") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>,
  check:    (c="w-4 h-4") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>,
  shield:   (c="w-6 h-6") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/></svg>,
  heart:    (c="w-6 h-6") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/></svg>,
  ambulance:(c="w-6 h-6") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg>,
  chevron:  (c="w-4 h-4") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"/></svg>,
  arrowR:   (c="w-4 h-4") => <svg className={c} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>,
};

// ── Shared ────────────────────────────────────────────────────────────────────
const inp = "w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{label}</label>
      {children}
    </div>
  );
}

function Toast({ msg, type }: { msg: string; type: "success"|"error" }) {
  return (
    <div className={`fixed bottom-6 right-6 z-[100] px-5 py-3 rounded-2xl shadow-2xl text-sm font-bold text-white flex items-center gap-2 ${type === "success" ? "bg-teal-600" : "bg-red-500"}`}>
      {type === "success" ? I.check() : "✕"} {msg}
    </div>
  );
}

function Modal({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,0.7)", backdropFilter: "blur(8px)" }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-teal-600 to-cyan-500 px-6 py-5 flex items-start justify-between">
          <div>
            <h2 className="text-white font-black text-lg leading-none">{title}</h2>
            {subtitle && <p className="text-teal-100 text-xs mt-1">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-xl p-1.5 transition ml-4">{I.close()}</button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

function Confirm({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,0.7)", backdropFilter: "blur(8px)" }}>
      <div className="bg-white rounded-3xl shadow-2xl p-7 max-w-sm w-full text-center">
        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-red-500">{I.warn()}</div>
        <h3 className="font-black text-gray-800 text-base mb-2">Confirm Delete</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition shadow-lg shadow-red-200">Delete</button>
        </div>
      </div>
    </div>
  );
}

function EditBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-teal-600 hover:border-teal-200 hover:bg-teal-50 transition">{I.pencil()}</button>;
}
function DelBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition">{I.trash()}</button>;
}
function EmptyState({ message, sub }: { message: string; sub: string }) {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-gray-300">{I.cross("w-7 h-7")}</div>
      <p className="font-bold text-gray-500">{message}</p>
      <p className="text-sm text-gray-400 mt-1">{sub}</p>
    </div>
  );
}

// ── NAVBAR ────────────────────────────────────────────────────────────────────
function Navbar({ page, setPage, transparent: initialTransparent }: { page: Page; setPage: (p: Page) => void; transparent: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setScrolled(window.scrollY > 50);
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [page]);
  const transparent = initialTransparent && !scrolled;
  const links: { key: Page; label: string }[] = [
    { key: "home", label: "Home" },
    { key: "dashboard", label: "Dashboard" },
    { key: "appointments", label: "Appointments" },
    { key: "patients", label: "Patients" },
    { key: "doctors", label: "Doctors" },
  ];
  return (
    <nav className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${transparent ? "bg-transparent" : "bg-white shadow-md"}`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <button onClick={() => setPage("home")} className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-lg ${transparent ? "bg-white text-teal-600" : "bg-teal-600 text-white"}`}>
            {I.cross("w-5 h-5")}
          </div>
          <span className={`font-black text-lg tracking-tight ${transparent ? "text-white" : "text-gray-800"}`}>
            Malo<span className={transparent ? "text-teal-300" : "text-teal-600"}>loyon</span>
          </span>
        </button>

        {/* Links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <button key={l.key} onClick={() => setPage(l.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                page === l.key
                  ? transparent ? "bg-white/20 text-white" : "bg-teal-50 text-teal-700"
                  : transparent ? "text-white/80 hover:text-white hover:bg-white/10" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}>
              {l.label}
            </button>
          ))}
        </div>

        {/* CTA */}
        <button onClick={() => setPage("appointments")}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition shadow-lg shadow-teal-200">
          {I.calendar("w-4 h-4")} Book Appointment
        </button>
      </div>
    </nav>
  );
}

// ── HOME PAGE ─────────────────────────────────────────────────────────────────
function HomePage({ setPage }: { setPage: (p: Page) => void }) {
  const features = [
    { icon: I.doctor("w-7 h-7"), title: "Qualified Doctors", desc: "Our team of licensed medical professionals provides high-quality, trusted care for every patient." },
    { icon: I.ambulance("w-7 h-7"), title: "Emergency Ready", desc: "Round-the-clock emergency services available. Your safety and health is our top priority." },
    { icon: I.shield("w-7 h-7"), title: "Private & Secure", desc: "All patient data and medical records are handled with strict confidentiality and security." },
    { icon: I.heart("w-7 h-7"), title: "Compassionate Care", desc: "We treat every patient with empathy, respect, and a commitment to holistic well-being." },
  ];

  const stats = [
    { value: "15+", label: "Years of Excellence" },
    { value: "24/7", label: "Medical Service" },
    { value: "100%", label: "Dedicated Staff" },
    { value: "1000+", label: "Patients Served" },
  ];

  return (
    <div className="min-h-screen">
      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0 z-0">
          <img src={doctorImg} alt="Doctor" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-teal-900/85 via-teal-800/70 to-transparent" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-16 w-full">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 text-teal-200 text-xs font-bold px-4 py-2 rounded-full mb-6 uppercase tracking-widest">
              {I.cross("w-3.5 h-3.5")} Welcome to Maloloyon Clinic
            </div>
            <h1 className="text-5xl font-black text-white leading-tight mb-5">
              Taking care of<br />
              <span className="text-teal-300">your health</span> is<br />
              our top priority.
            </h1>
            <p className="text-teal-100 text-lg leading-relaxed mb-8 font-light">
              Being healthy is more than just not getting sick. It entails mental, physical, and social well-being. It's not just about treatment — it's about healing.
            </p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => setPage("appointments")}
                className="flex items-center gap-2.5 bg-teal-500 hover:bg-teal-400 text-white px-7 py-4 rounded-2xl font-bold text-base transition shadow-2xl shadow-teal-900/50">
                {I.calendar("w-5 h-5")} Book An Appointment
              </button>
              <button onClick={() => setPage("dashboard")}
                className="flex items-center gap-2.5 bg-white/15 backdrop-blur-sm hover:bg-white/25 border border-white/30 text-white px-7 py-4 rounded-2xl font-bold text-base transition">
                {I.arrowR("w-5 h-5")} Go to Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Floating stats bar */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <div className="max-w-7xl mx-auto px-6">
            <div className="bg-white rounded-t-3xl shadow-2xl px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map(s => (
                <div key={s.label} className="text-center">
                  <p className="text-2xl font-black text-teal-600">{s.value}</p>
                  <p className="text-xs text-gray-500 font-semibold mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="bg-gray-50 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-teal-600 text-xs font-black uppercase tracking-widest mb-3 flex items-center justify-center gap-2">
              <span className="w-8 h-px bg-teal-400 inline-block" /> Our Services <span className="w-8 h-px bg-teal-400 inline-block" />
            </p>
            <h2 className="text-3xl font-black text-gray-800">What We Offer</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">Comprehensive healthcare services designed around your needs, delivered with professionalism and compassion.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="bg-white rounded-3xl p-7 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                <div className="w-14 h-14 bg-teal-50 group-hover:bg-teal-600 rounded-2xl flex items-center justify-center text-teal-600 group-hover:text-white transition-all mb-5 shadow-sm">
                  {f.icon}
                </div>
                <h3 className="font-black text-gray-800 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About strip ── */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-gradient-to-br from-teal-600 to-cyan-500 rounded-3xl p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-teal-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-20 translate-x-20 pointer-events-none" />
            <div className="absolute bottom-0 left-32 w-32 h-32 bg-white/10 rounded-full translate-y-12 pointer-events-none" />
            <div className="relative z-10">
              <p className="text-teal-200 text-xs font-black uppercase tracking-widest mb-3">About Us</p>
              <h2 className="text-3xl font-black text-white mb-4 leading-tight">Welcome To<br/>Maloloyon Clinic</h2>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {["15+ Years of excellence","24/7 Medical Service","A multispecialty clinic","A team of professionals"].map(t => (
                  <div key={t} className="flex items-center gap-2 text-teal-100 text-sm font-medium">
                    <div className="w-5 h-5 bg-teal-500 rounded-full flex items-center justify-center text-white shrink-0">{I.check("w-3 h-3")}</div>
                    {t}
                  </div>
                ))}
              </div>
            </div>
            <button onClick={() => setPage("appointments")}
              className="relative z-10 flex items-center gap-2.5 bg-white text-teal-700 hover:bg-teal-50 px-8 py-4 rounded-2xl font-black text-base transition shadow-xl whitespace-nowrap">
              {I.calendar("w-5 h-5")} Book Appointment
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-teal-600 rounded-xl flex items-center justify-center text-white">{I.cross("w-4 h-4")}</div>
            <span className="text-white font-black">Malo<span className="text-teal-400">loyon</span> Clinic</span>
          </div>
          <p className="text-xs">Appointment Management System — Integrative Programming & Technologies</p>
          <p className="text-xs">© {new Date().getFullYear()} Maloloyon Clinic</p>
        </div>
      </footer>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function Dashboard({ patients, doctors, appointments, setPage }: {
  patients: Patient[]; doctors: Doctor[]; appointments: Appointment[]; setPage: (p: Page) => void;
}) {
  const now = new Date();
  const upcoming = appointments.filter(a => new Date(`${a.appointment_date}T${a.appointment_time}`) >= now);
  const patMap = Object.fromEntries(patients.map(p => [p.id!, p.name]));
  const docMap = Object.fromEntries(doctors.map(d => [d.id!, d]));
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const stats = [
    { label: "Total Patients",   value: patients.length,    from: "from-teal-500",   to: "to-cyan-400",    icon: I.user("w-6 h-6"),     page: "patients" as Page },
    { label: "Total Doctors",    value: doctors.length,     from: "from-indigo-500", to: "to-violet-400",  icon: I.doctor("w-6 h-6"),   page: "doctors" as Page },
    { label: "Total Appts",      value: appointments.length,from: "from-amber-500",  to: "to-orange-400",  icon: I.calendar("w-6 h-6"), page: "appointments" as Page },
    { label: "Upcoming",         value: upcoming.length,    from: "from-rose-500",   to: "to-pink-400",    icon: I.clock("w-6 h-6"),    page: "appointments" as Page },
  ];

  return (
    <div className="pt-24 pb-10 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-teal-600 to-cyan-500 rounded-3xl p-8 mb-8 relative overflow-hidden shadow-xl shadow-teal-200">
          <div className="absolute top-0 right-0 w-56 h-56 bg-white/10 rounded-full -translate-y-20 translate-x-20" />
          <div className="absolute bottom-0 right-24 w-28 h-28 bg-white/10 rounded-full translate-y-10" />
          <p className="text-teal-100 text-sm font-medium mb-1">Welcome back,</p>
          <h2 className="text-2xl font-black text-white mb-1">Maloloyon Clinic Dashboard</h2>
          <p className="text-teal-100 text-sm">{now.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
          <button onClick={() => setPage("appointments")} className="mt-5 flex items-center gap-2 bg-white text-teal-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-teal-50 transition shadow-lg">
            {I.plus()} Book Appointment
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(s => (
            <button key={s.label} onClick={() => setPage(s.page)} className="text-left bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all shadow-sm group">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${s.from} ${s.to} flex items-center justify-center text-white mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                {s.icon}
              </div>
              <p className="text-3xl font-black text-gray-800">{s.value}</p>
              <p className="text-xs text-gray-500 font-semibold mt-1">{s.label}</p>
            </button>
          ))}
        </div>

        {/* Upcoming list */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100">
            <div>
              <h3 className="font-black text-gray-800">Upcoming Appointments</h3>
              <p className="text-xs text-gray-400 mt-0.5">Next scheduled visits</p>
            </div>
            <button onClick={() => setPage("appointments")} className="flex items-center gap-1 text-xs text-teal-600 font-bold hover:underline">
              View all {I.chevron()}
            </button>
          </div>
          {upcoming.length === 0
            ? <div className="py-12 text-center text-gray-400 text-sm">No upcoming appointments.</div>
            : upcoming.slice(0, 5).map(a => {
                const d = new Date(`${a.appointment_date}T${a.appointment_time}`);
                const doc = docMap[a.doctor];
                return (
                  <div key={a.id} className="flex items-center gap-4 px-7 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition">
                    <div className="w-12 text-center shrink-0 bg-teal-50 rounded-xl py-2 border border-teal-100">
                      <p className="text-teal-700 font-black text-lg leading-none">{d.getDate()}</p>
                      <p className="text-teal-500 text-xs font-bold uppercase">{MONTHS[d.getMonth()]}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 text-sm truncate">{patMap[a.patient] ?? `Patient #${a.patient}`}</p>
                      <p className="text-xs text-gray-400 mt-0.5">with {doc?.name ?? `Doctor #${a.doctor}`} · {doc?.specialty}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 shrink-0">
                      {I.clock()} {d.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                );
              })
          }
        </div>
      </div>
    </div>
  );
}

// ── PATIENTS ──────────────────────────────────────────────────────────────────
function PatientForm({ initial, onSave, onClose }: { initial?: Patient; onSave: (p: Patient) => void; onClose: () => void }) {
  const [form, setForm] = useState<Patient>(initial ?? { name: "", contact_info: "", address: "" });
  const set = (k: keyof Patient) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <Modal title={initial?.id ? "Edit Patient" : "Register Patient"} subtitle="Fill in the patient's information" onClose={onClose}>
      <Field label="Full Name"><input className={inp} value={form.name} onChange={set("name")} placeholder="e.g. Juan dela Cruz" /></Field>
      <Field label="Contact Number"><input className={inp} value={form.contact_info} onChange={set("contact_info")} placeholder="+63 912 345 6789" /></Field>
      <Field label="Address"><textarea className={inp} rows={3} value={form.address} onChange={set("address")} placeholder="Street, Barangay, City" /></Field>
      <button onClick={() => onSave(form)} className="w-full mt-1 bg-gradient-to-r from-teal-600 to-cyan-500 hover:from-teal-700 hover:to-cyan-600 text-white py-3.5 rounded-xl font-black text-sm transition shadow-lg shadow-teal-200 active:scale-[0.98]">
        {initial?.id ? "Save Changes" : "Register Patient"}
      </button>
    </Modal>
  );
}

function PatientsPage({ onToast }: { onToast: (m: string, t: "success"|"error") => void }) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [modal, setModal] = useState<"add" | Patient | null>(null);
  const [del, setDel] = useState<Patient | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(() => apiFetch("/patients/").then(setPatients).catch(() => onToast("Failed to load", "error")), [onToast]);
  useEffect(() => { load(); }, [load]);

  const save = async (p: Patient) => {
    try {
      if (p.id) await apiFetch(`/patients/${p.id}/`, { method: "PUT", body: JSON.stringify(p) });
      else await apiFetch("/patients/", { method: "POST", body: JSON.stringify(p) });
      setModal(null); load(); onToast(p.id ? "Patient updated!" : "Patient registered!", "success");
    } catch { onToast("Failed to save", "error"); }
  };
  const doDelete = async () => {
    try {
      if (!del?.id) return;
      await apiFetch(`/patients/${del.id}/`, { method: "DELETE" });
      setDel(null); load(); onToast("Patient removed.", "success");
    } catch { onToast("Failed to delete", "error"); }
  };

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.contact_info.includes(search));

  return (
    <div className="pt-24 pb-10 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">{I.search()}</span>
            <input className={inp + " pl-11"} placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setModal("add")} className="flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-500 hover:from-teal-700 hover:to-cyan-600 text-white px-6 py-3 rounded-xl text-sm font-black transition shadow-lg shadow-teal-200 whitespace-nowrap">
            {I.plus()} New Patient
          </button>
        </div>
        {filtered.length === 0
          ? <EmptyState message="No patients found" sub="Register your first patient to get started" />
          : <div className="grid gap-3">
              {filtered.map(p => (
                <div key={p.id} className="group bg-white border border-gray-100 rounded-2xl px-6 py-4 flex items-center gap-4 hover:border-teal-200 hover:shadow-md transition-all shadow-sm">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md shadow-teal-100">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0 grid sm:grid-cols-3 gap-2 items-center">
                    <p className="font-bold text-gray-800 text-sm truncate">{p.name}</p>
                    <span className="flex items-center gap-1.5 text-xs text-gray-500">{I.phone()} {p.contact_info}</span>
                    <span className="flex items-center gap-1.5 text-xs text-gray-400">{I.pin()} <span className="truncate">{p.address}</span></span>
                  </div>
                  <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <EditBtn onClick={() => setModal(p)} /><DelBtn onClick={() => setDel(p)} />
                  </div>
                </div>
              ))}
            </div>
        }
      </div>
      {(modal === "add" || (modal && typeof modal === "object")) && (
        <PatientForm initial={modal === "add" ? undefined : modal as Patient} onSave={save} onClose={() => setModal(null)} />
      )}
      {del && <Confirm message={`Remove "${del.name}" from patient records?`} onConfirm={doDelete} onCancel={() => setDel(null)} />}
    </div>
  );
}

// ── DOCTORS ───────────────────────────────────────────────────────────────────
const SPECIALTIES = ["General Practitioner","Cardiologist","Dermatologist","Neurologist","Pediatrician","Orthopedist","Psychiatrist","Oncologist","Physical Therapist","Other"];
const SPEC_COLORS: Record<string, string> = {
  "Cardiologist":"bg-red-100 text-red-700","Dermatologist":"bg-pink-100 text-pink-700",
  "Neurologist":"bg-purple-100 text-purple-700","Pediatrician":"bg-yellow-100 text-yellow-700",
  "Orthopedist":"bg-blue-100 text-blue-700","Psychiatrist":"bg-indigo-100 text-indigo-700",
  "Oncologist":"bg-orange-100 text-orange-700","Physical Therapist":"bg-green-100 text-green-700",
};

function DoctorForm({ initial, onSave, onClose }: { initial?: Doctor; onSave: (d: Doctor) => void; onClose: () => void }) {
  const [form, setForm] = useState<Doctor>(initial ?? { name: "", specialty: "", contact_info: "" });
  const set = (k: keyof Doctor) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <Modal title={initial?.id ? "Edit Doctor" : "Add Doctor"} subtitle="Enter the doctor's details" onClose={onClose}>
      <Field label="Full Name"><input className={inp} value={form.name} onChange={set("name")} placeholder="e.g. Dr. Maria Santos" /></Field>
      <Field label="Specialty">
        <select className={inp} value={form.specialty} onChange={set("specialty")}>
          <option value="">Select specialty...</option>
          {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Contact Number"><input className={inp} value={form.contact_info} onChange={set("contact_info")} placeholder="+63 912 345 6789" /></Field>
      <button onClick={() => onSave(form)} className="w-full mt-1 bg-gradient-to-r from-teal-600 to-cyan-500 hover:from-teal-700 hover:to-cyan-600 text-white py-3.5 rounded-xl font-black text-sm transition shadow-lg shadow-teal-200 active:scale-[0.98]">
        {initial?.id ? "Save Changes" : "Add Doctor"}
      </button>
    </Modal>
  );
}

function DoctorsPage({ onToast }: { onToast: (m: string, t: "success"|"error") => void }) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [modal, setModal] = useState<"add" | Doctor | null>(null);
  const [del, setDel] = useState<Doctor | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(() => apiFetch("/doctors/").then(setDoctors).catch(() => onToast("Failed to load", "error")), [onToast]);
  useEffect(() => { load(); }, [load]);

  const save = async (d: Doctor) => {
    try {
      if (d.id) await apiFetch(`/doctors/${d.id}/`, { method: "PUT", body: JSON.stringify(d) });
      else await apiFetch("/doctors/", { method: "POST", body: JSON.stringify(d) });
      setModal(null); load(); onToast(d.id ? "Doctor updated!" : "Doctor added!", "success");
    } catch { onToast("Failed to save", "error"); }
  };
  const doDelete = async () => {
    try {
      if (!del?.id) return;
      await apiFetch(`/doctors/${del.id}/`, { method: "DELETE" });
      setDel(null); load(); onToast("Doctor removed.", "success");
    } catch { onToast("Failed to delete", "error"); }
  };

  const filtered = doctors.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="pt-24 pb-10 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">{I.search()}</span>
            <input className={inp + " pl-11"} placeholder="Search by name or specialty..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setModal("add")} className="flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-500 hover:from-teal-700 hover:to-cyan-600 text-white px-6 py-3 rounded-xl text-sm font-black transition shadow-lg shadow-teal-200 whitespace-nowrap">
            {I.plus()} Add Doctor
          </button>
        </div>
        {filtered.length === 0
          ? <EmptyState message="No doctors found" sub="Add your first doctor to get started" />
          : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(d => (
                <div key={d.id} className="group bg-white border border-gray-100 rounded-2xl p-6 hover:border-teal-200 hover:shadow-lg transition-all shadow-sm">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-md shadow-indigo-100">
                        {I.doctor()}
                      </div>
                      <div>
                        <p className="font-black text-gray-800 text-sm">{d.name}</p>
                        <span className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full mt-1 ${SPEC_COLORS[d.specialty] ?? "bg-gray-100 text-gray-600"}`}>
                          {d.specialty || "No specialty"}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <EditBtn onClick={() => setModal(d)} /><DelBtn onClick={() => setDel(d)} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 border-t border-gray-50 pt-3">
                    {I.phone()} {d.contact_info}
                  </div>
                </div>
              ))}
            </div>
        }
      </div>
      {(modal === "add" || (modal && typeof modal === "object")) && (
        <DoctorForm initial={modal === "add" ? undefined : modal as Doctor} onSave={save} onClose={() => setModal(null)} />
      )}
      {del && <Confirm message={`Remove Dr. ${del.name} from the system?`} onConfirm={doDelete} onCancel={() => setDel(null)} />}
    </div>
  );
}

// ── APPOINTMENTS ──────────────────────────────────────────────────────────────
function AppointmentForm({ initial, patients, doctors, onSave, onClose }:
  { initial?: Appointment; patients: Patient[]; doctors: Doctor[]; onSave: (a: Appointment) => void; onClose: () => void }) {
  const [form, setForm] = useState<Appointment>(initial ?? { appointment_date: "", appointment_time: "", patient: 0, doctor: 0 });
  const set = (k: keyof Appointment) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: k === "patient" || k === "doctor" ? Number(e.target.value) : e.target.value }));
  return (
    <Modal title={initial?.id ? "Edit Appointment" : "Book Appointment"} subtitle="Schedule a patient visit" onClose={onClose}>
      <Field label="Patient">
        <select className={inp} value={form.patient} onChange={set("patient")}>
          <option value={0}>Select patient...</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      <Field label="Doctor">
        <select className={inp} value={form.doctor} onChange={set("doctor")}>
          <option value={0}>Select doctor...</option>
          {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date"><input type="date" className={inp} value={form.appointment_date} onChange={set("appointment_date")} /></Field>
        <Field label="Time"><input type="time" className={inp} value={form.appointment_time} onChange={set("appointment_time")} /></Field>
      </div>
      <button onClick={() => onSave(form)} className="w-full mt-1 bg-gradient-to-r from-teal-600 to-cyan-500 hover:from-teal-700 hover:to-cyan-600 text-white py-3.5 rounded-xl font-black text-sm transition shadow-lg shadow-teal-200 active:scale-[0.98]">
        {initial?.id ? "Save Changes" : "Book Appointment"}
      </button>
    </Modal>
  );
}

function AppointmentsPage({ patients, doctors, onToast }: { patients: Patient[]; doctors: Doctor[]; onToast: (m: string, t: "success"|"error") => void }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [modal, setModal] = useState<"add" | Appointment | null>(null);
  const [del, setDel] = useState<Appointment | null>(null);
  const [filter, setFilter] = useState<"all"|"upcoming"|"past">("all");

  const load = useCallback(() => apiFetch("/appointments/").then(setAppointments).catch(() => onToast("Failed to load", "error")), [onToast]);
  useEffect(() => { load(); }, [load]);

  const save = async (a: Appointment) => {
    try {
      if (a.id) await apiFetch(`/appointments/${a.id}/`, { method: "PUT", body: JSON.stringify(a) });
      else await apiFetch("/appointments/", { method: "POST", body: JSON.stringify(a) });
      setModal(null); load(); onToast(a.id ? "Updated!" : "Appointment booked!", "success");
    } catch { onToast("Failed to save", "error"); }
  };
  const doDelete = async () => {
    try {
      if (!del?.id) return;
      await apiFetch(`/appointments/${del.id}/`, { method: "DELETE" });
      setDel(null); load(); onToast("Appointment cancelled.", "success");
    } catch { onToast("Failed to delete", "error"); }
  };

  const patMap = Object.fromEntries(patients.map(p => [p.id!, p.name]));
  const docMap = Object.fromEntries(doctors.map(d => [d.id!, d]));
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const now = new Date();

  const displayed = [...appointments]
    .sort((a, b) => `${a.appointment_date}${a.appointment_time}`.localeCompare(`${b.appointment_date}${b.appointment_time}`))
    .filter(a => {
      const d = new Date(`${a.appointment_date}T${a.appointment_time}`);
      if (filter === "upcoming") return d >= now;
      if (filter === "past") return d < now;
      return true;
    });

  return (
    <div className="pt-24 pb-10 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex gap-2">
            {(["all","upcoming","past"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-3 rounded-xl text-sm font-bold transition capitalize ${filter === f ? "bg-teal-600 text-white shadow-lg shadow-teal-200" : "bg-white border border-gray-200 text-gray-500 hover:border-teal-200"}`}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <button onClick={() => setModal("add")} className="flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-500 hover:from-teal-700 hover:to-cyan-600 text-white px-6 py-3 rounded-xl text-sm font-black transition shadow-lg shadow-teal-200 whitespace-nowrap">
            {I.plus()} Book Appointment
          </button>
        </div>

        {displayed.length === 0
          ? <EmptyState message="No appointments found" sub="Book a new appointment to get started" />
          : <div className="grid gap-3">
              {displayed.map(a => {
                const d = new Date(`${a.appointment_date}T${a.appointment_time}`);
                const isPast = d < now;
                const doc = docMap[a.doctor];
                return (
                  <div key={a.id} className={`group bg-white border rounded-2xl p-5 flex items-center gap-5 hover:shadow-md transition-all shadow-sm ${isPast ? "border-gray-100 opacity-60" : "border-gray-100 hover:border-teal-200"}`}>
                    <div className={`shrink-0 w-16 text-center rounded-2xl py-3 ${isPast ? "bg-gray-100" : "bg-teal-50 border border-teal-100"}`}>
                      <p className={`font-black text-2xl leading-none ${isPast ? "text-gray-400" : "text-teal-700"}`}>{d.getDate()}</p>
                      <p className={`text-xs font-black uppercase tracking-wide mt-0.5 ${isPast ? "text-gray-400" : "text-teal-500"}`}>{MONTHS[d.getMonth()]}</p>
                      <p className={`text-xs mt-0.5 ${isPast ? "text-gray-400" : "text-teal-400"}`}>{d.getFullYear()}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <span className="font-black text-gray-800">{patMap[a.patient] ?? `Patient #${a.patient}`}</span>
                        <span className="text-gray-300 text-xs">with</span>
                        <span className="text-indigo-600 font-bold text-sm">{doc?.name ?? `Doctor #${a.doctor}`}</span>
                      </div>
                      {doc && <p className="text-xs text-gray-400 mt-0.5">{doc.specialty}</p>}
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-gray-500">
                        {I.clock()} {d.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })}
                        <span className="text-gray-300 mx-1">·</span>
                        {d.toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full hidden sm:block shrink-0 ${isPast ? "bg-gray-100 text-gray-500" : "bg-teal-50 text-teal-700 border border-teal-100"}`}>
                      {isPast ? "Completed" : "Upcoming"}
                    </span>
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <EditBtn onClick={() => setModal(a)} /><DelBtn onClick={() => setDel(a)} />
                    </div>
                  </div>
                );
              })}
            </div>
        }
      </div>
      {(modal === "add" || (modal && typeof modal === "object")) && (
        <AppointmentForm initial={modal === "add" ? undefined : modal as Appointment} patients={patients} doctors={doctors} onSave={save} onClose={() => setModal(null)} />
      )}
      {del && <Confirm message="Cancel this appointment? This cannot be undone." onConfirm={doDelete} onCancel={() => setDel(null)} />}
    </div>
  );
}

// ── PAGE HEADER BANNER ────────────────────────────────────────────────────────
function PageBanner({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="bg-white border-b border-gray-100 pt-24 pb-6 px-6 mb-0">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-black text-gray-800">{title}</h1>
        <p className="text-gray-400 text-sm mt-1">{sub}</p>
      </div>
    </div>
  );
}

// ── APP ROOT ──────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [patients, setPatients]     = useState<Patient[]>([]);
  const [doctors, setDoctors]       = useState<Doctor[]>([]);
  const [appointments, setAppts]    = useState<Appointment[]>([]);
  const [toast, setToast]           = useState<{ msg: string; type: "success"|"error" } | null>(null);

  const showToast = (msg: string, type: "success"|"error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    apiFetch("/patients/").then(setPatients).catch(() => {});
    apiFetch("/doctors/").then(setDoctors).catch(() => {});
    apiFetch("/appointments/").then(setAppts).catch(() => {});
  }, [page]);

  const isHome = page === "home";

  const pageMeta: Partial<Record<Page, { title: string; sub: string }>> = {
    dashboard:    { title: "Dashboard",          sub: "Overview of clinic activity" },
    patients:     { title: "Patient Records",    sub: "All registered patients in the system" },
    doctors:      { title: "Medical Staff",      sub: "Doctors and their specialties" },
    appointments: { title: "Appointments",       sub: "View, book and manage appointments" },
  };

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap');`}</style>

      <Navbar page={page} setPage={setPage} transparent={isHome} />

      {!isHome && pageMeta[page] && (
        <PageBanner title={pageMeta[page]!.title} sub={pageMeta[page]!.sub} />
      )}

      {page === "home"         && <HomePage setPage={setPage} />}
      {page === "dashboard"    && <Dashboard patients={patients} doctors={doctors} appointments={appointments} setPage={setPage} />}
      {page === "patients"     && <PatientsPage onToast={showToast} />}
      {page === "doctors"      && <DoctorsPage onToast={showToast} />}
      {page === "appointments" && <AppointmentsPage patients={patients} doctors={doctors} onToast={showToast} />}

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  );
}