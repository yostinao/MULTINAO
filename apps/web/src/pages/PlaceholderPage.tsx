
import { motion } from 'motion/react'
import { Construction, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

import { Badge } from '../components/ui'

interface PlaceholderPageProps {
  title: string
  description: string
}

export default function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-12">
      <motion.div
        key={title}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex max-w-xl flex-col items-center text-center"
      >
        <div className="mb-6 rounded-2xl border border-electric/20 bg-electric/10 p-5">
          <Construction
            size={36}
            className="text-electric"
          />
        </div>

        <Badge variant="primary">
          En desarrollo
        </Badge>

        <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          {description}
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-electric-hover hover:text-ice"
        >
          <ArrowLeft size={17} />
          Volver al inicio
        </Link>
      </motion.div>
    </section>
  )
}
