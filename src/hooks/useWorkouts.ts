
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
    const existingWorkout = workouts.find(
      (workout) => workout.date === date,
    )

    if (existingWorkout) {
      setWorkouts((current) =>
        current.map((workout) =>
          workout.date === date
            ? { ...workout, muscleGroups, notes }
            : workout,
        ),
      )

      return
    }

    const newWorkout: Workout = {
      id: crypto.randomUUID(),
      date,
      muscleGroups,
      notes,
    }

    setWorkouts((current) => [...current, newWorkout])
  }

  const deleteWorkout = (date: string) => {
    setWorkouts((current) =>
      current.filter((workout) => workout.date !== date),
    )
  }

  const getWorkoutByDate = (date: string) => {
    return workouts.find((workout) => workout.date === date) ?? null
  }

  return {
    workouts,
    saveWorkout,
    deleteWorkout,
    getWorkoutByDate,
  }
}
