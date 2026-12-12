import { readProductImage } from './product-image';
import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandProduct } from '../api/types';

export function QuickProduct({
  onSave,
  onBack,
}: {
  onSave: (product: BrandProduct) => void;
  onBack?: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const category = String(form.get('category') ?? '').trim();
    if (!name || !category) {
      setError('Completează numele produsului și categoria.');
      return;
    }

    pending.current = true;
    setSaving(true);
    setError('');
    try {
      const product = await brandApi.saveProduct({
        id: '',
        name,
        category,
        description: String(form.get('description') ?? '').trim(),
        imageUrl: await (async () => {
          const file = form.get('image');
          return file instanceof File && file.size ? readProductImage(file) : '';
        })(),
        price: Number(form.get('price') || 0),
        sku: '',
        url: '',
        keyBenefits: [],
        targetAudience: '',
        active: true,
      });
      onSave(product);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Produsul nu a putut fi salvat. Încearcă din nou.',
      );
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <form className="studio-quick-product" onSubmit={(event) => void submit(event)}>
      <label className="studio-field">
        <span>Nume produs</span>
        <input
          name="name"
          required
          maxLength={160}
          placeholder="De exemplu, cafea de specialitate"
        />
      </label>
      <label className="studio-field">
        <span>Categorie</span>
        <input
          name="category"
          required
          maxLength={100}
          placeholder="De exemplu, alimente și băuturi"
        />
      </label>
      <label className="studio-field">
        <span>Descriere scurtă (opțional)</span>
        <textarea name="description" rows={3} maxLength={6000} />
      </label>
      <details className="studio-details">
        <summary>Imagine și preț (opțional)</summary>
        <div className="studio-quick-product">
          <label className="studio-field">
            <span>Imaginea produsului</span>
            <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
          </label>
          <label className="studio-field">
            <span>Preț (RON)</span>
            <input name="price" type="number" min={0} max={999999999} step={0.01} />
          </label>
        </div>
      </details>
      {error && (
        <p className="studio-error" role="alert">
          {error}
        </p>
      )}
      <div className="studio-navigation">
        {onBack && (
          <Button
            tone="dark"
            variant="ghost"
            disabled={saving}
            onClick={onBack}
            icon={<ArrowLeft size={17} aria-hidden />}
          >
            Înapoi la produse
          </Button>
        )}
        <Button type="submit" tone="dark" className="studio-next" loading={saving}>
          Continuă <ArrowRight size={17} aria-hidden />
        </Button>
      </div>
    </form>
  );
}
