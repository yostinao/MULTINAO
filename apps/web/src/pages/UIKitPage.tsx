
import { useState } from 'react'
import { motion, MotionConfig } from 'motion/react'
import { Gamepad2, Users, User, Hash, Settings } from 'lucide-react'

import Logo from '../components/common/Logo'

import {
  Button,
  Card,
  Input,
  Badge,
  Avatar,
  Progress,
  Spinner,
} from '../components/ui'

function App() {
  const [loading, setLoading] = useState(false)
  const [username, setUsername] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [round, setRound] = useState(4)

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-dvh bg-midnight px-4 py-8 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-5xl space-y-6"
        >
          <header className="flex flex-wrap items-center justify-between gap-4">
            <h1>
              <Logo size="md" />
            </h1>

            <Badge variant="primary">
              v0.2.0 - UI Kit
            </Badge>
          </header>

          <div>
            <h2 className="text-2xl font-bold">
              Sistema de diseño Eclipse
            </h2>

            <p className="mt-2 text-sm text-muted">
              Biblioteca de componentes de MULTINAO.
            </p>
          </div>

          <Card>
            <h2 className="mb-4 text-lg font-bold">
              Botones
            </h2>

            <div className="flex flex-wrap gap-3">
              <Button>
                <Gamepad2 size={18} />
                Jugar ahora
              </Button>

              <Button variant="secondary">
                <Users size={18} />
                Crear sala
              </Button>

              <Button variant="ghost">
                Cancelar
              </Button>

              <Button variant="danger">
                Abandonar
              </Button>

              <Button disabled>
                Deshabilitado
              </Button>

              <Button
                loading={loading}
                onClick={() => {
                  setLoading(true)
                  window.setTimeout(() => setLoading(false), 1500)
                }}
              >
                {loading ? 'Cargando' : 'Probar carga'}
              </Button>
            </div>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-lg font-bold">
                Campos de texto
              </h2>

              <div className="space-y-4">
                <Input
                  label="Nombre de usuario"
                  placeholder="Tu nombre"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  icon={<User size={18} />}
                />

                <Input
                  label="Código de sala"
                  placeholder="ABC123"
                  value={roomCode}
                  onChange={(event) => {
                    setRoomCode(event.target.value.toUpperCase())
                  }}
                  maxLength={6}
                  icon={<Hash size={18} />}
                />

                <Input
                  label="Campo con error"
                  defaultValue="ABC"
                  error="Código de sala incorrecto"
                />
              </div>
            </Card>

            <Card>
              <h2 className="mb-4 text-lg font-bold">
                Estados y jugadores
              </h2>

              <div className="flex flex-wrap gap-2">
                <Badge variant="success" dot>Conectado</Badge>
                <Badge dot>Desconectado</Badge>
                <Badge variant="primary" dot>En partida</Badge>
                <Badge variant="warning" dot>Esperando</Badge>
                <Badge variant="danger">Derrota</Badge>
                <Badge variant="special">Personalizada</Badge>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Avatar name="Jugador 1" online size="sm" />
                <Avatar name="Jugador 2" online={false} />
                <Avatar name="Invitado" size="lg" />
                <Avatar name="CPU" size="xl" />
              </div>
            </Card>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Card interactive>
              <Gamepad2 className="mb-4 h-8 w-8 text-electric" />

              <h2 className="text-xl font-bold">
                Partida competitiva
              </h2>

              <p className="mt-2 text-sm text-muted">
                Compite siguiendo las reglas oficiales.
              </p>

              <Button className="mt-5 w-full">
                Jugar
              </Button>
            </Card>

            <Card interactive>
              <Settings className="mb-4 h-8 w-8 text-special" />

              <h2 className="text-xl font-bold">
                Partida personalizada
              </h2>

              <p className="mt-2 text-sm text-muted">
                Configura las reglas a tu manera.
              </p>

              <Button
                variant="secondary"
                className="mt-5 w-full"
              >
                Configurar
              </Button>
            </Card>
          </div>

          <Card className="space-y-5">
            <h2 className="text-lg font-bold">
              Barras de progreso
            </h2>

            <Progress
              label="Tiempo restante"
              value={23}
              max={30}
              showValue
            />

            <Progress
              label="Rondas completadas"
              value={round}
              max={7}
              variant="success"
              showValue
            />

            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setRound((previous) => Math.max(0, previous - 1))}
              >
                -1 ronda
              </Button>

              <Button
                size="sm"
                onClick={() => setRound((previous) => Math.min(7, previous + 1))}
              >
                +1 ronda
              </Button>
            </div>

            <Progress
              label="Jugadores conectados"
              value={2}
              max={4}
              variant="special"
              showValue
            />
          </Card>

          <Card>
            <Spinner size="lg" />
          </Card>

          <footer className="py-4 text-center text-xs text-muted">
            MULTINAO · Entorno de desarrollo
          </footer>
        </motion.div>
      </main>
    </MotionConfig>
  )
}

export default App
