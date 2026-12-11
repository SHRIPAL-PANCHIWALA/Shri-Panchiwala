import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  ASSETS,
  CORE_SERVICES,
  PROJECTS,
  ProjectItem,
  ServiceDetail,
  ShowcasePreview,
} from '../data/portfolioData';
import {
  ProjectMockupCanvas,
  ShowcaseCardVisual,
} from './MockupVisuals';
import { ResponsiveImage } from './ResponsiveImage';

function ModalShell({
  onClose,
  children,
  maxWidth = 'max-w-[780px]',
}: {
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-2 sm:p-5 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${maxWidth} max-h-[92dvh] overflow-y-auto rounded-[24px] sm:rounded-[28px] border border-white/[0.1] bg-[#14161B] text-white p-5 sm:p-8 shadow-[0_36px_100px_rgba(0,0,0,0.75)]`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#1B1E25] text-white transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

export function ShowcasePreviewModal({
  item,
  onClose,
  onStartProject,
}: {
  item: ShowcasePreview;
  onClose: () => void;
  onStartProject: () => void;
}) {
  return (
    <ModalShell onClose={onClose} maxWidth="max-w-[660px]">
      <div className="pr-10">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#7DE917]">
          {item.category}
        </div>
        <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
          {item.title}
        </h3>
        <p className="mt-1 text-sm text-[#9CA2AF]">{item.subtitle}</p>
      </div>

      <div className="mt-6 h-[250px] rounded-[24px] bg-[#1B1E25] p-2.5 border border-white/[0.08]">
        <ShowcaseCardVisual item={item} />
      </div>

      <p className="mt-5 text-[15px] leading-[1.7] text-[#A1A6B3]">{item.description}</p>

      <div className="mt-5 flex flex-wrap gap-3">
        {item.metrics.map((metric) => (
          <div
            key={metric}
            className="rounded-xl border border-white/[0.08] bg-[#1B1E25] px-4 py-2 text-sm font-semibold text-white"
          >
            {metric}
          </div>
        ))}
      </div>

      <div className="mt-7 flex justify-end border-t border-white/[0.08] pt-5">
        <button
          type="button"
          onClick={() => {
            onClose();
            onStartProject();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#7DE917] py-2 pl-5 pr-2 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
        >
          <span>Request similar interface</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </ModalShell>
  );
}

export function CaseStudyModal({
  project,
  onClose,
  onOpenContact,
}: {
  project: ProjectItem;
  onClose: () => void;
  onOpenContact: (service?: string) => void;
}) {
  return (
    <ModalShell onClose={onClose} maxWidth="max-w-[840px]">
      <div className="pr-10">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#7DE917]">
          <span>{project.client}</span>
          <span className="text-white/30">•</span>
          <span className="text-white/60">{project.quarter}</span>
          <span className="text-white/30">•</span>
          <span className="text-white/60">{project.category}</span>
        </div>
        <h3 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          {project.title} — {project.tagline}
        </h3>
        <p className="mt-2 text-sm text-[#9CA2AF]">Role: {project.role}</p>
      </div>

      <div className="mt-6">
        <ProjectMockupCanvas project={project} />
      </div>

      <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {project.outcomes.map((o) => (
          <div
            key={o.label}
            className="rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-4"
          >
            <div className="font-display text-2xl font-bold text-white tabular-nums">
              {o.value}
            </div>
            <div className="mt-1 text-xs font-medium text-[#9CA2AF]">{o.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-display text-base font-bold text-white">The Challenge</h4>
          <p className="mt-2 text-sm leading-[1.7] text-[#9CA2AF]">{project.challenge}</p>
        </div>
        <div>
          <h4 className="font-display text-base font-bold text-white">The Solution</h4>
          <p className="mt-2 text-sm leading-[1.7] text-[#9CA2AF]">{project.solution}</p>
        </div>
      </div>

      <div className="mt-7 border-t border-white/[0.08] pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-xs font-medium text-white/55">
          Deliverables: <span className="text-white">{project.deliverables.join(' · ')}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenContact(`${project.title}-style Product & Web Design`);
          }}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#7DE917] py-2 pl-5 pr-2 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
        >
          <span>Start a similar project</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </ModalShell>
  );
}

export function AllProjectsModal({
  onClose,
  onSelectProject,
}: {
  onClose: () => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const [filter, setFilter] = useState<'All' | 'Fintech' | 'SaaS' | 'Agency' | 'Mobile'>('All');
  const categories: Array<'All' | 'Fintech' | 'SaaS' | 'Agency' | 'Mobile'> = [
    'All',
    'Fintech',
    'SaaS',
    'Agency',
    'Mobile',
  ];

  const filtered =
    filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <ModalShell onClose={onClose} maxWidth="max-w-[920px]">
      <div className="pr-10">
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
          All Selected Projects<span className="text-[#7DE917]">.</span>
        </h3>
        <p className="mt-1.5 text-sm text-[#9CA2AF]">
          Recent product design, design system, and Webflow engagements across 2024–2025.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                filter === cat
                  ? 'bg-[#7DE917] text-[#0B0C0F]'
                  : 'border border-white/[0.08] bg-[#1B1E25] text-white/65 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((project) => (
          <article
            key={project.id}
            onClick={() => {
              onClose();
              onSelectProject(project);
            }}
            className="group rounded-[24px] border border-white/[0.08] bg-[#1B1E25] p-5 transition-all hover:border-[#7DE917]/50 cursor-pointer"
          >
            <ProjectMockupCanvas project={project} />
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h4 className="font-display text-lg font-bold text-white group-hover:text-[#7DE917] transition-colors">
                  {project.title}
                </h4>
                <div className="text-xs text-[#9CA2AF]">
                  {project.tagline} • {project.quarter}
                </div>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#14161B] text-[#7DE917] shadow-xs transition-transform group-hover:scale-105">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </article>
        ))}
      </div>
    </ModalShell>
  );
}

export function ServicesModal({
  highlightedService,
  onClose,
  onRequestQuote,
  onBrowseAllServices,
}: {
  highlightedService: { category: string; item: ServiceDetail } | null;
  onClose: () => void;
  onRequestQuote: (serviceName: string) => void;
  onBrowseAllServices?: () => void;
}) {
  const resolveServiceId = () => {
    if (!highlightedService) return CORE_SERVICES[0].id;
    const byCategory = CORE_SERVICES.find(
      (s) => s.title.toLowerCase() === highlightedService.category.toLowerCase()
    );
    if (byCategory) return byCategory.id;
    const byDeliverable = CORE_SERVICES.find((s) =>
      s.deliverables.some(
        (d) => d.name.toLowerCase() === highlightedService.item.name.toLowerCase()
      )
    );
    return byDeliverable?.id ?? CORE_SERVICES[0].id;
  };

  const [activeServiceId, setActiveServiceId] = useState(resolveServiceId);

  useEffect(() => {
    setActiveServiceId(resolveServiceId());
  }, [highlightedService]);

  const activeService =
    CORE_SERVICES.find((s) => s.id === activeServiceId) ?? CORE_SERVICES[0];

  return (
    <ModalShell onClose={onClose} maxWidth="max-w-[920px]">
      <div className="pr-11">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#7DE917]/35 bg-[#7DE917]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7DE917]">
          <span>Service {activeService.number}</span>
          <span aria-hidden="true">·</span>
          <span>{activeService.timeline}</span>
        </span>
        <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {activeService.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#9CA2AF]">
          {activeService.description}
        </p>
      </div>

      {/* Responsive service switcher (1-col narrow, 2x2 mobile/tablet, 4-col desktop) */}
      <div className="mt-6 grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {CORE_SERVICES.map((service) => {
          const isSelected = service.id === activeService.id;
          return (
            <button
              key={service.id}
              type="button"
              onClick={() => setActiveServiceId(service.id)}
              className={`flex flex-col items-start justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#7DE917] bg-[#7DE917]/15 text-white shadow-[0_6px_20px_rgba(125,233,23,0.18)]'
                  : 'border-white/[0.08] bg-[#1B1E25] text-white/65 hover:border-white/20 hover:text-white'
              }`}
            >
              <span
                className={`font-mono text-[10px] font-semibold tabular-nums ${
                  isSelected ? 'text-[#7DE917]' : 'text-white/35'
                }`}
              >
                {service.number}
              </span>
              <span className="mt-0.5 font-display text-[12px] sm:text-[13px] font-semibold leading-snug whitespace-nowrap">
                {service.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active service deliverables breakdown */}
      <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.07]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.11em] text-white/45">
              Included capabilities
            </div>
            <div className="mt-0.5 text-xs sm:text-sm font-medium text-white/85">
              Ideal for: {activeService.idealFor}
            </div>
          </div>
          <span className="w-fit rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1 text-[11px] font-medium text-[#7DE917]">
            {activeService.deliverables.length} key deliverables
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeService.deliverables.map((item, idx) => {
            const isHighlighted =
              highlightedService?.item.name.toLowerCase() === item.name.toLowerCase();
            return (
              <div
                key={item.name}
                className={`flex flex-col justify-between rounded-xl bg-[#14161B] p-4 border transition-colors ${
                  isHighlighted
                    ? 'border-[#7DE917] ring-2 ring-[#7DE917]/25'
                    : 'border-white/[0.07] hover:border-white/15'
                } ${idx === activeService.deliverables.length - 1 ? 'md:col-span-2' : ''}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-display text-sm sm:text-[15px] font-bold text-white">
                      {item.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-[#1B1E25] px-2 py-0.5 text-[11px] font-medium text-[#7DE917] tabular-nums">
                      {item.timeline}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9CA2AF]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequestQuote(item.name);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#7DE917] transition-colors cursor-pointer"
                  >
                    <span>Book {item.name.toLowerCase()}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#7DE917]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Responsive bottom action footer */}
      <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
        {onBrowseAllServices ? (
          <button
            type="button"
            onClick={() => {
              onClose();
              onBrowseAllServices();
            }}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1B1E25] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:border-[#7DE917]/50 hover:text-[#7DE917] transition-colors cursor-pointer"
          >
            <span>Browse full services page</span>
            <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={() => {
            onClose();
            onRequestQuote(activeService.title);
          }}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#7DE917] py-2.5 pl-5 pr-2.5 text-sm font-semibold text-[#0B0C0F] shadow-[0_10px_26px_rgba(125,233,23,0.28)] transition-colors hover:bg-[#93F334] cursor-pointer"
        >
          <span>Start {activeService.title}</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </ModalShell>
  );
}

export function AboutModal({
  onClose,
  onOpenContact,
}: {
  onClose: () => void;
  onOpenContact: () => void;
}) {
  const milestones = [
    {
      period: '2022 – Present',
      role: 'Independent Product Designer — Shri Design India',
      note: 'Partnered with startups and product squads on UX research, brand systems, and Webflow builds.',
    },
    {
      period: '2021 – 2022',
      role: 'Product & Brand Designer — Digital Systems Studio',
      note: 'Designed SaaS product flows, mobile onboarding, and modular Figma component libraries.',
    },
  ];

  return (
    <ModalShell onClose={onClose} maxWidth="max-w-[720px]">
      <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center pr-8">
        <ResponsiveImage
          src={ASSETS.johnPortrait}
          alt="Shripal Panchiwala"
          width={80}
          height={80}
          sizes="80px"
          className="h-20 w-20 rounded-2xl object-cover border border-white/[0.12]"
        />
        <div>
          <h3 className="font-display text-2xl font-bold text-white">
            Shripal Panchiwala — Ahmedabad, India
          </h3>
          <p className="mt-1 text-sm text-[#9CA2AF]">
            3+ years designing digital products, brand systems, UX research, and Webflow builds.
          </p>
        </div>
      </div>

      <div className="mt-7 space-y-4">
        <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white/50">
          Experience
        </h4>
        {milestones.map((m) => (
          <div
            key={m.period}
            className="rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-4"
          >
            <div className="text-xs font-semibold text-[#7DE917]">{m.period}</div>
            <div className="mt-1 font-display text-base font-bold text-white">
              {m.role}
            </div>
            <p className="mt-1 text-sm text-[#9CA2AF]">{m.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
        <div className="text-xs text-white/55">
          Core stack: Figma · Webflow · React · Tailwind · Blender 3D
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenContact();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#7DE917] py-2 pl-5 pr-2 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
        >
          <span>Work with me</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </ModalShell>
  );
}



export function ContactModal({
  isOpen,
  initialService,
  onClose,
}: {
  isOpen: boolean;
  initialService?: string;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(initialService || 'Product & Web Design');
  const [subject, setSubject] = useState('');
  const [budget, setBudget] = useState('$10k – $25k');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [challengeInput, setChallengeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialService) {
      setService(initialService);
      setSubject(`Inquiry about ${initialService}`);
    }
  }, [initialService]);

  useEffect(() => {
    if (!isOpen) {
      setSubmitted(false);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email, and a quick note about your project.');
      return;
    }
    if (!consentAccepted) {
      setError('Please confirm consent before submitting.');
      return;
    }
    if (Number(challengeInput.trim()) !== 7) {
      setError('Please enter the verification sum (3 + 4 = 7).');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: name.trim(),
          email: email.trim(),
          phone: '',
          company: '',
          service: service.trim(),
          subject: (subject || `Inquiry: ${service} (${budget})`).trim(),
          message: `[Estimated budget: ${budget}]\n${message.trim()}`,
          consentAccepted: true,
          websiteUrl,
          challengeExpected: 7,
          challengeAnswer: Number(challengeInput.trim()),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || 'Could not submit inquiry. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setError('Network error submitting inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell onClose={onClose} maxWidth="max-w-[600px]">
      {submitted ? (
        <div className="py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#7DE917]/30 bg-[#7DE917]/15 text-[#7DE917]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-2xl font-bold text-white">
            Inquiry Sent to Shripal Panchiwala
          </h3>
          <p className="mt-2 text-sm text-[#9CA2AF] max-w-[380px] mx-auto">
            Thanks, {name}. I&apos;ve received your brief for{' '}
            <span className="font-semibold text-white">{service}</span> and will reply to{' '}
            <span className="font-semibold text-white">{email}</span> within 24 hours.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-7 rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
          >
            Done
          </button>
        </div>
      ) : (
        <>
          <div className="pr-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7DE917]">
              New Project Inquiry
            </span>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Let&apos;s work together!
            </h3>
            <p className="mt-1.5 text-sm text-[#9CA2AF]">
              Share your timeline and goals — or email directly at{' '}
              <span className="font-semibold text-white">modishri6@gmail.com</span>.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#7DE917]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#7DE917]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Service Focus
                </label>
                <input
                  type="text"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#7DE917]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Estimated Budget
                </label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7DE917]"
                >
                  <option className="bg-[#14161B]">$5k – $10k</option>
                  <option className="bg-[#14161B]">$10k – $25k</option>
                  <option className="bg-[#14161B]">$25k – $50k</option>
                  <option className="bg-[#14161B]">$50k+ Retainer</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Project Brief
              </label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about what you're building, target launch date, and key metrics..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#7DE917]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#1B1E25] px-3.5 py-2.5">
              <span className="text-xs font-semibold text-white/90">
                Security check: 3 + 4 = ?
              </span>
              <input
                type="number"
                required
                value={challengeInput}
                onChange={(e) => setChallengeInput(e.target.value)}
                placeholder="7"
                className="w-20 rounded-lg border border-white/[0.12] bg-[#14161B] px-2.5 py-1 text-center text-xs font-semibold text-white outline-none focus:border-[#7DE917]"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-[#9CA2AF] cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#7DE917]"
              />
              <span>
                I consent to Shri Design storing my inquiry solely to reply to my request.
              </span>
            </label>

            {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-2 pl-6 pr-2 text-sm font-semibold text-[#0B0C0F] transition-all hover:bg-[#93F334] hover:scale-[1.02] disabled:opacity-60 cursor-pointer"
              >
                <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </form>
        </>
      )}
    </ModalShell>
  );
}

export function UtilityModal({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  return (
    <ModalShell onClose={onClose} maxWidth="max-w-[560px]">
      <div className="pr-8">
        <h3 className="font-display text-2xl font-bold text-white">{title}</h3>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#9CA2AF]">
          {title === 'Design Style Guide' && (
            <>
              <p>
                Built around an Obsidian Dark foundation (<strong className="text-white">#0B0C0F</strong> canvas,{' '}
                <strong className="text-white">#14161B</strong> elevated cards,{' '}
                <strong className="text-white">#FFFFFF</strong> primary ink) paired with crisp Signal Lime accents (<strong className="text-[#7DE917]">#7DE917</strong>).
              </p>
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[
                  { hex: '#0B0C0F', label: 'Obsidian' },
                  { hex: '#14161B', label: 'Surface' },
                  { hex: '#7DE917', label: 'Signal' },
                  { hex: '#FFFFFF', label: 'Ink' },
                ].map((token) => (
                  <div
                    key={token.hex}
                    className="rounded-xl border border-white/[0.08] bg-[#1B1E25] p-2.5 text-center"
                  >
                    <div
                      className="mx-auto h-7 w-full rounded-lg border border-white/10"
                      style={{ backgroundColor: token.hex }}
                    />
                    <div className="mt-1.5 text-[11px] font-semibold text-white">{token.label}</div>
                    <div className="text-[10px] font-mono text-white/50">{token.hex}</div>
                  </div>
                ))}
              </div>
              <p>
                Headlines use Onest with tight optical tracking; body copy uses Onest &amp;
                DM Sans with tabular numerals for case-study metrics and pricing.
              </p>
            </>
          )}
          {title === 'Release Changelog' && (
            <>
              <p>
                <strong className="text-white">v3.0 Dark System (Q1 2026):</strong> Unified Obsidian Dark &amp; Signal Lime design tokens across all portfolio pages, case studies, blog articles, and admin CMS.
              </p>
              <p>
                <strong className="text-white">v2.4 (Q4 2025):</strong> Added Invstor X
                &amp; Bnkify X case studies and refined case-study storytelling.
              </p>
              <p>
                <strong className="text-white">v2.0 (Q2 2025):</strong> Updated design
                system tokens and multi-client testimonials.
              </p>
            </>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
