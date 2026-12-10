import type { Commission } from "./commision"

export type Role = 'admin' | 'docente' | 'estudiante' | 'paciente'

export type Person = {
    id: number
    firstName: string
    lastName: string
    dni: string
    email: string
    nationality: string
    role: Role
    commissionId?: number | null
    commissionIds?: number[]
}

export type PersonInput = Omit<Person, 'id'> & {
    password?: string
}

export type StudentProfile = {
    id: number
    personId?: number
    name: string
    last_name: string
    email: string
    dni: string
    commissionId: number | null
    patients?: PatientProfile[]
}

export type TeacherProfile = {
    id: number
    personId?: number
    name: string
    last_name: string
    email: string
    dni: string
    commissions?: Commission[]
}

export type PatientProfile = {
    id: number
    personId?: number
    name: string
    last_name: string
    email: string
    dni: string
    commissionId?: number | null
}
