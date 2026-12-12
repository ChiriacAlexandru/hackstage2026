import { Briefcase, Camera, Gamepad2, Music2, PlaySquare, Users, type LucideProps } from 'lucide-react'
import type { Platform } from '../../types'
import { PLATFORM_LABELS } from '../../lib/labels'

// Lucide nu mai include logo-uri de brand; folosim iconuri generice + eticheta text.
const ICONS = { instagram: Camera, tiktok: Music2, youtube: PlaySquare, facebook: Users, linkedin: Briefcase, twitch: Gamepad2 } as const

export function PlatformIcon({ platform, ...props }: { platform: Platform } & LucideProps) {
  const Icon = ICONS[platform]
  return <Icon strokeWidth={1.75} aria-hidden {...props} />
}

export function PlatformList({ platforms }: { platforms: Platform[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Platforme">
      {platforms.map((p) => (
        <li key={p} className="inline-flex items-center gap-1 rounded-full bg-surface-soft px-2 py-1 text-caption font-medium text-onlight">
          <PlatformIcon platform={p} className="h-3.5 w-3.5" />
          {PLATFORM_LABELS[p]}
        </li>
      ))}
    </ul>
  )
}
