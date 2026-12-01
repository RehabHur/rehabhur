import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { usePersons } from '../../context/usePersons'
//import { getPendingAuthorizationsByStudent } from '../../services/commissionService'
import './StudentDetail.css'

function StudentDetail() {
    const { commissionId, studentId } = useParams<{ commissionId: string, studentId: string }>()
    const navigate = useNavigate()
    const { persons } = usePersons()
    
    const student = persons.find(p => p.id === Number(studentId))

    const [pendingPrograms, setPendingPrograms] = useState<any[]>([])
    const [loading, setLoading] = useState(true)


    useEffect(() => {
        async function load() {
            try {
                // TODO: Descomentar cuando este crado el endpoint en el back y eliminar el bloque del localStorage
                // const data = await getPendingAuthorizationsByStudent(Number(studentId))
                // setPendingPrograms(data)

                const savedState = localStorage.getItem('authorizationStatuses')
                if (savedState) {
                    setPendingPrograms(JSON.parse(savedState))
                } else {
                    // Mocks de prueba, eliminar cuando se conecte con el back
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
                    localStorage.setItem('authorizationStatuses', JSON.stringify(mockData))
                }
            } catch (error) {
                console.error('Error al cargar autorizaciones', error)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [studentId])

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
                    pendingPrograms.map((program) => {
                        let badgeClass = 'bg-warning text-dark';
                        if (program.status === 'aprobado') badgeClass = 'bg-success';
                        if (program.status === 'rechazado') badgeClass = 'bg-danger';

                        return (
                            <div 
                                key={program.id} 
                                className="authorization-card"
                                onClick={() => navigate(`/commissions/${commissionId}/student/${studentId}/evaluate/${program.id}`)}
                            >
                                <div className="authorization-info">
                                    <h3 className="authorization-name">
                                        {program.name}
                                    </h3>
                                    <p className="authorization-meta">
                                        <strong>Paciente:</strong> {program.patientName} <br />
                                        <strong>Fecha de creación:</strong> {program.date}
                                    </p>
                                </div>
                                
                                <div className="authorization-actions">
                                    <span className={`badge ${badgeClass} px-3 py-2`}>
                                        {program.status.toUpperCase()}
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