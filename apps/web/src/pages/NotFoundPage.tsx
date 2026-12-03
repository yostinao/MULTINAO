
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="flex flex-col items-center text-center">
        <span className="font-display text-8xl font-bold text-electric sm:text-9xl">
          404
        </span>

        <h1 className="mt-4 text-2xl font-bold">
          Página no encontrada
        </h1>

        <p className="mt-3 text-sm text-muted">
          La página que buscas no existe o ha cambiado de ubicación.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-control bg-electric px-5 py-3 text-sm font-semibold text-midnight hover:bg-electric-hover"
        >
          <ArrowLeft size={18} />
          Volver al inicio
        </Link>
      </div>
    </section>
  )
}
