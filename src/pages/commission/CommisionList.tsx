import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Tab from 'react-bootstrap/Tab'
import Tabs from 'react-bootstrap/Tabs'
import Alert from 'react-bootstrap/Alert'
import { getCommissions } from '../../services/commissionService'
import { getStudents, type StudentProfile } from '../../services/studentService'
import { getErrorMessage } from '../../services/http'
import type { Commission } from '../../types/commision'
import './CommissionList.css'

type StudentsGridProps = {
    students: StudentProfile[]
    commissionId: number | string
    onSelect: (commissionId: number | string, studentId: number) => void
}

function StudentsGrid({ students, commissionId, onSelect }: StudentsGridProps) {
    return (
        <div className="commission-students-grid mt-4">
            {students.map((student) => (
                <div
                    key={student.id}
                    className="student-card"
                    onClick={() => onSelect(commissionId, student.id)}
                >
                    <div className="person-avatar">
                        {student.name[0]}{student.last_name[0]}
                    </div>
                    <div className="student-info">
                        <h3 className="student-name">{student.name} {student.last_name}</h3>
                        <p className="student-meta">DNI {student.dni}</p>
                        <p className="student-meta">{student.email}</p>
                    </div>
                    <div className="student-action">
                        <i className="bi bi-chevron-right"></i>
                    </div>
                </div>
            ))}
            {students.length === 0 && (
                <p className="text-muted">No hay estudiantes en esta comisión.</p>
            )}
        </div>
    )
}

function CommissionList() {
    const navigate = useNavigate()

    const [commissions, setCommissions] = useState<Commission[]>([])
    const [students, setStudents] = useState<StudentProfile[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState<string>('')

    useEffect(() => {
        let cancelled = false

        async function load() {
            try {
                const [commissionData, studentData] = await Promise.all([
                    getCommissions(),
                    getStudents(),
                ])
                if (cancelled) return
                setCommissions(commissionData)
                setStudents(studentData)
                setActiveTab(commissionData.length > 0 ? commissionData[0].id.toString() : 'sin-comision')
                setError(null)
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error, 'No se pudieron cargar las comisiones.'))
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()

        return () => {
            cancelled = true
        }
    }, [])

    const unassigned = students.filter((student) => student.commissionId === null)

    const goToStudent = (commissionId: number | string, studentId: number) => {
        navigate(`/commissions/${commissionId}/student/${studentId}`)
    }

    if (loading) return <p className="library-state">Cargando comisiones...</p>

    return (
        <section className="exercise-page">
            <header className="home-header mb-4">
                <div>
                    <h1 className="exercise-title">Mis Comisiones</h1>
                    <p className="home-subtitle">Seleccioná una comisión para ver los estudiantes a cargo.</p>
                </div>
            </header>

            {error && <Alert variant="danger">{error}</Alert>}

            {commissions.length === 0 && unassigned.length === 0 ? (
                <p className="text-muted">No hay comisiones ni estudiantes creados.</p>
            ) : (
                <Tabs
                    activeKey={activeTab}
                    onSelect={(k) => setActiveTab(k || '')}
                    className="mb-4 custom-tabs"
                >
                    {commissions.map((commission) => {
                        const commissionStudents = students.filter(
                            (student) => student.commissionId === commission.id,
                        )

                        return (
                            <Tab
                                eventKey={commission.id.toString()}
                                title={commission.name}
                                key={commission.id}
                            >
                                <div className="commission-info mb-3">
                                    <span className="badge bg-light text-dark border me-2">Año {commission.year}</span>
                                    <span className="badge bg-light text-dark border me-2">{commission.turno}</span>
                                    <span className="badge bg-light text-dark border">{commission.cuatrimestre}° Cuatrimestre</span>
                                </div>

                                <StudentsGrid
                                    students={commissionStudents}
                                    commissionId={commission.id}
                                    onSelect={goToStudent}
                                />
                            </Tab>
                        )
                    })}

                    {unassigned.length > 0 && (
                        <Tab eventKey="sin-comision" title="Sin comisión">
                            <Alert variant="warning" className="mt-3">
                                Estos estudiantes todavía no tienen una comisión asignada.
                            </Alert>
                            <StudentsGrid
                                students={unassigned}
                                commissionId="sin-comision"
                                onSelect={goToStudent}
                            />
                        </Tab>
                    )}
                </Tabs>
            )}
        </section>
    )
}

export default CommissionList
