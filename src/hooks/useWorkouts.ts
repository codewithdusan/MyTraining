
import { useEffect, useState } from 'react'
import type { Workout } from '../types/Workout'

const STORAGE_KEY = 'training-tracker-workouts'

export function useWorkouts() {
  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    try {
      const storedWorkouts = localStorage.getItem(STORAGE_KEY)

      return storedWorkouts
        ? JSON.parse(storedWorkouts) as Workout[]
        : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts))
  }, [workouts])

  const saveWorkout = (
    date: string,
    muscleGroups: string[],
    notes: string,
  ) => {
    setWorkouts((current) => {
      const existingWorkout = current.find(
        (workout) => workout.date === date,
      )

      if (existingWorkout) {
        return current.map((workout) =>
          workout.date === date
            ? { ...workout, muscleGroups, notes }
            : workout,
        )
      }

      const newWorkout: Workout = {
        id: crypto.randomUUID(),
        date,
        muscleGroups,
        notes,
      }

      return [...current, newWorkout]
    })
  }

  const deleteWorkout = (date: string) => {
    setWorkouts((current) =>
      current.filter((workout) => workout.date !== date),
    )
  }

  const getWorkoutByDate = (date: string) => {
    return workouts.find((workout) => workout.date === date) ?? null
  }

  const exportBackup = () => {
    const backup = {
      app: 'Training Tracker',
      version: 1,
      exportedAt: new Date().toISOString(),
      workouts,
    }

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: 'application/json' },
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `training-tracker-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`

    link.click()
    URL.revokeObjectURL(url)
  }

  const importBackup = (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => {
        try {
          const backup = JSON.parse(String(reader.result))

          const importedWorkouts = Array.isArray(backup)
            ? backup
            : backup.workouts

          if (
            !Array.isArray(importedWorkouts) ||
            !importedWorkouts.every(
              (workout: Workout) =>
                typeof workout.id === 'string' &&
                typeof workout.date === 'string' &&
                Array.isArray(workout.muscleGroups) &&
                workout.muscleGroups.every(
                  (group: unknown) => typeof group === 'string',
                ) &&
                typeof workout.notes === 'string',
            )
          ) {
            throw new Error('Invalid backup file.')
          }

          setWorkouts(importedWorkouts)
          resolve()
        } catch {
          reject(new Error('Invalid backup file.'))
        }
      }

      reader.onerror = () => reject(new Error('Could not read file.'))
      reader.readAsText(file)
    })
  }

  return {
    workouts,
    saveWorkout,
    deleteWorkout,
    getWorkoutByDate,
    exportBackup,
    importBackup,
  }
}
