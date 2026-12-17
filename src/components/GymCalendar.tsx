
import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Dumbbell,
  Activity,
  House,
} from 'lucide-react'

import type { Workout } from '../types/Workout'
import type {
  PushUpWorkout,
  AbsWorkout,
} from '../types/HomeTraining'

interface GymCalendarProps {
  workouts: Workout[]
  pushUpWorkouts: PushUpWorkout[]
  absWorkouts: AbsWorkout[]
  selectedDate: string
   onSelectDate: (date: string) => void
}

function getDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default function GymCalendar({
  workouts,
  pushUpWorkouts,
  absWorkouts,
  selectedDate,
  onSelectDate,
}: GymCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = selectedDate
      ? new Date(`${selectedDate}T12:00:00`)
      : new Date()

    return new Date(date.getFullYear(), date.getMonth(), 1)
  })

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const todayKey = getDateKey(new Date())

  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const startingDay = (firstDay.getDay() + 6) % 7

  const days = [
    ...Array.from({ length: startingDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const monthName = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const selectedGymWorkouts = workouts.filter(
    (workout) => workout.date === selectedDate,
  )

  const selectedPushUpWorkouts = pushUpWorkouts.filter(
    (workout) => workout.date === selectedDate,
  )

  const selectedAbsWorkouts = absWorkouts.filter(
    (workout) => workout.date === selectedDate,
  )

  const totalSelected =
    selectedGymWorkouts.length +
    selectedPushUpWorkouts.length +
    selectedAbsWorkouts.length

  const previousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1))
  }

  return (
    <section className="gym-calendar-page">
      <div className="gym-calendar-header">
        <div>
          <div className="section-eyebrow">
            <CalendarDays size={15} />
            TRAINING OVERVIEW
          </div>

          <h1>Training Calendar</h1>
          <p>Overview of all your training activities.</p>
        </div>
      </div>

      <div className="gym-calendar-layout">
        <div className="gym-calendar-card">
          <div className="gym-calendar-navigation">
            <h2>{monthName}</h2>

            <div className="gym-calendar-controls">
              <button
                onClick={previousMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                onClick={nextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          <div className="gym-calendar-grid">
            {weekdays.map((day) => (
              <div className="gym-calendar-weekday" key={day}>
                {day}
              </div>
            ))}

            {days.map((day, index) => {
              if (day === null) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="gym-calendar-empty"
                  />
                )
              }

              const date = new Date(year, month, day)
              const dateKey = getDateKey(date)

              const hasGym = workouts.some(
                (workout) => workout.date === dateKey,
              )

              const hasPushUps = pushUpWorkouts.some(
                (workout) => workout.date === dateKey,
              )

              const hasAbs = absWorkouts.some(
                (workout) => workout.date === dateKey,
              )

              const isToday = dateKey === todayKey
              const isSelected = dateKey === selectedDate
              const hasTraining = hasGym || hasPushUps || hasAbs

              return (
  <button
    type="button"
    key={dateKey}
    onClick={() => onSelectDate(dateKey)}
    className={[
      'gym-calendar-day',
      isToday ? 'is-today' : '',
      isSelected ? 'is-selected' : '',
      hasTraining ? 'has-training' : '',
    ].join(' ')}
  >
                  <span className="gym-calendar-day-number">
                    {day}
                  </span>

                  <div className="gym-calendar-dots">
                    {hasGym && (
                      <span className="calendar-dot gym-dot" />
                    )}

                    {hasPushUps && (
                      <span className="calendar-dot pushup-dot" />
                    )}

                    {hasAbs && (
                      <span className="calendar-dot abs-dot" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="gym-calendar-legend">
            <span>
              <i className="calendar-dot gym-dot" />
              Gym
            </span>

            <span>
              <i className="calendar-dot pushup-dot" />
              Push-ups
            </span>

            <span>
              <i className="calendar-dot abs-dot" />
              Abs
            </span>
          </div>
        </div>

        <aside className="gym-calendar-details">
          <div className="gym-calendar-details-header">
            <div>
              <span>SELECTED DAY</span>
              <h2>
                {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                  'en-US',
                  {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  },
                )}
              </h2>
            </div>

            <div className="gym-calendar-details-icon">
              <CalendarDays size={21} />
            </div>
          </div>

          <div className="gym-calendar-total">
            <strong>{totalSelected}</strong>
            <span>
              {totalSelected === 1 ? 'Training session' : 'Training sessions'}
            </span>
          </div>

          {totalSelected === 0 ? (
            <div className="gym-calendar-no-workout">
              <CalendarDays size={30} />
              <p>No training recorded for this day.</p>
            </div>
          ) : (
            <div className="gym-calendar-workouts">
              {selectedGymWorkouts.map((workout) => (
                <div className="calendar-workout-item" key={workout.id}>
                  <div className="calendar-workout-title">
                    <Dumbbell size={17} />
                    <strong>Gym Training</strong>
                  </div>

                  <div className="calendar-workout-tags">
                    {workout.muscleGroups.map((muscle) => (
                      <span key={muscle}>{muscle}</span>
                    ))}
                  </div>

                  {workout.notes && (
                    <p className="calendar-workout-notes">
                      {workout.notes}
                    </p>
                  )}
                </div>
              ))}

              {selectedPushUpWorkouts.map((workout) => (
                <div className="calendar-workout-item" key={workout.id}>
                  <div className="calendar-workout-title">
                    <Activity size={17} />
                    <strong>Push-ups</strong>
                  </div>

                  <div className="calendar-workout-values">
                    {workout.sets.map((reps, index) => (
                      <span key={index}>
                        Set {index + 1}: {reps === 0 ? 'Failure' : reps}
                      </span>
                    ))}
                  </div>

                  <p className="calendar-workout-notes">
                    Total:{' '}
                    {workout.sets.reduce((sum, reps) => sum + reps, 0)} reps
                  </p>
                </div>
              ))}

              {selectedAbsWorkouts.map((workout) => (
                <div className="calendar-workout-item" key={workout.id}>
                  <div className="calendar-workout-title">
                    <House size={17} />
                    <strong>Abs Training</strong>
                  </div>

                  {workout.supersets.map((superset, index) => (
                    <div className="calendar-abs-superset" key={index}>
                      <span>Superset {index + 1}</span>
                      <p>
                        {superset.exercise1} / {superset.exercise2} /{' '}
                        {superset.exercise3} / {superset.exercise4}
                      </p>
                      <small>
                        Plank: {superset.plankSeconds} sec
                      </small>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}
