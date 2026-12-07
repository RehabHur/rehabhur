import { BASE_URL } from '../api'
import type { Person, PersonInput } from '../types/person'
import { apiFetch, fetchAllPages, readJson } from './http'

export async function getPersons(): Promise<Person[]> {
    return fetchAllPages<Person>(`${BASE_URL}/persons`, 'No se pudieron obtener las personas')
}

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
            }),
        })
        return readJson<Person>(response, 'No se pudo crear el paciente')
    }

    if (person.role === 'docente') {
        await apiFetch(`${BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firstName: person.firstName,
                lastName: person.lastName,
                dni: person.dni,
                email: person.email,
                password: person.password || 'Password123',
                role: 'docente',
            }),
        })
        const teacherResponse = await apiFetch(`${BASE_URL}/teachers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: person.firstName,
                last_name: person.lastName,
                dni: person.dni,
                email: person.email,
            }),
        })
        const teacher = await readJson<Person>(teacherResponse, 'No se pudo crear el docente')
        if (person.commissionId) {
            await apiFetch(`${BASE_URL}/teachers/${teacher.id}/commissions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ commissionIds: [person.commissionId] }),
            })
        }
        return teacher
    }

    const response = await apiFetch(`${BASE_URL}/persons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(person),
    })
    return readJson<Person>(response, 'No se pudo crear la persona')
}

export async function updatePerson(person: Person, password?: string): Promise<Person> {
    const response = await apiFetch(`${BASE_URL}/persons/${person.id.toString()}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            firstName: person.firstName,
            lastName: person.lastName,
            dni: person.dni,
            email: person.email,
            nationality: person.nationality,
            role: person.role,
            ...(password ? { password } : {}),
        }),
    })
    return readJson<Person>(response, 'No se pudo actualizar la persona')
}

export async function deletePerson(id: number): Promise<void> {
    const response = await apiFetch(`${BASE_URL}/persons/${id.toString()}`, {
        method: 'DELETE',
    })
    await readJson<void>(response, 'No se pudo eliminar la persona')
}
