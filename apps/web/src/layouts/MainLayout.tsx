
import { Outlet } from 'react-router'
import Navbar from '../components/common/Navbar'

export default function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-midnight">
      <Navbar />

      <main className="relative flex flex-1 flex-col">
        <Outlet />
      </main>

      <footer className="shrink-0 border-t border-slate-custom/50 px-5 py-3">
        <div className="mx-auto flex max-w-400 items-center justify-between gap-3 text-xs text-muted">
          <span>MULTINAO</span>
          <span>v0.2.0 · En desarrollo</span>
        </div>
      </footer>
    </div>
  )
}
