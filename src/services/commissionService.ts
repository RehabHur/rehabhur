import { BASE_URL } from '../api'
import type { Commission } from '../types/commision'
import { apiFetch, fetchAllPages, readJson } from './http'

export async function getCommissions(): Promise<Commission[]> {
    return fetchAllPages<Commission>(`${BASE_URL}/comissions`, 'No se pudieron obtener las comisiones')
}

export async function createCommission(data: { 
    name: string, 
    year: number, 
    turno: string, 
    cuatrimestre: number 
}) {
    const response = await apiFetch(`${BASE_URL}/comissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    })
    return readJson<any>(response, 'No se pudo crear la comisión')
}

export async function updateCommission(id: number, data: { name: string, year: number, turno: string, cuatrimestre: number }) {
    const response = await apiFetch(`${BASE_URL}/comissions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    })
    return readJson<any>(response, 'No se pudo actualizar la comisión')
}

export async function deleteCommission(id: number) {
    const response = await apiFetch(`${BASE_URL}/comissions/${id}`, {
        method: 'DELETE',
    })
    if (response.status === 204) return
    await readJson<any>(response, 'No se pudo eliminar la comisión')
}