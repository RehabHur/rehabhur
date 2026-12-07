import { BASE_URL } from '../api'
import type { Person, PersonInput } from '../types/person'
import { apiFetch, fetchAllPages, readJson } from './http'

export async function createPerson(person: PersonInput): Promise<Person> {
    if (person.role === 'estudiante') {
        const response = await apiFetch(`${BASE_URL}/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: person.firstName,
                last_name: person.lastName,
                dni: person.dni,
                email: person.email,
                commissionId: person.commissionId || null,
                password: person.password
            }),
        })
        return readJson<Person>(response, 'No se pudo crear el estudiante')
    }

    if (person.role === 'paciente') {
        const response = await apiFetch(`${BASE_URL}/patients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: person.firstName,
                last_name: person.lastName,
                dni: person.dni,
                email: person.email,
                commissionId: person.commissionId || null,
            }),
        })
        return readJson<Person>(response, 'No se pudo crear el paciente')
    }

    if (person.role === 'docente') {
        const response = await apiFetch(`${BASE_URL}/teachers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: person.firstName,
                last_name: person.lastName,
                dni: person.dni,
                email: person.email,
                commissionIds: person.commissionId ? [person.commissionId] : [],
                password: person.password
            }),
        })
        return readJson<Person>(response, 'No se pudo crear el docente')
    }

    const response = await apiFetch(`${BASE_URL}/persons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(person),
    })
    return readJson<Person>(response, 'No se pudo crear la persona')
}

export async function updatePerson(person: Person, password?: string): Promise<Person> {
    let url = `${BASE_URL}/persons/${person.id}`
    let body: any = { ...person, ...(password ? { password } : {}) }

    if (person.role === 'estudiante') url = `${BASE_URL}/students/${person.id}`
    if (person.role === 'docente') url = `${BASE_URL}/teachers/${person.id}`
    if (person.role === 'paciente') url = `${BASE_URL}/patients/${person.id}`

    const response = await apiFetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })
    return readJson<Person>(response, 'No se pudo actualizar la persona')
}

export async function deletePerson(id: number): Promise<void> {
    const response = await apiFetch(`${BASE_URL}/persons/${id}`, { method: 'DELETE' })
    await readJson<void>(response, 'No se pudo eliminar la persona')
}

export async function getPersons(): Promise<Person[]> {
    return fetchAllPages<Person>(`${BASE_URL}/persons`, 'No se pudieron obtener las personas')
}