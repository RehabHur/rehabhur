import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import {
    assignPatientsToStudent,
    getStudentById,
    removePatientsFromStudent,
} from '../../services/studentService'
import type { StudentProfile, PatientProfile } from '../../types/person'
import { getErrorMessage } from '../../services/http'
import './StudentDetail.css'
import { getPatients } from '../../services/patientService'

function StudentDetail() {
    const { studentId } = useParams<{ studentId: string }>()
    const navigate = useNavigate()

    const [student, setStudent] = useState<StudentProfile | null>(null)
    const [patients, setPatients] = useState<PatientProfile[]>([])
    const [selectedPatientId, setSelectedPatientId] = useState('')
    const [savingPatient, setSavingPatient] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        async function load() {
            if (!studentId) return
            try {
                setError(null)
                const [studentData, patientData] = await Promise.all([
                    getStudentById(Number(studentId)),
                    getPatients(),
                ])
                if (cancelled) return
                setStudent(studentData)
                setPatients(patientData)
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error, 'No se pudieron cargar los datos.'))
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

    const handleAssignPatient = async () => {
        if (!studentId || !selectedPatientId) return
        try {
            setActionError(null)
            setSavingPatient(true)
            const updated = await assignPatientsToStudent(Number(studentId), [Number(selectedPatientId)])
            setStudent(updated)
            setSelectedPatientId('')
        } catch (error) {
            setActionError(getErrorMessage(error, 'No se pudo asignar el paciente al estudiante.'))
        } finally {
            setSavingPatient(false)
        }
    }

    const handleRemovePatient = async (patientId: number) => {
        if (!studentId) return
        try {
            setActionError(null)
            setSavingPatient(true)
            const updated = await removePatientsFromStudent(Number(studentId), [patientId])
            setStudent(updated)
        } catch (error) {
            setActionError(getErrorMessage(error, 'No se pudo quitar el paciente del estudiante.'))
        } finally {
            setSavingPatient(false)
        }
    }

    if (loading) return <p className="library-state">Cargando asignaciones de pacientes...</p>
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
                    <h1 className="exercise-title">Asignaciones de {student.name} {student.last_name}</h1>
                    <p className="home-subtitle">Gestioná los pacientes autorizados para este estudiante.</p>
                </div>
            </header>

            {actionError && <Alert variant="danger">{actionError}</Alert>}

            <section className="authorization-card mb-4">
                <div className="w-100">
                    <h2 className="authorization-name">Pacientes asignados al estudiante</h2>
                    <p className="authorization-meta mb-3">
                        Asigná pacientes a este estudiante. La asignación a cada programa la realiza luego el estudiante.
                    </p>
                    <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                        <select
                            className="form-select"
                            value={selectedPatientId}
                            onChange={(event) => setSelectedPatientId(event.target.value)}
                            disabled={savingPatient}
                            aria-label="Seleccionar paciente para asignar"
                            style={{ maxWidth: 420 }}
                        >
                            <option value="">Seleccioná un paciente</option>
                            {patients
                                .filter((patient) => !student.patients?.some((assigned) => assigned.id === patient.id))
                                .filter((patient) => patient.commissionId === student.commissionId)
                                .map((patient) => (
                                    <option key={patient.id} value={patient.id}>
                                        {patient.name} {patient.last_name} · DNI {patient.dni}
                                    </option>
                                ))
                            }
                        </select>
                        <button
                            type="button"
                            className="btn btn-success"
                            onClick={handleAssignPatient}
                            disabled={!selectedPatientId || savingPatient}
                        >
                            Asignar paciente
                        </button>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        {student.patients?.map((patient) => (
                            <span key={patient.id} className="badge bg-light text-dark border d-inline-flex align-items-center gap-2 p-2">
                                {patient.name} {patient.last_name}
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label={`Quitar a ${patient.name} ${patient.last_name}`}
                                    onClick={() => handleRemovePatient(patient.id)}
                                    disabled={savingPatient}
                                />
                            </span>
                        ))}
                        {!student.patients?.length && (
                            <p className="text-muted small mb-0">Todavía no hay pacientes asignados.</p>
                        )}
                    </div>
                </div>
            </section>
        </section>
    )
}

export default StudentDetail;