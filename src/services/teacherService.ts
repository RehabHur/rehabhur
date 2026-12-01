import { BASE_URL } from '../api'
import { fetchAllPages } from './http'

export type TeacherProfile = {
    id: number
    name: string
    last_name: string
    email: string
    dni: string
}

export async function getTeachers(): Promise<TeacherProfile[]> {
    return fetchAllPages<TeacherProfile>(`${BASE_URL}/teachers`, 'No se pudieron obtener los docentes')
}
