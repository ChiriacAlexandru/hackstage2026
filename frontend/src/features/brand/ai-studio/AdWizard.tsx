import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, Pencil, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/shared/components';
import { cn } from '@/shared/components/cn';
import type { ResourceStatus } from '@/shared/hooks/useResource';
import { ApiError } from '@/features/public/api/client';
import { brandApi } from '../api/client';
import type {
  BrandCampaign,
  BrandInfluencer,
  BrandProduct,
  CampaignCreate,
  CampaignCreativeBrief,
} from '../api/types';
import { studioApi, type Eligibility, type ScriptDetail, type VideoJob } from './api';
import { CreatorChoices, DirectionChoices, ProductChoices, StudioLook } from './GuidedChoices';
import { ConsentPanel, ReviewSummary, ScriptPage, StoryFields, VideoStage } from './GuidedStory';
import {
  campaignDraftKey,
  creativeBrief,
  draftSignature,
  loadDraft,
  newDraft,
  useStudioDraft,
} from './guided-draft';
import { StudioMotion } from './StudioMotion';
import { QuickProduct } from './QuickProduct';
import './ad-wizard.css';

const STEPS = [
  {
    label: 'Produs',
    title: 'Ce vrei să promovezi?',
    description: 'Alege un produs sau pornește de la o campanie existentă.',
  },
  {
    label: 'Creator',
    title: 'Cine spune povestea?',
    description: 'Alege creatorul care se potrivește produsului și publicului tău.',
  },
  {
    label: 'Stil',
    title: 'Cum vrei să se simtă reclama?',
    description: 'Alege un stil și adaptează reclama la locul unde va fi văzută.',
  },
  {
    label: 'Scenariu',
    title: 'Ce vrei să transmită reclama?',
    description:
      'Spune-ne ce vrei să audă publicul. Vei putea modifica scenariul înainte de aprobare.',
  },
  {
    label: 'Aprobare',
    title: 'Totul e gata?',
    description: 'Verifică detaliile înainte de a cere acordul creatorului.',
  },
  { label: 'Video', title: 'Reclama ta prinde viață', description: '' },
] as const;

const loadingScript = (detail?: Pick<ScriptDetail, 'status'> | null) =>
  detail?.status === 'PENDING' || detail?.status === 'GENERATING';
const usableScript = (detail?: Pick<ScriptDetail, 'status'> | null) =>
  detail?.status === 'READY' || detail?.status === 'EDITED';
const errorMessage = (cause: unknown, fallback: string) =>
  cause instanceof ApiError &&
  (cause.status === undefined || (cause.status < 500 && cause.status !== 422)) &&
  cause.message
    ? cause.message
    : fallback;

type Props = {
  accountId: string;
  state: ReturnType<typeof useStudioDraft>;
  visible: boolean;
  deepLinkedCreator: string;
  products: BrandProduct[];
  campaigns: BrandCampaign[];
  campaignsStatus: ResourceStatus;
  campaignsError?: string;
  reloadCampaigns: () => void;
  onProduct: (product: BrandProduct) => void;
  onCampaign: (campaign: BrandCampaign) => void;
  onVideo: () => void;
};

export function AdWizard({
  accountId,
  state,
  visible,
  deepLinkedCreator,
  products,
  campaigns,
  campaignsStatus,
  campaignsError,
  reloadCampaigns,
  onProduct,
  onCampaign,
  onVideo,
}: Props) {
  const { draft, current, update } = state;
  const step = draft.step;
  const product = products.find((item) => item.id === draft.productId);
  const campaign = campaigns.find((item) => item.id === draft.campaignId);
  const connection = campaign?.creators.find(
    (item) => item.id === draft.creatorId && item.role === 'Licență AI',
  );
  const collaborationId = draft.collaborationId || connection?.collaborationId || '';
  const [direction, setDirection] = useState('forward');
  const [busy, setBusy] = useState('');
  const action = useRef('');
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const focusStep = useRef(false);
  const [sent, setSent] = useState(false);
  const [editScript, setEditScript] = useState(false);
  const [addProduct, setAddProduct] = useState(false);
  const showNewProduct = step === 0 && (addProduct || products.length === 0);

  const go = (to: number) => {
    setDirection(to > step ? 'forward' : 'backward');
    setError('');
    setInvalid(false);
    setSent(false);
    focusStep.current = true;
    update({ step: to });
  };
  useEffect(() => {
    if (visible && focusStep.current) {
      focusStep.current = false;
      titleRef.current?.focus();
    }
  }, [step, visible]);

  const [creatorResponse, setCreatorResponse] = useState<{
    key: string;
    list?: BrandInfluencer[];
    error?: string;
  }>();
  const [creatorRefresh, setCreatorRefresh] = useState(0);
  const { productId, campaignId, creatorId, platform, scriptId } = draft;
  const creatorKey = JSON.stringify([productId, campaignId, platform, creatorRefresh]);
  const creators = creatorResponse?.key === creatorKey ? creatorResponse.list || [] : [];
  const creatorStatus = !productId
    ? 'success'
    : creatorResponse?.key !== creatorKey
      ? 'loading'
      : creatorResponse.error
        ? 'error'
        : 'success';
  const creator = creators.find((item) => item.id === creatorId);

  useEffect(() => {
    if (!productId || !visible) return;
    let active = true;
    void brandApi
      .getInfluencers({ productId, campaignId: campaignId || undefined, platform })
      .then((list) => {
        if (active) setCreatorResponse({ key: creatorKey, list });
      })
      .catch((cause) => {
        if (active)
          setCreatorResponse({
            key: creatorKey,
            error: errorMessage(cause, 'Nu am putut încărca lista creatorilor.'),
          });
      });
    return () => {
      active = false;
    };
  }, [campaignId, creatorKey, platform, productId, visible]);

  const scriptScope = JSON.stringify([campaignId, creatorId]);
  const [scriptRead, setScriptRead] = useState<{
    scope: string;
    value?: ScriptDetail | null;
    error?: string;
  }>();
  const [scriptRefresh, setScriptRefresh] = useState(0);
  const [productionRefresh, setProductionRefresh] = useState(0);
  const detail =
    scriptRead?.scope === scriptScope && (!scriptId || scriptRead.value?.id === scriptId)
      ? scriptRead.value
      : undefined;
  const scriptError = scriptRead?.scope === scriptScope ? scriptRead.error : undefined;
  const readingScript = visible && step >= 3 && !!campaignId;

  useEffect(() => {
    if (!readingScript || !productId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    let id = scriptId;
    async function read() {
      try {
        if (!id) {
          const candidates = (await studioApi.list(productId)).filter(
            (item) => item.campaignId === campaignId,
          );
          const bound =
            collaborationId &&
            candidates.find(
              (item) => item.collaborationId === collaborationId && usableScript(item),
            );
          id = (bound || candidates.find((item) => !item.collaborationId))?.id || '';
        }
        const value = id ? await studioApi.get(id) : null;
        if (!active) return;
        setScriptRead({ scope: scriptScope, value });
        if (loadingScript(value)) timer = setTimeout(() => void read(), 2000);
      } catch (cause) {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 404 && id) {
          if (current.current.scriptId === id)
            update({ scriptId: '', confirmed: undefined, edits: undefined });
          id = '';
        }
        setScriptRead({
          scope: scriptScope,
          error: errorMessage(cause, 'Nu am putut verifica scenariul.'),
        });
        timer = setTimeout(() => void read(), 5000);
      }
    }
    void read();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    campaignId,
    collaborationId,
    current,
    productId,
    readingScript,
    scriptId,
    scriptRefresh,
    scriptScope,
    update,
  ]);

  const version = detail?.version;
  const detailId = detail?.id;
  const productionKey = JSON.stringify([detailId, version, collaborationId]);
  const [production, setProduction] = useState<{
    key: string;
    eligibility?: Eligibility;
    job?: VideoJob | null;
    error?: string;
  }>();
  const eligibility = production?.key === productionKey ? production.eligibility || null : null;
  const job = production?.key === productionKey ? production.job || null : null;
  const statusError = production?.key === productionKey ? production.error : undefined;
  const observing = visible && step >= 4 && usableScript(detail);

  useEffect(() => {
    if (!observing || !detailId || !version || !collaborationId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function read() {
      const [permission, video] = await Promise.allSettled([
        studioApi.eligibility(detailId!, collaborationId, version),
        studioApi.videoStatus(detailId!, collaborationId, version!),
      ]);
      if (!active) return;
      if (
        permission.status === 'rejected' &&
        permission.reason instanceof ApiError &&
        permission.reason.status === 409
      ) {
        setScriptRefresh((value) => value + 1);
      }
      setProduction((previous) => ({
        key: productionKey,
        eligibility: permission.status === 'fulfilled' ? permission.value : undefined,
        job:
          video.status === 'fulfilled'
            ? video.value.job
            : previous?.key === productionKey
              ? previous.job
              : null,
        error:
          permission.status === 'rejected' || video.status === 'rejected'
            ? 'Nu am putut actualiza starea. Verificăm din nou în câteva secunde.'
            : undefined,
      }));
      const running =
        video.status === 'fulfilled' &&
        video.value.job &&
        !['READY', 'FAILED'].includes(video.value.job.status);
      timer = setTimeout(() => void read(), running ? 1800 : 5000);
    }
    void read();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [collaborationId, detailId, observing, productionKey, productionRefresh, version]);

  const fields = product ? creativeBrief(draft, product, campaign) : null;
  const changedBrief =
    campaign && fields
      ? Object.entries(fields).some(
          ([field, value]) =>
            JSON.stringify(value) !==
            JSON.stringify(campaign[field as keyof CampaignCreativeBrief]),
        )
      : false;
  const ready = usableScript(detail) && !!detail?.content;
  const signature = draftSignature(draft);
  const confirmed =
    !!detail &&
    draft.confirmed?.id === detail.id &&
    draft.confirmed.version === detail.version &&
    draft.confirmed.brief === signature;
  const editedDialogue =
    detail && draft.edits?.id === detail.id && draft.edits.version === detail.version
      ? draft.edits.dialogue
      : undefined;

  const run = async (label: string, fallback: string, fn: () => Promise<void>) => {
    if (action.current) return;
    action.current = label;
    setBusy(label);
    setError('');
    try {
      await fn();
    } catch (cause) {
      setError(errorMessage(cause, fallback));
    } finally {
      action.current = '';
      setBusy('');
    }
  };

  const selectSource = (selectedProduct: BrandProduct, selectedCampaign?: BrandCampaign) => {
    if (draft.productId === selectedProduct.id && draft.campaignId === (selectedCampaign?.id || ''))
      return;
    setError('');
    setInvalid(false);
    setSent(false);
    setEditScript(false);
    const saved = selectedCampaign && loadDraft(campaignDraftKey(accountId, selectedCampaign.id));
    if (saved && saved.campaignId !== draft.campaignId) {
      setDirection('forward');
      focusStep.current = saved.step !== 0;
      update(() => saved);
    } else {
      update(() => newDraft(selectedProduct, selectedCampaign, deepLinkedCreator));
    }
  };

  const chooseCreator = (id: string) => {
    setError('');
    setSent(false);
    update({
      creatorId: id,
      collaborationId: '',
      scriptId: '',
      confirmed: undefined,
      edits: undefined,
      scriptRequest: undefined,
    });
  };

  const next = () => {
    if (!product) {
      setError('Alege un produs sau o campanie pentru a continua.');
      return;
    }
    if (step === 1 && !creator?.aiLicensingAvailable) {
      setError('Alege un creator disponibil pentru reclame.');
      return;
    }
    go(step + 1);
  };

  const generateScript = (regenerate = false) => {
    if (!product || !fields) return;
    if (fields.brief.length < 15) {
      setInvalid(true);
      setError('Scrie un mesaj principal de cel puțin 15 caractere.');
      return;
    }
    if ((fields.requirements?.length ?? 0) > 3000) {
      setError('Scurtează beneficiile sau indicațiile la cel mult 3.000 de caractere în total.');
      return;
    }
    void run('script', 'Nu am putut porni generarea scenariului. Încearcă din nou.', async () => {
      let id = campaignId;
      let created = campaign;
      if (!id) {
        const today = new Date();
        const payload: CampaignCreate = {
          ...fields,
          name: product.name.length >= 3 ? product.name : `Reclamă pentru ${product.name}`,
          productId: product.id,
          productName: product.name,
          type: 'ai_ads',
          status: 'draft',
          objective: 'Lansare produs',
          budget: Math.max(500, creator?.aiLicensingRate || 0),
          startDate: today.toISOString().slice(0, 10),
          endDate: new Date(today.getTime() + 30 * 86400000).toISOString().slice(0, 10),
          deliverables: [],
          creators: [],
          restrictions: '',
          autoGenerateScript: false,
        };
        const creation = current.current.creation || { key: crypto.randomUUID(), payload };
        update({ creation });
        created = await brandApi.createCampaign(creation.payload, creation.key);
        id = created.id;
        update({ campaignId: id, creation: undefined });
        onCampaign(created);
      }
      if (
        created &&
        Object.entries(fields).some(
          ([field, value]) =>
            JSON.stringify(value) !==
            JSON.stringify(created![field as keyof CampaignCreativeBrief]),
        )
      ) {
        onCampaign(await brandApi.updateCreativeBrief(id, fields));
      }
      const reference =
        regenerate && detail
          ? { scriptId: detail.id, version: detail.version }
          : { scriptId: '', version: 0 };
      const pending = current.current.scriptRequest;
      const request =
        pending && pending.scriptId === reference.scriptId && pending.version === reference.version
          ? pending
          : { ...reference, key: crypto.randomUUID() };
      update({ scriptRequest: request });
      const result = reference.scriptId
        ? await studioApi.regenerate(reference.scriptId, reference.version, '', false, request.key)
        : await studioApi.generate(
            { campaignId: id, productId: product.id, collaborationId: null },
            request.key,
          );
      setScriptRead(undefined);
      setEditScript(false);
      update({
        scriptId: result.id,
        scriptRequest: undefined,
        confirmed: undefined,
        edits: undefined,
      });
      setScriptRefresh((value) => value + 1);
    });
  };

  const confirmScript = () => {
    if (!ready || !detail?.content || changedBrief) return;
    void run('confirm', 'Nu am putut salva scenariul. Încearcă din nou.', async () => {
      let saved = detail;
      if (editedDialogue) {
        const scenes = detail.content!.scenes.map((scene, index) => {
          const dialogue = editedDialogue[index]?.trim() || '';
          return dialogue === scene.dialogue
            ? scene
            : { ...scene, dialogue, audioScript: dialogue };
        });
        if (
          scenes.some((scene, index) => scene.dialogue !== detail.content!.scenes[index].dialogue)
        ) {
          saved = await studioApi.save(detail.id, detail.version, { scenes });
          setScriptRead({ scope: scriptScope, value: saved });
        }
      }
      update({
        scriptId: saved.id,
        confirmed: { id: saved.id, version: saved.version, brief: signature },
        edits: undefined,
      });
      setEditScript(false);
      go(4);
    });
  };

  const requestApproval = () => {
    if (!campaignId || !creatorId || !detail || !confirmed) return;
    void run('consent', 'Nu am putut trimite cererea. Încearcă din nou.', async () => {
      const id =
        collaborationId && campaign?.status !== 'draft'
          ? collaborationId
          : (await brandApi.inviteAiCreator(campaignId, creatorId)).collaborationId;
      update({ collaborationId: id });
      if (campaign?.status === 'draft') {
        onCampaign({ ...campaign, status: 'active' });
        void brandApi
          .getCampaign(campaignId)
          .then(onCampaign)
          .catch(() => undefined);
      }
      const result = await studioApi.requestApproval(detail.id, id, detail.version);
      if (!result.approvalRequested && !result.allowed)
        throw new Error('Cererea nu a fost salvată.');
      setProduction({ key: JSON.stringify([detail.id, detail.version, id]), eligibility: result });
      setSent(true);
      setProductionRefresh((value) => value + 1);
    });
  };

  const launch = () => {
    if (!eligibility?.allowed || !detail || !collaborationId || !confirmed) return;
    void run(
      'video',
      'Nu am putut porni producția video. Verifică disponibilitatea și încearcă din nou.',
      async () => {
        try {
          const started = await studioApi.video(detail.id, collaborationId, detail.version);
          setProduction({ key: productionKey, eligibility, job: started });
          setProductionRefresh((value) => value + 1);
          onVideo();
          if (step !== 5) go(5);
        } catch (cause) {
          setProductionRefresh((value) => value + 1);
          throw cause;
        }
      },
    );
  };

  const reset = () => {
    setEditScript(false);
    go(0);
    update(() => newDraft());
  };
  const scriptLoading =
    loadingScript(detail) ||
    busy === 'script' ||
    (readingScript && detail === undefined && !scriptError);
  const showScript = ready && !scriptLoading;
  const currentStep = STEPS[step];
  const isComplete = step === 5 && job?.status === 'READY' && eligibility?.allowed;
  const storyInputs = (
    <StoryFields draft={draft} invalid={invalid} disabled={!!busy} update={update} />
  );
  let content: ReactNode;

  if (showNewProduct) {
    content = (
      <QuickProduct
        onBack={products.length ? () => setAddProduct(false) : undefined}
        onSave={(saved) => {
          onProduct(saved);
          setDirection('forward');
          setAddProduct(false);
          setError('');
          focusStep.current = true;
          update(() => ({ ...newDraft(saved, undefined, deepLinkedCreator), step: 1 }));
        }}
      />
    );
  } else if (step === 0) {
    content = (
      <ProductChoices
        products={products}
        campaigns={campaigns}
        draft={draft}
        status={campaignsStatus}
        error={campaignsError}
        reload={reloadCampaigns}
        select={selectSource}
        addProduct={() => {
          setError('');
          setAddProduct(true);
        }}
      />
    );
  } else if (step === 1) {
    content = (
      <CreatorChoices
        creators={creators}
        creatorId={creatorId}
        campaign={campaign}
        status={creatorStatus}
        error={creatorResponse?.error}
        reload={() => setCreatorRefresh((value) => value + 1)}
        select={chooseCreator}
      />
    );
  } else if (step === 2) {
    content = <DirectionChoices draft={draft} update={update} />;
  } else if (step === 3) {
    content = (
      <>
        {showScript && detail?.content ? (
          <>
            <ScriptPage
              script={detail.content}
              dialogue={
                editScript || editedDialogue
                  ? editedDialogue || detail.content.scenes.map((scene) => scene.dialogue)
                  : undefined
              }
              onEdit={(dialogue) =>
                update({ edits: { id: detail.id, version: detail.version, dialogue } })
              }
            />
            <div className="studio-inline-actions">
              <Button
                tone="dark"
                variant="secondary"
                disabled={!!busy}
                icon={<Pencil size={16} aria-hidden />}
                onClick={() => setEditScript(true)}
              >
                Editează scenariul
              </Button>
              <Button
                tone="dark"
                variant="ghost"
                disabled={!!busy}
                icon={<RotateCcw size={16} aria-hidden />}
                onClick={() => generateScript(true)}
              >
                Regenerează scenariul
              </Button>
            </div>
            <details className="studio-details">
              <summary>Modifică mesajul reclamei</summary>
              {storyInputs}
            </details>
            {changedBrief && (
              <p className="studio-note" role="status">
                Actualizează scenariul pentru a include modificările.
              </p>
            )}
          </>
        ) : scriptLoading ? (
          <div className="studio-script-wait" role="status" aria-live="polite">
            <StudioMotion kind="document" />
            <p>
              {detail?.status === 'PENDING'
                ? 'Scenariul a intrat în coadă.'
                : detail?.status === 'GENERATING'
                  ? 'Scriem scenariul…'
                  : 'Pregătim scenariul…'}
            </p>
          </div>
        ) : (
          <>
            {detail?.status === 'FAILED' && (
              <p className="studio-error" role="alert">
                Generarea scenariului a eșuat. Poți încerca din nou.
              </p>
            )}
            {(detail?.status === 'OUTDATED' || (changedBrief && ready)) && (
              <p className="studio-note" role="status">
                Actualizează scenariul pentru a include modificările.
              </p>
            )}
            {storyInputs}
          </>
        )}
      </>
    );
  } else if (step === 4) {
    content =
      showScript && !changedBrief && confirmed && detail?.content ? (
        <>
          <ReviewSummary
            draft={draft}
            product={product}
            creator={creator}
            campaign={campaign}
            script={detail.content}
          />
          <ConsentPanel
            eligibility={eligibility}
            collaborationId={campaign?.status === 'draft' ? '' : collaborationId}
            campaignId={campaignId}
            job={job}
            busy={busy}
            sent={sent}
            onRequest={requestApproval}
            onVideo={launch}
            onCreator={() => go(1)}
            onStory={() => go(3)}
            onOpenVideo={() => go(5)}
          />
        </>
      ) : (
        <div className="studio-script-wait">
          <StudioMotion kind="document" />
          {scriptLoading ? (
            <p role="status">Verificăm scenariul…</p>
          ) : (
            <>
              <p>Confirmă versiunea curentă a scenariului ca să continui.</p>
              <Button tone="dark" onClick={() => go(3)}>
                Vezi scenariul
              </Button>
            </>
          )}
        </div>
      );
  } else {
    content = (
      <VideoStage
        job={job}
        eligibility={eligibility}
        transcript={detail?.content?.script}
        busy={busy}
        onRetry={launch}
        onReview={() => go(4)}
        onRevise={() => {
          setEditScript(true);
          go(3);
        }}
      />
    );
  }

  return (
    <div className="studio-wizard">
      <ol className="studio-progress" aria-label="Pașii reclamei">
        {STEPS.map((item, index) => (
          <li
            key={item.label}
            aria-current={index === step ? 'step' : undefined}
            data-done={index < step}
          >
            <span className="studio-progress-dot" aria-hidden>
              {index < step ? <Check size={13} strokeWidth={2.5} /> : index + 1}
            </span>
            <span>{item.label}</span>
          </li>
        ))}
      </ol>
      <div className={cn('studio-stage', step < 3 && 'studio-stage-split')} data-step={step + 1}>
        <section
          key={step}
          data-direction={direction}
          className="studio-panel"
          aria-labelledby={headingId}
        >
          <div className="studio-step-head">
            <span className="studio-step-index">
              Pasul {step + 1} din {STEPS.length}
            </span>
            <h2 id={headingId} ref={titleRef} tabIndex={-1}>
              {isComplete ? 'Reclama ta este gata' : currentStep.title}
            </h2>
            {showNewProduct ? (
              <p>Adaugă produsul, apoi alege influencerul pentru videoclip.</p>
            ) : (
              currentStep.description && <p>{currentStep.description}</p>
            )}
          </div>
          {draft.productId && !product && step > 0 ? (
            <p className="studio-error" role="alert">
              Produsul selectat nu mai este disponibil. Alege alt produs.
            </p>
          ) : (
            content
          )}
          {(error || scriptError || statusError) && (
            <p className="studio-error" role={error ? 'alert' : 'status'}>
              {error || scriptError || statusError}
            </p>
          )}
          {!showNewProduct && (
            <div className="studio-navigation">
              {step > 0 && (
                <Button
                  tone="dark"
                  variant="ghost"
                  disabled={!!busy}
                  icon={<ArrowLeft size={17} aria-hidden />}
                  onClick={() => go(product ? step - 1 : 0)}
                >
                  Înapoi
                </Button>
              )}
              {step < 3 && (
                <Button tone="dark" className="studio-next" onClick={next}>
                  Continuă <ArrowRight size={17} aria-hidden />
                </Button>
              )}
              {step === 3 &&
                !scriptLoading &&
                (showScript && !changedBrief ? (
                  <Button
                    tone="dark"
                    className="studio-next"
                    loading={busy === 'confirm'}
                    icon={<Check size={17} aria-hidden />}
                    onClick={confirmScript}
                  >
                    Confirmă scenariul
                  </Button>
                ) : (
                  <Button
                    tone="dark"
                    className="studio-next"
                    icon={<Sparkles size={17} aria-hidden />}
                    onClick={() =>
                      generateScript(detail?.status === 'FAILED' || detail?.status === 'OUTDATED')
                    }
                  >
                    {detail?.status === 'FAILED'
                      ? 'Reîncearcă generarea'
                      : detail?.content
                        ? 'Actualizează scenariul'
                        : 'Generează scenariul'}
                  </Button>
                ))}
              {step >= 4 && campaignId && (
                <p className="studio-saved">
                  <Check size={15} aria-hidden /> Progres salvat
                </p>
              )}
              {isComplete && (
                <Button tone="dark" variant="ghost" onClick={reset}>
                  Creează altă reclamă
                </Button>
              )}
            </div>
          )}
        </section>
        {step < 3 && <StudioLook product={product} draft={draft} creator={creator} />}
      </div>
    </div>
  );
}
