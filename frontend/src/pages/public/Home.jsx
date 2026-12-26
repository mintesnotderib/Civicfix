
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MapPin,
  ShieldCheck,
  Users,
  Wrench,
  Building2,
  MessageSquareText,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const features = [
  {
    icon: ClipboardList,
    title: "Easy Issue Reporting",
    description:
      "Report damaged roads, water problems, waste, streetlights, and other community issues in just a few steps.",
  },
  {
    icon: MapPin,
    title: "Location-Based Reports",
    description:
      "Show exactly where a problem exists using an interactive map, helping teams find and address issues faster.",
  },
  {
    icon: Clock3,
    title: "Track Every Update",
    description:
      "Follow your reports from submission to resolution with clear status updates and progress history.",
  },
  {
    icon: ShieldCheck,
    title: "Accountable Management",
    description:
      "Connect residents, administrators, and field workers through a transparent issue management process.",
  },
];

const steps = [
  {
    number: "01",
    title: "Report an issue",
    description:
      "Describe the community problem, select its location, and upload supporting photos.",
    icon: ClipboardList,
  },
  {
    number: "02",
    title: "Administration reviews",
    description:
      "Administrators review reports, set priorities, and assign the right field workers.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Workers take action",
    description:
      "Field workers handle assigned tasks and share progress with supporting evidence.",
    icon: Wrench,
  },
  {
    number: "04",
    title: "Track the resolution",
    description:
      "Residents follow progress and confirm when reported problems are resolved.",
    icon: CheckCircle2,
  },
];

const services = [
  "Roads and infrastructure",
  "Water supply problems",
  "Electricity issues",
  "Waste management",
  "Drainage problems",
  "Streetlight maintenance",
];

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* Navigation */}
      <header className="relative z-50 border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20">
              <MapPin size={23} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              Civic<span className="text-emerald-600">Fix</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-emerald-600"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 transition hover:text-emerald-600"
            >
              How It Works
            </a>
            <a
              href="#services"
              className="text-sm font-medium text-slate-600 transition hover:text-emerald-600"
            >
              Report Categories
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700"
            >
              Get Started <ArrowUpRight size={17} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <div className="absolute left-0 right-0 top-full border-b border-slate-200 bg-white p-5 shadow-xl md:hidden">
            <nav className="flex flex-col gap-4">
              <a
                href="#features"
                onClick={() => setMenuOpen(false)}
                className="font-medium text-slate-700"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMenuOpen(false)}
                className="font-medium text-slate-700"
              >
                How It Works
              </a>
              <a
                href="#services"
                onClick={() => setMenuOpen(false)}
                className="font-medium text-slate-700"
              >
                Report Categories
              </a>
              <div className="flex gap-3 border-t border-slate-100 pt-4">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-center font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-xl bg-emerald-600 py-3 text-center font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-slate-950">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute -bottom-52 right-0 h-[500px] w-[500px] rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:px-10 lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              A smarter way to improve our communities
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Together, let's build
              <span className="block text-emerald-400">
                better communities.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Every community deserves to be heard. Report local problems,
              connect with city administration, and follow real progress
              toward a cleaner, safer, and better place to live.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-500 px-7 py-4 font-bold text-white shadow-xl shadow-emerald-500/20 transition hover:-translate-y-1 hover:bg-emerald-400"
              >
                Report a Problem <ArrowRight size={19} />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/20 bg-white/5 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Access Your Account
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-400" />
                Easy reporting
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-400" />
                Transparent tracking
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-400" />
                Community focused
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
            <div className="absolute -inset-5 rounded-[2rem] bg-emerald-400/10 blur-2xl" />

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 p-5 shadow-2xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Community Overview
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Report management at a glance
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
                  <Building2 size={23} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center justify-between">
                    <ClipboardList size={20} className="text-emerald-400" />
                    <span className="text-xs text-slate-400">Reports</span>
                  </div>
                  <p className="mt-5 text-2xl font-bold text-white">Submit</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Report local issues
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center justify-between">
                    <Users size={20} className="text-sky-400" />
                    <span className="text-xs text-slate-400">Community</span>
                  </div>
                  <p className="mt-5 text-2xl font-bold text-white">Connect</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Work together
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">
                      Issue resolution journey
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      From reporting to resolution
                    </p>
                  </div>
                  <TrendingUp size={21} className="text-emerald-400" />
                </div>

                <div className="mt-6 space-y-5">
                  {[
                    { label: "Report submitted", width: "100%" },
                    { label: "Administration review", width: "82%" },
                    { label: "Worker assigned", width: "64%" },
                    { label: "Issue resolved", width: "44%" },
                  ].map((item, index) => (
                    <div key={item.label}>
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="text-slate-500">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: item.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                <div className="rounded-xl bg-emerald-400/15 p-2.5 text-emerald-400">
                  <CheckCircle2 size={21} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Every voice matters
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Your report can make a difference.
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -right-3 top-14 hidden rounded-2xl border border-white/10 bg-slate-800 p-4 shadow-xl sm:block lg:-right-7">
              <MapPin size={24} className="text-emerald-400" />
              <p className="mt-2 text-xs font-semibold text-white">
                Location based
              </p>
              <p className="text-[11px] text-slate-400">Issue reporting</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600">
              Why CivicFix
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              A better way to solve community problems
            </h2>
            <p className="mt-5 leading-7 text-slate-500">
              One platform that makes reporting easier, management clearer,
              and progress more transparent.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5"
                >
                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                    <Icon size={25} />
                  </div>
                  <h3 className="mt-6 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="services" className="scroll-mt-20 bg-slate-50 px-5 py-20 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600">
              What can you report?
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Your community. Your voice. Your impact.
            </h2>
            <p className="mt-5 max-w-xl leading-8 text-slate-500">
              From damaged roads to waste management, CivicFix gives residents
              a simple way to bring important local problems to the attention
              of the people responsible for fixing them.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-2 font-bold text-emerald-700 transition hover:gap-4"
            >
              Start reporting <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {services.map((service, index) => (
              <div
                key={service}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={20} />
                </div>
                <span className="text-sm font-semibold text-slate-700">
                  {service}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-20 px-5 py-20 sm:px-8 lg:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600">
              Simple process
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              How CivicFix works
            </h2>
            <p className="mt-5 leading-7 text-slate-500">
              From the moment a resident reports a problem to the moment it is
              resolved, every step has a clear purpose.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative">
                  {index !== steps.length - 1 && (
                    <div className="absolute left-16 top-8 hidden h-px w-[calc(100%-2rem)] border-t border-dashed border-emerald-200 lg:block" />
                  )}

                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20">
                    <Icon size={27} />
                  </div>

                  <p className="mt-7 text-xs font-bold tracking-[0.15em] text-emerald-600">
                    STEP {step.number}
                  </p>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-emerald-700 px-7 py-14 sm:px-12 lg:px-16 lg:py-16">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border-[40px] border-white/5" />
          <div className="absolute -bottom-40 right-1/3 h-72 w-72 rounded-full bg-emerald-500/30 blur-3xl" />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-200">
                Be part of the change
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                Better communities start with one report.
              </h2>
              <p className="mt-5 leading-7 text-emerald-100">
                Join CivicFix and help make your community cleaner, safer,
                and better for everyone.
              </p>
            </div>

            <Link
              to="/register"
              className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-emerald-700 shadow-xl transition hover:-translate-y-1 hover:bg-emerald-50"
            >
              Create Your Account <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 px-5 py-12 text-white sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-2">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600">
                  <MapPin size={22} />
                </div>
                <span className="text-2xl font-extrabold">
                  Civic<span className="text-emerald-400">Fix</span>
                </span>
              </Link>
              <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
                Connecting communities with the people and teams responsible
                for making positive change happen.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-12 gap-y-6 md:justify-end">
              <div>
                <h3 className="font-bold text-white">Explore</h3>
                <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
                  <a href="#features" className="transition hover:text-emerald-400">
                    Features
                  </a>
                  <a href="#how-it-works" className="transition hover:text-emerald-400">
                    How it works
                  </a>
                  <a href="#services" className="transition hover:text-emerald-400">
                    Report categories
                  </a>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-white">Get Started</h3>
                <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
                  <Link to="/login" className="transition hover:text-emerald-400">
                    Sign In
                  </Link>
                  <Link to="/register" className="transition hover:text-emerald-400">
                    Create Account
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
            <p>© {new Date().getFullYear()} CivicFix. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              Built to make communities better
              <MessageSquareText size={14} className="text-emerald-400" />
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Home;
