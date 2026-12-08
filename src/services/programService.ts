import { BASE_URL } from "../api"
import type {
    Program,
    ProgramClinicalComment,
    ProgramExercise,
    ProgramExerciseInput,
    ProgramInput,
    ProgramStatus,
} from "../types/program"
import { apiFetch, fetchAllPages, readJson } from "./http"

const toExercisePayload = (exercises: ProgramExercise[] | ProgramExerciseInput[]): ProgramExerciseInput[] => {
    return exercises.map((exercise) => {
        if ('exerciseId' in exercise) return exercise;
        return {
            exerciseId: exercise.id,
            series: exercise.series,
            repetitions: exercise.repetitions,
        };
    });
}

const mapProgram = (data: any): Program => {
    return {
        ...data,
        createdBy: data.createdBy 
            ? `${data.createdBy.firstName || data.createdBy.name || ''} ${data.createdBy.lastName || data.createdBy.last_name || ''}`.trim() 
            : 'Estudiante',
        assignedPatients: data.assignments ? data.assignments.map((a: any) => ({
            patientId: a.patient.id,
            patientName: `${a.patient.name} ${a.patient.last_name}`,
            dni: a.patient.dni
        })) : [],
        exercises: data.exercises ? data.exercises.map((e: any) => ({
            id: e.exerciseId,
            name: e.exercise?.name || 'Ejercicio',
            series: e.series,
            repetitions: e.repetitions
        })) : [],
        academicFeedbacks: data.academicFeedbacks || [] 
    };
}

export async function getPrograms(): Promise<Program[]> {
    const programs = await fetchAllPages<any>(`${BASE_URL}/programs`, 'No se pudieron obtener los programas')
    return programs.map(mapProgram)
}

export async function getProgramById(id: number): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${id}`)
    const data = await readJson<any>(response, 'No se pudo obtener el programa')
    return mapProgram(data)
}

export async function assignPatientToProgram(programId: number, patientId: number): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId }),
    })

    const data = await readJson<any>(response, 'No se pudo asignar el paciente')
    return mapProgram(data) 
}

export async function removePatientFromProgram(programId: number, patientId: number): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/assign/${patientId}`, {
        method: 'DELETE',
    })
    
    const data = await readJson<any>(response, 'No se pudo desasignar al paciente')
    return mapProgram(data)
}

export async function createProgram(program: ProgramInput): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: program.name,
            difficulty: program.difficulty,
            date: program.date,
            exercises: program.exercises,
        }),
    })
    const data = await readJson<any>(response, 'No se pudo crear el programa')
    return mapProgram(data)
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
    const data = await readJson<any>(response, 'No se pudo actualizar el programa')
    return mapProgram(data)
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
export async function updateProgramStatus(programId: number, status: ProgramStatus, message?: string): Promise<Program> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, comment: message}),
    })
    const data = await readJson<any>(response, 'No se pudo actualizar el estado del programa')
    return mapProgram(data)
}

export async function getProgramFeedbacks(programId: number): Promise<any[]> {
    const response = await apiFetch(`${BASE_URL}/programs/${programId}/feedback`)
    const data = await readJson<{ data: any[] }>(response, 'No se pudieron obtener los comentarios')
    return data.data
}
