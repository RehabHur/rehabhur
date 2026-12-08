import { BASE_URL } from "../api"
import type {
    PatientAssignment,
    Program,
    ProgramClinicalComment,
    ProgramExercise,
    ProgramExerciseInput,
    ProgramInput,
    ProgramStatus,
} from "../types/program"
import { apiFetch, fetchAllPages, readJson } from "./http"

const toExercisePayload = (exercises: ProgramExercise[]): ProgramExerciseInput[] =>
    exercises.map((exercise) => ({
        exerciseId: exercise.id,
        series: exercise.series,
        repetitions: exercise.repetitions,
    }))

export async function getPrograms(): Promise<Program[]> {
    return fetchAllPages<Program>(`${BASE_URL}/programs`, 'No se pudieron obtener los programas')
}

export async function assignPatientToProgram(programId: number, patient: PatientAssignment): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: patient.patientId }),
    })

    return readJson<Program>(response, 'No se pudo asignar el paciente')
}

export async function removePatientFromProgram(programId: number, patientId: number): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/patients/${patientId}`, {
        method: 'DELETE',
    })

    return readJson<Program>(response, 'No se pudo desasignar al paciente')
}

export async function getProgramById(id: number): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${id}`)
    return readJson<Program>(response, 'No se pudo obtener el programa')
}

export async function getProgramsByStudent(studentId: number): Promise<Program[]> {
    return fetchAllPages<Program>(
        `${BASE_URL}/programs?studentId=${studentId}`,
        'No se pudieron obtener los programas del estudiante',
    )
}

export async function createProgram(program: ProgramInput, exercises: ProgramExercise[]): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: program.name,
            difficulty: program.difficulty,
            date: program.date,
            exercises: toExercisePayload(exercises),
        }),
    })
    return readJson<Program>(response, 'No se pudo crear el programa')
}

export async function updateProgram(program: Program): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${program.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: program.name,
            difficulty: program.difficulty,
            date: program.date,
            exercises: toExercisePayload(program.exercises),
        }),
    })
    return readJson<Program>(response, 'No se pudo actualizar el programa')
}

export async function updateProgramStatus(id: number, status: ProgramStatus): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
    })
    return readJson<Program>(response, 'No se pudo actualizar el estado del programa')
}

export async function deleteProgram(id: number): Promise<void> {
    const response = await apiFetch(`${BASE_URL}/programs/${id}`, {
        method: 'DELETE',
    })
    if (response.status === 204) return
    await readJson<void>(response, 'No se pudo eliminar el programa')
}

const COMMENTS_NOT_READY = 'Los comentarios todavía no están disponibles.'

export async function getProgramComments(programId: number): Promise<ProgramClinicalComment[]> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/comments`)
    if (response.status === 404) throw new Error(COMMENTS_NOT_READY)

    const result = await readJson<{ data: ProgramClinicalComment[] }>(response, 'No se pudieron obtener los comentarios')
    return result.data
}

export async function addProgramComment(programId: number, message: string): Promise<ProgramClinicalComment> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
    })
    if (response.status === 404) throw new Error(COMMENTS_NOT_READY)

    const result = await readJson<{ data: ProgramClinicalComment }>(response, 'No se pudo enviar el comentario')
    return result.data
}