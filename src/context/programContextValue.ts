import { createContext, type Dispatch, type SetStateAction } from 'react'
import type { Program, ProgramInput } from '../types/program'

export type ProgramContextType = {
    programs: Program[]
    loading: boolean
    error: string | null
    setPrograms: Dispatch<SetStateAction<Program[]>>
    addProgram: (program: ProgramInput) => Promise<void>
    updateProgram: (program: Program) => Promise<void>
    removeProgram: (id: number) => Promise<void>
}

export const ProgramContext = createContext<ProgramContextType | undefined>(undefined)
