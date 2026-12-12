import { Card, PageHeader } from '@/shared/components';
export default function UnavailablePage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <p role="status">Această funcționalitate nu este disponibilă încă.</p>
      </Card>
    </>
  );
}
