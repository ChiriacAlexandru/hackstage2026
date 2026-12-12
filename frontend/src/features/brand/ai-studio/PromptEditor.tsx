import { useCallback, useEffect, useRef, useState } from 'react';
import { Copy, Film, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { ApiError } from '@/features/public/api';
import {
  Button,
  Checkbox,
  EmptyState,
  LinkButton,
  LoadingState,
  Modal,
  Notice,
  SelectField,
  Tabs,
  TextArea,
  TextField,
} from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandCampaign, BrandProduct } from '../api/types';
import {
  studioApi,
  statusLabel,
  videoFileUrl,
  type AdvertisementScript,
  type Eligibility,
  type ScriptDetail,
  type ScriptSummary,
  type ScriptVersion,
  type VideoJob,
} from './api';
type Tab = 'script' | 'audio' | 'image' | 'video' | 'scenes' | 'history';
const tabs: Array<{ id: Tab; label: string }> = [
  { id: 'script', label: 'Scenariu' },
  { id: 'audio', label: 'Audio' },
  { id: 'image', label: 'Imagine' },
  { id: 'video', label: 'Video' },
  { id: 'scenes', label: 'Scene' },
  { id: 'history', label: 'Istoric' },
];
const active = (s?: string) => s === 'PENDING' || s === 'GENERATING';
const sourceLabel: Record<string, string> = {
  AI_GENERATED: 'Generat cu AI',
  MANUAL_EDIT: 'Modificare manuală',
  AI_REGENERATED: 'Regenerat cu AI',
  RESTORED: 'Versiune restaurată',
};
const message = (e: unknown) =>
  e instanceof Error ? e.message : 'Operațiunea a eșuat. Încearcă din nou.';
const errorLabels: Record<string, string> = {
  OPENAI_NOT_CONFIGURED: 'Cheia OpenAI nu este configurată pe server.',
  PROVIDER_AUTH_ERROR: 'Furnizorul AI nu a acceptat configurația serverului.',
  PROVIDER_RATE_LIMIT: 'Limita furnizorului AI a fost atinsă. Încearcă mai târziu.',
  PROVIDER_TIMEOUT: 'Generarea a depășit timpul disponibil.',
  MODEL_REFUSAL: 'Modelul nu a putut procesa această solicitare.',
  INVALID_STRUCTURED_OUTPUT: 'Rezultatul AI nu a trecut validarea. Încearcă regenerarea.',
  INCOMPLETE_RESPONSE: 'Răspunsul AI a fost incomplet. Încearcă regenerarea.',
  GENERATION_INTERRUPTED: 'Generarea a fost întreruptă. Poți reîncerca.',
};
function EditorArea({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector('textarea');
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 520) + 'px';
    }
  }, [value]);
  return (
    <div ref={ref}>
      <TextArea
        label={label}
        value={value}
        readOnly={!onChange}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
      />
    </div>
  );
}
function CopyButton({ value }: { value: string }) {
  return (
    <Button
      size="sm"
      variant="secondary"
      icon={<Copy size={16} aria-hidden />}
      onClick={() => {
        void navigator.clipboard
          .writeText(value)
          .then(() => toast.success('Copiat.'))
          .catch(() => toast.error('Copierea nu este disponibilă.'));
      }}
    >
      Copiază promptul
    </Button>
  );
}
export function PromptEditor({
  product,
  onClose,
  initialCampaignId,
  initialScriptId,
  draftCache,
}: {
  product: BrandProduct;
  onClose: () => void;
  initialCampaignId?: string;
  initialScriptId?: string;
  draftCache?: Map<string, AdvertisementScript>;
}) {
  const [campaigns, setCampaigns] = useState<BrandCampaign[]>([]);
  const [scripts, setScripts] = useState<ScriptSummary[]>([]);
  const [campaignId, setCampaignId] = useState(initialCampaignId || '');
  const [collaborationId, setCollaborationId] = useState('');
  const [productionCreator, setProductionCreator] = useState('');
  const initialSelection = useRef(initialScriptId);
  const videoCollaborationId = collaborationId || productionCreator;
  const [detail, setDetail] = useState<ScriptDetail | null>(null);
  const [draft, setDraft] = useState<AdvertisementScript | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [tab, setTab] = useState<Tab>('script');
  const [regen, setRegen] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [preserve, setPreserve] = useState(true);
  const [versions, setVersions] = useState<ScriptVersion[]>([]);
  const [preview, setPreview] = useState<ScriptVersion | null>(null);
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [videoState, setVideoState] = useState<{ key: string; job: VideoJob | null }>();
  const [videoRefresh, setVideoRefresh] = useState(0);
  const videoScriptId = detail?.id;
  const videoVersion = detail?.version;
  const videoKey = JSON.stringify([videoScriptId, videoVersion, videoCollaborationId]);
  const videoJob = videoState?.key === videoKey ? videoState.job : null;
  const videoRunning = videoJob && ['PENDING', 'PREPARING', 'RENDERING'].includes(videoJob.status);
  useEffect(() => {
    if (!videoScriptId || !videoVersion || !videoCollaborationId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const { job } = await studioApi.videoStatus(
          videoScriptId,
          videoCollaborationId,
          videoVersion,
        );
        if (!active) return;
        setVideoState({ key: videoKey, job });
        if (job && ['PENDING', 'PREPARING', 'RENDERING'].includes(job.status))
          timer = setTimeout(() => void poll(), 4000);
      } catch {
        if (active) timer = setTimeout(() => void poll(), 8000);
      }
    };
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [videoScriptId, videoVersion, videoCollaborationId, videoKey, videoRefresh]);
  const [audio, setAudio] = useState<{ key: string; url: string } | null>(null);
  useEffect(() => {
    return () => {
      if (audio) URL.revokeObjectURL(audio.url);
    };
  }, [audio]);
  const [refresh, setRefresh] = useState(0);
  const keys = useRef(new Map<string, string>());
  const requestKey = (signature: string) => {
    if (!keys.current.has(signature)) keys.current.set(signature, crypto.randomUUID());
    return keys.current.get(signature)!;
  };
  const dirty =
    !!draft && !!detail?.content && JSON.stringify(draft) !== JSON.stringify(detail.content);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const unsavedKey = detail && `${detail.id}:${detail.version}`;
  const campaign = campaigns.find((c) => c.id === campaignId);
  const selected = scripts.find(
    (s) => s.campaignId === campaignId && (s.collaborationId || '') === collaborationId,
  );
  const generating = active(selected?.status) || active(detail?.status);
  const close = useCallback(() => {
    if (draftCache && dirtyRef.current && unsavedKey && draft) draftCache.set(unsavedKey, draft);
    if (
      draftCache ||
      !dirtyRef.current ||
      window.confirm('Ai modificări nesalvate. Închizi editorul?')
    )
      onClose();
  }, [draft, draftCache, onClose, unsavedKey]);
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    Promise.all([brandApi.getCampaigns(), studioApi.list(product.id)])
      .then(([all, list]) => {
        if (!alive) return;
        const related = all.filter((c) => c.productId === product.id);
        setCampaigns(related);
        setScripts(list);
        setCampaignId((prev) => (related.some((c) => c.id === prev) ? prev : related[0]?.id || ''));
        const selected = list.find(
          (script) =>
            script.id === initialSelection.current && script.campaignId === initialCampaignId,
        );
        if (selected) setCollaborationId(selected.collaborationId || '');
        initialSelection.current = undefined;
      })
      .catch((e) => {
        if (alive) setError(message(e));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [product.id, refresh]);
  useEffect(() => {
    let alive = true;
    setDetail(null);
    setDraft(null);
    setEligibility(null);
    if (!selected) return;
    studioApi
      .get(selected.id)
      .then((d) => {
        if (alive) {
          setDetail(d);
          setDraft(draftCache?.get(`${d.id}:${d.version}`) || d.content);
          setEligibility(d.videoGeneration);
        }
      })
      .catch((e) => {
        if (alive) setError(message(e));
      });
    return () => {
      alive = false;
    };
  }, [selected?.id, refresh, draftCache]);
  useEffect(() => {
    if (!selected || !active(selected.status)) return;
    let alive = true;
    const started = Date.now();
    const t = setInterval(async () => {
      if (document.hidden) return;
      if (Date.now() - started > 8 * 60000) {
        clearInterval(t);
        setError('Generarea durează mai mult decât estimarea. Reîncarcă pentru a verifica starea.');
        return;
      }
      try {
        const d = await studioApi.get(selected.id);
        if (!alive) return;
        setDetail(d);
        if (!dirtyRef.current) setDraft(d.content);
        setScripts((prev) =>
          prev.map((s) => (s.id === d.id ? { ...s, status: d.status, version: d.version } : s)),
        );
        if (!active(d.status)) {
          setEligibility(d.videoGeneration);
          clearInterval(t);
        }
      } catch (e) {
        if (alive) {
          setError(message(e));
          clearInterval(t);
        }
      }
    }, 2000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [selected?.id, selected?.status]);
  useEffect(() => {
    if (!selected || !videoCollaborationId || generating) return;
    let alive = true;
    const load = () =>
      studioApi
        .eligibility(selected.id, videoCollaborationId)
        .then((v) => {
          if (alive) setEligibility(v);
        })
        .catch(() => {
          if (alive) setEligibility(null);
        });
    void load();
    const t = setInterval(() => {
      if (!document.hidden) void load();
    }, 10000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [selected?.id, videoCollaborationId, detail?.version, generating]);
  useEffect(() => {
    if (tab !== 'history' || !detail) return;
    let alive = true;
    studioApi
      .versions(detail.id)
      .then((v) => {
        if (alive) setVersions(v);
      })
      .catch((e) => setError(message(e)));
    return () => {
      alive = false;
    };
  }, [tab, detail?.id, detail?.version]);
  const changeSelection = (kind: 'campaign' | 'collaboration', value: string) => {
    if (dirty && !window.confirm('Renunți la modificările nesalvate?')) return;
    setError('');
    setDraft(null);
    setDetail(null);
    setPreview(null);
    setProductionCreator('');
    if (kind === 'campaign') {
      setCampaignId(value);
      setCollaborationId('');
    } else setCollaborationId(value);
  };
  const applyDetail = (d: ScriptDetail) => {
    if (unsavedKey) draftCache?.delete(unsavedKey);
    setDetail(d);
    setDraft(d.content);
    setEligibility(d.videoGeneration);
    setScripts((prev) =>
      prev.map((s) => (s.id === d.id ? { ...s, status: d.status, version: d.version } : s)),
    );
  };
  const run = async (name: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(name);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 409 && name !== 'video'
          ? 'Conflict de versiune. Copiază modificările și reîncarcă scenariul înainte de salvare.'
          : message(e),
      );
    } finally {
      setBusy('');
    }
  };
  const generate = () =>
    run('generate', async () => {
      if (!campaign) return;
      const signature = 'generate:' + campaign.id + ':' + collaborationId;
      await studioApi.generate(
        {
          campaignId: campaign.id,
          productId: product.id,
          collaborationId: collaborationId || null,
        },
        requestKey(signature),
      );
      keys.current.delete(signature);
      setRefresh((r) => r + 1);
    });
  const save = () =>
    run('save', async () => {
      if (!detail || !draft) return;
      // Scene fields are authoritative; do not send derived aggregate fields a second time.
      const {
        script: _s,
        audioScript: _a,
        imagePrompt: _i,
        videoPrompt: _v,
        negativePrompt: _n,
        ...content
      } = draft;
      applyDetail(await studioApi.save(detail.id, detail.version, content));
      toast.success('Modificările au fost salvate.');
    });
  const regenerate = () =>
    run('regenerate', async () => {
      if (!detail) return;
      const signature = JSON.stringify([
        'regenerate',
        detail.id,
        detail.version,
        instructions,
        preserve,
      ]);
      await studioApi.regenerate(
        detail.id,
        detail.version,
        instructions,
        preserve,
        requestKey(signature),
      );
      keys.current.delete(signature);
      setRegen(false);
      setRefresh((v) => v + 1);
    });
  const field = (key: keyof AdvertisementScript, label: string) =>
    draft && typeof draft[key] === 'string' ? (
      <EditorArea
        label={label}
        value={draft[key] as string}
        disabled={generating}
        onChange={(value) => setDraft({ ...draft, [key]: value })}
      />
    ) : null;
  const sceneField = (
    index: number,
    key: keyof AdvertisementScript['scenes'][number],
    label: string,
  ) =>
    draft && (
      <EditorArea
        label={label}
        disabled={generating}
        value={String(draft.scenes[index][key])}
        onChange={(value) =>
          setDraft({
            ...draft,
            scenes: draft.scenes.map((s, i) => (i === index ? { ...s, [key]: value } : s)),
          })
        }
      />
    );
  const aggregate = (
    key: 'script' | 'audioScript' | 'imagePrompt' | 'videoPrompt' | 'negativePrompt',
    sceneKey: 'dialogue' | 'audioScript' | 'imagePrompt' | 'videoPrompt' | 'negativePrompt',
    label: string,
  ) =>
    draft && (
      <>
        <EditorArea
          label={label}
          disabled={generating}
          value={draft.scenes
            .map((s) => s[sceneKey])
            .filter(Boolean)
            .join('\n\n')}
          onChange={
            draft.scenes.length === 1
              ? (value) =>
                  setDraft({
                    ...draft,
                    [key]: value,
                    scenes: [{ ...draft.scenes[0], [sceneKey]: value }],
                  })
              : undefined
          }
        />
        {draft.scenes.length > 1 && (
          <p className="text-caption text-muted-light">
            Textul complet este derivat automat. Editează fiecare scenă din tabul Scene.
          </p>
        )}
      </>
    );
  const words =
    draft?.scenes
      .map((s) => s.dialogue)
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length || 0;
  const videoDisabled = dirty || !!busy || generating || !eligibility?.allowed;
  const audioKey = JSON.stringify([detail?.id, detail?.version, videoCollaborationId]);
  const audioUrl = !dirty && eligibility?.allowed && audio?.key === audioKey ? audio.url : null;
  const videoMessage = dirty
    ? 'Salvează modificările înainte de generare.'
    : !videoCollaborationId
      ? 'Selectează un influencer pentru această reclamă.'
      : eligibility?.message || (!eligibility ? 'Se verifică eligibilitatea.' : '');
  const productionCreators = (campaign?.creators || []).filter(
    (creator) => creator.collaborationId && creator.role === 'Licență AI',
  );
  const approvalRequestable =
    eligibility &&
    !eligibility.allowed &&
    !eligibility.approvalRequested &&
    [
      'INFLUENCER_NOT_ACCEPTED',
      'CONSENT_REQUIRED',
      'CONSENT_SCOPE_CHANGED',
      'SCRIPT_APPROVAL_REQUIRED',
    ].includes(eligibility.reason || '');
  return (
    <>
      <Modal
        open
        onClose={close}
        title={`Prompt publicitar — ${product.name}`}
        size="xl"
        footer={
          <>
            <span className="mr-auto self-center text-caption text-muted-light">
              {dirty ? 'Modificări nesalvate' : detail ? `Versiunea ${detail.version} salvată` : ''}
            </span>
            <Button
              variant="secondary"
              disabled={!detail || generating || !!busy || dirty}
              icon={<Sparkles size={16} aria-hidden />}
              onClick={() => setRegen(true)}
            >
              Regenerează cu AI
            </Button>
            <Button
              variant="secondary"
              loading={busy === 'save'}
              disabled={!dirty || generating || !!busy}
              icon={<Save size={16} aria-hidden />}
              onClick={save}
            >
              Salvează modificările
            </Button>
            <span title={videoMessage}>
              <Button
                disabled={videoDisabled || !!videoRunning || videoJob?.status === 'READY'}
                loading={busy === 'video' || !!videoRunning}
                icon={<Film size={16} aria-hidden />}
                onClick={() =>
                  void run('video', async () => {
                    if (!detail || !videoCollaborationId) return;
                    const job = await studioApi.video(
                      detail.id,
                      videoCollaborationId,
                      detail.version,
                    );
                    setVideoState({ key: videoKey, job });
                    setTab('video');
                    setVideoRefresh((value) => value + 1);
                  })
                }
              >
                Generează video
              </Button>
            </span>
          </>
        }
      >
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            {product.imageUrl && (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="size-16 rounded-control object-cover"
              />
            )}
            <div>
              <p className="font-semibold">{product.name}</p>
              <p className="text-caption text-muted-light">
                {detail
                  ? `${statusLabel[detail.status]} · v${detail.version} · ${new Date(detail.updatedAt).toLocaleString('ro-RO')}`
                  : 'Selectează campania și varianta creativă.'}
              </p>
            </div>
          </div>
          {loading ? (
            <LoadingState rows={2} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Campanie"
                value={campaignId}
                onChange={(e) => changeSelection('campaign', e.target.value)}
                disabled={!!busy}
                options={
                  campaigns.length
                    ? campaigns.map((c) => ({ value: c.id, label: c.name }))
                    : [{ value: '', label: 'Nicio campanie asociată' }]
                }
              />
              <SelectField
                label="Variantă / influencer"
                value={collaborationId}
                onChange={(e) => changeSelection('collaboration', e.target.value)}
                disabled={!!busy}
                options={[
                  { value: '', label: 'Scenariu general al campaniei' },
                  ...(campaign?.creators || [])
                    .filter((c) => c.collaborationId)
                    .map((c) => ({ value: c.collaborationId!, label: c.name + ' · ' + c.role })),
                ]}
              />
            </div>
          )}
          {!collaborationId && detail && productionCreators.length > 0 && (
            <SelectField
              label="Creator pentru producția video"
              value={productionCreator}
              onChange={(event) => {
                setEligibility(null);
                setProductionCreator(event.target.value);
              }}
              disabled={!!busy}
              options={[
                { value: '', label: 'Alege creatorul' },
                ...productionCreators.map((creator) => ({
                  value: creator.collaborationId!,
                  label: creator.name,
                })),
              ]}
            />
          )}
          {approvalRequestable && detail && videoCollaborationId && !dirty && (
            <Button
              variant="secondary"
              loading={busy === 'approval'}
              disabled={!!busy}
              onClick={() =>
                void run('approval', async () => {
                  setEligibility(
                    await studioApi.requestApproval(
                      detail.id,
                      videoCollaborationId,
                      detail.version,
                    ),
                  );
                })
              }
            >
              Trimite cererea de aprobare
            </Button>
          )}
          {error && (
            <Notice tone="error">
              <div>
                {error}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (!dirty || window.confirm('Renunți la modificările nesalvate?'))
                      setRefresh((v) => v + 1);
                  }}
                >
                  Reîncarcă
                </Button>
              </div>
            </Notice>
          )}
          {!loading && !campaign && (
            <EmptyState
              title="Produsul nu are o campanie asociată"
              description="Creează o campanie pentru a defini publicul, mesajul și direcția creativă."
              action={
                <LinkButton to={`/brand/campaigns/new?product=${product.id}`}>
                  Creează campanie
                </LinkButton>
              }
            />
          )}
          {!loading && campaign && !selected && (
            <EmptyState
              title="Scenariul nu a fost încă generat"
              description="Generarea folosește datele salvate ale produsului și campaniei."
              action={
                <Button loading={busy === 'generate'} onClick={generate}>
                  Generează prompt
                </Button>
              }
            />
          )}
          {selected && !detail && !error && <LoadingState rows={3} />}
          {generating && <LoadingState rows={2} label="Se generează scenariul cu AI" />}
          {detail?.status === 'FAILED' && (
            <Notice tone="error">
              {errorLabels[detail.errorCode || ''] ||
                'Generarea a eșuat. Poți reîncerca folosind Regenerare cu AI.'}{' '}
              Versiunile anterioare sunt păstrate.
            </Notice>
          )}
          {detail?.status === 'OUTDATED' && (
            <Notice tone="warning">
              Datele campaniei sau acordul creatorului s-au modificat. Regenerează scenariul;
              editările anterioare rămân în istoric.
            </Notice>
          )}
          {draft && (
            <>
              <Tabs
                tone="light"
                tabs={tabs}
                value={tab}
                onChange={setTab}
                label="Editor prompt publicitar"
              />
              <div
                role="tabpanel"
                aria-label={tabs.find((t) => t.id === tab)?.label}
                className="space-y-4"
              >
                {tab === 'script' && (
                  <>
                    {field('title', 'Titlu')}
                    {field('creativeConcept', 'Concept creativ')}
                    {field('summary', 'Rezumat')}
                    {field('hook', 'Hook')}
                    {aggregate('script', 'dialogue', 'Textul complet al reclamei')}
                    {field('callToAction', 'Call to action')}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {field('tone', 'Ton')}
                      {field('visualStyle', 'Stil vizual')}
                      {field('targetAudience', 'Public țintă')}
                    </div>
                    <p className="text-caption text-muted-light">
                      {words} cuvinte · discurs estimat {Math.ceil(words / 2.5)} secunde · durată
                      campanie {draft.durationSeconds} secunde · {draft.language} ·{' '}
                      {draft.aspectRatio}
                    </p>
                    {words > draft.durationSeconds * 2.5 && (
                      <Notice tone="warning">
                        Discursul poate depăși durata disponibilă. Scurtează textul sau ajustează
                        scenele.
                      </Notice>
                    )}
                  </>
                )}
                {tab === 'audio' && (
                  <>
                    {aggregate('audioScript', 'audioScript', 'Text pentru Mistral TTS')}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {(
                        Object.keys(draft.voiceDirection) as Array<
                          keyof typeof draft.voiceDirection
                        >
                      ).map((k) => (
                        <EditorArea
                          key={k}
                          label={
                            {
                              emotion: 'Emoție',
                              pace: 'Ritm',
                              energy: 'Energie',
                              intonation: 'Intonație',
                              instructions: 'Instrucțiuni vocale',
                            }[k]
                          }
                          value={draft.voiceDirection[k]}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              voiceDirection: { ...draft.voiceDirection, [k]: v },
                            })
                          }
                          disabled={generating}
                        />
                      ))}
                    </div>
                    <Notice tone="info">
                      Emoțiile sunt păstrate în câmpuri separate; nu folosi taguri TTS nesuportate
                      în text.
                    </Notice>
                  </>
                )}
                {tab === 'audio' && (
                  <div className="space-y-3">
                    <span title={videoMessage}>
                      <Button
                        disabled={videoDisabled}
                        loading={busy === 'audio'}
                        onClick={() =>
                          void run('audio', async () => {
                            if (!detail || !videoCollaborationId) return;
                            const { audioBase64 } = await studioApi.audio(
                              detail.id,
                              videoCollaborationId,
                              detail.version,
                            );
                            const bytes = Uint8Array.from(atob(audioBase64), (c) =>
                              c.charCodeAt(0),
                            );
                            const url = URL.createObjectURL(
                              new Blob([bytes], { type: 'audio/mpeg' }),
                            );
                            setAudio({ key: audioKey, url });
                          })
                        }
                      >
                        Generează vocea influencerului
                      </Button>
                    </span>
                    {audioUrl && (
                      <>
                        <audio
                          controls
                          src={audioUrl}
                          aria-label="Vocea generată a influencerului"
                        />
                        <a className="underline" href={audioUrl} download="voce-influencer.mp3">
                          Descarcă MP3
                        </a>
                      </>
                    )}
                  </div>
                )}
                {tab === 'image' && (
                  <>
                    {aggregate('imagePrompt', 'imagePrompt', 'Prompt imagine (English)')}
                    <CopyButton value={draft.scenes.map((s) => s.imagePrompt).join('\n\n')} />
                    {draft.scenes.map((_, i) => (
                      <div key={i} className="space-y-3 rounded-control bg-surface-secondary p-4">
                        {sceneField(i, 'description', `Instrucțiuni vizuale — scena ${i + 1}`)}
                        {sceneField(i, 'productPlacement', 'Poziționarea produsului')}
                      </div>
                    ))}
                  </>
                )}
                {tab === 'video' && (
                  <>
                    {videoRunning && (
                      <Notice tone="info">
                        {videoJob.status === 'RENDERING'
                          ? 'fal.ai randează reclama.'
                          : 'Se pregătesc imaginea și vocea creatorului.'}
                      </Notice>
                    )}
                    {videoJob?.status === 'FAILED' && (
                      <Notice tone="error">
                        {videoJob.errorMessage || 'Generarea video a eșuat.'}
                      </Notice>
                    )}
                    {videoJob?.status === 'READY' && eligibility?.allowed && (
                      <video
                        key={videoJob.id}
                        className="max-h-96 w-full rounded-control"
                        src={videoFileUrl(videoJob.id)} controlsList={videoJob.reviewStatus === "approved" ? undefined : "nodownload"}
                        controls
                        playsInline
                        preload="metadata"
                        aria-label="Reclama generată"
                      />
                    )}
                    {aggregate('videoPrompt', 'videoPrompt', 'Prompt video (English)')}
                    {aggregate('negativePrompt', 'negativePrompt', 'Negative prompt (English)')}
                    <CopyButton value={draft.scenes.map((s) => s.videoPrompt).join('\n\n')} />
                    {draft.scenes.map((_, i) => (
                      <div
                        key={i}
                        className="grid gap-3 rounded-control bg-surface-secondary p-4 sm:grid-cols-2"
                      >
                        {sceneField(i, 'cameraMovement', `Mișcarea camerei — scena ${i + 1}`)}
                        {sceneField(i, 'facialExpression', 'Expresii faciale')}
                        {sceneField(i, 'bodyLanguage', 'Gesturi și limbaj corporal')}
                      </div>
                    ))}
                  </>
                )}
                {tab === 'scenes' &&
                  draft.scenes.map((scene, i) => (
                    <section
                      key={i}
                      className="space-y-4 rounded-control border border-border-light p-4"
                    >
                      <h3 className="font-semibold">Scena {scene.sceneNumber}</h3>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {(['startSecond', 'endSecond', 'durationSeconds'] as const).map((k) => (
                          <TextField
                            key={k}
                            label={
                              {
                                startSecond: 'Început (s)',
                                endSecond: 'Final (s)',
                                durationSeconds: 'Durată (s)',
                              }[k]
                            }
                            type="number"
                            min={0}
                            step={0.1}
                            value={scene[k]}
                            disabled={generating}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                scenes: draft.scenes.map((s, n) =>
                                  n === i ? { ...s, [k]: Number(e.target.value) } : s,
                                ),
                              })
                            }
                          />
                        ))}
                      </div>
                      {(
                        [
                          ['dialogue', 'Dialog'],
                          ['audioScript', 'Text audio'],
                          ['imagePrompt', 'Prompt imagine (English)'],
                          ['videoPrompt', 'Prompt video (English)'],
                          ['negativePrompt', 'Negative prompt'],
                          ['description', 'Descriere'],
                          ['facialExpression', 'Expresie facială'],
                          ['bodyLanguage', 'Gesturi'],
                          ['cameraMovement', 'Cameră'],
                          ['productPlacement', 'Produs'],
                          ['voiceDirection', 'Instrucțiuni audio'],
                          ['onScreenText', 'Text pe ecran'],
                          ['transition', 'Tranziție'],
                        ] as const
                      ).map(([k, label]) => (
                        <div key={k}>{sceneField(i, k, label)}</div>
                      ))}
                    </section>
                  ))}
                {tab === 'history' && (
                  <div className="space-y-3">
                    {versions.map((v) => (
                      <div
                        key={v.version}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border-light p-3"
                      >
                        <div>
                          <p className="font-semibold">
                            Versiunea {v.version} · {sourceLabel[v.source] || 'Versiune salvată'}
                          </p>
                          <p className="text-caption text-muted-light">
                            {new Date(v.createdAt).toLocaleString('ro-RO')} · {v.createdBy}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => setPreview(v)}>
                            Previzualizare
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={dirty || generating || !!busy}
                            onClick={() =>
                              void run('restore', async () => {
                                if (!detail) return;
                                applyDetail(
                                  await studioApi.restore(detail.id, v.version, detail.version),
                                );
                                toast.success('Versiunea a fost restaurată într-o versiune nouă.');
                              })
                            }
                          >
                            Restaurează
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <EditorArea
                label="Note de producție (una pe linie)"
                value={draft.productionNotes.join('\n')}
                onChange={(v) =>
                  setDraft({ ...draft, productionNotes: v.split('\n').filter(Boolean) })
                }
                disabled={generating}
              />
              <EditorArea
                label="Presupuneri (una pe linie)"
                value={draft.assumptions.join('\n')}
                onChange={(v) => setDraft({ ...draft, assumptions: v.split('\n').filter(Boolean) })}
                disabled={generating}
              />
              <EditorArea
                label="Avertismente (unul pe linie)"
                value={draft.warnings.join('\n')}
                onChange={(v) => setDraft({ ...draft, warnings: v.split('\n').filter(Boolean) })}
                disabled={generating}
              />
            </>
          )}
          {detail?.contextSnapshot && (
            <details className="rounded-control border border-border-light p-4">
              <summary className="cursor-pointer font-semibold">Context trimis către AI</summary>
              <ContextView value={detail.contextSnapshot} />
              <p className="mt-3 text-caption text-muted-light">
                Model: {detail.model} · Input: {detail.inputTokens || 0} tokens · Output:{' '}
                {detail.outputTokens || 0} tokens
              </p>
            </details>
          )}
          {videoMessage && <Notice tone="info">{videoMessage}</Notice>}
        </div>
      </Modal>
      {regen && (
        <Modal
          open
          onClose={() => setRegen(false)}
          title="Regenerează cu AI"
          footer={
            <>
              <Button variant="secondary" onClick={() => setRegen(false)}>
                Anulează
              </Button>
              <Button loading={busy === 'regenerate'} onClick={regenerate}>
                Regenerează
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <TextArea
              label="Instrucțiuni suplimentare (opțional)"
              maxLength={3000}
              placeholder="Fă reclama mai amuzantă, păstrează ideea principală…"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
            <Checkbox
              label="Folosește versiunea salvată ca referință creativă"
              checked={preserve}
              onChange={(e) => setPreserve(e.target.checked)}
            />
            <p className="text-caption text-muted-light">
              Versiunea originală și toate modificările rămân în istoric.
            </p>
          </div>
        </Modal>
      )}
      {preview && (
        <Modal
          open
          onClose={() => setPreview(null)}
          title={`Previzualizare versiunea ${preview.version}`}
          size="lg"
        >
          <ContextView value={preview.content as unknown as Record<string, unknown>} />
        </Modal>
      )}
    </>
  );
}
function ContextView({ value }: { value: Record<string, unknown> }) {
  return (
    <dl className="mt-3 space-y-3">
      {Object.entries(value).map(([key, v]) => (
        <div key={key} className="break-words">
          <dt className="text-caption font-semibold text-muted-light">{key}</dt>
          <dd className="whitespace-pre-wrap text-body">
            {v && typeof v === 'object' ? (
              Array.isArray(v) ? (
                v.map((item, i) => (
                  <div key={i}>
                    {typeof item === 'object' && item ? (
                      <ContextView value={item as Record<string, unknown>} />
                    ) : (
                      String(item)
                    )}
                  </div>
                ))
              ) : (
                <ContextView value={v as Record<string, unknown>} />
              )
            ) : (
              String(v ?? 'Nespecificat')
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
