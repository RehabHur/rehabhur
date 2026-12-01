import { useEffect, useState, type ReactNode } from 'react'
import type { Exercise, ExerciseInput } from '../types/exercise'
import {
    getExercises,
    createExercise,
    updateExercise as updateExerciseService,
    deleteExercise as deleteExerciseService,
} from '../services/exerciseService'
import { ExerciseContext } from './exerciseContextValue'
import { getErrorMessage } from '../services/http'
import { useAuth } from './useAuth'

export function ExerciseProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()
    const [exercises, setExercises] = useState<Exercise[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!user) return

        let cancelled = false

        async function load() {
            try {
                const data = await getExercises()
                if (!cancelled) {
                    setExercises(data)
                    setError(null)
                }
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error, 'No se pudieron cargar los ejercicios.'))
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()

        return () => {
            cancelled = true
        }
    }, [user])

    const addExercise = async (exercise: ExerciseInput) => {
        const created = await createExercise(exercise)
        setExercises((prev) => [...prev, created])
    }

    const updateExercise = async (exercise: Exercise) => {
        const updated = await updateExerciseService(exercise)
        setExercises((prev) =>
            prev.map((e) => (e.id === updated.id ? updated : e))
        )
    }

    const removeExercise = async (id: number) => {
        await deleteExerciseService(id)
        setExercises((prev) => prev.filter((e) => e.id !== id))
    }

    return (
        <ExerciseContext.Provider
            value={{
                exercises,
                loading,
                error,
                addExercise,
                updateExercise,
                removeExercise,
            }}
        >
            {children}
        </ExerciseContext.Provider>
    )
}
