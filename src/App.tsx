
import { useState } from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  ChartNoAxesCombined,
  House,
  History,
  Dumbbell,
  Menu,
  X,
  ChevronRight,
  Trophy,
  Clock3,
  CheckCircle2,
  Moon,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  ClipboardList,
} from 'lucide-react'
import './App.css'
import GymCalendar from './components/GymCalendar'
import MiniCalendar from './components/MiniCalendar'
import { useWorkouts } from './hooks/useWorkouts'
import type { Workout } from './types/Workout'
import Statistics from './components/Statistics'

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

const muscleNameEnglish: Record<string, string> = {
  Leđa: 'Back',
  Biceps: 'Biceps',
  Triceps: 'Triceps',
  Stomak: 'Abs',
  Ramena: 'Shoulders',
  Grudi: 'Chest',
  Noge: 'Legs',
  Kalistenika: 'Calisthenics',
}

function getLocalDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatWorkoutDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const {
    workouts,
    saveWorkout,
    deleteWorkout,
    getWorkoutByDate,
  } = useWorkouts()

  const today = new Date()
  const todayKey = getLocalDateKey(today)

  const [selectedWorkoutDate, setSelectedWorkoutDate] = useState(todayKey)
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(todayKey)

  const selectedWorkout = getWorkoutByDate(selectedWorkoutDate)

  const [selectedMuscles, setSelectedMuscles] = useState<string[]>(
    () => selectedWorkout?.muscleGroups ?? [],
  )
  const [notes, setNotes] = useState(selectedWorkout?.notes ?? '')
  const [isEditing, setIsEditing] = useState(false)

  const [historySearch, setHistorySearch] = useState('')
  const [historyFilter, setHistoryFilter] = useState('All')
  const [editingHistoryDate, setEditingHistoryDate] = useState<string | null>(null)
  const [historyTargetDate, setHistoryTargetDate] = useState('')
  const [historyMuscles, setHistoryMuscles] = useState<string[]>([])
  const [historyNotes, setHistoryNotes] = useState('')

  const date = today.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Gym Calendar', icon: CalendarDays },
    { name: 'Statistics', icon: ChartNoAxesCombined },
    { name: 'Home Training', icon: House },
    { name: 'History', icon: History },
  ]

  const toggleMuscle = (muscle: string) => {
    setSelectedMuscles((current) =>
      current.includes(muscle)
        ? current.filter((item) => item !== muscle)
        : [...current, muscle],
    )
  }

  const toggleHistoryMuscle = (muscle: string) => {
    setHistoryMuscles((current) =>
      current.includes(muscle)
        ? current.filter((item) => item !== muscle)
        : [...current, muscle],
    )
  }

  const handleWorkoutDateChange = (newDate: string) => {
    setSelectedWorkoutDate(newDate)

    const workout = getWorkoutByDate(newDate)

    setSelectedMuscles(workout?.muscleGroups ?? [])
    setNotes(workout?.notes ?? '')
    setIsEditing(false)
  }

  const handleSave = () => {
    if (selectedMuscles.length === 0 || !selectedWorkoutDate) return

    saveWorkout(selectedWorkoutDate, selectedMuscles, notes)
    setIsEditing(false)
  }

  const handleEdit = () => {
    if (!selectedWorkout) return

    setSelectedMuscles([...selectedWorkout.muscleGroups])
    setNotes(selectedWorkout.notes)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setSelectedMuscles(selectedWorkout?.muscleGroups ?? [])
    setNotes(selectedWorkout?.notes ?? '')
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (!selectedWorkout) return

    deleteWorkout(selectedWorkoutDate)
    setSelectedMuscles([])
    setNotes('')
    setIsEditing(false)
  }

  const handleHistoryEdit = (workout: Workout) => {
    setEditingHistoryDate(workout.date)
    setHistoryTargetDate(workout.date)
    setHistoryMuscles([...workout.muscleGroups])
    setHistoryNotes(workout.notes)
  }

  const handleHistorySave = () => {
    if (
      !editingHistoryDate ||
      !historyTargetDate ||
      historyMuscles.length === 0
    ) {
      return
    }

    const dateAlreadyUsed = workouts.some(
      (workout) =>
        workout.date === historyTargetDate &&
        workout.date !== editingHistoryDate,
    )

    if (dateAlreadyUsed) {
      window.alert('A workout already exists for the selected date.')
      return
    }

    if (historyTargetDate !== editingHistoryDate) {
      deleteWorkout(editingHistoryDate)
    }

    saveWorkout(historyTargetDate, historyMuscles, historyNotes)
    setEditingHistoryDate(null)
  }

  const handleHistoryCancel = () => {
    setEditingHistoryDate(null)
    setHistoryTargetDate('')
    setHistoryMuscles([])
    setHistoryNotes('')
  }

  const handleHistoryDelete = (workout: Workout) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the workout from ${formatWorkoutDate(workout.date)}?`,
    )

    if (!confirmed) return

    deleteWorkout(workout.date)

    if (editingHistoryDate === workout.date) {
      handleHistoryCancel()
    }

    if (workout.date === selectedWorkoutDate) {
      setSelectedMuscles([])
      setNotes('')
      setIsEditing(false)
    }
  }

  const filteredWorkouts = [...workouts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((workout) => {
      const search = historySearch.toLowerCase()

      const matchesSearch =
        workout.muscleGroups.join(' ').toLowerCase().includes(search) ||
        workout.notes.toLowerCase().includes(search) ||
        workout.date.includes(search)

      const matchesFilter =
        historyFilter === 'All' ||
        workout.muscleGroups.includes(historyFilter)

      return matchesSearch && matchesFilter
    })

  const latestWorkout = [...workouts].sort((a, b) =>
    b.date.localeCompare(a.date),
  )[0]

  // Dashboard statistics

  const currentMonth = todayKey.slice(0, 7)

  const getTopMuscle = (records: Workout[]) => {
    const counts: Record<string, number> = {}

    records.forEach((workout) => {
      workout.muscleGroups.forEach((muscle) => {
        counts[muscle] = (counts[muscle] ?? 0) + 1
      })
    })

    const topMuscle = Object.entries(counts).sort(
      (a, b) => b[1] - a[1],
    )[0]

    return topMuscle
      ? muscleNameEnglish[topMuscle[0]] ?? topMuscle[0]
      : 'No data yet'
  }

  const monthlyWorkouts = workouts.filter(
    (workout) => workout.date.slice(0, 7) === currentMonth,
  )

  const topMuscleThisMonth = getTopMuscle(monthlyWorkouts)
  const topMuscleAllTime = getTopMuscle(workouts)

 
const startOfWeek = new Date(today)
startOfWeek.setHours(0, 0, 0, 0)
startOfWeek.setDate(
  startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7),
)

const weekStartKey = getLocalDateKey(startOfWeek)

const weekDaysPassed = ((today.getDay() + 6) % 7) + 1
const monthDaysPassed = today.getDate()

const weekWorkouts = workouts.filter(
  (workout) =>
    workout.date >= weekStartKey && workout.date <= todayKey,
)

const monthWorkouts = workouts.filter(
  (workout) =>
    workout.date.slice(0, 7) === currentMonth &&
    workout.date <= todayKey,
)

const weekTrainingDays = new Set(
  weekWorkouts.map((workout) => workout.date),
).size

const monthTrainingDays = new Set(
  monthWorkouts.map((workout) => workout.date),
).size

const weekProgress = Math.min(
  (weekTrainingDays / weekDaysPassed) * 100,
  100,
)

const monthProgress = Math.min(
  (monthTrainingDays / monthDaysPassed) * 100,
  100,
)


  return (
    <div className="app-container">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-icon">
            <Dumbbell size={23} />
          </div>
          <div className="brand-text">
            <h2>TRAINING</h2>
            <span>TRACKER</span>
          </div>
          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? 'active' : ''
                }`}
                onClick={() => {
                  setActivePage(item.name)
                  setMenuOpen(false)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {activePage === item.name && (
                  <div className="active-indicator" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">DR</div>
          <div className="profile-info">
            <strong>Dusan Ristic</strong>
            <span>My Training Space</span>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <div className="status-dot" />
            <span>Personal Tracker</span>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <span className="eyebrow">
                {activePage === 'Dashboard'
                  ? "DUSAN'S PERSONAL TRAINING SPACE"
                  : 'YOUR PERSONAL FITNESS JOURNAL'}
              </span>

              <h1>
                {activePage === 'Dashboard'
                  ? "Dusan's Training Dashboard"
                  : activePage}
              </h1>

              <p>
                {activePage === 'Dashboard'
                  ? 'Welcome back, Dusan. Keep building your strength.'
                  : 'Stay consistent. Track your progress.'}
              </p>
            </div>

            <div className="date-display">
              <CalendarDays size={18} />
              <span>{date}</span>
            </div>
          </section>

          {activePage === 'Dashboard' ? (
            <>
             <section className="dashboard-top-grid">
  <div className="dashboard-calendar-card">
    <MiniCalendar
      workouts={workouts}
      onOpenCalendar={(date) => {
        setSelectedCalendarDate(date)
        setActivePage('Gym Calendar')
      }}
    />
  </div>

  <div className="dashboard-insight-card top-muscle-card">
    <div className="dashboard-insight-heading">
      <Trophy size={19} />
      <h2>Top Muscle Groups</h2>
    </div>

    <div className="dashboard-top-muscles">
      <div>
        <span>This Month</span>
        <strong>{topMuscleThisMonth}</strong>
      </div>

      <div>
        <span>All Time</span>
        <strong>{topMuscleAllTime}</strong>
      </div>
    </div>
  </div>



<div className="dashboard-insight-card activity-card">
  <div className="dashboard-insight-heading">
    <ChartNoAxesCombined size={19} />
    <div>
      <h2>Training Activity</h2>
      <span>Your training consistency</span>
    </div>
  </div>

  <div className="activity-chart donut-chart">
    <div className="donut-item">
      <div
        className="donut-ring"
        style={{
          background: `conic-gradient(#FF2638 ${weekProgress * 3.6}deg, #292929 0deg)`,
        }}
      >
        <div className="donut-center">
          <strong>{weekTrainingDays}</strong>
          <span>Days</span>
        </div>
      </div>

      <strong className="donut-period">This Week</strong>
      <span className="donut-subtitle">
        {weekTrainingDays} of {weekDaysPassed} days
      </span>
    </div>

    <div className="donut-item">
      <div
        className="donut-ring"
        style={{
          background: `conic-gradient(#FF2638 ${monthProgress * 3.6}deg, #292929 0deg)`,
        }}
      >
        <div className="donut-center">
          <strong>{monthTrainingDays}</strong>
          <span>Days</span>
        </div>
      </div>

      <strong className="donut-period">This Month</strong>
      <span className="donut-subtitle">
        {monthTrainingDays} of {monthDaysPassed} days
      </span>
    </div>
  </div>
</div>


</section>
              <section className="today-card">
                <div className="section-heading">
                  <div className="heading-icon">
                    <Dumbbell size={20} />
                  </div>
                  <div>
                    <h2>Gym Training</h2>
                    <p>
                      {isEditing
                        ? 'Edit your workout details'
                        : selectedWorkout
                          ? 'Your workout has been recorded'
                          : 'Select the muscle groups you trained'}
                    </p>
                  </div>
                </div>

                <div className="workout-date-selector">
                  <label htmlFor="workout-date">
                    <CalendarDays size={16} />
                    Workout date
                  </label>
                  <input
                    id="workout-date"
                    type="date"
                    max={todayKey}
                    value={selectedWorkoutDate}
                    onChange={(event) =>
                      handleWorkoutDateChange(event.target.value)
                    }
                  />
                </div>

                {selectedWorkout && !isEditing ? (
                  <div className="saved-workout-container">
                    <div className="saved-message">
                      <CheckCircle2 size={25} />
                      <div>
                        <strong>Workout recorded</strong>
                        <p>
                          {selectedWorkout.muscleGroups
                            .map((muscle) => muscleNameEnglish[muscle] ?? muscle)
                            .join(' · ')}
                        </p>
                        {selectedWorkout.notes && (
                          <p>{selectedWorkout.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="saved-actions">
                      <button className="primary-button" onClick={handleEdit}>
                        <Pencil size={15} />
                        Edit Workout
                      </button>

                      <button
                        className="delete-workout-button"
                        onClick={handleDelete}
                      >
                        Delete Workout
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="workout-form">
                    <label>Select muscle groups</label>

                    <div className="muscle-options">
                      {muscleGroups.map((muscle) => {
                        const isSelected = selectedMuscles.includes(muscle)

                        return (
                          <button
                            key={muscle}
                            type="button"
                            className={`muscle-button ${
                              isSelected ? 'selected' : ''
                            }`}
                            onClick={() => toggleMuscle(muscle)}
                            aria-pressed={isSelected}
                          >
                            {isSelected && <CheckCircle2 size={16} />}
                            {muscleNameEnglish[muscle]}
                          </button>
                        )
                      })}
                    </div>

                    <label htmlFor="notes">Notes and achievements</label>

                    <textarea
                      id="notes"
                      placeholder="Did you break a personal record? How did this workout go?"
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      rows={4}
                    />

                    <div className="form-footer">
                      <span>
                        <Clock3 size={15} />
                        {selectedWorkoutDate === todayKey
                          ? "Today's entry"
                          : formatWorkoutDate(selectedWorkoutDate)}
                      </span>

                      <div className="workout-form-actions">
                        {isEditing && (
                          <button
                            className="cancel-edit-button"
                            onClick={handleCancelEdit}
                          >
                            <RotateCcw size={15} />
                            Cancel
                          </button>
                        )}

                        <button
                          className="primary-button"
                          onClick={handleSave}
                          disabled={
                            selectedMuscles.length === 0 ||
                            !selectedWorkoutDate
                          }
                        >
                          {isEditing || selectedWorkout
                            ? 'Update Workout'
                            : 'Save Workout'}
                          <ChevronRight size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              <section className="home-card">
                <div className="home-card-content">
                  <div className="heading-icon">
                    <House size={21} />
                  </div>
                  <div>
                    <span className="eyebrow">SECONDARY TRAINING</span>
                    <h2>Home Training</h2>
                    <p>
                      Track your exercises, sets and repetitions at home.
                    </p>
                  </div>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => setActivePage('Home Training')}
                >
                  Open Home Training
                  <ChevronRight size={17} />
                </button>
              </section>

              <section className="quick-info">
                <div className="info-card">
                  <div className="info-icon">
                    <Trophy size={19} />
                  </div>
                  <div>
                    <span>Personal Records</span>
                    <strong>Track your PRs</strong>
                  </div>
                </div>

                <div className="info-card">
                  <div className="info-icon">
                    <Moon size={19} />
                  </div>
                  <div>
                    <span>Rest Days</span>
                    <strong>Stay consistent</strong>
                  </div>
                </div>
              </section>
            </>
          ) : activePage === 'Gym Calendar' ? (
            <GymCalendar
              workouts={workouts}
              selectedDate={selectedCalendarDate}
            />
          ) : activePage === 'History' ? (
            <section className="history-page">
              <div className="history-overview">
                <div className="history-stat-card">
                  <div className="history-stat-icon">
                    <Dumbbell size={21} />
                  </div>
                  <div>
                    <span>Total Workouts</span>
                    <strong>{workouts.length}</strong>
                  </div>
                </div>

                <div className="history-stat-card">
                  <div className="history-stat-icon">
                    <CalendarDays size={21} />
                  </div>
                  <div>
                    <span>Latest Workout</span>
                    <strong>
                      {latestWorkout
                        ? new Date(`${latestWorkout.date}T00:00:00`).toLocaleDateString(
                            'en-GB',
                            { day: 'numeric', month: 'short' },
                          )
                        : '—'}
                    </strong>
                  </div>
                </div>

                <div className="history-stat-card">
                  <div className="history-stat-icon">
                    <ClipboardList size={21} />
                  </div>
                  <div>
                    <span>Muscle Groups</span>
                    <strong>
                      {new Set(
                        workouts.flatMap((workout) => workout.muscleGroups),
                      ).size}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="history-content-card">
                <div className="history-heading">
                  <div>
                    <h2>All Workouts</h2>
                    <p>Your complete training history</p>
                  </div>
                  <span className="history-count">
                    {filteredWorkouts.length} entries
                  </span>
                </div>

                <div className="history-filters">
                  <div className="history-search">
                    <Search size={17} />
                    <input
                      type="text"
                      placeholder="Search workouts or notes..."
                      value={historySearch}
                      onChange={(event) => setHistorySearch(event.target.value)}
                    />
                  </div>

                  <select
                    value={historyFilter}
                    onChange={(event) => setHistoryFilter(event.target.value)}
                  >
                    <option value="All">All muscle groups</option>
                    {muscleGroups.map((muscle) => (
                      <option key={muscle} value={muscle}>
                        {muscleNameEnglish[muscle]}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredWorkouts.length === 0 ? (
                  <div className="history-empty">
                    <div className="history-empty-icon">
                      <Dumbbell size={28} />
                    </div>
                    <h3>
                      {workouts.length === 0
                        ? 'No workouts recorded yet'
                        : 'No matching workouts'}
                    </h3>
                    <p>
                      {workouts.length === 0
                        ? 'Your saved gym workouts will appear here.'
                        : 'Try changing your search or filter.'}
                    </p>
                  </div>
                ) : (
                  <div className="history-list">
                    {filteredWorkouts.map((workout) => (
                      <article className="history-workout" key={workout.id}>
                        {editingHistoryDate === workout.date ? (
                          <div className="history-edit-form">
                            <div className="history-edit-heading">
                              <div>
                                <span className="eyebrow">EDIT WORKOUT</span>
                                <h3>{formatWorkoutDate(workout.date)}</h3>
                              </div>
                            </div>

                            <label htmlFor="history-workout-date">
                              Workout date
                            </label>
                            <input
                              id="history-workout-date"
                              className="history-date-input"
                              type="date"
                              max={todayKey}
                              value={historyTargetDate}
                              onChange={(event) =>
                                setHistoryTargetDate(event.target.value)
                              }
                            />

                            <label>Select muscle groups</label>
                            <div className="muscle-options">
                              {muscleGroups.map((muscle) => {
                                const isSelected = historyMuscles.includes(muscle)

                                return (
                                  <button
                                    key={muscle}
                                    type="button"
                                    className={`muscle-button ${
                                      isSelected ? 'selected' : ''
                                    }`}
                                    onClick={() => toggleHistoryMuscle(muscle)}
                                    aria-pressed={isSelected}
                                  >
                                    {isSelected && <CheckCircle2 size={16} />}
                                    {muscleNameEnglish[muscle]}
                                  </button>
                                )
                              })}
                            </div>

                            <label htmlFor="history-notes">
                              Notes and achievements
                            </label>
                            <textarea
                              id="history-notes"
                              rows={3}
                              value={historyNotes}
                              onChange={(event) =>
                                setHistoryNotes(event.target.value)
                              }
                              placeholder="Add notes about this workout..."
                            />

                            <div className="history-edit-actions">
                              <button
                                className="cancel-edit-button"
                                onClick={handleHistoryCancel}
                              >
                                <RotateCcw size={15} />
                                Cancel
                              </button>
                              <button
                                className="primary-button"
                                onClick={handleHistorySave}
                                disabled={
                                  historyMuscles.length === 0 ||
                                  !historyTargetDate
                                }
                              >
                                Save Changes
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="history-workout-main">
                              <div className="history-workout-icon">
                                <Dumbbell size={20} />
                              </div>

                              <div className="history-workout-info">
                                <span className="history-workout-date">
                                  {formatWorkoutDate(workout.date)}
                                </span>

                                <div className="history-muscle-tags">
                                  {workout.muscleGroups.map((muscle) => (
                                    <span key={muscle}>
                                      {muscleNameEnglish[muscle] ?? muscle}
                                    </span>
                                  ))}
                                </div>

                                {workout.notes && (
                                  <p className="history-workout-notes">
                                    {workout.notes}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="history-workout-actions">
                              <button
                                className="history-icon-button"
                                title="Edit workout"
                                aria-label="Edit workout"
                                onClick={() => handleHistoryEdit(workout)}
                              >
                                <Pencil size={17} />
                              </button>

                              <button
                                className="history-icon-button delete"
                                title="Delete workout"
                                aria-label="Delete workout"
                                onClick={() => handleHistoryDelete(workout)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          ) : activePage === 'Statistics' ? (
            <Statistics workouts={workouts} />
          ) : (
            <section className="placeholder-card">
              <div className="heading-icon">
                <Dumbbell size={24} />
              </div>
              <h2>{activePage}</h2>
              <p>
                This section will be implemented in the next steps.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
