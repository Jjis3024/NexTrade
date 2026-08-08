import { Link } from "react-router-dom";
import { ArrowRight, Repeat2, ShieldCheck, Package, Sparkles, DollarSign, MessageSquare, CheckCircle2 } from "lucide-react";

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Package,
    title: "List Your Item",
    description: "Snap a photo, add a description and set what you'd like in return. Takes under 2 minutes.",
    color: "from-blue-500 to-indigo-600",
    bg: "bg-blue-50/70",
    border: "border-blue-100",
  },
  {
    step: "02",
    icon: Repeat2,
    title: "Propose a Trade",
    description: "Browse listings and send a trade proposal when you find something you want. Add a cash top-up if needed.",
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50/70",
    border: "border-violet-100",
  },
  {
    step: "03",
    icon: ShieldCheck,
    title: "Exchange & Review",
    description: "Meet locally or ship it. Once done, leave a review to build your trading reputation.",
    color: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50/70",
    border: "border-emerald-100",
  },
];

const PLATFORM_FEATURES = [
  {
    icon: ShieldCheck,
    title: "Verified Community",
    description: "Trade with confidence using member ratings, verified badges, and authentic feedback.",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  {
    icon: DollarSign,
    title: "Cash Top-Ups Supported",
    description: "Easily balance trades of unequal value by adding a custom cash amount alongside your item.",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: MessageSquare,
    title: "Direct Trade Messenger",
    description: "Negotiate terms, arrange local meetups, and agree on swaps through seamless in-app messaging.",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
  },
];

function Home() {
  return (
    <div className="overflow-x-hidden bg-[#f8fafc]">
      {/* ─── Hero Section ─── */}
      <section className="relative pt-20 pb-28 md:pt-28 md:pb-36 overflow-hidden bg-[#050B18]">
        {/* Glowing Background Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-5%] w-[650px] h-[650px] rounded-full bg-blue-600/25 blur-[140px]" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[550px] h-[550px] rounded-full bg-indigo-600/25 blur-[140px]" />
          <div className="absolute top-[35%] left-[35%] w-[350px] h-[350px] rounded-full bg-cyan-400/15 blur-[90px]" />
        </div>

        {/* Delicate Grid Accent */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.4) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-400/30 bg-blue-500/10 text-blue-300 text-xs font-bold uppercase tracking-widest mb-8 backdrop-blur-md">
            <Sparkles size={14} className="text-blue-400 animate-spin-slow" />
            <span>India&apos;s Premier Barter Marketplace</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-white leading-[1.05] mb-8">
            Trade Anything. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              Connect Locally.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-12">
            NexTrade lets you swap products directly with people nearby without spending money.
            List what you have, request what you want, and exchange seamlessly.
          </p>

          {/* Call to Action */}
          <div className="flex items-center justify-center mb-16">
            <Link
              to="/register"
              className="group flex items-center gap-3 px-9 py-4.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-base shadow-xl shadow-blue-600/30 hover:shadow-blue-500/50 hover:scale-105 transition-all duration-300"
            >
              Start Trading Free
              <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
            </Link>
          </div>

          {/* Interactive Trade Preview Card */}
          <div className="max-w-3xl mx-auto bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Live Barter Swap Preview</span>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Match Proposed
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              {/* Item 1 */}
              <div className="bg-white/10 rounded-2xl p-4 border border-white/10 text-left flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-300 font-bold text-lg shrink-0">
                  📷
                </div>
                <div>
                  <p className="text-[11px] font-bold text-blue-300 uppercase">You Offer</p>
                  <h4 className="font-bold text-white text-sm">DSLR Camera Pro</h4>
                  <p className="text-xs text-slate-400">Condition: Excellent</p>
                </div>
              </div>

              {/* Swap Icon */}
              <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-blue-600 text-white items-center justify-center shadow-lg border-2 border-[#050B18] z-20">
                <Repeat2 size={18} />
              </div>

              {/* Item 2 */}
              <div className="bg-white/10 rounded-2xl p-4 border border-white/10 text-left flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold text-lg shrink-0">
                  ⌨️
                </div>
                <div>
                  <p className="text-[11px] font-bold text-indigo-300 uppercase">You Receive</p>
                  <h4 className="font-bold text-white text-sm">Gaming Mechanical Keyboard</h4>
                  <p className="text-xs text-emerald-400 font-semibold">+ $25.00 Cash Top-Up</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Curve Divider */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#f8fafc] to-transparent pointer-events-none" />
      </section>

      {/* ─── Platform Features Grid ─── */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PLATFORM_FEATURES.map(({ icon: Icon, title, description, color, bg }) => (
            <div
              key={title}
              className="bg-white rounded-3xl p-8 border border-gray-200/80 shadow-xs hover:shadow-lg hover:-translate-y-1 transition duration-300"
            >
              <div className={`w-14 h-14 rounded-2xl ${bg} ${color} flex items-center justify-center mb-6`}>
                <Icon size={28} />
              </div>
              <h3 className="text-xl font-extrabold text-gray-900 mb-3">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── How It Works Section ─── */}
      <section className="py-20 px-6 bg-white border-t border-b border-gray-200/60">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-widest border border-blue-100 mb-4">
              Simple Process
            </span>
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              How NexTrade Works
            </h2>
            <p className="text-gray-500 mt-3 max-w-lg mx-auto text-sm leading-relaxed">
              Three simple steps to exchange items with trusted members in your city.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-14 left-[calc(33%+2px)] right-[calc(33%+2px)] h-px bg-gradient-to-r from-blue-200 via-violet-200 to-emerald-200" />

            {HOW_IT_WORKS.map(({ step, icon: Icon, title, description, color, bg, border }) => (
              <div
                key={step}
                className={`relative rounded-3xl p-8 ${bg} border ${border} flex flex-col items-start gap-4 shadow-xs`}
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md`}>
                  <Icon size={22} className="text-white" />
                </div>
                <span className="absolute top-6 right-6 text-5xl font-black text-gray-900/5 select-none">{step}</span>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <div className="inline-flex items-center gap-6 px-8 py-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs text-gray-600 font-semibold">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-500" />
                Verified Traders Only
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-500" />
                Zero Listing Fees
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-500" />
                Instant Direct Messaging
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;