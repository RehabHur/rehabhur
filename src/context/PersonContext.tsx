import { useEffect, useState, type ReactNode } from 'react'
import type { Person, PersonInput } from '../types/person'
import {
    getPersons,
    createPerson,
    updatePerson as updatePersonService,
    deletePerson as deletePersonService,
} from '../services/personService'
import { PersonContext } from './personContextValue'
import { getErrorMessage } from '../services/http'
import { useAuth } from './useAuth'

export function PersonProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()
    const [persons, setPersons] = useState<Person[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!user) return
        if (user.role !== 'admin') return

        let cancelled = false

        async function load() {
            try {
                const data = await getPersons()
                if (!cancelled) {
                    setPersons(data)
                    setError(null)
                }
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error, 'No se pudieron cargar las personas.'))
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()

        return () => {
            cancelled = true
        }
    }, [user])

    const addPerson = async (person: PersonInput) => {
        const created = await createPerson(person)
        setPersons((prev) => [...prev, created])
    }

    const updatePerson = async (person: Person, password?: string) => {
        const updated = await updatePersonService(person, password)
        setPersons((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    }

    const removePerson = async (id: number) => {
        await deletePersonService(id)
        setPersons((prev) => prev.filter((p) => p.id !== id))
    }

    return (
        <PersonContext.Provider
            value={{ persons, loading, error, addPerson, updatePerson, removePerson }}
        >
            {children}
        </PersonContext.Provider>
    )
}
