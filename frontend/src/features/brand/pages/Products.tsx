import { readProductImage } from '../ai-studio/product-image';
import { PromptEditor } from '../ai-studio/PromptEditor';
import { studioApi, statusLabel, type ScriptSummary } from '../ai-studio/api';
import { useEffect, useState } from 'react';
import { Eye, PackagePlus, Pencil, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LinkButton,
  Modal,
  PageHeader,
  ResourceView,
  TextArea,
  TextField,
} from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandProduct } from '../api/types';

const emptyProduct = (): BrandProduct => ({
  id: '',
  name: '',
  category: 'Beauty',
  price: 120,
  sku: '',
  url: '',
  description: '',
  keyBenefits: [],
  targetAudience: '',
  active: true,
});

export default function Products() {
  const r = useResource<BrandProduct[]>(brandApi.getProducts, []);
  const [promptProduct, setPromptProduct] = useState<BrandProduct | null>(null);
  const [summaries, setSummaries] = useState<ScriptSummary[]>([]);
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const list = await studioApi.summaries();
        if (!alive) return;
        setSummaries(list);
        if (list.some((s) => s.status === 'PENDING' || s.status === 'GENERATING'))
          timer = setTimeout(load, 3000);
      } catch {
        /* Product CRUD remains usable if script status is unavailable. */
      }
    };
    void load();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [promptProduct]);
  const [editing, setEditing] = useState<BrandProduct | null>(null);
  const [preview, setPreview] = useState<BrandProduct | null>(null);
  const [benefitsText, setBenefitsText] = useState('');
  const [err, setErr] = useState<string>();
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing(emptyProduct());
    setBenefitsText('');
    setErr(undefined);
  };
  const openEdit = (p: BrandProduct) => {
    setEditing({ ...p });
    setBenefitsText(p.keyBenefits.join('\n'));
    setErr(undefined);
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.name.trim()) return setErr('Numele produsului este obligatoriu.');
    setSaving(true);
    const payload: BrandProduct = {
      ...editing,
      id: editing.id,
      keyBenefits: benefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      const saved = await brandApi.saveProduct(payload);
      r.setData((list) => {
        const exists = list.some((x) => x.id === saved.id);
        return exists ? list.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...list];
      });
      setSaving(false);
      setEditing(null);
      toast.success(`Produsul „${saved.name}” a fost salvat.`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Salvarea a eșuat.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: BrandProduct) => {
    if (!window.confirm(`Ștergi produsul „${p.name}”?`)) return;
    try {
      await brandApi.deleteProduct(p.id);
      r.setData((list) => list.filter((x) => x.id !== p.id));
      toast.info(`Produsul „${p.name}” a fost eliminat.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ștergerea a eșuat.');
    }
  };

  return (
    <>
      <PageHeader
        title="Produsele companiei"
        description="Produsele configurate aici sunt folosite în AI Matching, campanii și Generatorul de reclame AI."
        actions={
          <Button tone="dark" icon={<PackagePlus size={18} aria-hidden />} onClick={openNew}>
            Adaugă produs
          </Button>
        }
      />

      <ResourceView {...r}>
        {r.data.length === 0 ? (
          <EmptyState
            title="Nu ai produse adăugate"
            description="Adaugă produsele pe care vrei să le promovezi prin colaborări sau reclame AI."
            action={
              <Button icon={<PackagePlus size={18} aria-hidden />} onClick={openNew}>
                Adaugă primul produs
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {r.data.map((p) => (
              <Card key={p.id} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-caption font-semibold text-muted-light">
                      {p.category} · {p.sku || 'Fără SKU'}
                    </p>
                    <h2 className="text-h3 font-semibold">{p.name}</h2>
                  </div>
                  <Badge status={p.active ? 'success' : 'neutral'} icon={false}>
                    {p.active ? 'Activ' : 'Inactiv'}
                  </Badge>
                </div>
                {summaries
                  .filter((s) => s.productId === p.id)
                  .map((s) => (
                    <p key={s.id} className="text-caption text-muted-light">
                      {statusLabel[s.status]} · v{s.version}
                    </p>
                  ))}
                <p className="text-h2 font-bold">{fmtMoney(p.price)}</p>
                <p className="text-body text-muted-light">{p.description}</p>
                {p.keyBenefits.length > 0 && (
                  <ul className="space-y-1 rounded-control bg-surface-secondary p-3 text-caption">
                    {p.keyBenefits.map((b) => (
                      <li key={b}>• {b}</li>
                    ))}
                  </ul>
                )}
                <p className="text-caption text-muted-light">
                  <strong>Public țintă:</strong> {p.targetAudience || 'Nespecificat'}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border-light pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Pencil size={16} aria-hidden />}
                    onClick={() => openEdit(p)}
                  >
                    Editează
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Trash2 size={16} aria-hidden />}
                    onClick={() => remove(p)}
                  >
                    Șterge
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Sparkles size={16} aria-hidden />}
                    onClick={() => setPromptProduct(p)}
                  >
                    Vezi prompt
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto"
                    icon={<Eye size={16} aria-hidden />}
                    onClick={() => setPreview(p)}
                  >
                    Previzualizare
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </ResourceView>

      {promptProduct && (
        <PromptEditor product={promptProduct} onClose={() => setPromptProduct(null)} />
      )}
      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.name ?? 'Fișă produs'}
        footer={
          preview && (
            <>
              <LinkButton
                to={`/brand/matching?product=${encodeURIComponent(preview.id)}`}
                variant="secondary"
                icon={<Sparkles size={16} aria-hidden />}
              >
                Recomandări AI
              </LinkButton>
              <LinkButton
                to={`/brand/ai-studio?product=${encodeURIComponent(preview.id)}`}
                icon={<Wand2 size={16} aria-hidden />}
              >
                Generează reclamă AI
              </LinkButton>
            </>
          )
        }
      >
        {preview && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge status="neutral" icon={false}>
                {preview.category} · {preview.sku || 'Fara SKU'}
              </Badge>
              <span className="text-h3 font-bold">{fmtMoney(preview.price)}</span>
            </div>
            <p className="text-body">{preview.description || 'Fără descriere.'}</p>
            {preview.keyBenefits.length > 0 && (
              <div>
                <p className="mb-1.5 text-caption font-semibold text-muted-light">
                  Beneficii cheie
                </p>
                <ul className="space-y-1 rounded-control bg-surface-secondary p-3 text-body">
                  {preview.keyBenefits.map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-caption text-muted-light">
              <strong>Public țintă:</strong> {preview.targetAudience || 'Nespecificat'}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Editează produs' : 'Produs nou'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Anulează
            </Button>
            <Button loading={saving} onClick={save}>
              Salvează produsul
            </Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              className="sm:col-span-2"
              label="Nume produs"
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              error={err}
            />
            <TextField
              label="Categorie"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
            />
            <TextField
              label="Preț (RON)"
              type="number"
              min={0}
              value={editing.price}
              onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
            />
            <label className="sm:col-span-2 grid gap-2">
              Imagine produs (opțional)
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void readProductImage(file)
                  .then((imageUrl) => setEditing((current) => current && { ...current, imageUrl }))
                  .catch((error: Error) => setErr(error.message));
              }} />
              {editing.imageUrl && <img className="max-h-24 object-contain" src={editing.imageUrl} alt="Imagine produs" />}
            </label>
            <TextField
              label="SKU"
              value={editing.sku}
              onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
            />
            <TextField
              label="Link produs (opțional)"
              type="url"
              value={editing.url}
              onChange={(e) => setEditing({ ...editing, url: e.target.value })}
            />
            <TextArea
              className="sm:col-span-2"
              label="Descriere"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
            <TextArea
              className="sm:col-span-2"
              label="Beneficii cheie (câte unul pe linie)"
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
            />
            <TextField
              className="sm:col-span-2"
              label="Public țintă"
              value={editing.targetAudience}
              onChange={(e) => setEditing({ ...editing, targetAudience: e.target.value })}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
