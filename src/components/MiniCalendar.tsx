
import { useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'

interface Workout {
  id: string
  date: string
  muscleGroups: string[]
  notes: string
}

interface MiniCalendarProps {
  workouts: Workout[]
  onOpenCalendar: (date: string) => void
}

function getDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function MiniCalendar({ workouts, onOpenCalendar }: MiniCalendarProps) {
  const today = new Date()

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  )

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const startingDay = (firstDay.getDay() + 6) % 7

  const days = [
    ...Array.from({ length: startingDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  const monthName = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const previousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1))
  }

  return (
    <section className="mini-calendar-card">
      <div className="mini-calendar-header">
        <div className="mini-calendar-title">
          <div className="heading-icon">
            <CalendarDays size={19} />
          </div>

          <div>
            <h2>Monthly Activity</h2>
            <p>Your training overview</p>
          </div>
        </div>

        <button
          className="mini-calendar-open"
          onClick={() => onOpenCalendar(getDateKey(today))}
        >
          Full calendar
        </button>
      </div>

      <div className="mini-calendar-navigation">
        <h3>{monthName}</h3>

        <div>
          <button onClick={previousMonth} aria-label="Previous month">
            <ChevronLeft size={17} />
          </button>

          <button onClick={nextMonth} aria-label="Next month">
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="mini-calendar-grid">
        {weekdays.map((day, index) => (
          <div className="mini-weekday" key={`${day}-${index}`}>
            {day}
          </div>
        ))}

        {days.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} />
          }

          const date = new Date(year, month, day)
          const dateKey = getDateKey(date)

          const isToday = dateKey === getDateKey(today)

          const hasWorkout = workouts.some(
            (workout) => workout.date === dateKey,
          )

          return (
            <button
              key={dateKey}
              className={[
                'mini-day',
                isToday ? 'mini-today' : '',
                hasWorkout ? 'mini-training' : '',
              ].join(' ')}
              onClick={() => onOpenCalendar(dateKey)}
              title={
                hasWorkout
                  ? 'Gym training recorded'
                  : `Open calendar for ${day}`
              }
            >
              <span>{day}</span>
              {hasWorkout && <span className="mini-day-dot" />}
            </button>
          )
        })}
      </div>

      <div className="mini-calendar-footer">
        <div>
          <span className="mini-legend-dot" />
          <span>Training day</span>
        </div>

        <div>
          <span className="mini-legend-today" />
          <span>Today</span>
        </div>
      </div>
    </section>
  )
}

export default MiniCalendar
