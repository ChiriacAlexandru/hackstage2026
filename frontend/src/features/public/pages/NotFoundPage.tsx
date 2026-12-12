import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { ButtonLink, EmptyState } from '../shared/components/ui'

export default function NotFoundPage() {
  useDocumentTitle('Pagină inexistentă')
  return (
    <div className="container-page py-20">
      <EmptyState title="Pagina nu există" description="Linkul poate fi greșit sau pagina a fost mutată." action={<><ButtonLink to="/">Pagina principală</ButtonLink><ButtonLink to="/explore" variant="outlineLight">Explorează creatori</ButtonLink></>} />
    </div>
  )
}
