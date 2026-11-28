import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { usePersons } from '../../context/usePersons'
import './EvaluateProgram.css'

function EvaluateProgram() {
    const { programId } = useParams<{ programId: string }>()
    const navigate = useNavigate()
    const { persons } = usePersons()

    // Mocks de prueba, elimirar cuando se concete con el back
    const mockProgram = {
        id: Number(programId),
        name: 'Rehabilitación lumbar inicial',
        studentName: 'Matías Mendoza',
        patientName: 'Carlos Méndez',
        date: '21/08/2026',
        exercises: [
            { id: 1, name: 'Estiramiento Gato-Camello', series: 3, repetitions: 10 },
            { id: 2, name: 'Puente glúteo isométrico', series: 4, repetitions: 12 },
            { id: 3, name: 'Puente con Banda Elástica', series: 2, repetitions: 15 },
            { id: 4, name: 'Plancha isométrica modificada', series: 3, repetitions: 8 },
            { id: 5, name: 'Flexión de pierna al pecho', series: 1, repetitions: 10 },
        ]
    }

    const handleApprove = () => {
        if (window.confirm('¿Estás seguro que querés APROBAR este programa?')) {
            const savedState = localStorage.getItem('authorizationStatuses')
            if (savedState) {
                const parsed = JSON.parse(savedState)
                const updated = parsed.map((p: any) => p.id === Number(programId) ? { ...p, status: 'aprobado' } : p)
                localStorage.setItem('authorizationStatuses', JSON.stringify(updated))
            }

            alert('Programa aprobado')
            navigate(-1)
        }
    }

    const handleReject = () => {
        if (window.confirm('¿Estás seguro que querés RECHAZAR este programa?')) {
            const savedState = localStorage.getItem('authorizationStatuses')
            if (savedState) {
                const parsed = JSON.parse(savedState)
                const updated = parsed.map((p: any) => p.id === Number(programId) ? { ...p, status: 'rechazado' } : p)
                localStorage.setItem('authorizationStatuses', JSON.stringify(updated))
            }

            alert('Programa rechazado')
            navigate(-1)
        }
    }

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

            <div className="evaluate-card">
                <div className="evaluate-header">
                    <h2 className="evaluate-title">{mockProgram.name}</h2>
                    
                    <div className="evaluate-info-grid">
                        <div className="evaluate-info-item">
                            <span className="info-label">Estudiante</span>
                            <span className="info-value">{mockProgram.studentName}</span>
                        </div>
                        <div className="evaluate-info-item">
                            <span className="info-label">Paciente</span>
                            <span className="info-value">{mockProgram.patientName}</span>
                        </div>
                        <div className="evaluate-info-item">
                            <span className="info-label">Fecha de creación</span>
                            <span className="info-value">{mockProgram.date}</span>
                        </div>
                    </div>
                </div>

                <div className="evaluate-exercises">
                    <h3 className="evaluate-subtitle">Ejercicios</h3>
                    <div className="exercise-list">
                        {mockProgram.exercises.map((ex) => (
                            <div key={ex.id} className="exercise-row">
                                <span className="exercise-name">{ex.name}</span>
                                <span className="exercise-details">{ex.series} series · {ex.repetitions} repeticiones</span>
                            </div>
                        ))}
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