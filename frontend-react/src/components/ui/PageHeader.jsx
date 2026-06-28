import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({
  title,
  description,
  breadcrumbs = [],
  date,
  actions,
}) {
  return (
    <div className="relative mb-6 sm:mb-8 animate-fade-up">
      <div
        className="absolute -top-8 -left-8 w-[480px] h-[200px] page-header-spotlight pointer-events-none rounded-full"
        aria-hidden="true"
      />

      <div className="relative">
        {breadcrumbs.length > 0 && (
          <nav
            className="flex items-center gap-1.5 text-[13px] mb-3 sm:mb-4 animate-fade-down"
            style={{ color: 'var(--sf-text-muted)' }}
            aria-label="Breadcrumb"
          >
            {breadcrumbs.map((crumb, i) => (
              <React.Fragment key={crumb.label}>
                {i > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-40" />}
                {crumb.to ? (
                  <Link
                    to={crumb.to}
                    className="hover:opacity-80 transition-opacity px-1.5 py-0.5 rounded-md"
                    style={{ color: 'var(--sf-text-muted)' }}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className="px-1.5 py-0.5 rounded-md font-medium"
                    style={{ color: i === breadcrumbs.length - 1 ? 'var(--sf-text-primary)' : 'var(--sf-text-muted)' }}
                  >
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
          <div>
            <h1 className="page-heading animate-fade-down">{title}</h1>
            {description && (
              <p className="page-subheading max-w-2xl animate-fade-down stagger-1">{description}</p>
            )}
            {date && (
              <p
                className="text-[13px] mt-2 font-medium animate-fade-down stagger-2"
                style={{ color: 'var(--sf-text-muted)' }}
              >{date}</p>
            )}
          </div>
          {actions && (
            <div className="flex items-center gap-3 shrink-0 animate-fade-down stagger-2">{actions}</div>
          )}
        </div>
      </div>
    </div>
  );
}
