import { useNavigate } from "react-router-dom"
import { usePrograms } from "../../context/usePrograms"
import { useEffect, useState } from "react"
import type { PatientAssignment } from "../../types/program"
import Alert from "react-bootstrap/Alert"
import './ProgramAssignments.css'
import { assignPatientToProgram, removePatientFromProgram } from "../../services/programService"
import { getErrorMessage } from "../../services/http"
import { Icon } from "../../components/Icon"
import { useAuth } from "../../context/useAuth"
import type { PatientProfile } from '../../types/person'
import { getMyPatients } from "../../services/studentService"
import { ToastNotification, type ToastData } from '../../components/ToastNotification'

function ProgramAssignments() {
    const navigate = useNavigate()
    const { user } = useAuth()
    const { programs, setPrograms, loading: programsLoading, error: programsError } = usePrograms()

    const [patients, setPatients] = useState<PatientProfile[]>([])
    const [patientsLoading, setPatientsLoading] = useState(true)
    const [patientsError, setPatientsError] = useState<string | null>(null)

    const [searchPatient, setSearchPatient] = useState('')
    const [selectedPatient, setSelectedPatient] = useState<PatientAssignment | null>(null)
    const [selectedProgram, setSelectedProgram] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    const [toast, setToast] = useState<ToastData>({ show: false, message: '', type: 'success' })

    useEffect(() => {
        let cancelled = false

        async function load() {
            if (!user) {
                setPatientsLoading(false)
                return
            }
            try {
                setPatientsError(null)
                const myPatients = await getMyPatients()
                if (!cancelled) setPatients(myPatients)
            } catch (error) {
                if (!cancelled) {
                    setPatientsError(getErrorMessage(error, 'No se pudieron cargar tus pacientes autorizados.'))
                }
            } finally {
                if (!cancelled) setPatientsLoading(false)
            }
        }
        load()

        return () => {
            cancelled = true
        }
    }, [user])

    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(searchPatient.toLowerCase()) ||
        p.last_name.toLowerCase().includes(searchPatient.toLowerCase()) ||
        p.dni.includes(searchPatient) ||
        p.email.toLowerCase().includes(searchPatient.toLowerCase())
    )
    
    const assignablePrograms = programs.filter(program =>
        program.createdById === user?.id &&
        (program.status === 'DRAFT' || program.status === 'REJECTED')
    )

    const handleSelectPatient = (patient: PatientProfile) => {
        setSelectedPatient({
            patientId: patient.id,
            patientName: `${patient.name} ${patient.last_name}`,
            dni: patient.dni
        })
        setError(null)
    }

    const handleAssign = async () => {
        if (!selectedPatient) {
            setError('Primero seleccioná un paciente de la izquierda.')
            return
        }
        if (selectedProgram === null) {
            setError('Seleccioná un programa de la derecha para asignar')
            return
        }

        const programToUpdate = programs.find(p => p.id === selectedProgram)
        const isAlreadyAssigned = programToUpdate?.assignedPatients.some(
            p => p.patientId === selectedPatient.patientId
        )

        if (isAlreadyAssigned) {
            setError('Este paciente ya está asignado a este programa.')
            return
        }

        try {
            setError(null)
            await assignPatientToProgram(selectedProgram, selectedPatient.patientId)
            
            setPrograms((prevPrograms) => {
                return prevPrograms.map(prog => {
                    if (prog.id === selectedProgram) {
                        return {
                            ...prog,
                            assignedPatients: [
                                ...prog.assignedPatients,
                                {
                                    patientId: selectedPatient.patientId,
                                    patientName: selectedPatient.patientName,
                                    dni: selectedPatient.dni
                                }
                            ]
                        }
                    }
                    return prog
                })
            })

            setToast({ show: true, message: 'Paciente asignado correctamente', type: 'success' })
            setSelectedPatient(null)
            setSelectedProgram(null)
            setError(null)

        } catch (error) {
            setError(getErrorMessage(error, 'No se pudo asignar el paciente.'))
            setToast({ show: true, message: 'No se pudo asignar el paciente.', type: 'danger' })
        }
    }

    const handleRemovePatient = async (programId: number, patientId: number) => {
        try {
            const updated = await removePatientFromProgram(programId, patientId)

            setPrograms(prevPrograms =>
                prevPrograms.map(prog => prog.id === updated.id ? updated : prog)
            )
            setToast({ show: true, message: 'Paciente removido del programa', type: 'success' })
        } catch (error) {
            setError(getErrorMessage(error, 'No se pudo quitar al paciente.'))
            setToast({ show: true, message: 'Error al quitar al paciente', type: 'danger' })
        }
    }

    return (
        <section className="exercise-page">
            <header className="home-header mb-4">
                <div>
                    <h1 className="exercise-title">Asignaciones de programas</h1>
                    <p className="home-subtitle">Asigná a tus programas los pacientes que el docente vinculó con tu perfil.</p>
                </div>
            </header>

            {(programsLoading || patientsLoading) && <p className="library-state">Cargando datos...</p>}
            {(programsError || patientsError) && (
                <Alert variant="danger">{programsError ?? patientsError}</Alert>
            )}
            {error && <p className="text-danger mb-3">{error}</p>}

            {!programsLoading && !patientsLoading && !programsError && !patientsError && (
                <div className="assignments-grid">
                    <div className="assignment-card">
                        <h3 className="widget-title mb-3">Nueva asignación</h3>
                        <p className="text-muted small mb-2">Paciente</p>

                        <div className="library-search mb-3">
                            <Icon name="search" className="library-search-icon" />
                            <input
                                type="text"
                                placeholder="Buscar por nombre, email o DNI..."
                                value={searchPatient}
                                onChange={(e) => setSearchPatient(e.target.value)}
                            />
                        </div>

                        <div className="patients-list">
                            {filteredPatients.map(p => (
                                <div
                                    key={p.id}
                                    className={`patient-item ${selectedPatient?.patientId === p.id ? 'selected' : ''}`}
                                    onClick={() => handleSelectPatient(p)}
                                >
                                    <div className="person-avatar" style={{ width: 32, height: 32, fontSize: 11 }}>
                                        {p.name[0]}{p.last_name[0]}
                                    </div>
                                    <div className="patient-info">
                                        <span className="fw-semibold text-dark">{p.name} {p.last_name}</span>
                                        <span className="text-muted small">DNI {p.dni}</span>
                                    </div>
                                    <span className="patient-status">
                                        {selectedPatient?.patientId === p.id ? 'Seleccionado' : 'Aceptar'}
                                    </span>
                                </div>
                            ))}
                            {filteredPatients.length === 0 && (
                                <p className="text-muted small">
                                    {patients.length === 0
                                        ? 'No tenés pacientes asignados por un docente.'
                                        : 'No se encontraron pacientes.'}
                                </p>
                            )}
                        </div>

                        <div className="d-flex gap-2 mt-4">
                            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/programs')}>Cancelar</button>
                            <button type="button" className="btn btn-success" onClick={handleAssign}>Guardar</button>
                        </div>
                    </div>

                    <div className="assignment-card">
                        <h3 className="widget-title mb-3">Programas vigentes</h3>
                        <p className="text-muted small mb-3">{assignablePrograms.length} programas disponibles para asignación</p>

                        <div className="programs-assign-list">
                            {assignablePrograms.map(program => (
                                <div key={program.id} className="program-assign-item">
                                    <div
                                        className="program-header-row"
                                        onClick={() => setSelectedProgram(program.id === selectedProgram ? null : program.id)}
                                    >
                                        <input
                                            type="radio"
                                            name="programSelect"
                                            checked={selectedProgram === program.id}
                                            onChange={() => setSelectedProgram(program.id)}
                                            className="me-2"
                                        />
                                        <div className="flex-grow-1">
                                            <p className="fw-bold text-dark mb-0">{program.name}</p>
                                            <p className="text-muted small mb-0">Creado por: {program.createdBy}</p>
                                        </div>
                                        <span className="badge bg-light text-dark border">
                                            {program.assignedPatients.length} asignados
                                        </span>
                                    </div>

                                    {program.assignedPatients.length > 0 && (
                                        <div className="assigned-patients">
                                            <p className="text-muted small mb-1 mt-2">Pacientes asignados:</p>
                                            {program.assignedPatients.map(ap => (
                                                <div key={ap.patientId} className="assigned-patient-row">
                                                    <div className="person-avatar" style={{ width: 24, height: 24, fontSize: 9 }}>
                                                        {ap.patientName[0]}
                                                    </div>
                                                    <span className="text-dark small">{ap.patientName}</span>
                                                    <button type="button" className="btn-remove-patient" title="Quitar" aria-label={`Quitar a ${ap.patientName}`} onClick={() => handleRemovePatient(program.id, ap.patientId)}>
                                                        <Icon name="x-lg" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            {assignablePrograms.length === 0 && (
                                <p className="text-muted small">No tenés programas propios disponibles para asignar pacientes.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
            
            <ToastNotification data={toast} onClose={() => setToast({ ...toast, show: false })} />
        </section>
    )
}

export default ProgramAssignments;