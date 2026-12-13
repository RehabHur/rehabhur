import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { getProgramById, getProgramFeedbacks, updateProgramStatus } from '../../services/programService'
import { getErrorMessage } from '../../services/http'
import { usePrograms } from '../../context/usePrograms'
import type { Program } from '../../types/program'
import './EvaluateProgram.css'
import { ToastNotification, type ToastData } from '../../components/ToastNotification'
import { Modal } from 'react-bootstrap'

function formatDate(value: string): string {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function EvaluateProgram() {
    const { id, programId: legacyProgramId } = useParams<{ id: string, programId: string }>()
    const programId = id ?? legacyProgramId
    const navigate = useNavigate()
    const { setPrograms } = usePrograms()

    const [program, setProgram] = useState<Program | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [showConfirmModal, setShowConfirmModal] = useState(false)
    const [pendingStatus, setPendingStatus] = useState<'APPROVED' | 'REJECTED' | null>(null)
    const [toast, setToast] = useState<ToastData>({ show: false, message: '', type: 'success' })

    const [submitting, setSubmitting] = useState(false)
    const [feedback, setFeedback] = useState('')
    const [feedbacks, setFeedbacks] = useState<any[]>([])

    useEffect(() => {
        let cancelled = false

        async function load() {
            try {
                setError(null)
                const data = await getProgramById(Number(programId))
                if (!cancelled) setProgram(data)
                
                const fbData = await getProgramFeedbacks(Number(programId))
                if (!cancelled) {
                    setFeedbacks(fbData.filter((fb: any) => fb.message && fb.message.trim().length > 0))
                }
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error, 'No se pudo cargar el programa.'))
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()

        return () => {
            cancelled = true
        }
    }, [programId])

    const handleStatusChange = async (status: 'APPROVED' | 'REJECTED') => {
        if (!program) return

        if (status === 'REJECTED' && !feedback.trim()) {
            setError('Escribí una observación para que el estudiante sepa qué corregir antes de rechazar.')
            return
        }

        setPendingStatus(status)
        setShowConfirmModal(true)
    }

    const confirmStatusChange = async () => {
        if (!program || !pendingStatus) return
        
        const action = pendingStatus === 'APPROVED' ? 'aprobar' : 'rechazar'

        try {
            setSubmitting(true)
            setError(null)
            const updated = await updateProgramStatus(
                program.id, 
                pendingStatus, 
                pendingStatus === 'REJECTED' ? feedback : undefined
            )
            setPrograms((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
            
            setShowConfirmModal(false)
            setToast({ 
                show: true, 
                message: pendingStatus === 'APPROVED' ? 'Programa aprobado correctamente' : 'Programa rechazado correctamente', 
                type: 'success' 
            })
            
            // Delay para que el usuario vea el toast
            setTimeout(() => navigate(-1), 1000)
            
        } catch (error) {
            setError(getErrorMessage(error, `No se pudo ${action} el programa.`))
            setShowConfirmModal(false)
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <p className="library-state">Cargando programa...</p>
    if (!program) {
        return (
            <section className="exercise-page">
                <Alert variant="danger">{error ?? 'No se encontró el programa.'}</Alert>
            </section>
        )
    }

    const isPending = program.status === 'PENDING'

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

            {error && <Alert variant="danger">{error}</Alert>}

            <div className="evaluate-card">
                <div className="evaluate-header">
                    <h2 className="evaluate-title">{program.name}</h2>

                    <div className="evaluate-info-grid">
                        <div className="evaluate-info-item">
                            <span className="info-label">Estudiante</span>
                            <span className="info-value">
                                {program.student ? `${program.student.name} ${program.student.last_name}` : 'Sin asignar'}
                            </span>
                        </div>
                        <div className="evaluate-info-item">
                            <span className="info-label">Paciente</span>
                            <span className="info-value">
                                {program.assignedPatients.length > 0
                                    ? program.assignedPatients.map((patient) => patient.patientName).join(', ')
                                    : 'Sin asignar'}
                            </span>
                        </div>
                        <div className="evaluate-info-item">
                            <span className="info-label">Fecha de creación</span>
                            <span className="info-value">{formatDate(program.date)}</span>
                        </div>
                        <div className="evaluate-info-item">
                            <span className="info-label">Dificultad</span>
                            <span className="info-value">{program.difficulty}</span>
                        </div>
                    </div>
                </div>

                <div className="evaluate-exercises">
                    <h3 className="evaluate-subtitle">Ejercicios</h3>
                    <div className="exercise-list">
                        {program.exercises.map((ex) => (
                            <div key={ex.id} className="exercise-row">
                                <span className="exercise-name">{ex.name}</span>
                                <span className="exercise-details">{ex.series} series · {ex.repetitions} repeticiones</span>
                            </div>
                        ))}
                        {program.exercises.length === 0 && (
                            <p className="text-muted">El programa no tiene ejercicios cargados.</p>
                        )}
                    </div>
                </div>

                {feedbacks.length > 0 && (
                    <div className="evaluate-feedback mb-4">
                        <h3 className="evaluate-subtitle">Historial de observaciones</h3>
                        <div style={{ backgroundColor: '#fff3cd', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #ffc107',marginTop: '10px'}}>
                            {feedbacks.map(fb => (
                                <div key={fb.id} className="mb-3 pb-3" style={{ borderBottom: '1px solid #ffe69c' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                        <strong style={{ color: '#664d03', textTransform: 'capitalize' }}>
                                            {fb.authorRole === 'estudiante' ? 'Estudiante' : 'Docente'}
                                        </strong>
                                        <small className="text-muted" style={{ fontSize: '12px' }}>
                                            {formatDate(fb.createdAt)}
                                        </small>
                                    </div>
                                    <p className="mb-0" style={{ color: '#664d03' }}>{fb.message}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {isPending && (
                    <div className="evaluate-feedback mb-4">
                        <h3 className="evaluate-subtitle">Observación para el estudiante (Obligatorio si rechazás)</h3>
                        <textarea
                            className="form-control"
                            rows={3}
                            placeholder="Escribí una corrección o indicación para el estudiante..."
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            disabled={submitting}
                        />
                    </div>
                )}

                {isPending ? (
                    <div className="evaluate-actions">
                        <button
                            className="btn btn-outline-danger"
                            onClick={() => handleStatusChange('REJECTED')}
                            disabled={submitting}
                        >
                            Rechazar programa
                        </button>
                        <button
                            className="btn btn-success"
                            onClick={() => handleStatusChange('APPROVED')}
                            disabled={submitting}
                        >
                            Aprobar programa
                        </button>
                    </div>
                ) : (
                    <Alert variant="info" className="mb-0">
                        Este programa ya fue evaluado. Estado actual: {program.status}.
                    </Alert>
                )}
            </div>

            <Modal show={showConfirmModal} onHide={() => setShowConfirmModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        {pendingStatus === 'APPROVED' ? 'Aprobar programa' : 'Rechazar programa'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    ¿Estás seguro que querés {pendingStatus === 'APPROVED' ? 'aprobar' : 'rechazar'} este programa?
                    {pendingStatus === 'REJECTED' && (
                        <div className="mt-2 p-2 bg-light rounded border">
                            <strong>Observación:</strong> "{feedback}"
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <button className="btn btn-secondary" onClick={() => setShowConfirmModal(false)} disabled={submitting}>
                        Cancelar
                    </button>
                    <button 
                        className={`btn ${pendingStatus === 'APPROVED' ? 'btn-success' : 'btn-danger'}`} 
                        onClick={confirmStatusChange}
                        disabled={submitting}
                    >
                        {submitting ? 'Procesando...' : (pendingStatus === 'APPROVED' ? 'Sí, aprobar' : 'Sí, rechazar')}
                    </button>
                </Modal.Footer>
            </Modal>

            <ToastNotification data={toast} onClose={() => setToast({ ...toast, show: false })} />
        </section>
    )
}

export default EvaluateProgram;