import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ERP_INVARIANTS_REGISTRY, ErpInvariant, SITE_SETTINGS } from '../data/registry';
import { buildWhatsAppUrl } from '../utils/engine';

interface ErpInvariantsSectionProps {
  onNavigate: (path: string) => void;
}

export const ErpInvariantsSection: React.FC<ErpInvariantsSectionProps> = ({ onNavigate }) => {
  const [activeId, setActiveId] = useState<string>(ERP_INVARIANTS_REGISTRY[0].id);

  const activeInvariant: ErpInvariant =
    ERP_INVARIANTS_REGISTRY.find((inv) => inv.id === activeId) || ERP_INVARIANTS_REGISTRY[0];

  return (
    <section
      id="engineering-prime"
      aria-label="SK ERP Invariants and Engineering Prime"
      className="py-14 sm:py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0B0E14]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-600 dark:text-cyan-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>SK ERP INVARIANTS</span>
              <span aria-hidden="true">·</span>
              <span>ENGINEERING PRIME</span>
            </div>

            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Non-Negotiable Engineering Invariants Built Into Every System.
            </h2>

            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Most software breaks when concurrent checkouts, unstable mobile networks, or manual
              ledger edits hit production. At SK Developers, Muhammad Salman Khalid enforces six
              database and infrastructure invariants across SKOS Cloud, GECIM, DriveNow, OneShopInt,
              and SK Restaurant Cloud.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/solutions')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-cyan-400 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Configure Your Architecture</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-500" />
            </button>
          </div>
        </div>

        {/* Interactive 6-Invariant Split Workbench */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left 5 Columns: Invariant Selector List (Mobile 2-col grid / Desktop vertical stack) */}
          <div
            role="tablist"
            aria-label="SK ERP Engineering Invariants"
            className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5"
          >
            {ERP_INVARIANTS_REGISTRY.map((inv) => {
              const isSelected = inv.id === activeInvariant.id;
              return (
                <button
                  key={inv.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(inv.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-white dark:bg-[#0D1117] border-cyan-500/70 shadow-xs'
                      : 'bg-white/60 dark:bg-[#0D1117]/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span
                        className={
                          isSelected
                            ? 'text-cyan-600 dark:text-cyan-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {inv.code}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        {inv.shortLabel}
                      </span>
                    </div>

                    <div className="mt-1 font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {inv.title}
                    </div>
                  </div>

                  <span
                    className={`mt-1 text-xs font-mono shrink-0 ${
                      isSelected ? 'text-cyan-500' : 'text-slate-400'
                    }`}
                  >
                    →
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right 7 Columns: Active Invariant Architecture Specification & Code Proof */}
          <div
            role="tabpanel"
            aria-label={activeInvariant.title}
            className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1117] p-5 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-600 dark:text-cyan-400">
                  <span>{activeInvariant.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>ARCHITECTURAL GUARANTEE</span>
                </div>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Enforced at DB &amp; Runtime
                </div>
              </div>

              <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {activeInvariant.title}
              </h3>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border border-amber-500/25 bg-amber-500/5">
                  <div className="flex items-center gap-1.5 text-xs font-mono text-amber-600 dark:text-amber-400">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>FAILURE MODE PREVENTED</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeInvariant.failurePrevented}
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-cyan-500/25 bg-cyan-500/5">
                  <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-700 dark:text-cyan-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>ENGINEERING MECHANISM</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeInvariant.engineeringMechanism}
                  </p>
                </div>
              </div>

              {/* Code & Schema Proof Block */}
              <div className="mt-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
                <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-1.5 truncate">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{activeInvariant.codeProofLabel}</span>
                  </span>
                  <span className="text-cyan-400 shrink-0">{activeInvariant.code}</span>
                </div>
                <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed text-slate-200">
                  <code>{activeInvariant.codeProof}</code>
                </pre>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span>Applied Across: </span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {activeInvariant.appliedAcross.join(' · ')}
                </span>
              </div>

              <a
                href={buildWhatsAppUrl({
                  subject: `ERP Invariant Inquiry (${activeInvariant.code}: ${activeInvariant.shortLabel})`,
                  pagePath: '/#engineering-prime',
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Apply {activeInvariant.code} to Your System</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Engineering Prime Founder Conversion Strip */}
        <div className="mt-8 rounded-xl border border-cyan-500/30 bg-white dark:bg-[#0D1117] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
              READY TO BUILD YOUR NEXT FLAGSHIP SYSTEM · DIRECT ARCHITECT ACCESS
            </div>
            <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Partner Directly With Muhammad Salman Khalid &amp; SK Developers.
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Whether you are launching a FinTech hybrid ledger, a regional inDrive-scale mobility
              app, a Shopify+Amazon unified commerce platform, or an enterprise ERP on PostgreSQL—you
              work directly with a 15+ year Principal Architect.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Start Architectural Scope</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={buildWhatsAppUrl({
                subject: 'Engineering Prime — New Flagship Project Discussion',
                pagePath: '/#engineering-prime',
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:border-cyan-400 rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4 text-cyan-500" />
              <span>WhatsApp {SITE_SETTINGS.contact.whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
