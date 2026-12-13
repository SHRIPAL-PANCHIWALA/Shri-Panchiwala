import React from 'react';
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';

interface NotFoundPageProps {
  onNavigateHome: () => void;
  onOpenWork: () => void;
  onOpenServices: () => void;
  onOpenBlog: () => void;
  onOpenContact: () => void;
}

export function NotFoundPage({
  onNavigateHome,
  onOpenWork,
  onOpenServices,
  onOpenBlog,
  onOpenContact,
}: NotFoundPageProps) {
  return (
    <section className="pt-14 sm:pt-24 pb-24 bg-[#0B0C0F]">
      <div className="mx-auto max-w-[760px] px-5 sm:px-8">
        <div className="rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-12 text-center shadow-[0_24px_65px_rgba(0,0,0,0.5)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7DE917]/35 bg-[#7DE917]/15 text-[#7DE917]">
            <Compass className="h-7 w-7" />
          </div>

          <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#7DE917]">
            404 · Page Not Found
          </p>

          <h1 className="mt-3 font-display text-3xl sm:text-[46px] font-medium leading-[1.1] tracking-[-0.03em] text-white">
            This page isn&apos;t available<span className="text-[#7DE917]">.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-[460px] text-[15px] sm:text-base leading-[1.7] text-[#9CA2AF]">
            The link you followed may be outdated or mistyped. You can head back to the portfolio homepage or jump directly to case studies, design services, or contact.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#7DE917] px-6 py-3 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_30px_rgba(125,233,23,0.28)] transition-colors hover:bg-[#93F334]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Portfolio Home</span>
            </a>

            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault();
                onOpenWork();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#1B1E25] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#7DE917]"
            >
              <span>Browse Case Studies</span>
              <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
            </a>
          </div>

          <nav
            aria-label="Helpful portfolio links"
            className="mt-10 border-t border-white/[0.08] pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-white/65"
          >
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onOpenServices();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              Product &amp; UX Services
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onOpenBlog();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              Read Design Blog
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onOpenContact();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              Start a Project
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
}
