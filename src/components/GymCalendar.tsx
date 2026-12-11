import { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Dumbbell,
  Moon,
} from 'lucide-react'

interface Workout {
  id: string
  date: string
  muscleGroups: string[]
  notes: string
}

interface GymCalendarProps {
  workouts: Workout[]
  selectedDate: string
}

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

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function GymCalendar({ workouts, selectedDate }: GymCalendarProps) {
  const today = new Date()

  const [currentMonth, setCurrentMonth] = useState(() => {
    const initialDate = parseDateKey(selectedDate)

    return new Date(
      initialDate.getFullYear(),
      initialDate.getMonth(),
      1,
    )
  })

  const [activeDate, setActiveDate] = useState(selectedDate)

  useEffect(() => {
    setActiveDate(selectedDate)

    const date = parseDateKey(selectedDate)

    setCurrentMonth(
      new Date(date.getFullYear(), date.getMonth(), 1),
    )
  }, [selectedDate])

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const startingDay = (firstDay.getDay() + 6) % 7

  const days = [
    ...Array.from({ length: startingDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

  const monthName = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const activeWorkout = workouts.find(
    (workout) => workout.date === activeDate,
  )

  const isToday = activeDate === getDateKey(today)

  const previousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1))
  }

  const selectDay = (day: number) => {
    const date = new Date(year, month, day)
    setActiveDate(getDateKey(date))
  }

  const goToToday = () => {
    const todayKey = getDateKey(today)

    setActiveDate(todayKey)
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1))
  }

  const formatMuscleGroups = (groups: string[]) =>
    groups
      .map((group) => muscleNamesEnglish[group] ?? group)
      .join(' · ')

  return (
    <div className="calendar-page">
      <section className="calendar-main-card">
        <div className="calendar-header">
          <div>
            <span className="eyebrow">YOUR TRAINING SCHEDULE</span>
            <h2>Gym Calendar</h2>
            <p>Keep track of your consistency.</p>
          </div>

          <button className="today-button" onClick={goToToday}>
            Today
          </button>
        </div>

        <div className="calendar-navigation">
          <h3>{monthName}</h3>

          <div className="month-controls">
            <button onClick={previousMonth} aria-label="Previous month">
              <ChevronLeft size={19} />
            </button>

            <button onClick={nextMonth} aria-label="Next month">
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {weekdays.map((day) => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          ))}

          {days.map((day, index) => {
            if (day === null) {
              return (
                <div className="calendar-day empty" key={`empty-${index}`} />
              )
            }

            const date = new Date(year, month, day)
            const dateKey = getDateKey(date)

            const isSelected = dateKey === activeDate
            const isCurrentDay = dateKey === getDateKey(today)

            const hasTraining = workouts.some(
              (workout) => workout.date === dateKey,
            )

            return (
              <button
                key={dateKey}
                className={[
                  'calendar-day',
                  isSelected ? 'selected' : '',
                  isCurrentDay ? 'current-day' : '',
                  hasTraining ? 'training-day' : '',
                ].join(' ')}
                onClick={() => selectDay(day)}
              >
                <span>{day}</span>
                {hasTraining && <span className="day-indicator" />}
              </button>
            )
          })}
        </div>

        <div className="calendar-legend">
          <div>
            <span className="legend-dot training-dot" />
            <span>Training</span>
          </div>

          <div>
            <span className="legend-dot today-dot" />
            <span>Today</span>
          </div>

          <div>
            <span className="legend-dot rest-dot" />
            <span>No workout recorded</span>
          </div>
        </div>
      </section>

      <section className="selected-day-card">
        <div className="selected-day-header">
          <div className="heading-icon">
            <CalendarDays size={21} />
          </div>

          <div>
            <span className="eyebrow">SELECTED DATE</span>
            <h3>
              {parseDateKey(activeDate).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </h3>
          </div>
        </div>

        {activeWorkout ? (
          <div className="calendar-workout">
            <div className="calendar-result-icon">
              <Dumbbell size={21} />
            </div>

            <div>
              <span>GYM SESSION</span>
              <strong>
                {formatMuscleGroups(activeWorkout.muscleGroups)}
              </strong>

              {activeWorkout.notes && <p>{activeWorkout.notes}</p>}
            </div>
          </div>
        ) : (
          <div className="calendar-rest">
            <Moon size={22} />

            <strong>
              {isToday ? 'No workout recorded yet' : 'No workout recorded'}
            </strong>

            <p>
              {isToday
                ? 'Your training entry will appear here once you save it.'
                : 'There is no training entry saved for this date.'}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

export default GymCalendar