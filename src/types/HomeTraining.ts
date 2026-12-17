
export interface PushUpWorkout {
  id: string
  date: string
  sets: number[]
}

export interface AbsSuperset {
  exercise1: number
  exercise2: number
  exercise3: number
  exercise4: number
  plankSeconds: number
}

export interface AbsWorkout {
  id: string
  date: string
  supersets: AbsSuperset[]
}
