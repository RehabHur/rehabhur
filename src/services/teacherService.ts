import { BASE_URL } from '../api'
import type { TeacherProfile } from '../types/person'
import { fetchAllPages } from './http'


export async function getTeachers(): Promise<TeacherProfile[]> {
    return fetchAllPages<TeacherProfile>(`${BASE_URL}/teachers`, 'No se pudieron obtener los docentes')
}
