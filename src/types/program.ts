
//export type Difficulty = 'Principiante' | 'Intermedio' | 'Avanzado' | 'Intenso' | 'Moderado' | 'Liviano'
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
    status: ProgramStatus
    createdAt: string
    studentId: number
    patientId: number
    exercises: ProgramExercise[]
    assignedPatients: PatientAssignment[]
}

// export type ProgramInput = {
//     name: string
//     studentId: number
//     patientId: number
//     exerciseIds: number[]
// }

export type ProgramInput = Omit<Program, 'id' | 'exercises' | 'assignedPatients'>