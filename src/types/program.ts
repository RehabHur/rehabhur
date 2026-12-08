export type Difficulty =
    | 'Principiante'
    | 'Intermedio'
    | 'Avanzado'
    | 'Intenso'
    | 'Moderado'
    | 'Liviano'

export type ProgramStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED'

export type ProgramExercise = {
    id: number
    name: string
    series: number
    repetitions: number
}

export type PatientAssignment = {
    patientId: number
    patientName: string
    dni: string
}

export type Program = {
    id: number
    name: string
    difficulty: Difficulty
    status: ProgramStatus
    createdBy: string
    createdById: number | null
    date: string
    exercises: ProgramExercise[]
    assignedPatients: PatientAssignment[]
    student?: { id: number; name: string; last_name: string } | null
}

export type ProgramInput = {
    name: string
    difficulty: Difficulty
    date: string
}

export type ProgramExerciseInput = {
    exerciseId: number
    series: number
    repetitions: number
}

export type ProgramClinicalComment = {
    id: number
    programId: number
    authorId: number
    authorRole: 'admin' | 'docente' | 'estudiante' | 'paciente'
    authorName: string
    authorLastName: string
    message: string
    createdAt: string
}