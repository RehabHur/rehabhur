import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { getStudentById, type StudentProfile } from '../../services/studentService'
import { getProgramsByStudent } from '../../services/programService'
import { getErrorMessage } from '../../services/http'
import type { Program, ProgramStatus } from '../../types/program'
import './StudentDetail.css'

const statusLabels: Record<ProgramStatus, string> = {
    DRAFT: 'Borrador',
    PENDING: 'Pendiente',
    APPROVED: 'Aprobado',
    REJECTED: 'Rechazado',
}

const statusBadges: Record<ProgramStatus, string> = {
    DRAFT: 'bg-secondary',
    PENDING: 'bg-warning text-dark',
    APPROVED: 'bg-success',
    REJECTED: 'bg-danger',
}

function formatDate(value: string): string {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

function StudentDetail() {
    const { commissionId, studentId } = useParams<{ commissionId: string, studentId: string }>()
    const navigate = useNavigate()

    const [student, setStudent] = useState<StudentProfile | null>(null)
    const [programs, setPrograms] = useState<Program[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        async function load() {
            if (!studentId) return
            try {
                setError(null)
                const [studentData, programData] = await Promise.all([
                    getStudentById(Number(studentId)),
                    getProgramsByStudent(Number(studentId)),
                ])
                if (cancelled) return
                setStudent(studentData)
                setPrograms(programData)
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error, 'No se pudieron cargar las autorizaciones.'))
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()

        return () => {
            cancelled = true
        }
    }, [studentId])

    if (loading) return <p className="library-state">Cargando autorizaciones...</p>
    if (error) return <section className="exercise-page"><Alert variant="danger">{error}</Alert></section>
    if (!student) return <p className="text-muted mt-4">Estudiante no encontrado.</p>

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
                    <h1 className="exercise-title">Autorizaciones de {student.name} {student.last_name}</h1>
                    <p className="home-subtitle">Revisá los programas creados por el estudiante para sus pacientes.</p>
                </div>
            </header>

            <div className="authorization-list">
                {programs.length === 0 ? (
                    <p className="text-muted">Este estudiante todavía no creó programas.</p>
                ) : (
                    programs.map((program) => {
                        const pending = program.status === 'PENDING'

                        return (
                            <div
                                key={program.id}
                                className={`authorization-card ${pending ? 'authorization-card-clickable' : ''}`}
                                onClick={pending
                                    ? () => navigate(`/commissions/${commissionId}/student/${studentId}/evaluate/${program.id}`)
                                    : undefined}
                            >
                                <div className="authorization-info">
                                    <h3 className="authorization-name">
                                        {program.name}
                                    </h3>
                                    <p className="authorization-meta">
                                        <strong>Paciente:</strong>{' '}
                                        {program.assignedPatients.length > 0
                                            ? program.assignedPatients.map((patient) => patient.patientName).join(', ')
                                            : 'Sin asignar'}{' '}
                                        <br />
                                        <strong>Fecha de creación:</strong> {formatDate(program.date)}
                                    </p>
                                </div>

                                <div className="authorization-actions">
                                    <span className={`badge ${statusBadges[program.status]} px-3 py-2`}>
                                        {statusLabels[program.status].toUpperCase()}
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

export default StudentDetail
