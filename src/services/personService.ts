import { BASE_URL } from '../api'
import type { Person, PersonInput, Role } from '../types/person'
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
        commissionId: data.commissionId || null
    }
}

const createPersonEndpoints: Record<string, { path: string, buildBody: (p: PersonInput) => Record<string, unknown> }> = {
    estudiante: {
        path: '/students',
        buildBody: (p) => ({ name: p.firstName, last_name: p.lastName, dni: p.dni, email: p.email, commissionId: p.commissionId || null, password: p.password })
    },
    paciente: {
        path: '/patients',
        buildBody: (p) => ({ name: p.firstName, last_name: p.lastName, dni: p.dni, email: p.email, commissionId: p.commissionId || null, password: p.password })
    },
    docente: {
        path: '/teachers',
        buildBody: (p) => ({ name: p.firstName, last_name: p.lastName, dni: p.dni, email: p.email, commissionIds: p.commissionId ? [p.commissionId] : [], password: p.password })
    }
}

export async function getPersons(): Promise<Person[]> {
    const persons = await fetchAllPages<any>(`${BASE_URL}/persons`, 'No se pudieron obtener las personas')
    return persons.map(p => mapPerson(p))
}

export async function createPerson(person: PersonInput): Promise<Person> {
    const config = createPersonEndpoints[person.role as Role]
    const url = config ? `${BASE_URL}${config.path}` : `${BASE_URL}/persons`
    const body = config ? config.buildBody(person) : person

    const response = await apiFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })
    
    const data = await readJson<any>(response, `No se pudo crear el ${person.role}`)
    return mapPerson(data, person.role)
}

export async function updatePerson(person: Person, password?: string): Promise<Person> {
    const config = createPersonEndpoints[person.role as Role]
    let basePath = config ? config.path : '/persons'
    
    let body: any = {
        name: person.firstName,
        last_name: person.lastName,
        dni: person.dni,
        email: person.email,
        nationality: person.nationality,
    }
    if (password) body.password = password

    if (person.role === 'estudiante' || person.role === 'paciente') {
        body.commissionId = person.commissionId
    }
    if (person.role === 'docente' && person.commissionId) {
        body.commissionIds = [person.commissionId]
    }

    let targetId = person.id

    try {
        const list = await fetchAllPages<any>(`${BASE_URL}${basePath}`, 'Error')
        const realProfile = list.find((item: any) => 
            item.email === person.email || item.dni === person.dni
        )
        if (realProfile) {
            targetId = realProfile.id
        }
    } catch (e) {
        console.log("No se pudo buscar el ID real, intentando con el que vino", e)
    }

    const url = `${BASE_URL}${basePath}/${targetId}`
    
    const response = await apiFetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })

    const data = await readJson<any>(response, 'No se pudo actualizar la persona')
    return mapPerson(data, person.role)
}

export async function deletePerson(id: number): Promise<void> {
    const response = await apiFetch(`${BASE_URL}/persons/${id}`, { method: 'DELETE' })
    await readJson<void>(response, 'No se pudo eliminar la persona')
}