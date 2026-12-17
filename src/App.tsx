
import { useEffect, useState } from 'react'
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
  Download,
  Upload,
  Settings as SettingsIcon,
  ShieldCheck,
} from 'lucide-react'
import './App.css'
import GymCalendar from './components/GymCalendar'
import MiniCalendar from './components/MiniCalendar'
import { useWorkouts } from './hooks/useWorkouts'
import type { Workout } from './types/Workout'
import Statistics from './components/Statistics'
import HomeTraining from './components/HomeTraining'
import { useHomeTraining } from './hooks/useHomeTraining'
import { motion, AnimatePresence } from 'motion/react'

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
  const [activePage, setActivePage] = useState(() => {
  return localStorage.getItem('training-tracker-active-page') || 'Dashboard'
})
useEffect(() => {
  localStorage.setItem('training-tracker-active-page', activePage)
}, [activePage])
  const [menuOpen, setMenuOpen] = useState(false)
  const dashboardCardVariants = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: 'easeOut' as const,
    },
  },
}
type PersonalRecord = {
  id: string
  name: string
  value: string
  unit: string
  date: string
}

const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>(() => {
  const saved = localStorage.getItem('training-tracker-personal-records')

  if (saved) {
    const parsed = JSON.parse(saved) as PersonalRecord[]

    return parsed.map((record) =>
      record.id === 'dips'
        ? { ...record, unit: 'kg' }
        : record
    )
  }

  return [
    { id: 'bench', name: 'Bench Press', value: '', unit: 'kg', date: '' },
    { id: 'dips', name: 'Dips', value: '', unit: 'kg', date: '' },
    { id: 'pushups', name: 'Push-ups', value: '', unit: 'reps', date: '' },
    { id: 'deadlift', name: 'Deadlift', value: '', unit: 'kg', date: '' },
  ]
})

const [editingRecord, setEditingRecord] = useState<string | null>(null)
const [recordValue, setRecordValue] = useState('')
const [recordDate, setRecordDate] = useState(
  getLocalDateKey(new Date()),
)

useEffect(() => {
  localStorage.setItem(
    'training-tracker-personal-records',
    JSON.stringify(personalRecords),
  )
}, [personalRecords])

const savePersonalRecord = (id: string) => {
  setPersonalRecords((records) =>
    records.map((record) =>
      record.id === id
        ? { ...record, value: recordValue, date: recordDate }
        : record,
    ),
  )

  setEditingRecord(null)
}
  const {
  workouts,
  saveWorkout,
  deleteWorkout,
  getWorkoutByDate,
  exportBackup,
  importBackup,
} = useWorkouts()

const {
  pushUpWorkouts,
  absWorkouts,
  getPushUpTargets,
  savePushUpWorkout,
  saveAbsWorkout,
  deletePushUpWorkout,
  deleteAbsWorkout,
} = useHomeTraining()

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
  { name: 'Settings', icon: SettingsIcon },
]

  const toggleMuscle = (muscle: string) => {
    setSelectedMuscles((current) =>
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
  const handleImportBackup = async (
  event: React.ChangeEvent<HTMLInputElement>,
) => {
  const file = event.target.files?.[0]

  if (!file) return

  const confirmed = window.confirm(
    'Importing a backup will replace all your current gym workouts. Continue?',
  )

  if (!confirmed) {
    event.target.value = ''
    return
  }

  try {
    await importBackup(file)

    setSelectedMuscles([])
    setNotes('')
    setIsEditing(false)
    setEditingHistoryDate(null)

    window.alert('Backup imported successfully!')
  } catch {
    window.alert('Invalid backup file. Your existing workouts were not changed.')
  }

  event.target.value = ''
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
const handleHomeHistoryDelete = (
  type: 'Push-ups' | 'Abs',
  id: string,
  workoutDate: string,
) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete this ${type} workout from ${formatWorkoutDate(workoutDate)}?`,
  )

  if (!confirmed) return

  if (type === 'Push-ups') {
    deletePushUpWorkout(id)
  } else {
    deleteAbsWorkout(id)
  }
}
  
  const allHistoryEntries: (Workout & {
    type: 'Gym Training' | 'Push-ups' | 'Abs'
    details: string
  })[] = [
    ...workouts.map((workout) => ({
      ...workout,
      type: 'Gym Training' as const,
      details: '',
    })),

    ...pushUpWorkouts.map((workout) => ({
      id: workout.id,
      date: workout.date,
      muscleGroups: [],
      notes: 'Push-up workout',
      type: 'Push-ups' as const,
      details: workout.sets
        .map((reps, index) =>
          index === 4
            ? `Set 5: ${reps} reps (To failure)`
            : `Set ${index + 1}: ${reps} reps`,
        )
        .join(' · '),
    })),

    ...absWorkouts.map((workout) => ({
      id: workout.id,
      date: workout.date,
      muscleGroups: [],
      notes: 'Abs workout',
      type: 'Abs' as const,
      details: workout.supersets
        .map(
          (superset, index) =>
            `Superset ${index + 1}: ${superset.exercise1} / ${superset.exercise2} / ${superset.exercise3} / ${superset.exercise4} reps · Plank: ${superset.plankSeconds}s`,
        )
        .join(' | '),
    })),
  ]

  const filteredWorkouts = allHistoryEntries
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((workout) => {
      const search = historySearch.toLowerCase()

      const matchesSearch =
        workout.type.toLowerCase().includes(search) ||
        workout.muscleGroups.join(' ').toLowerCase().includes(search) ||
        workout.notes.toLowerCase().includes(search) ||
        workout.details.toLowerCase().includes(search) ||
        workout.date.includes(search)

      const matchesFilter =
        historyFilter === 'All' ||
        workout.type === historyFilter ||
        (workout.type === 'Gym Training' &&
          workout.muscleGroups.includes(historyFilter))

      return matchesSearch && matchesFilter
    })

  const latestWorkout = [...allHistoryEntries].sort((a, b) =>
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

const weekWorkouts = allHistoryEntries.filter(
  (workout) =>
    workout.date >= weekStartKey && workout.date <= todayKey,
)

const monthWorkouts = allHistoryEntries.filter(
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

// REST DAY STATISTICS

// All dates that contain at least one workout
const trainingDateSet = new Set(
  allHistoryEntries.map((entry) => entry.date),
)

// Find the first day with recorded activity
const sortedActivityDates = [...trainingDateSet].sort()
const firstActivityDate = sortedActivityDates[0]

// Yesterday (today is not counted)
const yesterday = new Date(today)
yesterday.setHours(0, 0, 0, 0)
yesterday.setDate(yesterday.getDate() - 1)

const yesterdayKey = getLocalDateKey(yesterday)

// Generate all Rest Days from the first recorded activity
// until yesterday
const restDayDates: string[] = []

if (firstActivityDate) {
  const [year, month, day] = firstActivityDate.split('-').map(Number)

  const currentDate = new Date(year, month - 1, day)
  currentDate.setHours(0, 0, 0, 0)

  while (getLocalDateKey(currentDate) <= yesterdayKey) {
    const dateKey = getLocalDateKey(currentDate)

    if (!trainingDateSet.has(dateKey)) {
      restDayDates.push(dateKey)
    }

    currentDate.setDate(currentDate.getDate() + 1)
  }
}

// Last Rest Day
const lastRestDay =
  restDayDates.length > 0
    ? restDayDates[restDayDates.length - 1]
    : null
// Consecutive training days
const streakEndDate = trainingDateSet.has(todayKey)
  ? new Date(today)
  : new Date(yesterday)

streakEndDate.setHours(0, 0, 0, 0)

let consecutiveTrainingDays = 0
const streakDate = new Date(streakEndDate)

while (trainingDateSet.has(getLocalDateKey(streakDate))) {
  consecutiveTrainingDays++
  streakDate.setDate(streakDate.getDate() - 1)
}

const needsRestDay = consecutiveTrainingDays >= 10
// Rest Days this week
const weekRestDays = restDayDates.filter(
  (day) => day >= weekStartKey && day <= yesterdayKey,
).length

// Rest Days this month
const monthRestDays = restDayDates.filter(
  (day) =>
    day.slice(0, 7) === currentMonth &&
    day <= yesterdayKey,
).length


const formatRestDay = (date: string | null) => {
  if (!date) return 'No rest days yet'

  const [year, month, day] = date.split('-').map(Number)

  const restDate = new Date(year, month - 1, day)
  const todayDate = new Date(today)
  
  restDate.setHours(0, 0, 0, 0)
  todayDate.setHours(0, 0, 0, 0)

  const difference = Math.round(
    (todayDate.getTime() - restDate.getTime()) / (1000 * 60 * 60 * 24),
  )

  if (difference === 0) return 'Today'
  if (difference === 1) return 'Yesterday'

  return `${difference} days ago`
}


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
<div className="sidebar-personal-records">
  <div className="sidebar-records-heading">
    <Trophy size={17} />
    <span>PERSONAL RECORDS</span>
  </div>

  {personalRecords.map((record) => (
    <div className="sidebar-record" key={record.id}>
      <div className="sidebar-record-info">
        <span>{record.name}</span>
        <strong>
          {record.value
            ? `${record.value} ${record.unit}`
            : 'Not set'}
        </strong>
      </div>

      <button
        className="sidebar-record-edit"
        onClick={() => {
          setEditingRecord(record.id)
          setRecordValue(record.value)
          setRecordDate(record.date || getLocalDateKey(new Date()))
        }}
      >
        <Pencil size={14} />
      </button>
    </div>
  ))}
</div>
{needsRestDay && (
  <div className="sidebar-rest-warning">
    <div className="sidebar-rest-warning-heading">
      <Moon size={17} />
      <strong>REST DAY NEEDED</strong>
    </div>

    <p>
      {consecutiveTrainingDays} consecutive training days.
      Your body needs recovery!
    </p>
  </div>
)}
        <div className="sidebar-bottom">
          <div className="profile-avatar">
  <img src={`${import.meta.env.BASE_URL}profile.png`} alt="Dusan Ristic" />
</div>
          <div className="profile-info">
            <strong>Dusan Ristic</strong>
            <span>My Training Space</span>
          </div>
        </div>
      </aside>
{editingRecord && (
  <div className="record-modal-overlay">
    <div className="record-modal">
      <h2>Edit Personal Record</h2>

      <label>Record value ({personalRecords.find(r => r.id === editingRecord)?.unit})</label>
      <input
        type="number"
        min="0"
        value={recordValue}
        onChange={(e) => setRecordValue(e.target.value)}
        placeholder="Enter your record"
      />

      <label>Date achieved</label>
      <input
        type="date"
        value={recordDate}
        onChange={(e) => setRecordDate(e.target.value)}
      />

      <div className="record-modal-actions">
        <button onClick={() => setEditingRecord(null)}>
          Cancel
        </button>

        <button
          onClick={() => savePersonalRecord(editingRecord)}
        >
          Save Record
        </button>
      </div>
    </div>
  </div>
)}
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

        <AnimatePresence mode="wait">
  <motion.div
    key={activePage}
    className="page-content"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.25, ease: 'easeOut' }}
  >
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
             <motion.section
  className="dashboard-top-grid"
  initial="hidden"
  animate="visible"
  variants={{
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.12,
      },
    },
  }}
>
  <motion.div
  className="dashboard-calendar-card"
  variants={dashboardCardVariants}
>
   <MiniCalendar
  trainingDates={allHistoryEntries.map((entry) => entry.date)}
  onOpenCalendar={(date) => {
    setSelectedCalendarDate(date)
    setActivePage('Gym Calendar')
  }}
/>
  </motion.div>

  <motion.div
  className="dashboard-insight-card top-muscle-card"
  variants={dashboardCardVariants}
>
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
  </motion.div>



<motion.div
  className="dashboard-insight-card rest-day-dashboard-card"
  variants={dashboardCardVariants}
>
  <div className="dashboard-insight-heading rest-day-heading">
    <Moon size={19} />
    <h2>Rest Days</h2>
    <span>{formatRestDay(lastRestDay)}</span>
  </div>

  <div className="rest-day-stats">
    <div>
      <span>This Week</span>
      <strong>{weekRestDays}</strong>
    </div>

    <div>
      <span>This Month</span>
      <strong>{monthRestDays}</strong>
    </div>
  </div>
</motion.div>
<motion.div
  className="dashboard-insight-card activity-card"
  variants={dashboardCardVariants}
>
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
</motion.div>


</motion.section>
              <motion.section
  className="today-card"
  initial={{ opacity: 0, y: 22 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.55, ease: 'easeOut', delay: 0.2 }}
>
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
              </motion.section>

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
            </>
          ) : activePage === 'Gym Calendar' ? (
           <GymCalendar
  workouts={workouts}
  pushUpWorkouts={pushUpWorkouts}
  absWorkouts={absWorkouts}
  selectedDate={selectedCalendarDate}
  onSelectDate={setSelectedCalendarDate}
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
                    <strong>{allHistoryEntries.length}</strong>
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
  <option value="All">All workouts</option>

  <option value="Gym Training">Gym Training</option>
  <option value="Push-ups">Push-ups</option>
  <option value="Abs">Abs</option>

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
                      {allHistoryEntries.length === 0
  ? 'No workouts recorded yet'
  : 'No matching workouts'}
                    </h3>
                    <p>
                      {allHistoryEntries.length === 0
  ? 'Your saved workouts will appear here.'
  : 'Try changing your search or filter.'}
                    </p>
                  </div>
                ) : (
                  <div className="history-list">
                   
{filteredWorkouts.map((workout) => (
  <div className="history-card" key={`${workout.type}-${workout.id}`}>
    <div className="history-card-header">
      <div>
        <span className="history-type">{workout.type}</span>
        <h3>{formatWorkoutDate(workout.date)}</h3>
      </div>

      {workout.type === 'Gym Training' ? (
        <div className="history-actions">
          <button
            className="icon-button"
            onClick={() => handleHistoryEdit(workout)}
            title="Edit workout"
          >
            <Pencil size={17} />
          </button>

          <button
            className="icon-button delete-button"
            onClick={() => handleHistoryDelete(workout)}
            title="Delete workout"
          >
            <Trash2 size={17} />
          </button>
        </div>
      ) : (
        <button
          className="icon-button delete-button"
          onClick={() => {
  if (workout.type === 'Push-ups' || workout.type === 'Abs') {
    handleHomeHistoryDelete(workout.type, workout.id, workout.date)
  }
}}
          title="Delete workout"
        >
          <Trash2 size={17} />
        </button>
      )}
    </div>

 
{workout.type === 'Gym Training' ? (
  editingHistoryDate === workout.date ? (
    <div className="history-edit-form">
      <label>Workout date</label>
      <input
        type="date"
        max={todayKey}
        value={historyTargetDate}
        onChange={(event) => setHistoryTargetDate(event.target.value)}
      />

      <label>Select muscle groups</label>
      <div className="muscle-options">
        {muscleGroups.map((muscle) => {
          const selected = historyMuscles.includes(muscle)

          return (
            <button
              key={muscle}
              type="button"
              className={`muscle-button ${selected ? 'selected' : ''}`}
              onClick={() =>
                setHistoryMuscles((current) =>
                  selected
                    ? current.filter((item) => item !== muscle)
                    : [...current, muscle],
                )
              }
            >
              {selected && <CheckCircle2 size={16} />}
              {muscleNameEnglish[muscle]}
            </button>
          )
        })}
      </div>

      <label>Notes and achievements</label>
      <textarea
        value={historyNotes}
        onChange={(event) => setHistoryNotes(event.target.value)}
        rows={3}
        placeholder="Workout notes..."
      />

      <div className="history-edit-actions">
        <button
          className="cancel-edit-button"
          onClick={handleHistoryCancel}
        >
          Cancel
        </button>

        <button
          className="primary-button"
          onClick={handleHistorySave}
          disabled={!historyTargetDate || historyMuscles.length === 0}
        >
          Save Changes
        </button>
      </div>
    </div>
  ) : (
    <>
      <div className="history-muscles">
        {workout.muscleGroups.map((muscle) => (
          <span className="muscle-tag" key={muscle}>
            {muscleNameEnglish[muscle] ?? muscle}
          </span>
        ))}
      </div>

      {workout.notes && (
        <p className="history-notes">{workout.notes}</p>
      )}
    </>
  )
) : (
  <p className="history-notes">{workout.details}</p>
)}

  </div>
))}

                  </div>
                )}
              </div>
            </section>
          ) : activePage === 'Home Training' ? (
<HomeTraining
  pushUpWorkouts={pushUpWorkouts}
  absWorkouts={absWorkouts}
  getPushUpTargets={getPushUpTargets}
  savePushUpWorkout={savePushUpWorkout}
  saveAbsWorkout={saveAbsWorkout}
/>
) : activePage === 'Statistics' ? (
  <Statistics
  workouts={workouts}
  pushUpWorkouts={pushUpWorkouts}
  absWorkouts={absWorkouts}
/>
) : activePage === 'Settings' ? (
  <section className="settings-page">
    <div className="settings-card">
      <div className="settings-card-heading">
        <div className="settings-icon">
          <ShieldCheck size={22} />
        </div>
        <div>
          <h2>Backup & Restore</h2>
          <p>Keep your training data safe.</p>
        </div>
      </div>

      <div className="settings-info">
        <span>Saved gym workouts</span>
        <strong>{workouts.length}</strong>
      </div>

      <div className="backup-action">
        <div>
          <h3>Export Backup</h3>
          <p>Download all your workouts as a JSON file.</p>
        </div>

        <button
          className="primary-button"
          onClick={exportBackup}
        >
          <Download size={17} />
          Export Backup
        </button>
      </div>

      <div className="backup-action">
        <div>
          <h3>Import Backup</h3>
          <p>Restore your workouts from a previous backup.</p>
        </div>

        <label className="primary-button import-button">
          <Upload size={17} />
          Choose Backup
          <input
            type="file"
            accept=".json,application/json"
            onChange={handleImportBackup}
            hidden
          />
        </label>
      </div>

      <div className="backup-warning">
        <ShieldCheck size={18} />
        <p>
          Your workouts are stored locally in this browser.
          Export backups regularly to avoid losing your data.
        </p>
      </div>
    </div>
  </section>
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
                </motion.div>
      </AnimatePresence>
      </main>
    </div>
  )
}

export default App
