"use client";

import Link from "next/link";
import Image from "next/image";
import { exams } from "@/data/examData";

const features = [
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "Live Proctoring",
    description: "Anti-cheat detection and tab-switch alerts.",
    image: "/offsec_oscp_badge.png",
  },
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: "Hands-on Labs",
    description: "Real-world targets in isolated environments.",
    image: "/cyber_lab_environment.png",
  },
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "Instant Scoring",
    description: "Automated flag verification & breakdown.",
    image: "/soc_analyst_command.png",
  },
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: "Analytics",
    description: "Track performance and skill progression.",
    image: "/offsec_hero_labs.png",
  },
];

const trainingPreviews = [
  { title: "SOC Analyst Path", meta: "12 hands-on labs", level: "Intermediate", description: "Investigate alerts, inspect logs, and contain a simulated incident.", image: "/soc_analyst_command.png", progress: "68% complete" },
  { title: "Web Defense Lab", meta: "OWASP Top 10", level: "Beginner", description: "Find, validate, and remediate vulnerabilities in a realistic web app.", image: "/cyber_lab_environment.png", progress: "New this week" },
  { title: "Practical Certification", meta: "Timed assessment", level: "Advanced", description: "Prove your skills with guided scenarios and immediate scoring.", image: "/offsec_hero_labs.png", progress: "3 exam slots open" },
];

const certifications = [
  {
    code: "SOC-200",
    name: "SOC Analyst",
    description: "Defensive security operations and incident response.",
    borderColor: "border-green-500/30",
    image: "/soc_analyst_command.png",
  },
  {
    code: "WEB-300",
    name: "Web Expert",
    description: "Advanced web application exploitation techniques.",
    borderColor: "border-red-500/30",
    image: "/cyber_lab_environment.png",
  },
  {
    code: "PEN-200",
    name: "Penetration Tester",
    description: "Industry-standard ethical hacking methodologies.",
    borderColor: "border-purple-500/30",
    image: "/offsec_oscp_badge.png",
  },
  {
    code: "EXP-301",
    name: "Exploit Developer",
    description: "Binary exploitation and custom exploit development.",
    borderColor: "border-yellow-500/30",
    image: "/offsec_hero_labs.png",
  },
  {
    code: "PEN-300",
    name: "Advanced Evasion",
    description: "Advanced evasion techniques and bypass defenses.",
    borderColor: "border-cyan-500/30",
    image: "/cyber_lab_environment.png",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-cyber-dark text-cyber-text">
      {/* Header */}
      <header className="sticky top-0 z-50 h-16 border-b border-cyber-border bg-cyber-darker/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/30">
              <span className="text-cyber-purple font-bold text-xs">VH</span>
            </div>
            <span className="text-base font-bold tracking-tight">
              Vuln<span className="text-cyber-purple">Hat</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#certifications" className="text-cyber-muted hover:text-cyber-text transition-colors">Certifications</a>
            <a href="#exams" className="text-cyber-muted hover:text-cyber-text transition-colors">Exams</a>
            <a href="#features" className="text-cyber-muted hover:text-cyber-text transition-colors">Features</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg text-xs font-semibold text-cyber-text border border-cyber-border hover:bg-cyber-surface transition-all"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-cyber-purple hover:bg-cyber-purple/90 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[580px] overflow-hidden border-b border-cyber-border sm:min-h-[640px]">
        <Image
          src="/vulnhat-cyber-arena-hero.png"
          alt="Original red and blue guardian mecha protecting a connected-world cyber core"
          fill
          priority
          sizes="100vw"
          className="object-cover object-top brightness-110 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-cyber-dark/10 via-transparent to-cyber-dark/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(13,15,14,0.92)_0%,rgba(13,15,14,0.74)_34%,rgba(13,15,14,0.08)_68%,rgba(13,15,14,0)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-cyber-dark/80 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[580px] max-w-4xl items-center justify-center px-5 py-20 text-center sm:min-h-[640px] sm:px-6">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-cyber-purple">
              VulnHat cyber range
            </p>
            <h1 className="text-4xl font-bold tracking-tight leading-[1.05] text-cyber-text sm:text-5xl lg:text-[3.6rem]">
              Build security skills that work in the real world.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-cyber-muted sm:text-lg">
              Practice offense and defense inside guided labs, then prove what you know with practical assessments.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center rounded-lg bg-cyber-purple px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-cyber-purple/90 sm:w-auto"
              >
                Start training
              </Link>
              <a
                href="#exams"
                className="inline-flex w-full items-center justify-center rounded-lg border border-cyber-border bg-cyber-dark/60 px-6 py-3 text-sm font-semibold text-cyber-text backdrop-blur-sm transition-all hover:border-cyber-text/40 hover:bg-cyber-surface/80 sm:w-auto"
              >
                Explore exams
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-cyber-border pt-7 pb-8 md:pt-8 md:pb-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-cyber-purple mb-2">Featured learning</p>
              <h2 className="text-2xl md:text-3xl font-bold">Build skills in realistic environments</h2>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {trainingPreviews.map((preview) => (
              <div key={preview.title} className="group overflow-hidden rounded-xl border border-cyber-border bg-cyber-surface/60 shadow-sm transition-all hover:-translate-y-1 hover:border-cyber-purple/50 hover:shadow-lg">
                <div className="relative h-44 overflow-hidden">
                  <Image src={preview.image} alt={preview.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-cyber-dark/90 to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full border border-cyber-purple/40 bg-cyber-dark/75 px-2.5 py-1 text-[10px] font-semibold text-cyber-purple backdrop-blur">{preview.meta}</span>
                  <span className="absolute right-3 top-3 rounded-full bg-cyber-dark/80 px-2.5 py-1 text-[10px] font-medium text-cyber-text backdrop-blur">{preview.level}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-cyber-text">{preview.title}</h3>
                  <p className="mt-2 min-h-10 text-xs leading-relaxed text-cyber-muted">{preview.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-cyber-border pt-3 text-xs">
                    <span className="text-cyber-purple">{preview.progress}</span>
                    <Link href="/login" className="font-semibold text-cyber-text hover:text-cyber-purple">Explore →</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section id="certifications" className="py-8 md:py-10 border-b border-cyber-border">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Certifications</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.map((cert) => (
              <div
                key={cert.code}
                className={`p-6 rounded-xl border ${cert.borderColor} bg-cyber-surface/40 hover:border-cyber-purple/50 transition-all flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-xl font-bold text-cyber-text">{cert.code}</div>
                      <div className="text-sm font-semibold text-cyber-purple">{cert.name}</div>
                    </div>
                    <div className="w-12 h-12 relative rounded-lg border border-cyber-border overflow-hidden shrink-0">
                      <Image src={cert.image} alt={cert.name} fill className="object-cover" />
                    </div>
                  </div>
                  <p className="text-xs text-cyber-muted leading-relaxed">{cert.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Practical Exams */}
      <section id="exams" className="py-8 md:py-10 border-b border-cyber-border bg-cyber-surface/20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Practical Exams</h2>

          <div className="grid gap-4">
            {exams.map((exam) => (
              <Link key={exam.id} href="/login" className="block group">
                <div className="p-6 rounded-xl border border-cyber-border bg-cyber-surface/50 hover:border-cyber-purple/40 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div>
                    <h3 className="text-base font-bold group-hover:text-cyber-purple transition-colors mb-1">
                      {exam.title}
                    </h3>
                    <p className="text-xs text-cyber-muted max-w-2xl">{exam.description}</p>
                  </div>

                  <div className="flex items-center gap-6 text-xs text-cyber-muted font-mono whitespace-nowrap">
                    <span>{exam.totalQuestions} Questions</span>
                    <span>{Math.floor(exam.duration / 60)} hrs</span>
                    <span className="text-cyber-purple font-semibold">Pass: {exam.passingScore}%</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-8 md:py-10 border-b border-cyber-border">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Platform Features</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="p-6 rounded-xl border border-cyber-border bg-cyber-surface/40 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-cyber-purple/10 flex items-center justify-center border border-cyber-purple/20 text-cyber-purple mb-4">
                    {f.icon}
                  </div>
                  <h3 className="text-sm font-bold mb-1">{f.title}</h3>
                  <p className="text-xs text-cyber-muted mb-4">{f.description}</p>
                </div>
                <div className="relative h-24 w-full rounded-lg overflow-hidden border border-cyber-border">
                  <Image src={f.image} alt={f.title} fill className="object-cover" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-cyber-border bg-cyber-darker py-8 text-xs text-cyber-muted">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-cyber-text">VulnHat Security</span>
            <span>&copy; 2026</span>
          </div>
          <div className="flex gap-6">
            <a href="#certifications" className="hover:text-cyber-text">Certifications</a>
            <a href="#exams" className="hover:text-cyber-text">Exams</a>
            <a href="#features" className="hover:text-cyber-text">Features</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
