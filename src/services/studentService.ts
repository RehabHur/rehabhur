import { BASE_URL } from '../api'
import type { Person } from '../types/person'
import { fetchAllPages } from './http'

type StudentResponse = {
    id: number
    name: string
    last_name: string
    email: string
    dni: string
    commissionId: number | null
}

export async function getStudents(): Promise<Person[]> {
    const data = await fetchAllPages<StudentResponse>(`${BASE_URL}/students`, 'No se pudieron obtener los estudiantes')
    
    return data.map(s => ({
        id: s.id,
        firstName: s.name,
        lastName: s.last_name,
        email: s.email,
        dni: s.dni,
        nationality: 'Argentina', // Asigno nacionalidad porque persona requiere eso
        role: 'estudiante', // Asigno el rol para que la app lo reconozca
        commissionId: s.commissionId
    }))
}