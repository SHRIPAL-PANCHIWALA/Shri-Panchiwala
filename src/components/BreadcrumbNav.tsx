import React from 'react';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

export function BreadcrumbNav({
  items,
  centered = false,
}: {
  items: BreadcrumbItem[];
  centered?: boolean;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-white/55 ${
        centered ? 'justify-center' : ''
      }`}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.label} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-white/30" aria-hidden="true" />
              )}
              {isLast || !item.onClick ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? 'font-semibold text-white' : ''}
                >
                  {item.label}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="transition-colors hover:text-[#FF7A1A] cursor-pointer"
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
