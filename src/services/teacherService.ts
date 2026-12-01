import { BASE_URL } from '../api'
import type { Person } from '../types/person'
import { fetchAllPages} from './http'

type TeacherResponse = {
    id: number
    name: string
    last_name: string
    email: string
    dni: string
}

export async function getTeachers(): Promise<Person[]> {
    const data = await fetchAllPages<TeacherResponse>(`${BASE_URL}/teachers`, 'No se pudieron obtener los docentes')
    
    return data.map(t => ({
        id: t.id,
        firstName: t.name,
        lastName: t.last_name,
        email: t.email,
        dni: t.dni,
        nationality: 'Argentina', // Asigno nacionalidad porque persona requiere eso
        role: 'docente'           // Asigno el rol para que la app lo reconozca
    }))
}