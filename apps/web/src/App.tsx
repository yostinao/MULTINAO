import { motion } from 'motion/react'

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-midnight px-6">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="flex flex-col items-center text-center"
      >
        <svg
          viewBox="0 0 120 120"
          className="mb-6 h-28 w-28"
          aria-label="Logo de MULTINAO"
        >
          <polygon
            points="60,5 108,32 108,88 60,115 12,88 12,32"
            fill="#111827"
            stroke="#3B82F6"
            strokeWidth="4"
          />

          <path
            d="M35 85 V35 L60 60 L85 35 V85"
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="9"
            strokeLinejoin="bevel"
          />
        </svg>

        <h1 className="text-4xl font-bold tracking-widest sm:text-6xl">
          MULTI<span className="text-electric">NAO</span>
        </h1>

        <p className="mt-4 text-sm text-slate-400 sm:text-lg">
          Cultura geek. Conocimiento. Competición.
        </p>

        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 rounded-full border border-electric/30 bg-electric/10 px-5 py-2 text-sm text-electric"
        >
          v0.1.0 — En desarrollo
        </motion.div>
      </motion.div>
    </main>
  )
}

export default App
