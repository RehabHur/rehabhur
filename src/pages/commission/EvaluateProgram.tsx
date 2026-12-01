import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { getProgramById, updateProgramStatus } from '../../services/programService'
import type { Program } from '../../types/program'
import { getErrorMessage } from '../../services/http'
import './EvaluateProgram.css'

function EvaluateProgram() {
    const { programId } = useParams<{ programId: string }>()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [program, setProgram] = useState<Program | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)

    useEffect(() => {
        async function load() {
            try {
                const data = await getProgramById(Number(programId))
                setProgram(data)
            } catch (error) {
                console.error('Error al cargar el programa', error)
                setError('No se pudo cargar el programa.')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [programId])

    const handleApprove = async () => {
        if (!window.confirm('¿Estás seguro que querés APROBAR este programa?')) return

        try {
            setActionError(null)
            await updateProgramStatus(Number(programId), 'APPROVED', user?.id || 1)
            alert('Programa aprobado correctamente')
            navigate(-1)
        } catch (error) {
            setActionError(getErrorMessage(error, 'No se pudo aprobar el programa.'))
        }
    }

    const handleReject = async () => {
        if (!window.confirm('¿Estás seguro que querés RECHAZAR este programa?')) return

        try {
            setActionError(null)
            await updateProgramStatus(Number(programId), 'REJECTED', user?.id || 1)
            alert('Programa rechazado correctamente')
            navigate(-1)
        } catch (error) {
            setActionError(getErrorMessage(error, 'No se pudo rechazar el programa.'))
        }
    }

    if (loading) return <p className="library-state">Cargando programa...</p>
    if (error) return <p className="library-state library-state-error">{error}</p>
    if (!program) return <p className="text-muted mt-4">Programa no encontrado.</p>

    return (
        <section className="exercise-page">
            <header className="home-header mb-4">
                <div>
                    <button 
                        className="btn btn-link text-decoration-none p-0 mb-2 text-success" 
                        onClick={() => navigate(-1)}
                    >
                        ← Volver a autorizaciones
                    </button>
                    <h1 className="exercise-title">Evaluar programa creado</h1>
                    <p className="home-subtitle">Revisá los detalles del programa antes de aprobarlo o rechazarlo.</p>
                </div>
            </header>

            {actionError && <p className="text-danger mb-3">{actionError}</p>}

            <div className="evaluate-card">
                <div className="evaluate-header">
                    <h2 className="evaluate-title">{program.name}</h2>
                    
                    <div className="evaluate-info-grid">
                        <div className="evaluate-info-item">
                            <span className="info-label">Estudiante ID</span>
                            <span className="info-value">{program.studentId}</span>
                        </div>
                        <div className="evaluate-info-item">
                            <span className="info-label">Paciente ID</span>
                            <span className="info-value">{program.patientId}</span>
                        </div>
                        <div className="evaluate-info-item">
                            <span className="info-label">Fecha de creación</span>
                            <span className="info-value">
                                {program.createdAt ? new Date(program.createdAt).toLocaleDateString('es-AR') : '—'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="evaluate-exercises">
                    <h3 className="evaluate-subtitle">Ejercicios</h3>
                    <div className="exercise-list">
                        {program.exercises && program.exercises.length > 0 ? (
                            program.exercises.map((ex, index) => (
                                <div key={index} className="exercise-row">
                                    <span className="exercise-name">{ex.name}</span>
                                    <span className="exercise-details">
                                        {ex.series} series · {ex.repetitions} repeticiones
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-muted">Este programa no tiene ejercicios cargados.</p>
                        )}
                    </div>
                </div>

                <div className="evaluate-actions">
                    <button className="btn btn-outline-danger" onClick={handleReject}>
                        Rechazar programa
                    </button>
                    <button className="btn btn-success" onClick={handleApprove}>
                        Aprobar programa
                    </button>
                </div>
            </div>
        </section>
    )
}

export default EvaluateProgram;