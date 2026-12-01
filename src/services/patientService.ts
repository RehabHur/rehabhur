import { BASE_URL } from '../api'
import { fetchAllPages } from './http'

export type PatientProfile = {
    id: number
    name: string
    last_name: string
    email: string
    dni: string
}

export async function getPatients(): Promise<PatientProfile[]> {
    return fetchAllPages<PatientProfile>(`${BASE_URL}/patients`, 'No se pudieron obtener los pacientes')
}
