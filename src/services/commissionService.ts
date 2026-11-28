import { BASE_URL } from '../api'
import type { Commission } from '../types/commision'
import { apiFetch, fetchAllPages } from './http'

export async function getCommissions(): Promise<Commission[]> {
    return fetchAllPages<Commission>(`${BASE_URL}/comissions`, 'No se pudieron obtener las comisiones')
}

export async function getPendingAuthorizationsByStudent(studentId: number): Promise<any[]> {
    // TODO: Descomentar cuando este crado el endpoint en el back
    // const response = await apiFetch(`${BASE_URL}/comissions/authorizations?studentId=${studentId}`)
    // return readJson<any[]>(response, 'No se pudieron obtener las autorizaciones pendientes')
    
    return [] 
}