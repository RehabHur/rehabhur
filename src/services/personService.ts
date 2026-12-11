import { BASE_URL } from '../api'
import type { Person, PersonInput } from '../types/person'
import { apiFetch, fetchAllPages, readJson } from './http'

const mapPerson = (data: any, defaultRole: string = 'paciente'): Person => {
    return {
        id: data.id,
        firstName: data.firstName || data.name || '',
        lastName: data.lastName || data.last_name || '',
        dni: data.dni || '',
        email: data.email || '',
        nationality: data.nationality || 'Argentina',
        role: data.role || defaultRole,
        commissionId: data.commissionId || null,
        commissionIds: data.commissionIds || [] 
    }
}

const commissionUpdateEndpoints: Record<string, { path: string, method: string, buildBody: (cIds: number[]) => Record<string, unknown> }> = {
    estudiante: {
        path: '/students',
        method: 'PATCH',
        buildBody: (cIds) => ({ commissionId: cIds[0] || null })
    },
    paciente: {
        path: '/patients',
        method: 'PATCH',
        buildBody: (cIds) => ({ commissionId: cIds[0] || null })
    },
    docente: {
        path: '/teachers',
        method: 'PATCH',
        buildBody: (cIds) => ({ commissionIds: cIds })
    }
}

export async function getPersons(): Promise<Person[]> {
    const persons = await fetchAllPages<any>(`${BASE_URL}/persons`, 'No se pudieron obtener las personas')
    return persons.map(p => mapPerson(p))
}

export async function createPerson(person: PersonInput): Promise<Person> {
    const url = `${BASE_URL}/persons`
    const body = {
        firstName: person.firstName,
        lastName: person.lastName,
        dni: person.dni,
        email: person.email,
        nationality: person.nationality,
        role: person.role,
        password: person.password
    }

    const response = await apiFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })
    
    const createdPerson = await readJson<any>(response, `No se pudo crear el ${person.role}`)

    const commissionIds = person.commissionIds || (person.commissionId ? [person.commissionId] : [])
    
    if (commissionIds.length > 0) {
        const config = commissionUpdateEndpoints[person.role]
        if (config) {
            try {
                const list = await fetchAllPages<any>(`${BASE_URL}${config.path}`, 'Error')
                const realProfile = list.find((item: any) => item.email === person.email || item.dni === person.dni)
            
                const profileId = realProfile ? realProfile.id : createdPerson.id

                const updateUrl = `${BASE_URL}${config.path}/${profileId}`
                await apiFetch(updateUrl, {
                    method: config.method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(config.buildBody(commissionIds)),
                })
            } catch (error) {
                console.error(`Error al asignar comisiones al ${person.role}:`, error)
            }
        }
    }
    
    return mapPerson(createdPerson, person.role)
}

export async function updatePerson(person: Person, password?: string): Promise<Person> {
    let body: any = {
        firstName: person.firstName,
        lastName: person.lastName,
        dni: person.dni,
        email: person.email,
        nationality: person.nationality,
        role: person.role
    }
    if (password) body.password = password

    const url = `${BASE_URL}/persons/${person.id}`
    
    const response = await apiFetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })

    const updatedPerson = await readJson<any>(response, 'No se pudo actualizar la persona')

    const commissionIds = person.commissionIds || (person.commissionId ? [person.commissionId] : [])
    
    if (commissionIds.length > 0) {
        const config = commissionUpdateEndpoints[person.role]
        if (config) {
            try {
                const list = await fetchAllPages<any>(`${BASE_URL}${config.path}`, 'Error')
                const realProfile = list.find((item: any) => item.email === person.email || item.dni === person.dni)
                
                const profileId = realProfile ? realProfile.id : updatedPerson.id

                const updateUrl = `${BASE_URL}${config.path}/${profileId}`
                await apiFetch(updateUrl, {
                    method: config.method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(config.buildBody(commissionIds)),
                })
            } catch (error) {
                console.error(`Error al actualizar comisiones del ${person.role}:`, error)
            }
        }
    }

    return mapPerson(updatedPerson, person.role)
}

export async function deletePerson(id: number): Promise<void> {
    const response = await apiFetch(`${BASE_URL}/persons/${id}`, { method: 'DELETE' })
    await readJson<void>(response, 'No se pudo eliminar la persona')
}