import { BASE_URL } from '../api'
import { apiFetch, fetchAllPages, readJson } from './http'

export type StudentProfile = {
    id: number
    name: string
    last_name: string
    email: string
    dni: string
    commissionId: number | null
    patients?: PatientProfile[]
}

export type PatientProfile = {
    id: number
    name: string
    last_name: string
    email: string
    dni: string
}

export async function getStudents(commissionId?: number): Promise<StudentProfile[]> {
    const query = commissionId ? `?commissionId=${commissionId}` : ''
    return fetchAllPages<StudentProfile>(`${BASE_URL}/students${query}`, 'No se pudieron obtener los estudiantes')
}

export async function getStudentById(id: number): Promise<StudentProfile> {
    const response = await apiFetch(`${BASE_URL}/students/${id}`)
    return readJson<StudentProfile>(response, 'No se pudo obtener el estudiante')
}

export async function assignPatientsToStudent(id: number, patientIds: number[]): Promise<StudentProfile> {
    const response = await apiFetch(`${BASE_URL}/students/${id}/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientIds }),
    })
    return readJson<StudentProfile>(response, 'No se pudieron asignar los pacientes')
}

export async function removePatientsFromStudent(id: number, patientIds: number[]): Promise<StudentProfile> {
    const response = await apiFetch(`${BASE_URL}/students/${id}/patients`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientIds }),
    })
    return readJson<StudentProfile>(response, 'No se pudieron quitar los pacientes')
}

export async function getMyPatients(): Promise<PatientProfile[]> {
    const response = await apiFetch(`${BASE_URL}/students/me/patients`)
    return readJson<PatientProfile[]>(response, 'No se pudieron obtener tus pacientes')
}