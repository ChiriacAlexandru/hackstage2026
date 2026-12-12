import { useState, type FormEvent } from 'react';
import { Clock, HelpCircle, Mail, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageHeader } from '../shared/components/layout';
import { Button, ButtonLink, Card, DemoNotice, Input, Select, SuccessState, Textarea } from '../shared/components/ui';
import { isEmail } from '../features/auth';
import { submitContactInquiry } from '../api';

const SUBJECTS = [
  'Ofertă agenție / volum mare',
  'Suport cont brand',
  'Suport cont creator',
  'Licențiere AI & juridic',
  'Alt subiect',
];

export default function ContactPage() {
  useDocumentTitle('Contact și suport');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]!);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Introdu numele tău.';
    if (!isEmail(email)) errs.email = 'Introdu o adresă de email validă.';
    if (message.trim().length < 15) errs.message = 'Descrie solicitarea în cel puțin 15 caractere.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    await submitContactInquiry({
      name: name.trim(),
      email: email.trim(),
      organization: organization.trim() || undefined,
      subject,
      message: message.trim(),
    });
    setLoading(false);
    setSent(true);
    toast.success('Mesajul tău a fost trimis!');
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Vorbește cu echipa"
        description="Ai nevoie de ofertă personalizată pentru agenție, ajutor cu o licență AI sau suport tehnic? Scrie-ne aici."
      />

      <div className="container-page grid gap-8 pb-20 lg:grid-cols-[1fr_340px]">
        <div>
          {sent ? (
            <SuccessState
              title="Mesaj trimis"
              description={`Mulțumim, ${name}! Am înregistrat solicitarea privind „${subject}” și vom răspunde pe ${email}. (Mod demo: mesajul e salvat local în prototip.)`}
              action={
                <>
                  <Button
                    variant="dark"
                    onClick={() => {
                      setSent(false);
                      setMessage('');
                    }}
                  >
                    Trimite alt mesaj
                  </Button>
                  <ButtonLink to="/explore" variant="outlineLight">
                    Explorează creatori
                  </ButtonLink>
                </>
              }
            />
          ) : (
            <Card>
              <h2 className="text-h2">Trimite un mesaj</h2>
              <p className="mt-1 text-[15px] text-onlight-muted">Răspundem de obicei în maximum 24 de ore în zilele lucrătoare.</p>
              <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
                <Input label="Nume complet" required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
                <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
                <Input
                  label="Companie sau @handle (opțional)"
                  placeholder="ex. Lumina Skincare / @ana.demo"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                />
                <Select
                  label="Subiect"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  options={SUBJECTS.map((s) => ({ value: s, label: s }))}
                />
                <div className="sm:col-span-2">
                  <Textarea
                    label="Mesaj"
                    required
                    placeholder="Descrie pe scurt ce dorești să realizezi sau întrebarea ta…"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    error={errors.message}
                  />
                </div>
                <div className="space-y-4 sm:col-span-2">
                  <Button type="submit" variant="dark" size="lg" loading={loading} leftIcon={<Send className="h-5 w-5" aria-hidden />}>
                    Trimite mesajul
                  </Button>
                  <DemoNotice>Mod demo: formularul validează și salvează solicitarea local fără a trimite email real.</DemoNotice>
                </div>
              </form>
            </Card>
          )}
        </div>

        <aside className="space-y-4">
          <Card>
            <h2 className="flex items-center gap-2 text-h3">
              <Mail className="h-5 w-5" aria-hidden />
              Date de contact
            </h2>
            <p className="mt-2 text-[15px] text-onlight-muted">
              Suport dedicat pentru branduri, agenții și creatori verificați.
            </p>
            <dl className="mt-4 space-y-2 rounded-control bg-surface-soft p-4 text-[15px]">
              <div>
                <dt className="text-caption text-onlight-muted">Suport</dt>
                <dd className="font-semibold">suport@marketplace.demo</dd>
              </div>
              <div className="flex items-center gap-1.5 text-caption text-onlight-muted">
                <Clock className="h-4 w-4 shrink-0" aria-hidden />
                Luni – Vineri, 09:00 – 18:00 EET
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="flex items-center gap-2 text-h3">
              <HelpCircle className="h-5 w-5" aria-hidden />
              Resurse rapide
            </h2>
            <div className="mt-4 flex flex-col gap-2">
              <ButtonLink to="/faq" variant="outlineLight" fullWidth>
                Întrebări frecvente
              </ButtonLink>
              <ButtonLink to="/pricing" variant="outlineLight" fullWidth>
                Prețuri și comisioane
              </ButtonLink>
              <ButtonLink to="/demo" variant="dark" fullWidth>
                <Sparkles className="h-4 w-4" aria-hidden />
                Deschide Hub Demo
              </ButtonLink>
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
