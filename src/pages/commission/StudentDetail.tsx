import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { usePersons } from '../../context/usePersons'
import { getProgramsByStudent } from '../../services/programService'
import type { Program } from '../../types/program'
import './StudentDetail.css'

function StudentDetail() {
    const { commissionId, studentId } = useParams<{ commissionId: string, studentId: string }>()
    const navigate = useNavigate()
    const { persons } = usePersons()
    
    const student = persons.find(p => p.id === Number(studentId))

    const [pendingPrograms, setPendingPrograms] = useState<Program[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function load() {
            try {
                const data = await getProgramsByStudent(Number(studentId), 'PENDING')
                setPendingPrograms(data)
            } catch (error) {
                console.error('Error al cargar autorizaciones', error)
                setError('No se pudieron cargar los programas del estudiante.')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [studentId])

    if (!student) return <p className="text-muted mt-4">Estudiante no encontrado.</p>
    if (loading) return <p className="library-state">Cargando autorizaciones...</p>
    if (error) return <p className="library-state library-state-error">{error}</p>

    return (
        <section className="exercise-page">
            <header className="home-header mb-4">
                <div>
                    <button 
                        className="btn btn-link text-decoration-none p-0 mb-2 text-success" 
                        onClick={() => navigate('/commisions')}
                    >
                        ← Volver a comisiones
                    </button>
                    <h1 className="exercise-title">Autorizaciones de {student.firstName} {student.lastName}</h1>
                    <p className="home-subtitle">Revisá los programas creados por el estudiante para sus pacientes.</p>
                </div>
            </header>

            <div className="authorization-list">
                {pendingPrograms.length === 0 ? (
                    <p className="text-muted">No hay programas pendientes de autorización.</p>
                ) : (
                    pendingPrograms.map((program) => {
                        let badgeClass = 'bg-warning text-dark';
                        if (program.status === 'APPROVED') badgeClass = 'bg-success';
                        if (program.status === 'REJECTED') badgeClass = 'bg-danger';

                        return (
                            <div 
                                key={program.id} 
                                className="authorization-card"
                                onClick={() => navigate(`/commisions/${commissionId}/student/${studentId}/evaluate/${program.id}`)}
                            >
                                <div className="authorization-info">
                                    <h3 className="authorization-name">
                                        {program.name}
                                    </h3>
                                    <p className="authorization-meta">
                                        <strong>Paciente ID:</strong> {program.patientId} <br />
                                        <strong>Fecha de creación:</strong> {program.createdAt ? new Date(program.createdAt).toLocaleDateString('es-AR') : '—'}
                                    </p>
                                </div>
                                
                                <div className="authorization-actions">
                                    <span className={`badge ${badgeClass} px-3 py-2`}>
                                        {program.status}
                                    </span>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>
        </section>
    )
}

export default StudentDetail;