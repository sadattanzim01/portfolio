import type { ReactNode } from 'react';

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-start rounded-card border border-dashed border-line px-6 py-12 sm:px-10">
      <div className="grid size-12 place-items-center rounded-full bg-accent-soft text-accent">{icon}</div>
      <h2 className="mt-5 text-lg font-semibold tracking-tight">{title}</h2>
      {children && <div className="mt-2 max-w-md text-sm leading-relaxed text-muted">{children}</div>}
    </div>
  );
}
