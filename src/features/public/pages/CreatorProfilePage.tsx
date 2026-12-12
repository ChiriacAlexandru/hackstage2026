import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useDemoStore } from '@/core/demoStore'
import { useSession } from '@/core/session'
import { brandApi } from '@/features/brand/api/client'
import {
  ArrowLeft, BadgeCheck, Ban, Clock, Coins, Handshake, Info, Languages, MapPin, MessageCircle, ShieldCheck, Star, UserCheck, Wand2,
} from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useAsync } from '../shared/hooks/useAsync'
import { ApiError, getCompatibility, getCreatorByUsername, getSimilarCreators } from '../api'
import type { Creator } from '../shared/types'
import { CATEGORY_LABELS, COLLABORATION_LABELS, PLATFORM_LABELS, PRODUCT_CATEGORY_LABELS } from '../shared/lib/labels'
import { formatCompact, formatNumber, formatPercent, formatPrice, totalFollowers, weightedEngagement } from '../shared/lib/format'
import { Badge, ButtonLink, Button, Card, DemoBadge, EmptyState, ErrorState, Modal, Textarea } from '../shared/components/ui'
import {
  CompatibilityBreakdown, CreatorCard, CreatorGrid, CreatorPhoto, DistributionBars, PlatformIcon, StatItem,
} from '../shared/components/creator'
import { MESSAGE_COST_CREDITS } from '@/config/app'
import NotFoundPage from './NotFoundPage'

const MIN_POSTS = 50

function ProfileSkeleton() {
  return (
    <div className="container-page py-10" aria-busy="true" aria-label="Se încarcă profilul">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="skeleton-dark aspect-portrait w-full rounded-card" />
        <div className="space-y-4">
          <div className="skeleton-dark h-10 w-2/3" />
          <div className="skeleton-dark h-5 w-1/3" />
          <div className="skeleton-dark h-24 w-full" />
          <div className="skeleton-dark h-32 w-full rounded-card" />
        </div>
      </div>
    </div>
  )
}

function Section({ id, title, children, aside }: { id: string; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="text-h2">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function ContactModal({ creator, open, onClose }: { creator: Creator; open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const store = useDemoStore()
  const { session, loginAsBrand } = useSession()
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const existingConv = store.conversations.find(
    (conv) =>
      conv.brandName === store.company.name &&
      conv.creatorHandle.toLowerCase() === `@${creator.username}`.toLowerCase(),
  )

  const handleSend = async () => {
    setSending(true)
    try {
      await brandApi.startOrOpenConversation({
        creatorHandle: `@${creator.username}`,
        topic: `Propunere colaborare — ${creator.displayName}`,
        initialMessage: message.trim() || `Bună, ${creator.displayName}! Am văzut profilul tău și ne-ar plăcea să discutăm o colaborare cu ${store.company.name}.`,
      })
      toast.success(existingConv ? 'Mesaj trimis în conversația existentă!' : `Conversație inițiată (${MESSAGE_COST_CREDITS} credite).`)
      onClose()
      navigate(`/brand/messages?creator=${encodeURIComponent(creator.username)}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Nu am putut trimite mesajul.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Trimite un mesaj către ${creator.displayName}`}
      description="Mesajele către creatori se plătesc în credite, ca să ajungă doar solicitări reale de colaborare."
      footer={
        session.role === 'brand' ? (
          <>
            <Button variant="outlineLight" onClick={onClose}>Anulează</Button>
            {existingConv ? (
              <Button variant="dark" onClick={() => { onClose(); navigate(`/brand/messages?creator=${encodeURIComponent(creator.username)}`) }}>
                Deschide conversația (gratuit)
              </Button>
            ) : (
              <Button variant="dark" loading={sending} onClick={handleSend}>
                Trimite mesaj · {MESSAGE_COST_CREDITS} credite
              </Button>
            )}
          </>
        ) : (
          <>
            <ButtonLink to="/login" variant="outlineLight">Autentificare</ButtonLink>
            <Button variant="dark" onClick={() => { loginAsBrand(); toast.success('Conectat ca Brand demo (Lumina Skincare SRL).') }}>
              Continuă ca Brand demo
            </Button>
          </>
        )
      }
    >
      <div className="rounded-control bg-surface-soft p-4">
        <p className="flex items-center justify-between text-[15px]">
          <span className="flex items-center gap-2 font-semibold"><Coins className="h-5 w-5" aria-hidden /> Cost inițiere conversație</span>
          <span className="text-lg font-bold">{existingConv ? '0 credite (deja activă)' : `${MESSAGE_COST_CREDITS} credite`}</span>
        </p>
        <p className="mt-2 text-caption text-onlight-muted">
          {session.role === 'brand'
            ? `Sold disponibil (${store.company.name}): ${store.creditsData.balance} credite. `
            : 'Costul se percepe o singură dată, la trimiterea primului mesaj. '}
          Răspunsurile creatorului sunt gratuite. Vezi <Link to="/pricing" className="font-semibold text-onlight underline">prețurile creditelor</Link>.
        </p>
      </div>
      {session.role === 'brand' ? (
        !existingConv && (
          <div className="mt-4">
            <Textarea
              label="Mesaj inițial către creator"
              placeholder={`Bună, ${creator.displayName}! Vrem să colaborăm pentru următoarea noastră campanie…`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        )
      ) : (
        <p className="mt-4 text-[15px]">Pentru a trimite mesaje ai nevoie de un cont de brand. Poți testa imediat cu butonul „Continuă ca Brand demo”.</p>
      )}
    </Modal>
  )
}

function ProfileContent({ creator: c, q }: { creator: Creator; q: string }) {
  useDocumentTitle(`${c.displayName} (@${c.username})`)
  const { session } = useSession()
  const store = useDemoStore()
  const [contactOpen, setContactOpen] = useState(false)
  const activeLicense = store.brandLicenses.find(
    (l) => l.creatorHandle.toLowerCase() === `@${c.username}`.toLowerCase() && (l.status === 'active' || l.status === 'expiring_soon'),
  )
  const score = useAsync(() => (q ? getCompatibility(c, q) : Promise.resolve(undefined)), [c.id, q])
  const similar = useAsync(() => getSimilarCreators(c), [c.id])
  const followers = totalFollowers(c.platforms)
  const eng = weightedEngagement(c.platforms)
  const enoughData = c.ai.postsAnalyzed >= MIN_POSTS

  return (
    <div className="container-page pb-20 pt-6 lg:pt-10">
      <Link to={q ? `/explore/search?q=${encodeURIComponent(q)}` : '/explore'} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-ondark-muted hover:text-ondark">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {q ? 'Înapoi la rezultate' : 'Înapoi la marketplace'}
      </Link>

      {/* Antet profil */}
      <header className="mt-4 grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-12">
        <div className="mx-auto w-full max-w-[240px] overflow-hidden rounded-card lg:max-w-[320px]">
          <CreatorPhoto name={c.displayName} src={c.photoUrl} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {c.categories.map((k) => <Badge key={k} tone="dark">{CATEGORY_LABELS[k]}</Badge>)}
            {c.acceptsAiLicensing && <Badge tone="accent" icon={<Wand2 className="h-3.5 w-3.5" aria-hidden />}>Acceptă reclame AI</Badge>}
            <DemoBadge label="Profil demo" />
          </div>
          <h1 className="mt-4 flex flex-wrap items-center gap-2 text-[32px] font-bold leading-tight lg:text-[44px]">
            {c.displayName}
            {c.verified && <BadgeCheck className="h-7 w-7 text-primary" aria-label="Profil verificat" />}
          </h1>
          <p className="mt-1 text-ondark-muted">@{c.username}</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-ondark-muted">
            <li className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden />{c.location.city}, {c.location.country}</li>
            <li className="inline-flex items-center gap-1.5"><Languages className="h-4 w-4" aria-hidden />{c.languages.join(', ')}</li>
            <li className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden />Răspunde în ~{c.responseTimeHours}h</li>
          </ul>
          <p className="mt-5 max-w-2xl text-[17px]">{c.bio}</p>

          <dl className="mt-6 grid grid-cols-2 gap-6 border-y border-line-dark py-5 sm:grid-cols-4">
            <StatItem tone="dark" label="Audiență totală" value={formatCompact(followers)} />
            <StatItem tone="dark" label="Engagement mediu" value={formatPercent(eng)} />
            <StatItem tone="dark" label="Colaborări" value={formatNumber(c.completedCollaborations)} />
            <StatItem tone="dark" label="Rating" value={c.rating ? <span className="inline-flex items-center gap-1">{c.rating.toFixed(1)}<Star className="h-4 w-4 fill-current text-primary" aria-hidden /></span> : '—'} hint={c.rating ? undefined : 'Încă fără recenzii'} />
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button variant="light" size="lg" onClick={() => setContactOpen(true)} leftIcon={<MessageCircle className="h-5 w-5" aria-hidden />}>
              Trimite mesaj · {MESSAGE_COST_CREDITS} credite
            </Button>
            {c.acceptsAiLicensing && (
              <ButtonLink
                to={
                  session.role === 'brand'
                    ? activeLicense
                      ? `/brand/ai-studio?creator=${encodeURIComponent(activeLicense.creatorId)}`
                      : `/brand/licenses?request=${encodeURIComponent(c.username)}`
                    : '/register/brand'
                }
                variant="outlineDark"
                size="lg"
              >
                <Wand2 className="h-5 w-5" aria-hidden />Solicită reclamă AI
              </ButtonLink>
            )}
          </div>
          <p className="mt-2 text-caption text-ondark-muted">Costul în credite e afișat și confirmat înainte de trimitere.</p>
        </div>
      </header>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-14">
          {/* Statistici pe platforme */}
          <Section id="platforms-title" title="Statistici pe platforme">
            <ul className="grid gap-4 sm:grid-cols-2">
              {c.platforms.map((p) => (
                <li key={p.platform}>
                  <Card className="h-full">
                    <p className="flex items-center gap-2 font-semibold"><PlatformIcon platform={p.platform} className="h-5 w-5" />{PLATFORM_LABELS[p.platform]}</p>
                    <dl className="mt-4 grid grid-cols-3 gap-3">
                      <StatItem label="Urmăritori" value={formatCompact(p.followers)} />
                      <StatItem label="Engagement" value={formatPercent(p.engagementRate)} />
                      <StatItem label="Vizualizări medii" value={p.avgViews ? formatCompact(p.avgViews) : '—'} />
                    </dl>
                  </Card>
                </li>
              ))}
            </ul>
          </Section>

          {/* Audiență */}
          <Section id="audience-title" title="Audiența">
            <Card>
              <div className="grid gap-8 md:grid-cols-2">
                <DistributionBars label="Vârstă" items={c.audience.ageGroups.map((a) => ({ label: `${a.range} ani`, value: a.share }))} />
                <div className="space-y-8">
                  <DistributionBars label="Gen" items={[
                    { label: 'Femei', value: c.audience.gender.female },
                    { label: 'Bărbați', value: c.audience.gender.male },
                    { label: 'Altul', value: c.audience.gender.other },
                  ]} />
                  <DistributionBars label="Orașe principale" items={c.audience.topCities.map((x) => ({ label: x.city, value: x.share }))} />
                </div>
              </div>
              <p className="mt-6 flex items-center gap-2 rounded-control bg-surface-soft px-4 py-3 text-[15px]">
                <UserCheck className="h-5 w-5 text-success" aria-hidden />
                <span><strong>{c.audience.authenticity}%</strong> audiență estimată ca autentică (analiză AI a conturilor și interacțiunilor).</span>
              </p>
            </Card>
          </Section>

          {/* Analiză AI */}
          <Section id="ai-title" title="Analiză AI a conținutului" aside={<span className="text-caption text-ondark-muted">{c.ai.postsAnalyzed} postări analizate</span>}>
            {enoughData ? (
              <Card>
                <dl className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-caption font-medium text-onlight-muted">Teme de conținut</dt>
                    <dd className="mt-2 flex flex-wrap gap-2">{c.ai.contentThemes.map((t) => <Badge key={t}>{t}</Badge>)}</dd>
                  </div>
                  <div>
                    <dt className="text-caption font-medium text-onlight-muted">Ton</dt>
                    <dd className="mt-2 flex flex-wrap gap-2">{c.ai.tone.map((t) => <Badge key={t}>{t}</Badge>)}</dd>
                  </div>
                  <div>
                    <dt className="text-caption font-medium text-onlight-muted">Profil voce</dt>
                    <dd className="mt-2 text-[15px]">{c.ai.voiceProfile ?? 'Nu e disponibil (creatorul nu a activat licențierea vocii).'}</dd>
                  </div>
                  <div>
                    <dt className="text-caption font-medium text-onlight-muted">Siguranță pentru brand</dt>
                    <dd className="mt-2 flex items-center gap-2 text-[15px] font-semibold">
                      <ShieldCheck className={`h-5 w-5 ${c.ai.brandSafety >= 90 ? 'text-success' : 'text-warning'}`} aria-hidden />
                      {c.ai.brandSafety}/100 · {c.ai.brandSafety >= 90 ? 'Risc scăzut' : 'Risc moderat'}
                    </dd>
                  </div>
                </dl>
                <p className="mt-6 flex items-start gap-1.5 text-caption text-onlight-muted"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />Rezultatele analizei sunt estimări și nu garantează performanța unei campanii.</p>
              </Card>
            ) : (
              <EmptyState icon={<Info className="h-6 w-6" aria-hidden />} title="Date insuficiente pentru analiză" description={`Avem doar ${c.ai.postsAnalyzed} postări analizate (minimum ${MIN_POSTS}). Nu afișăm scoruri până nu există date suficiente.`} />
            )}
          </Section>

          {/* Servicii și tarife */}
          <Section id="services-title" title="Servicii și tarife">
            <ul className="grid gap-4 md:grid-cols-2">
              {c.services.map((s) => (
                <li key={s.id}>
                  <Card className="flex h-full flex-col">
                    <Badge tone={s.type === 'ai-license' ? 'accent' : 'neutral'} icon={s.type === 'ai-license' ? <Wand2 className="h-3.5 w-3.5" aria-hidden /> : <Handshake className="h-3.5 w-3.5" aria-hidden />} className="self-start">
                      {COLLABORATION_LABELS[s.type]}
                    </Badge>
                    <h3 className="text-h3 mt-3">{s.title}</h3>
                    <p className="mt-2 flex-1 text-[15px] text-onlight-muted">{s.description}</p>
                    <div className="mt-4 flex items-end justify-between border-t border-line-light pt-4">
                      <div>
                        <p className="text-caption text-onlight-muted">De la</p>
                        <p className="text-xl font-bold">{formatPrice(s.priceFrom)}</p>
                      </div>
                      {s.deliveryDays && <p className="text-caption text-onlight-muted">Livrare ~{s.deliveryDays} zile</p>}
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-caption text-ondark-muted">Tarifele sunt stabilite de creator. Comisionul platformei e afișat la plasarea comenzii.</p>
          </Section>

          {/* Portofoliu */}
          <Section id="portfolio-title" title="Portofoliu">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {c.portfolio.map((p) => (
                <li key={p.id} className="surface-light overflow-hidden rounded-card bg-surface text-onlight">
                  <div className="relative">
                    <CreatorPhoto name={p.brand} src={p.imageUrl} className="aspect-square text-3xl" />
                    {p.aiGenerated && <span className="absolute left-3 top-3"><Badge tone="dark" icon={<Wand2 className="h-3.5 w-3.5" aria-hidden />}>Generat cu AI</Badge></span>}
                  </div>
                  <div className="p-4">
                    <p className="font-semibold">{p.title}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-caption text-onlight-muted"><PlatformIcon platform={p.platform} className="h-3.5 w-3.5" />{PLATFORM_LABELS[p.platform]} · {p.brand}</p>
                    {p.metric && <p className="mt-2 text-caption font-semibold">{p.metric}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        {/* Coloana laterală */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {q && score.status === 'loading' && <div className="skeleton h-64 rounded-card" aria-label="Se calculează compatibilitatea" />}
          {q && score.status === 'success' && score.data && <CompatibilityBreakdown score={score.data} />}
          {q && score.status === 'success' && !score.data && (
            <Card><p className="flex items-start gap-2 text-[15px]"><Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />Nu avem date suficiente pentru un scor de compatibilitate cu „{q}”.</p></Card>
          )}
          <Card>
            <h2 className="flex items-center gap-2 text-[16px] font-semibold"><Ban className="h-5 w-5" aria-hidden />Nu promovează</h2>
            <p className="mt-1 text-caption text-onlight-muted">Categorii blocate de creator, pentru colaborări și reclame AI.</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {c.blockedCategories.map((b) => <li key={b}><Badge tone="error" icon={<Ban className="h-3.5 w-3.5" aria-hidden />}>{PRODUCT_CATEGORY_LABELS[b]}</Badge></li>)}
            </ul>
          </Card>
          {c.acceptsAiLicensing && (
            <Card>
              <h2 className="flex items-center gap-2 text-[16px] font-semibold"><Wand2 className="h-5 w-5" aria-hidden />Reclame AI</h2>
              <ul className="mt-3 space-y-2 text-[15px]">
                <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />Fiecare material e aprobat de creator</li>
                <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />Licență cu durată, canale și teritoriu definite</li>
                <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />Marcare vizibilă „Generat cu AI”</li>
              </ul>
            </Card>
          )}
        </aside>
      </div>

      {/* Creatori similari */}
      <section aria-labelledby="similar-title" className="mt-16">
        <h2 id="similar-title" className="text-h2 mb-6">Creatori similari</h2>
        {similar.status === 'loading' && <div className="skeleton-dark h-40 rounded-card" aria-busy="true" />}
        {similar.status === 'error' && <ErrorState onRetry={similar.retry} />}
        {similar.status === 'success' && similar.data.length === 0 && <EmptyState title="Nu am găsit creatori similari" />}
        {similar.status === 'success' && similar.data.length > 0 && (
          <CreatorGrid label="Creatori similari">{similar.data.map((s) => <li key={s.id}><CreatorCard creator={s} /></li>)}</CreatorGrid>
        )}
      </section>

      <ContactModal creator={c} open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  )
}

export default function CreatorProfilePage() {
  const { handle = '' } = useParams()
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const isHandle = handle.startsWith('@')
  const username = handle.slice(1)
  const res = useAsync(() => (isHandle ? getCreatorByUsername(username) : Promise.reject(new ApiError('Not found', 404))), [username, isHandle])

  if (!isHandle) return <NotFoundPage />
  if (res.status === 'loading') return <ProfileSkeleton />
  if (res.status === 'error') {
    if (res.error instanceof ApiError && res.error.status === 404) {
      return (
        <div className="container-page py-16">
          <EmptyState title={`Profilul @${username} nu există`} description="Poate a fost redenumit sau șters. Caută alți creatori în marketplace." action={<ButtonLink to="/explore">Mergi la marketplace</ButtonLink>} />
        </div>
      )
    }
    return <div className="container-page py-16"><ErrorState onRetry={res.retry} /></div>
  }
  return <ProfileContent creator={res.data} q={q} />
}
