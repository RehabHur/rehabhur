import { useEffect, useState, type ReactNode } from 'react'
import type { Program, ProgramInput } from '../types/program'
import { 
    getPrograms, 
    createProgram, 
    updateProgram as updateProgramService, 
    deleteProgram as deleteProgramService 
} from '../services/programService'
import { ProgramContext } from './programContextValue'
import { getErrorMessage } from '../services/http'
import { useAuth } from './useAuth'

export function ProgramProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()
    const [programs, setPrograms] = useState<Program[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!user) return

        let cancelled = false

        async function load() {
            try {
                const data = await getPrograms()
                if (!cancelled) {
                    setPrograms(data)
                    setError(null)
                }
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error, 'No se pudieron cargar los programas.'))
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

    const addProgram = async (program: ProgramInput) => {
        const created = await createProgram(program)
        setPrograms((prev) => [...prev, created])
    }

    const updateProgram = async (program: Program) => {
        const updated = await updateProgramService(program)
        setPrograms((prev) => 
            prev.map((p) => {
                if (p.id === updated.id) {
                    return {
                        ...updated,
                        assignedPatients: updated.assignedPatients?.length > 0 
                            ? updated.assignedPatients 
                            : p.assignedPatients 
                    }
                }
                return p
            })
        )
    }

    const removeProgram = async (id: number) => {
        await deleteProgramService(id)
        setPrograms((prev) => prev.filter((p) => p.id !== id))
    }

    return (
        <ProgramContext.Provider value={{ programs, loading, error, setPrograms, addProgram, updateProgram, removeProgram }}>
            {children}
        </ProgramContext.Provider>
    )
}
