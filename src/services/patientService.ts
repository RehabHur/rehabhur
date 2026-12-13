import { BASE_URL } from '../api'
import type { PatientProfile } from '../types/person'
import { fetchAllPages } from './http'

export async function getPatients(): Promise<PatientProfile[]> {
    return fetchAllPages<PatientProfile>(`${BASE_URL}/patients`, 'No se pudieron obtener los pacientes')
}
