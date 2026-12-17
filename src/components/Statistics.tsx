
import {
  Activity,
  CalendarDays,
  Dumbbell,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import type { Workout } from '../types/Workout'
import type { PushUpWorkout, AbsWorkout } from '../types/HomeTraining'

interface StatisticsProps {
  workouts: Workout[]
  pushUpWorkouts: PushUpWorkout[]
  absWorkouts: AbsWorkout[]
}

const muscleGroups = [
  'Leđa',
  'Biceps',
  'Triceps',
  'Stomak',
  'Ramena',
  'Grudi',
  'Noge',
  'Kalistenika',
]

const muscleNamesEnglish: Record<string, string> = {
  Leđa: 'Back',
  Biceps: 'Biceps',
  Triceps: 'Triceps',
  Stomak: 'Abs',
  Ramena: 'Shoulders',
  Grudi: 'Chest',
  Noge: 'Legs',
  Kalistenika: 'Calisthenics',
}

function getDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function Statistics({
  workouts,
  pushUpWorkouts,
  absWorkouts,
}: StatisticsProps) {
  const today = new Date()
  const todayKey = getDateKey(today)

  const weekStart = new Date(today)
  const dayOfWeek = (today.getDay() + 6) % 7
  weekStart.setDate(today.getDate() - dayOfWeek)
  weekStart.setHours(0, 0, 0, 0)

  const weekStartKey = getDateKey(weekStart)

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const monthStartKey = getDateKey(monthStart)

  const allWorkoutDates = [
    ...workouts.map((workout) => workout.date),
    ...pushUpWorkouts.map((workout) => workout.date),
    ...absWorkouts.map((workout) => workout.date),
  ]

  const totalWorkouts =
    workouts.length + pushUpWorkouts.length + absWorkouts.length

  const weeklyWorkouts = allWorkoutDates.filter(
    (date) => date >= weekStartKey && date <= todayKey,
  )

  const monthlyWorkouts = allWorkoutDates.filter(
    (date) => date >= monthStartKey && date <= todayKey,
  )

  const getMuscleCounts = (records: Workout[]) =>
    muscleGroups.map((muscle) => ({
      name: muscle,
      englishName: muscleNamesEnglish[muscle],
      count: records.filter((workout) =>
        workout.muscleGroups.includes(muscle),
      ).length,
    }))

  const muscleCounts = getMuscleCounts(workouts)

  const maxMuscleCount = Math.max(
    ...muscleCounts.map((muscle) => muscle.count),
    1,
  )

  const monthlyGymWorkouts = workouts.filter(
    (workout) =>
      workout.date >= monthStartKey && workout.date <= todayKey,
  )

  const monthlyMuscleCounts = getMuscleCounts(monthlyGymWorkouts)

  const mostTrainedMuscle = [...muscleCounts].sort(
    (a, b) => b.count - a.count,
  )[0]

  const mostTrainedMuscleThisMonth = [...monthlyMuscleCounts].sort(
    (a, b) => b.count - a.count,
  )[0]

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))

    const dateKey = getDateKey(date)

    return {
      key: dateKey,
      day: date.toLocaleDateString('en-GB', { weekday: 'short' }),
      count: allWorkoutDates.filter((workoutDate) => workoutDate === dateKey).length,
      isToday: dateKey === todayKey,
    }
  })

  const maxDailyCount = Math.max(
    ...lastSevenDays.map((day) => day.count),
    1,
  )

  return (
    <section className="statistics-page">
      <div className="statistics-overview">
        <article className="statistics-card">
          <div className="statistics-card-icon">
            <Dumbbell size={21} />
          </div>
          <span>Total Workouts</span>
          <strong>{totalWorkouts}</strong>
          <small>All recorded training sessions</small>
        </article>

        <article className="statistics-card">
          <div className="statistics-card-icon">
            <CalendarDays size={21} />
          </div>
          <span>This Week</span>
          <strong>{weeklyWorkouts.length}</strong>
          <small>Since Monday</small>
        </article>

        <article className="statistics-card">
          <div className="statistics-card-icon">
            <Activity size={21} />
          </div>
          <span>This Month</span>
          <strong>{monthlyWorkouts.length}</strong>
          <small>Sessions this month</small>
        </article>

        <article className="statistics-card top-muscle-card">
          <div className="statistics-card-icon">
            <Trophy size={21} />
          </div>

          <span>Top Muscle Group</span>

          <div className="top-muscle-results">
            <div>
              <small>This Month</small>
              <strong>
                {monthlyGymWorkouts.length > 0 &&
                mostTrainedMuscleThisMonth.count > 0
                  ? mostTrainedMuscleThisMonth.englishName
                  : '—'}
              </strong>
              <span>
                {monthlyGymWorkouts.length > 0
                  ? `${mostTrainedMuscleThisMonth.count} sessions`
                  : 'No data yet'}
              </span>
            </div>

            <div className="top-muscle-divider" />

            <div>
              <small>All Time</small>
              <strong>
                {workouts.length > 0 && mostTrainedMuscle.count > 0
                  ? mostTrainedMuscle.englishName
                  : '—'}
              </strong>
              <span>
                {workouts.length > 0
                  ? `${mostTrainedMuscle.count} sessions`
                  : 'No data yet'}
              </span>
            </div>
          </div>
        </article>
      </div>

      <div className="statistics-main-grid">
        <article className="statistics-panel weekly-panel">
          <div className="statistics-panel-heading">
            <div>
              <h2>Weekly Activity</h2>
              <p>Your training activity over the last 7 days</p>
            </div>
            <div className="statistics-heading-icon">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="weekly-chart">
            {lastSevenDays.map((day) => (
              <div className="weekly-chart-column" key={day.key}>
                <div className="weekly-chart-bar-area">
                  <div
                    className={`weekly-chart-bar ${
                      day.count > 0 ? 'has-workout' : ''
                    } ${day.isToday ? 'today' : ''}`}
                    style={{
                      height: `${Math.max(
                        (day.count / maxDailyCount) * 100,
                        day.count > 0 ? 12 : 4,
                      )}%`,
                    }}
                  />
                </div>
                <span className={day.isToday ? 'current-day' : ''}>
                  {day.day}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="statistics-panel muscle-panel">
          <div className="statistics-panel-heading">
            <div>
              <h2>Muscle Groups</h2>
              <p>Gym training frequency by muscle group</p>
            </div>
          </div>

          <div className="muscle-statistics-list">
            {muscleCounts.map((muscle) => (
              <div className="muscle-statistics-item" key={muscle.name}>
                <div className="muscle-statistics-info">
                  <span>{muscle.englishName}</span>
                  <strong>{muscle.count}</strong>
                </div>

                <div className="muscle-statistics-track">
                  <div
                    className="muscle-statistics-fill"
                    style={{
                      width: `${(muscle.count / maxMuscleCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      {totalWorkouts === 0 && (
        <div className="statistics-empty">
          <Dumbbell size={25} />
          <h3>Your statistics will appear here</h3>
          <p>
            Record your first workout to start tracking your progress.
          </p>
        </div>
      )}
    </section>
  )
}

export default Statistics
