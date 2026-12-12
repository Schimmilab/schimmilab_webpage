/*
 * SCHIMMILAB – Home Page
 * Design: Deep Space Lab – Hero with typewriter, asymmetric sections, card grid
 * Sections: Hero, Letzte Experimente, Gedanken & Erkenntnisse, Infrastruktur, Medien
 */

import { useEffect, useState, useRef } from "react";
import { Link } from "wouter";
import { ArrowRight, FlaskConical, Brain, Server, Video, ChevronRight, Terminal, Cpu, GitBranch, Layers, Play, Settings, Building2, Wrench, Microscope } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { experiments as allExperiments } from "@/data/experiments";
import { thoughts as allThoughts } from "@/data/thoughts";

// Typewriter hook
function useTypewriter(text: string, speed = 60, startDelay = 500) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const start = () => {
      timeout = setTimeout(() => {
        const interval = setInterval(() => {
          if (i < text.length) {
            setDisplayed(text.slice(0, ++i));
          } else {
            clearInterval(interval);
            setDone(true);
          }
        }, speed);
        return () => clearInterval(interval);
      }, startDelay);
    };

    start();
    return () => clearTimeout(timeout);
  }, [text, speed, startDelay]);

  return { displayed, done };
}

// Intersection observer hook for scroll animations
function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

// Latest experiments – use first 3 from shared data
const latestExperiments = allExperiments.slice(0, 3);

// Latest thoughts – first 2 from Anytype-synced data
const latestThoughts = allThoughts.slice(0, 2);

// Infrastructure highlights
const infraHighlights = [
  { icon: Layers, label: "Docker Compose", desc: "Multi-Service Setups" },
  { icon: GitBranch, label: "GitHub Actions", desc: "CI/CD Pipelines" },
  { icon: Server, label: "Hetzner Cloud", desc: "Self-Hosted Infrastructure" },
  { icon: Cpu, label: "Jenkins", desc: "Build Automation" },
];

export default function Home() {
  const { displayed: heroText, done: heroDone } = useTypewriter(
    "Experimente zwischen Code, KI und Erkenntnis.",
    45,
    800
  );
  const experimentsSection = useInView();
  const thoughtsSection = useInView();
  const infraSection = useInView();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-lab-cyan focus:text-background focus:font-semibold"
      >
        Zum Hauptinhalt springen
      </a>
      <Navigation />

      <title>Schimmilab – Experimente zwischen Code, KI und Erkenntnis</title>
      <meta name="description" content="Schimmilab ist ein offenes Labor für DevOps, KI, Self-Hosting, Bastelprojekte und Bewusstseins-Experimente. Dokumentierte Neugier von Schimmi." />

      {/* ─── MAIN CONTENT ─── */}
      <main id="main-content">

      {/* ─── HERO ─── */}
      <section
        className="relative min-h-svh flex items-center overflow-hidden"
        style={{
          backgroundImage: `url(/bg/hero-bg.webp)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-background/75" />
        {/* Hex pattern overlay */}
        <div className="absolute inset-0 hex-pattern opacity-30" />
        {/* Gradient fade to bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background to-transparent" />

        <div className="relative z-10 container pt-24 pb-16">
          <div className="max-w-4xl">
            {/* Pre-title annotation */}
            <div
              className="flex items-center gap-3 mb-6 animate-slide-up"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <span className="text-lab-cyan text-sm">$</span>
              <span className="text-muted-foreground text-sm">init schimmilab --mode=public</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_color-mix(in_oklab,var(--lab-signal)_80%,transparent)] animate-pulse ml-2" />
            </div>

            {/* Main headline */}
            <h1
              className="text-5xl md:text-7xl lg:text-8xl font-bold leading-[0.95] tracking-tight mb-6 animate-slide-up-delay-1"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <span className="block text-foreground">Schimmi</span>
              <span className="block text-lab-cyan">Lab</span>
            </h1>

            {/* Typewriter subtitle */}
            <p
              className="text-xl md:text-2xl text-muted-foreground mb-8 min-h-[2rem] animate-slide-up-delay-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {heroText}
              {!heroDone && (
                <span className="inline-block w-0.5 h-6 bg-lab-cyan ml-1 animate-pulse align-middle" />
              )}
            </p>

            {/* Description */}
            <p
              className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed mb-10 animate-slide-up-delay-3"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Ein offenes Labor für DevOps, KI, Self-Hosting und Bastelprojekte.
              Kein Marketing. Kein Influencer. Nur dokumentierte Neugier.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 animate-slide-up-delay-4">
              <Link
                href="/experimente/"
                className="flex items-center gap-2 px-6 py-3 bg-lab-cyan text-background font-semibold text-sm hover:bg-lab-cyan/90 transition duration-200 hover:shadow-[0_0_20px_color-mix(in_oklab,var(--lab-cyan)_40%,transparent)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <FlaskConical className="w-4 h-4" />
                Experimente erkunden
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/infrastruktur/"
                className="flex items-center gap-2 px-6 py-3 border border-lab-cyan/40 text-lab-cyan text-sm font-semibold hover:bg-lab-cyan/10 transition duration-200"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <Server className="w-4 h-4" />
                Infrastruktur
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="w-px h-12 bg-gradient-to-b from-lab-cyan/60 to-transparent animate-pulse" />
          <div className="w-1.5 h-1.5 rounded-full bg-lab-cyan/60" />
        </div>
      </section>

      {/* ─── IDENTITY STRIP ─── */}
      <section className="border-y border-border bg-card/30 py-6 overflow-hidden">
        <div className="container">
          <div className="flex flex-wrap items-center gap-6 md:gap-10 text-xs text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
            {[
              { label: "DevOps-Stratege", icon: Settings },
              { label: "Self-Hosting Architekt", icon: Building2 },
              { label: "KI-Explorer", icon: Brain },
              { label: "Bastler", icon: Wrench },
              { label: "Systemdenker", icon: Microscope },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <item.icon className="h-3.5 w-3.5 text-lab-cyan" aria-hidden="true" />
                <span className="uppercase tracking-widest">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── LETZTE EXPERIMENTE ─── */}
      <section className="py-20 md:py-28">
        <div
          ref={experimentsSection.ref}
          className={`container transition duration-700 ${experimentsSection.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          {/* Section header */}
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-xs text-lab-cyan uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
                // 01 — Letzte Experimente
              </p>
              <h2 className="text-3xl md:text-4xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                Im Labor passiert
                <br />
                <span className="text-lab-cyan">gerade Folgendes</span>
              </h2>
            </div>
            <Link
              href="/experimente/"
              className="hidden md:flex items-center gap-2 text-sm text-muted-foreground hover:text-lab-cyan transition-colors"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Alle Experimente
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Experiment cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {latestExperiments.map((exp, i) => (
              <Link
                key={exp.id}
                href={`/experimente/${exp.id}/`}
                className="group relative border border-border bg-card hover:border-lab-cyan/50 transition duration-300 hover:shadow-[0_0_25px_color-mix(in_oklab,var(--lab-cyan)_12%,transparent)] hover:-translate-y-1 p-6 flex flex-col gap-4 cursor-pointer"
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                {/* Card header */}
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs text-muted-foreground"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {exp.date}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border ${
                      exp.statusColor.includes("emerald")
                        ? "text-emerald-400 border-emerald-400/30 bg-emerald-400/5"
                        : exp.statusColor.includes("amber")
                          ? "text-amber-400 border-amber-400/30 bg-amber-400/5"
                          : exp.statusColor.includes("cyan")
                            ? "text-cyan-400 border-cyan-400/30 bg-cyan-400/5"
                            : "text-gray-400 border-gray-400/30 bg-gray-400/5"
                    }`}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {exp.statusLabel}
                  </span>
                </div>

                {/* Category */}
                <p className="text-xs text-lab-cyan uppercase tracking-wider" style={{ fontFamily: "var(--font-mono)" }}>
                  {exp.category}
                </p>

                {/* Title */}
                <h3
                  className="text-lg font-semibold text-foreground group-hover:text-lab-cyan transition-colors leading-snug"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {exp.title}
                </h3>

                {/* Excerpt */}
                <p className="text-sm text-muted-foreground leading-relaxed flex-1" style={{ fontFamily: "var(--font-body)" }}>
                  {exp.excerpt}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {exp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 bg-secondary text-muted-foreground"
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Mehr lesen link */}
                <div className="flex items-center gap-1 text-xs text-lab-cyan opacity-0 group-hover:opacity-100 transition-opacity" style={{ fontFamily: "var(--font-mono)" }}>
                  <span>Mehr lesen</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 md:hidden">
            <Link
              href="/experimente/"
              className="flex items-center gap-2 text-sm text-lab-cyan"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Alle Experimente
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── GEDANKEN & INFRASTRUKTUR (2-column) ─── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

            {/* Gedanken */}
            <div
              ref={thoughtsSection.ref}
              className={`transition duration-700 ${thoughtsSection.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
            >
              <p className="text-xs text-lab-amber uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
                // 02 — Gedanken & Erkenntnisse
              </p>
              <h2 className="text-2xl md:text-3xl font-bold mb-8" style={{ fontFamily: "var(--font-display)" }}>
                Wenn Technik auf
                <br />
                <span className="text-lab-amber">Bewusstsein trifft</span>
              </h2>

              <div className="space-y-4">
                {latestThoughts.map((thought) => (
                  <Link
                    key={thought.id}
                    href={`/gedankenraum/${thought.id}/`}
                    className="group border border-border bg-card hover:border-lab-amber/40 transition duration-300 p-5 flex gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-xs text-lab-amber" style={{ fontFamily: "var(--font-mono)" }}>
                          {thought.tags[0] || "Gedanke"}
                        </span>
                        <span className="text-xs text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                          {thought.date}
                        </span>
                      </div>
                      <h3
                        className="font-semibold text-foreground group-hover:text-lab-amber transition-colors mb-2"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {thought.title}
                      </h3>
                      <p className="text-sm text-muted-foreground" style={{ fontFamily: "var(--font-body)" }}>
                        {thought.excerpt}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-lab-amber transition-colors flex-shrink-0 mt-1" />
                  </Link>
                ))}
              </div>

              <Link
                href="/gedankenraum/"
                className="mt-6 flex items-center gap-2 text-sm text-lab-amber hover:text-lab-amber/80 transition-colors"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Alle Gedanken
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Infrastruktur */}
            <div
              ref={infraSection.ref}
              className={`transition duration-700 delay-200 ${infraSection.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
            >
              <p className="text-xs text-lab-cyan uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
                // 03 — Infrastruktur
              </p>
              <h2 className="text-2xl md:text-3xl font-bold mb-8" style={{ fontFamily: "var(--font-display)" }}>
                Viele reden.
                <br />
                <span className="text-lab-cyan">Ich dokumentiere.</span>
              </h2>

              {/* Infra image */}
              <div
                className="relative h-48 mb-6 overflow-hidden border border-border"
                style={{
                  backgroundImage: `url(/bg/infra-bg.webp)`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="absolute inset-0 bg-background/60" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <Terminal className="w-8 h-8 text-lab-cyan mx-auto mb-2" />
                    <p className="text-sm text-lab-cyan" style={{ fontFamily: "var(--font-mono)" }}>
                      $ docker ps --all
                    </p>
                  </div>
                </div>
              </div>

              {/* Infra highlights grid */}
              <div className="grid grid-cols-2 gap-3">
                {infraHighlights.map((item) => (
                  <div
                    key={item.label}
                    className="border border-border bg-card p-4 flex items-start gap-3 hover:border-lab-cyan/40 transition-colors"
                  >
                    <item.icon className="w-4 h-4 text-lab-cyan flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground" style={{ fontFamily: "var(--font-display)" }}>
                        {item.label}
                      </p>
                      <p className="text-xs text-muted-foreground" style={{ fontFamily: "var(--font-body)" }}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/infrastruktur/"
                className="mt-6 flex items-center gap-2 text-sm text-lab-cyan hover:text-lab-cyan/80 transition-colors"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Architektur erkunden
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── MEDIEN TEASER ─── */}
      <section className="py-20 md:py-28 border-t border-border">
        <div className="container">
          <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-center">
            {/* Bild — das echte Video-Standbild, kein Platzhalter mehr.
                Lokal gehostet, deshalb kein Drittanbieter-Request beim Seitenaufruf. */}
            <Link
              href="/medien/"
              className="group w-full md:w-1/2 aspect-video md:aspect-auto md:h-80 relative overflow-hidden border border-border flex-shrink-0 block"
            >
              <img
                src="/medien/schimmilab-pilot-vorstellung.webp"
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 bg-background/35 transition-colors group-hover:bg-background/20" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-lab-cyan/60 bg-background/70 backdrop-blur-sm transition group-hover:scale-110 group-hover:border-lab-cyan">
                  <Play className="ml-0.5 h-5 w-5 text-lab-cyan" fill="currentColor" />
                </span>
              </span>
              <span
                className="absolute bottom-3 left-3 text-xs uppercase tracking-widest px-3 py-1.5 border border-lab-cyan/40 text-lab-cyan bg-background/70"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                // Kanal ist live
              </span>
            </Link>

            {/* Text */}
            <div>
              <p className="text-xs text-lab-cyan uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
                // 04 — Medien
              </p>
              <h2 className="text-2xl md:text-3xl font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>
                Schimmilab als
                <br />
                <span className="text-lab-cyan">technische Schwester</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6" style={{ fontFamily: "var(--font-body)" }}>
                Der YouTube-Kanal ist online. Jeden Sonntag um 19:30 kommt eine Folge —
                ein Thema, sauber erklärt, und die Stelle, an der es geklemmt hat.
                Wo Arcanara philosophisch wird, wird Schimmilab technisch.
              </p>
              <Link
                href="/medien/"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-lab-cyan/40 text-lab-cyan text-sm hover:bg-lab-cyan/10 transition duration-200"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <Video className="w-4 h-4" />
                Medien ansehen
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ABOUT STRIP ─── */}
      <section className="py-16 border-t border-border bg-card/20">
        <div className="container">
          <div className="max-w-3xl">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-4" style={{ fontFamily: "var(--font-mono)" }}>
              // Was ist Schimmilab?
            </p>
            <blockquote
              className="text-xl md:text-2xl font-medium text-foreground leading-relaxed border-l-2 border-lab-cyan pl-6"
              style={{ fontFamily: "var(--font-display)" }}
            >
              "Schimmilab ist mein öffentliches Experimentierfeld. Technik + KI + Basteln + Erkenntnisarbeit.
              Nicht Marketing. Nicht Influencer. Sondern{" "}
              <span className="text-lab-cyan">dokumentierte Neugier</span>."
            </blockquote>
            <p className="mt-4 text-sm text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
              — Schimmi, Senior Embedded DevOps Specialist
            </p>
          </div>
        </div>
      </section>

      </main>

      <Footer />
    </div>
  );
}
