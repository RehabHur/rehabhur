import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import { usePrograms } from '../../context/usePrograms'
import { useExercises } from '../../context/useExercises'
import { getEmbedUrl, getThumbnailUrl, getYoutubeId } from '../../utils/youtube'
import { Icon } from '../../components/Icon'
import ProgramComments from '../../components/ProgramComments'
import '../exercise/CreateExercise.css'
import '../exercise/ExerciseList.css'
import './PatientPrograms.css'

function PatientSession() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { programs, loading, error } = usePrograms()
    const { exercises, error: exercisesError } = useExercises()
    const [currentIndex, setCurrentIndex] = useState(0)
    const [finished, setFinished] = useState(false)
    const [feedbackSent, setFeedbackSent] = useState(false)

    const program = programs.find((p) => p.id === Number(id) && p.status === 'APPROVED')

    if (loading) return <section className="exercise-page"><p className="library-state">Cargando sesión...</p></section>
    if (error) return <section className="exercise-page"><p className="library-state library-state-error">{error}</p></section>

    if (!program) {
        return (
            <section className="exercise-page">
                <Alert variant="warning">No se encontró el programa solicitado.</Alert>
            </section>
        )
    }

    if (program.exercises.length === 0) {
        return <section className="exercise-page"><p className="library-state">Este programa todavía no tiene ejercicios.</p></section>
    }

    if (finished) {
        return (
            <section className="exercise-page patient-narrow">
                <Link to={`/patient-programs/${program.id}`} className="patient-back">‹ {program.name}</Link>
                <h1 className="exercise-title patient-title">¡Terminaste la sesión!</h1>
                <p className="patient-subtitle">Completaste los {program.exercises.length} ejercicios del programa.</p>

                {feedbackSent ? (
                    <Alert variant="success">¡Gracias! Tu comentario quedó guardado en el programa.</Alert>
                ) : (
                    <ProgramComments
                        programId={program.id}
                        title="¿Cómo te fue?"
                        placeholder="Contanos si algo te dolió o te costó..."
                        showHistory={false}
                        onSent={() => setFeedbackSent(true)}
                    />
                )}

                <div className="patient-session-actions">
                    <button type="button" className="patient-btn" onClick={() => navigate('/patient-programs')}>
                        Volver a Mis programas
                    </button>
                </div>
            </section>
        )
    }

    const current = program.exercises[currentIndex]
    const libraryExercise = exercises.find((e) => e.id === current.id)
    const videoUrl = libraryExercise?.linkVideo ?? ''
    const isFirst = currentIndex === 0
    const isLast = currentIndex === program.exercises.length - 1
    const nextExercises = program.exercises.slice(currentIndex + 1)

    return (
        <section className="exercise-page patient-narrow">
            <Link to={`/patient-programs/${program.id}`} className="patient-back">‹ {program.name}</Link>
            <p className="patient-subtitle">
                Ejercicio {currentIndex + 1} de {program.exercises.length}
            </p>

            {exercisesError && <Alert variant="warning">{exercisesError}</Alert>}

            <div className="patient-video">
                {getYoutubeId(videoUrl) ? (
                    <iframe
                        src={getEmbedUrl(videoUrl)}
                        title={current.name}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <p className="patient-video-empty">Este ejercicio todavía no tiene video.</p>
                )}
            </div>

            <div className="patient-session-card">
                <h2 className="patient-program-name mb-1">{current.name}</h2>
                <p className="patient-program-meta">
                    {libraryExercise && `${libraryExercise.bodyRegion} · `}
                    <span className="patient-dose">
                        {current.series} series · {current.repetitions} repeticiones
                    </span>
                </p>

                {libraryExercise?.instructions && (
                    <p className="patient-instructions">{libraryExercise.instructions}</p>
                )}

                <div className="patient-session-actions">
                    <button
                        type="button"
                        className="patient-btn-secondary"
                        disabled={isFirst}
                        onClick={() => setCurrentIndex((prev) => prev - 1)}
                    >
                        ← Anterior
                    </button>
                    {isLast ? (
                        <button type="button" className="patient-btn" onClick={() => setFinished(true)}>
                            Finalizar sesión
                        </button>
                    ) : (
                        <button type="button" className="patient-btn" onClick={() => setCurrentIndex((prev) => prev + 1)}>
                            Siguiente →
                        </button>
                    )}
                </div>
            </div>

            {nextExercises.length > 0 && (
                <>
                    <p className="patient-label">Siguiente</p>
                    <ul className="patient-exercise-list">
                        {nextExercises.map((item, index) => {
                            const nextLibraryExercise = exercises.find((e) => e.id === item.id)
                            const thumbnail = nextLibraryExercise ? getThumbnailUrl(nextLibraryExercise.linkVideo) : ''

                            return (
                                <li key={item.id} className="patient-exercise-item">
                                    <span className="patient-exercise-number">{currentIndex + index + 2}</span>
                                    <div className="library-thumb">
                                        {thumbnail && <img src={thumbnail} alt="" loading="lazy" />}
                                        <span className="library-thumb-play"><Icon name="play-fill" /></span>
                                    </div>
                                    <div>
                                        <p className="patient-program-name mb-1">{item.name}</p>
                                        <p className="patient-program-meta">
                                            {item.series} series · {item.repetitions} repeticiones
                                        </p>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                </>
            )}
        </section>
    )
}

export default PatientSession;