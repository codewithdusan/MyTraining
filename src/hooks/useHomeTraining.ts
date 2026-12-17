
import { useEffect, useState } from 'react'
import type { PushUpWorkout, AbsWorkout } from '../types/HomeTraining'

const PUSH_UPS_KEY = 'training-tracker-pushups'
const ABS_KEY = 'training-tracker-abs'

function getLocalDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function useHomeTraining() {
  const [pushUpWorkouts, setPushUpWorkouts] = useState<PushUpWorkout[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(PUSH_UPS_KEY) || '[]')
    } catch {
      return []
    }
  })

  const [absWorkouts, setAbsWorkouts] = useState<AbsWorkout[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(ABS_KEY) || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(PUSH_UPS_KEY, JSON.stringify(pushUpWorkouts))
  }, [pushUpWorkouts])

  useEffect(() => {
    localStorage.setItem(ABS_KEY, JSON.stringify(absWorkouts))
  }, [absWorkouts])

  const getPushUpTargets = () => {
    const completedWorkouts = pushUpWorkouts.length

    return [
      15 + completedWorkouts,
      20 + completedWorkouts * 2,
      15 + completedWorkouts,
      15,
      0,
    ]
  }

  const savePushUpWorkout = (sets: number[]) => {
    const workout: PushUpWorkout = {
      id: crypto.randomUUID(),
      date: getLocalDate(),
      sets,
    }

    setPushUpWorkouts((current) => [...current, workout])
  }

  const saveAbsWorkout = (supersets: AbsWorkout['supersets']) => {
    const workout: AbsWorkout = {
      id: crypto.randomUUID(),
      date: getLocalDate(),
      supersets,
    }

    setAbsWorkouts((current) => [...current, workout])
  }

  const deletePushUpWorkout = (id: string) => {
    setPushUpWorkouts((current) =>
      current.filter((workout) => workout.id !== id),
    )
  }

  const deleteAbsWorkout = (id: string) => {
    setAbsWorkouts((current) =>
      current.filter((workout) => workout.id !== id),
    )
  }

  return {
    pushUpWorkouts,
    absWorkouts,
    getPushUpTargets,
    savePushUpWorkout,
    saveAbsWorkout,
    deletePushUpWorkout,
    deleteAbsWorkout,
  }
}
