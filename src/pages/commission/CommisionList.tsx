import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Tab from 'react-bootstrap/Tab'
import Tabs from 'react-bootstrap/Tabs'
import Alert from 'react-bootstrap/Alert'
import { createCommission, getCommissions } from '../../services/commissionService'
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
    const [showForm, setShowForm] = useState(false)
    const [newCommission, setNewCommission] = useState({ 
        name: '', 
        year: new Date().getFullYear(), 
        turno: 'Mañana', 
        cuatrimestre: 1 
    })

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

    const handleCreateCommission = async () => {
        if (!newCommission.name.trim()) {
            alert('Por favor, ingresá un nombre para la comisión.');
            return;
        }
        try {
            await createCommission(newCommission);
            alert('Comisión creada correctamente');
            setShowForm(false);
            setNewCommission({ name: '', year: new Date().getFullYear(), turno: 'Mañana', cuatrimestre: 1 });
            window.location.reload(); 
        } catch (error) {
            alert(getErrorMessage(error, 'Error al crear la comisión'));
        }
    }

    if (loading) return <p className="library-state">Cargando comisiones...</p>

    return (
        <section className="exercise-page">
            <header className="home-header mb-4">
                <div>
                    <h1 className="exercise-title">Mis Comisiones</h1>
                    <p className="home-subtitle">Seleccioná una comisión para ver los estudiantes a cargo.</p>
                </div>
                <button className="btn btn-success" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancelar' : '+ Nueva Comisión'}
                </button>
            </header>

            {error && <Alert variant="danger">{error}</Alert>}

            {showForm && (
                <div className="card p-4 mb-4" style={{ backgroundColor: '#fff' }}>
                    <h3 className="mb-3">Nueva Comisión</h3>
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Nombre de la comisión</label>
                            <input 
                                type="text" 
                                className="form-control" 
                                value={newCommission.name} 
                                onChange={e => setNewCommission({...newCommission, name: e.target.value})} 
                                placeholder="Ej: Comisión 2026 - Mañana" 
                            />
                        </div>
                        <div className="col-md-2 mb-3">
                            <label className="form-label">Año</label>
                            <input 
                                type="number" 
                                className="form-control" 
                                value={newCommission.year} 
                                onChange={e => setNewCommission({...newCommission, year: Number(e.target.value)})} 
                            />
                        </div>
                        <div className="col-md-2 mb-3">
                            <label className="form-label">Turno</label>
                            <select 
                                className="form-select" 
                                value={newCommission.turno} 
                                onChange={e => setNewCommission({...newCommission, turno: e.target.value})}
                            >
                                <option value="Mañana">Mañana</option>
                                <option value="Tarde">Tarde</option>
                                <option value="Noche">Noche</option>
                            </select>
                        </div>
                        <div className="col-md-2 mb-3">
                            <label className="form-label">Cuatrimestre</label>
                            <select 
                                className="form-select" 
                                value={newCommission.cuatrimestre} 
                                onChange={e => setNewCommission({...newCommission, cuatrimestre: Number(e.target.value)})}
                            >
                                <option value={1}>1°</option>
                                <option value={2}>2°</option>
                                <option value={3}>Verano</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <button className="btn btn-success" onClick={handleCreateCommission}>Guardar Comisión</button>
                    </div>
                </div>
            )}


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

export default CommissionList;
