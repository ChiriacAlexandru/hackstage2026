import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from './Avatar';
import { useSession } from '@/core/session';
import { saveProfile } from '@/features/public/api/auth';

export function useProfileEditor() {
  const {session, refresh} = useSession();
  const [avatar, setAvatar] = useState<string | null>();
  const [saving, setSaving] = useState(false);
  async function save(fields: object) {
    if (!session.profile || saving) return;
    setSaving(true);
    try {
      await saveProfile(session.profile.role, {...fields, avatar});
      await refresh();
      setAvatar(undefined);
      toast.success('Profilul a fost salvat.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Salvarea a eșuat.');
    } finally { setSaving(false); }
  }
  return {session, save, saving, setAvatar, src: avatar === undefined ? session.avatar : avatar || undefined};
}

export function ProfilePicture({src, name, onChange}: {
  src?: string; name: string; onChange: (value: string | null) => void;
}) {
  return <div className="mb-5 flex flex-wrap items-center gap-4">
    <Avatar name={name || '?'} size={72} src={src} className="size-[72px]" />
    <div className="min-w-0">
      <label className="block font-semibold">Fotografie de profil
        <input type="file" accept="image/jpeg,image/png" className="mt-2 block w-full text-caption" onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          if (!['image/png','image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024) {
            toast.error('Alege un JPG sau PNG de maximum 2 MB.'); return;
          }
          const reader = new FileReader();
          reader.onload = () => onChange(String(reader.result));
          reader.onerror = () => toast.error('Fișierul nu a putut fi citit.');
          reader.readAsDataURL(file);
        }}/>
      </label>
      <p className="mt-1 text-caption text-muted-light">JPG sau PNG, maximum 2 MB. Fotografia se actualizează la salvare.</p>
      {src && <button type="button" className="mt-2 underline" onClick={()=>onChange(null)}>Elimină fotografia</button>}
    </div>
  </div>;
}
