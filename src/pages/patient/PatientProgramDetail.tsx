import { Link, useNavigate, useParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { usePrograms } from '../../context/usePrograms'
import { useExercises } from '../../context/useExercises'
import { getThumbnailUrl } from '../../utils/youtube'
import { Icon } from '../../components/Icon'
import ProgramComments from '../../components/ProgramComments'
import '../exercise/CreateExercise.css'
import '../exercise/ExerciseList.css'
import './PatientPrograms.css'

function PatientProgramDetail() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { programs, loading, error } = usePrograms()
    const { exercises, error: exercisesError } = useExercises()

    const program = programs.find((p) => p.id === Number(id) && p.status === 'APPROVED')

    if (loading) return <section className="exercise-page"><p className="library-state">Cargando programa...</p></section>
    if (error) return <section className="exercise-page"><p className="library-state library-state-error">{error}</p></section>

    if (!program) {
        return (
            <section className="exercise-page">
                <Alert variant="warning">No se encontró el programa solicitado.</Alert>
            </section>
        )
    }

    return (
        <section className="exercise-page patient-narrow">
            <Link to="/patient-programs" className="patient-back">‹ Volver a Mis programas</Link>
            <h1 className="exercise-title patient-title">{program.name}</h1>
            <p className="patient-subtitle">Ejercicios del programa</p>

            {exercisesError && <Alert variant="warning">{exercisesError}</Alert>}

            <ul className="patient-exercise-list">
                {program.exercises.map((item) => {
                    const libraryExercise = exercises.find((e) => e.id === item.id)
                    const thumbnail = libraryExercise ? getThumbnailUrl(libraryExercise.linkVideo) : ''

                    return (
                        <li key={item.id} className="patient-exercise-item">
                            <div className="library-thumb">
                                {thumbnail && <img src={thumbnail} alt="" loading="lazy" />}
                                <span className="library-thumb-play"><Icon name="play-fill" /></span>
                            </div>
                            <div>
                                <p className="patient-program-name mb-1">{item.name}</p>
                                <p className="patient-program-meta">
                                    {libraryExercise && `${libraryExercise.bodyRegion} · `}
                                    <span className="patient-dose">
                                        {item.series} series · {item.repetitions} repeticiones
                                    </span>
                                </p>
                            </div>
                        </li>
                    )
                })}
            </ul>

            {program.exercises.length === 0 ? (
                <p className="library-empty">Este programa todavía no tiene ejercicios.</p>
            ) : (
                <button
                    type="button"
                    className="patient-btn patient-start-btn"
                    onClick={() => navigate(`/patient-programs/${program.id}/session`)}
                >
                    <Icon name="play-fill" /> Comenzar programa
                </button>
            )}

            <ProgramComments
                programId={program.id}
                title="Comentarios del programa"
                placeholder="Contanos cómo te sentís con este programa..."
            />
        </section>
    )
}

export default PatientProgramDetail;