import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardCheck, Package, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { RollLabel } from "@/components/ui/RollLabel";

export default async function HomePage() {
  const user = await getCurrentUser();
  const isLoggedIn = Boolean(user);

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white selection:bg-orange-500/30">
      {/* Top Bar + Main Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-8 text-xs font-bold uppercase tracking-widest text-stone-300 md:flex">
            <a href="#top" className="group py-1 text-orange-400">
              <RollLabel hoverClassName="text-white">Home</RollLabel>
            </a>
            <a href="#about" className="group py-1 text-stone-300">
              <RollLabel>About Us</RollLabel>
            </a>
            <a href="#modules" className="group py-1 text-stone-300">
              <RollLabel>Modules</RollLabel>
            </a>
            <Link
              href={isLoggedIn ? "/sessions" : "/login"}
              className="group py-1 text-stone-300"
            >
              <RollLabel>Schedule</RollLabel>
            </Link>
            <Link
              href={isLoggedIn ? "/profile" : "/login"}
              className="group py-1 text-stone-300"
            >
              <RollLabel>{isLoggedIn ? "Profile" : "Sign In"}</RollLabel>
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              className="group inline-flex items-center rounded-full border border-orange-500/70 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors duration-300 hover:bg-orange-500"
            >
              <RollLabel hoverClassName="text-white">
                {isLoggedIn ? "Dashboard" : "Join Now"}
              </RollLabel>
            </Link>
          </div>
        </div>
      </header>

      {/* Section 1: Dramatic Dark Angled Hero */}
      <section id="top" className="relative overflow-hidden bg-[#0B0B0D] pb-24 pt-16 sm:pb-32 sm:pt-24">
        <div className="absolute inset-0">
          <img
            src="/images/athlete-hero.jpg"
            alt="Campus Sports Arena"
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D] via-[#0B0B0D]/80 to-[#0B0B0D]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-[#0B0B0D]/60" />
        </div>

        <div className="animate-fade-in-up relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
          <div className="relative max-w-xl py-8 sm:py-12">
            {/* Signature Orange Diagonal Accent Lines */}
            <svg
              className="pointer-events-none -left-4 -top-2 mb-2 h-14 w-16 text-orange-500 opacity-90"
              viewBox="0 0 80 70"
              fill="none"
              aria-hidden="true"
            >
              <line x1="8" y1="62" x2="62" y2="8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="22" y1="64" x2="72" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            </svg>

            <h1 className="-mt-10 text-4xl font-black uppercase tracking-tight text-white sm:text-6xl">
              CAMPUSGEAR
            </h1>
            <p className="mt-1.5 text-sm font-bold uppercase tracking-[0.22em] text-orange-400 sm:text-base">
              For University Sports Teams
            </p>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-stone-300">
              Track volleyballs, cricket kits, and practice nets, enforce
              borrow deadlines, inspect gear condition, and confirm team
              attendance in one place.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={isLoggedIn ? "/dashboard" : "/login"}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/40 bg-white/5 px-8 py-2.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur transition hover:border-orange-500 hover:bg-orange-500"
              >
                {isLoggedIn ? "Go to Dashboard" : "Launch Portal"}
              </Link>
              {isLoggedIn ? (
                <Link
                  href="/profile"
                  className="inline-flex min-h-[46px] items-center gap-1.5 px-3 py-2.5 text-xs font-bold uppercase tracking-widest text-stone-300 transition hover:text-orange-400"
                >
                  My Profile
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="inline-flex min-h-[46px] items-center gap-1.5 px-3 py-2.5 text-xs font-bold uppercase tracking-widest text-stone-300 transition hover:text-orange-400"
                >
                  Athlete Sign Up
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Crisp Diagonal White Cut */}
        <div
          className="pointer-events-none absolute -bottom-1 left-0 right-0 h-16 bg-white sm:h-24"
          style={{ clipPath: "polygon(0 100%, 100% 0, 100% 100%)" }}
        />
      </section>

      {/* Section 2: Clean White Editorial Split Section */}
      <section id="about" className="bg-white py-14 text-slate-900 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-8 lg:grid-cols-12">
          {/* Staggered Two-Photo Sports Collage */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="overflow-hidden rounded-xl bg-slate-900 shadow-lg">
              <img
                src="/images/gear/volleyball.jpg"
                alt="University Volleyball Court"
                className="h-72 w-full object-cover transition duration-500 hover:scale-105 sm:h-80"
              />
            </div>
            <div className="mt-8 overflow-hidden rounded-xl bg-slate-900 shadow-lg">
              <img
                src="/images/gear/cricket.jpg"
                alt="University Cricket Kit"
                className="h-72 w-full object-cover transition duration-500 hover:scale-105 sm:h-80"
              />
            </div>
          </div>

          {/* Clean Editorial Copy */}
          <div className="lg:col-span-6">
            <div className="relative">
              <svg
                className="mb-1 h-10 w-12 text-orange-500"
                viewBox="0 0 60 50"
                fill="none"
                aria-hidden="true"
              >
                <line x1="6" y1="44" x2="46" y2="6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <line x1="16" y1="46" x2="54" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
              </svg>
              <h2 className="-mt-7 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">
                About CampusGear
              </h2>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Built For Smarter Campus Athletics
              </p>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-slate-600">
              University teams often lose track of equipment across manual
              paper logbooks and busy chat groups. CampusGear gives coaches,
              captains, student-athletes, and equipment managers one clear
              system for every checkout and return.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Every borrowed item carries a return deadline, automatic overdue
              alerts, and a condition inspection on return, alongside organized
              practice schedules and verified session attendance.
            </p>

            <div className="mt-7">
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 px-7 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-800 transition hover:border-orange-500 hover:bg-orange-500 hover:text-white"
              >
                Explore Platform
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Dark Atmospheric Modules Showcase */}
      <section id="modules" className="relative overflow-hidden bg-[#0B0B0D] py-16 text-white sm:py-24">
        <div className="absolute inset-0">
          <img
            src="/images/campus-hero.jpg"
            alt="Campus Stadium"
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0D] via-[#0B0B0D]/80 to-[#0B0B0D]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
          <div className="max-w-lg">
            <svg
              className="mb-1 h-10 w-12 text-orange-500"
              viewBox="0 0 60 50"
              fill="none"
              aria-hidden="true"
            >
              <line x1="6" y1="44" x2="46" y2="6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <line x1="16" y1="46" x2="54" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            </svg>
            <h2 className="-mt-7 text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
              Core System
            </h2>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
              Everything Your Team Needs
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Equipment Inventory",
                subtitle: "Stock, asset codes & locker locations",
                img: "/images/gear/volleyball.jpg",
                icon: Package,
              },
              {
                title: "Borrows & Condition Checks",
                subtitle: "Due alerts, blocks & damage logs",
                img: "/images/gear/football.jpg",
                icon: ClipboardCheck,
              },
              {
                title: "Schedule & Attendance",
                subtitle: "Sessions, self check-in & verification",
                img: "/images/gear/nets.jpg",
                icon: CalendarDays,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={isLoggedIn ? "/dashboard" : "/login"}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-stone-900 shadow-xl transition hover:-translate-y-1 hover:border-orange-500/60"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/45 to-transparent" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/20 text-orange-400 backdrop-blur">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-base font-bold uppercase tracking-wide text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs text-stone-300">
                      {card.subtitle}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-4 backdrop-blur">
            <div className="flex items-center gap-3 text-sm text-stone-200">
              <ShieldCheck className="h-5 w-5 text-orange-400" />
              <span>
                Role-based dashboards for Captains, Coaches, Players, and
                Equipment Managers.
              </span>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-orange-600"
            >
              Sign In
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Copyright Footer */}
      <footer className="border-t border-white/10 bg-[#080809] py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-stone-400 sm:flex-row sm:px-8">
          <p>&copy; {new Date().getFullYear()} CampusGear. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#about" className="hover:text-white">
              About
            </a>
            <a href="#modules" className="hover:text-white">
              Modules
            </a>
            <Link href="/login" className="hover:text-white">
              Portal Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
