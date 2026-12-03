
import {
  Home,
  Layers3,
  UserRound,
  Settings,
  LogIn,
} from 'lucide-react'

import { Link, NavLink } from 'react-router'

import Logo from './Logo'
import { cn } from '../../lib/cn'

const navigation = [
  { label: 'Inicio', path: '/', icon: Home },
  { label: 'Universos', path: '/universos', icon: Layers3 },
  { label: 'Perfil', path: '/perfil', icon: UserRound },
  { label: 'Ajustes', path: '/ajustes', icon: Settings },
]

export default function Navbar() {
  return (
    <header className="shrink-0 border-b border-slate-custom bg-navy/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-18 max-w-400 flex-wrap items-center justify-between gap-4 px-5 py-3 lg:px-8">
        <Link to="/" aria-label="MULTINAO - Inicio">
          <Logo size="md" />
        </Link>

        <nav
          aria-label="Navegación principal"
          className="order-3 flex w-full justify-center gap-1 sm:order-0 sm:w-auto"
        >
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-control',
                  'px-3 py-2.5 text-sm font-medium',
                  'transition-colors duration-200',
                  isActive
                    ? 'bg-electric/15 text-electric-hover'
                    : 'text-muted hover:bg-surface-hover hover:text-ice',
                )
              }
            >
              <Icon size={18} />

              <span className="hidden sm:inline">
                {label}
              </span>

              <span className="sr-only sm:hidden">
                {label}
              </span>
            </NavLink>
          ))}
        </nav>

        <Link
          to="/login"
          className="
            inline-flex items-center justify-center gap-2
            rounded-control border border-electric/40
            bg-electric/10 px-4 py-2.5 text-sm
            font-semibold text-electric-hover
            transition-colors hover:bg-electric/20
          "
        >
          <LogIn size={17} />

          <span className="hidden lg:inline">
            Iniciar sesión
          </span>

          <span className="lg:hidden">
            Entrar
          </span>
        </Link>
      </div>
    </header>
  )
}
