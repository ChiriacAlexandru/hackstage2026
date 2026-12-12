import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  ClipboardCheck,
  FileSignature,
  Inbox,
  Megaphone,
  MessageSquare,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { fmtDateTime } from '@/config/app';
import type { AppNotification } from '@/core/notifications';
import { brandApi } from '@/features/brand/api/client';
import { creatorApi } from '@/features/creator/api/client';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, EmptyState, LinkButton, PageHeader, ResourceView, Tabs } from '@/shared/components';

const kindIcon: Record<AppNotification['kind'], typeof Bell> = {
  approval: ClipboardCheck,
  message: MessageSquare,
  license: FileSignature,
  campaign: Megaphone,
  request: Inbox,
  payment: Wallet,
  system: Bell,
};

export default function NotificationsPage({ audience }: { audience: 'brand' | 'creator' }) {
  const api = audience === 'brand' ? brandApi : creatorApi;
  const r = useResource<AppNotification[]>(() => api.getNotifications(), []);
  const [tab, setTab] = useState<'all' | 'unread'>('all');

  const unreadCount = r.data.filter((n) => !n.read).length;
  const items = tab === 'unread' ? r.data.filter((n) => !n.read) : r.data;

  const markRead = async (id: string) => {
    await api.markNotificationRead(id);
    r.setData((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = async () => {
    await api.markAllNotificationsRead();
    r.setData((list) => list.map((n) => ({ ...n, read: true })));
    toast.success('Toate notificările au fost marcate ca citite.');
  };

  return (
    <>
      <PageHeader
        title="Notificări"
        description={
          audience === 'brand'
            ? 'Actualizări live despre aprobări AI, licențe, livrabile și mesaje de la creatori.'
            : 'Actualizări live despre reclame AI de aprobat, cereri de colaborare, licențe și încasări.'
        }
        actions={
          unreadCount > 0 && (
            <Button tone="dark" variant="secondary" icon={<CheckCheck size={18} aria-hidden />} onClick={markAllRead}>
              Marchează toate ca citite
            </Button>
          )
        }
      />

      <Tabs
        value={tab}
        onChange={setTab}
        label="Filtru notificări"
        tabs={[
          { id: 'all', label: 'Toate', count: r.data.length },
          { id: 'unread', label: 'Necitite', count: unreadCount },
        ]}
      />

      <ResourceView {...r}>
        {items.length === 0 ? (
          <EmptyState
            icon={<Bell size={26} strokeWidth={1.75} aria-hidden />}
            title={tab === 'unread' ? 'Nicio notificare necitită' : 'Nu ai notificări încă'}
            description="Activitatea între panoul de brand și cel de creator apare aici automat."
          />
        ) : (
          <div className="space-y-3">
            {items.map((n) => {
              const Icon = kindIcon[n.kind];
              return (
                <Card
                  key={n.id}
                  className={n.read ? 'opacity-90' : 'border-primary bg-surface'}
                >
                  <div className="flex flex-wrap items-start gap-4">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-control bg-primary-light text-on-light" aria-hidden>
                      <Icon size={20} strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-h3 font-semibold">{n.title}</h2>
                        {!n.read && <Badge status="ai" icon={false}>Nou</Badge>}
                      </div>
                      <p className="mt-1 text-body text-muted-light">{n.body}</p>
                      <p className="mt-2 text-caption text-muted-light">{fmtDateTime(n.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!n.read && (
                        <Button variant="ghost" size="sm" icon={<Check size={16} aria-hidden />} onClick={() => markRead(n.id)}>
                          Marchează citit
                        </Button>
                      )}
                      <LinkButton
                        to={n.to}
                        size="sm"
                        variant={n.read ? 'secondary' : 'primary'}
                        icon={<ArrowRight size={16} aria-hidden />}
                        onClick={() => { if (!n.read) void markRead(n.id); }}
                      >
                        Deschide
                      </LinkButton>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </ResourceView>
    </>
  );
}
