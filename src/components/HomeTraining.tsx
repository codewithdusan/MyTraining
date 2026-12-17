
import { useEffect, useMemo, useState } from 'react'
import {
  Dumbbell,
  CheckCircle2,
  TrendingUp,
  Trophy,
  ChartNoAxesCombined,
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import type { AbsSuperset } from '../types/HomeTraining'

const createEmptySupersets = (completedWorkouts: number): AbsSuperset[] =>
  Array.from({ length: 3 }, () => ({
    exercise1: 10 + completedWorkouts * 2,
    exercise2: 10 + completedWorkouts,
    exercise3: 10 + completedWorkouts * 2,
    exercise4: 20 + completedWorkouts * 2,
    plankSeconds: 0,
  }))

interface HomeTrainingProps {
  pushUpWorkouts: {
    id: string
    date: string
    sets: number[]
  }[]
  absWorkouts: {
    id: string
    date: string
    supersets: AbsSuperset[]
  }[]
  getPushUpTargets: () => number[]
  savePushUpWorkout: (sets: number[]) => void
  saveAbsWorkout: (supersets: AbsSuperset[]) => void
}

export default function HomeTraining({
  pushUpWorkouts,
  absWorkouts,
  getPushUpTargets,
  savePushUpWorkout,
  saveAbsWorkout,
}: HomeTrainingProps) {
  const targets = getPushUpTargets()

  const [failureReps, setFailureReps] = useState('')
  const [supersets, setSupersets] = useState<AbsSuperset[]>(() =>
    createEmptySupersets(absWorkouts.length),
  )
  const [notification, setNotification] = useState('')

  useEffect(() => {
    if (!notification) return

    const timeout = window.setTimeout(() => {
      setNotification('')
    }, 3000)

    return () => window.clearTimeout(timeout)
  }, [notification])

  const pushUpProgress = useMemo(() => {
    return pushUpWorkouts.map((workout, index) => {
      const total = workout.sets.reduce((sum, reps) => sum + reps, 0)
      const lastSet = workout.sets[4] ?? 0

      const performanceIndex = Number(
        ((total + 4 * lastSet) / 5).toFixed(1),
      )

      return {
        session: index + 1,
        date: workout.date,
        lastSet,
        total,
        performanceIndex,
      }
    })
  }, [pushUpWorkouts])

  const bestLastSet = pushUpProgress.length
    ? Math.max(...pushUpProgress.map((workout) => workout.lastSet))
    : 0

  const averageLastSet = pushUpProgress.length
    ? Math.round(
        pushUpProgress.reduce((sum, workout) => sum + workout.lastSet, 0) /
          pushUpProgress.length,
      )
    : 0

  const totalReps = pushUpProgress.reduce(
    (sum, workout) => sum + workout.total,
    0,
  )

  const updateSuperset = (
    index: number,
    field: keyof AbsSuperset,
    value: number,
  ) => {
    setSupersets((current) =>
      current.map((superset, i) =>
        i === index ? { ...superset, [field]: value } : superset,
      ),
    )
  }

  const handleSavePushUps = () => {
    const reps = Number(failureReps)

    if (!failureReps.trim() || !Number.isFinite(reps) || reps < 0) {
      setNotification('Unesi broj ponavljanja u poslednjoj seriji.')
      return
    }

    savePushUpWorkout([...targets.slice(0, 4), reps])
    setFailureReps('')
    setNotification('Trening sklekova je uspešno sačuvan!')
  }

  const handleSaveAbs = () => {
    const hasInvalidValues = supersets.some((superset) =>
      Object.values(superset).some(
        (value) => !Number.isFinite(value) || value < 0,
      ),
    )

    if (hasInvalidValues) {
      setNotification('Unesi ispravne vrednosti za sve vežbe.')
      return
    }

    saveAbsWorkout(supersets)
    setSupersets(createEmptySupersets(absWorkouts.length + 1))
    setNotification('Trening stomaka je uspešno sačuvan!')
  }

  return (
    <div className="home-training-page">
      {notification && (
        <div className="success-toast">
          <CheckCircle2 size={18} />
          {notification}
        </div>
      )}

      {/* PUSH-UP STATISTICS */}
      <section className="home-training-card">
        <div className="home-training-card-heading">
          <div>
            <span className="section-eyebrow">PERFORMANCE INDEX</span>
            <h2>Statistika sklekova</h2>
            <p>Indeks performansi kroz svaki trening.</p>
          </div>
          <ChartNoAxesCombined size={25} />
        </div>

        <div className="home-training-stats">
          <div className="home-training-stat">
            <Trophy size={19} />
            <span>Najbolja poslednja serija</span>
            <strong>{bestLastSet}</strong>
          </div>

          <div className="home-training-stat">
            <TrendingUp size={19} />
            <span>Prosek poslednje serije</span>
            <strong>{averageLastSet}</strong>
          </div>

          <div className="home-training-stat">
            <Dumbbell size={19} />
            <span>Ukupno ponavljanja</span>
            <strong>{totalReps}</strong>
          </div>
        </div>

        {pushUpProgress.length > 0 ? (
          <div className="push-up-chart">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={pushUpProgress}
                margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="session"
                  stroke="#929292"
                  tickFormatter={(value) => `Trening ${value}`}
                />

                <YAxis
                  stroke="#929292"
                  allowDecimals={true}
                />

                <Tooltip
  contentStyle={{
    background: '#111A2A',
    border: '1px solid rgba(59,130,246,0.4)',
    borderRadius: '10px',
    color: '#fff',
  }}
  labelFormatter={(value) => `Trening ${value}`}
  formatter={(value) => [
    `${value} poena`,
    'Indeks performansi',
  ]}
/>

                <Line
  type="monotone"
  dataKey="performanceIndex"
  name="Indeks performansi"
  stroke="#3B82F6"
  strokeWidth={3}
  dot={{
    fill: '#60A5FA',
    stroke: '#3B82F6',
    strokeWidth: 2,
    r: 5,
  }}
  activeDot={{
    r: 7,
    fill: '#93C5FD',
    stroke: '#3B82F6',
    strokeWidth: 2,
  }}
/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="push-up-chart-empty">
            <ChartNoAxesCombined size={32} />
            <p>Još nema podataka za grafikon.</p>
            <span>
              Sačuvaj prvi trening sklekova da bi se prikazao napredak.
            </span>
          </div>
        )}
      </section>

      {/* PUSH-UPS */}
      <section className="home-training-card">
        <div className="home-training-card-heading">
          <div>
            <span className="section-eyebrow">BODYWEIGHT WORKOUT</span>
            <h2>Sklekovi</h2>
            <p>Prati progresiju ponavljanja kroz treninge.</p>
          </div>
          <Dumbbell size={25} />
        </div>

        <div className="push-up-sets">
          {targets.map((target, index) => (
            <div className="push-up-set" key={index}>
              <span>Serija {index + 1}</span>
              {index === 4 ? (
                <input
                  type="number"
                  min="0"
                  value={failureReps}
                  onChange={(event) => setFailureReps(event.target.value)}
                  placeholder="Do otkaza"
                />
              ) : (
                <strong>{target} pon.</strong>
              )}
            </div>
          ))}
        </div>

        <button className="home-training-save" onClick={handleSavePushUps}>
          <CheckCircle2 size={18} />
          Sačuvaj trening sklekova
        </button>
      </section>

      {/* ABS */}
      <section className="home-training-card">
        <div className="home-training-card-heading">
          <div>
            <span className="section-eyebrow">BODYWEIGHT WORKOUT</span>
            <h2>Stomak</h2>
            <p>Tri superseta sa progresivnim povećanjem ponavljanja.</p>
          </div>
          <Dumbbell size={25} />
        </div>

        <div className="abs-supersets-grid">
          {supersets.map((superset, index) => (
            <div className="abs-superset" key={index}>
              <h3>Superset {index + 1}</h3>

              <div className="abs-input-grid">
                {(
                  [
                    ['exercise1', 'Vežba 1'],
                    ['exercise2', 'Vežba 2'],
                    ['exercise3', 'Vežba 3'],
                    ['exercise4', 'Vežba 4'],
                    ['plankSeconds', 'Plank (sekunde)'],
                  ] as [keyof AbsSuperset, string][]
                ).map(([field, label]) => (
                  <label key={field}>
                    <span>{label}</span>
                    <input
                      type="number"
                      min="0"
                      value={superset[field]}
                      onChange={(event) =>
                        updateSuperset(
                          index,
                          field,
                          Number(event.target.value),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button className="home-training-save" onClick={handleSaveAbs}>
          <CheckCircle2 size={18} />
          Sačuvaj trening stomaka
        </button>
      </section>
    </div>
  )
}
