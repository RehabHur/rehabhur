import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { usePersons } from '../../context/usePersons'
import { getPendingAuthorizationsByStudent } from '../../services/commissionService'
import './StudentDetail.css'

function StudentDetail() {
    const { studentId } = useParams<{ studentId: string }>()
    const navigate = useNavigate()
    const { persons } = usePersons()
    
    const student = persons.find(p => p.id === Number(studentId))

    const [pendingPrograms, setPendingPrograms] = useState<any[]>([])
    const [loading, setLoading] = useState(true)


    useEffect(() => {
        async function load() {
            try {
                // TODO: Descomentar cuando este crado el endpoint en el back
                // const data = await getPendingAuthorizationsByStudent(Number(studentId))
                // setPendingPrograms(data)

                // Mocks de prueba, elimirar cuando se concete con el back
                const mockData = [
                    {
                        id: 1,
                        name: 'Rehabilitación lumbar inicial',
                        patientName: 'Carlos Méndez',
                        date: 'Hoy, 10:30',
                        status: 'pendiente'
                    },
                    {
                        id: 2,
                        name: 'Movilidad de hombro',
                        patientName: 'Martina Rodríguez',
                        date: 'Ayer, 16:45',
                        status: 'pendiente'
                    }
                ]
                setPendingPrograms(mockData)

            } catch (error) {
                console.error('Error al cargar autorizaciones', error)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [studentId])

    const handleAuthorize = (programId: number) => {
        const confirmado = window.confirm('¿Estás seguro que querés APROBAR este programa?')
        if (!confirmado) return

        setPendingPrograms(prev => 
            prev.map(p => p.id === programId ? { ...p, status: 'aprobado' } : p)
        )
    }

    const handleReject = (programId: number) => {
        const confirmado = window.confirm('¿Estás seguro que querés RECHAZAR este programa?')
        if (!confirmado) return

        setPendingPrograms(prev => 
            prev.map(p => p.id === programId ? { ...p, status: 'rechazado' } : p)
        )
    }

    if (!student) return <p className="text-muted mt-4">Estudiante no encontrado.</p>
    if (loading) return <p className="library-state">Cargando autorizaciones...</p>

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
                    pendingPrograms.map((program) => (
                        <div key={program.id} className="authorization-card">
                            <div className="authorization-info">
                                <h3 className="authorization-name">{program.name}</h3>
                                <p className="authorization-meta">
                                    <strong>Paciente:</strong> {program.patientName} <br />
                                    <strong>Fecha de creación:</strong> {program.date}
                                </p>
                            </div>
                            
                            <div className="authorization-actions">
                                {program.status === 'pendiente' ? (
                                    <>
                                        <button 
                                            className="btn btn-outline-danger btn-sm me-2"
                                            onClick={() => handleReject(program.id)}
                                        >
                                            Rechazar
                                        </button>
                                        <button 
                                            className="btn btn-success btn-sm"
                                            onClick={() => handleAuthorize(program.id)}
                                        >
                                            Aprobar
                                        </button>
                                    </>
                                ) : (
                                    <span className={`badge ${program.status === 'aprobado' ? 'bg-success' : 'bg-danger'}`}>
                                        {program.status.toUpperCase()}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    )
}

export default StudentDetail;