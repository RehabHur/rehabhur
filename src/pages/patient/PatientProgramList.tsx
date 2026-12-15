import { Link } from 'react-router-dom'
import { usePrograms } from '../../context/usePrograms'
import { formatDate } from '../../utils/date'
import '../exercise/CreateExercise.css'
import '../exercise/ExerciseList.css'
import './PatientPrograms.css'

function PatientProgramList() {
    const { programs, loading, error } = usePrograms()

    const approvedPrograms = programs.filter((program) => program.status === 'APPROVED')

    if (loading) return <section className="exercise-page"><p className="library-state">Cargando programas...</p></section>
    if (error) return <section className="exercise-page"><p className="library-state library-state-error">{error}</p></section>

    return (
        <section className="exercise-page">
            <h1 className="exercise-title patient-title">Mis programas</h1>
            <p className="patient-subtitle">Programas de rehabilitación asignados a tu cuenta</p>

            <div className="patient-program-list">
                {approvedPrograms.map((program) => (
                    <div key={program.id} className="patient-program-card">
                        <div>
                            <p className="patient-label">Programa asignado</p>
                            <h2 className="patient-program-name">{program.name}</h2>
                            <p className="patient-label">Fecha de creación</p>
                            <p className="patient-program-date">{formatDate(program.date)}</p>
                            <p className="patient-program-meta mt-2">
                                Estudiante asignado:{' '}
                                {program.student
                                    ? `${program.student.name} ${program.student.last_name}`
                                    : program.createdBy}
                            </p>
                        </div>
                        <Link to={`/patient-programs/${program.id}`} className="patient-btn">
                            Ver detalle
                        </Link>
                    </div>
                ))}
                {approvedPrograms.length === 0 && (
                    <p className="library-empty">Todavía no tenés programas asignados.</p>
                )}
            </div>
        </section>
    )
}

export default PatientProgramList;