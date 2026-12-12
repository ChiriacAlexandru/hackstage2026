import type { ReactNode } from 'react'

/** Antet de pagină publică pe fundal Dark Plum. */
export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <section className="container-page pb-8 pt-10 lg:pb-12 lg:pt-16">
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>}
      <h1 className="mt-2 max-w-3xl text-[32px] font-bold leading-[1.2] lg:text-[44px]">{title}</h1>
      {description && <p className="mt-4 max-w-2xl text-[17px] text-ondark-muted">{description}</p>}
      {children}
    </section>
  )
}
