import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'

export function SkipLink() {
  return (
    <a href="#main" className="sr-only z-50 rounded-control bg-surface px-4 py-3 font-semibold text-onlight focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
      Sari la conținut
    </a>
  )
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
