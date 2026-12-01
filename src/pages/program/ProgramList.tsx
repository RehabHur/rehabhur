import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePrograms } from '../../context/usePrograms'
import { useAuth } from '../../context/useAuth'
import { updateProgramStatus } from '../../services/programService'
import { getErrorMessage } from '../../services/http'
import { Icon } from '../../components/Icon'
import type { ProgramStatus } from '../../types/program'
import './ProgramList.css'

const ITEMS_PER_PAGE = 6

const statusLabels: Record<ProgramStatus, string> = {
    DRAFT: 'Borrador',
    PENDING: 'Pendiente',
    APPROVED: 'Aprobado',
    REJECTED: 'Rechazado',
}

const statusBadges: Record<ProgramStatus, string> = {
    DRAFT: 'bg-secondary',
    PENDING: 'bg-warning text-dark',
    APPROVED: 'bg-success',
    REJECTED: 'bg-danger',
}

function ProgramList() {
    const { programs, loading, error, removeProgram, setPrograms } = usePrograms()
    const { user } = useAuth()
    const navigate = useNavigate()

    const [search, setSearch] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const [actionError, setActionError] = useState<string | null>(null)

    const filteredPrograms = programs.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    )

    const totalPages = Math.ceil(filteredPrograms.length / ITEMS_PER_PAGE)
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    const currentPrograms = filteredPrograms.slice(startIndex, startIndex + ITEMS_PER_PAGE)

    const handleDelete = async (id: number) => {
        if (!window.confirm('¿Seguro que querés eliminar este programa?')) return
        try {
            setActionError(null)
            await removeProgram(id)
        } catch (error) {
            setActionError(getErrorMessage(error, 'No se pudo eliminar el programa.'))
        }
    }

    const handleSendToReview = async (id: number) => {
        try {
            setActionError(null)
            const updated = await updateProgramStatus(id, 'PENDING')
            setPrograms((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        } catch (error) {
            setActionError(getErrorMessage(error, 'No se pudo enviar el programa a revisión.'))
        }
    }

    if (loading) return <section className="exercise-page"><p className="library-state">Cargando programas...</p></section>
    if (error) return <section className="exercise-page"><p className="library-state library-state-error">{error}</p></section>

    return (
        <section className="exercise-page">
            <header className="program-header">
                <div>
                    <h1 className="exercise-title">Programas</h1>
                    <p className="program-subtitle">Creá y gestioná tus programas; como estudiante, asigná los pacientes que te autorizó el docente.</p>
                </div>
                {user?.role !== 'paciente' && (
                    <Link to="/programs/new" className="library-new-btn">+ Crear programa</Link>
                )}
            </header>

            <div className="library-search mb-4">
                <Icon name="search" className="library-search-icon" />
                <input
                    type="text"
                    placeholder="Buscar por nombre de programa"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                />
            </div>

            {actionError && <p className="library-state library-state-error">{actionError}</p>}

            <div className="program-list">
                {currentPrograms.map((program) => {
                    const initials = program.createdBy.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                    const formattedDate = new Date(program.date).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('.', '')
                    const isOwner = program.createdById === user?.id
                    const canManage = user?.role === 'admin' || isOwner
                    const canAssignPatient = user?.role === 'estudiante' && isOwner &&
                        (program.status === 'DRAFT' || program.status === 'REJECTED')
                    const canSubmit = canManage && (program.status === 'DRAFT' || program.status === 'REJECTED')
                    const canEvaluate = program.status === 'PENDING' && (user?.role === 'admin' || user?.role === 'docente')

                    return (
                        <div key={program.id} className="program-card">
                            <div className="program-card-content">
                                <div className="program-avatar">{initials}</div>
                                <div className="program-info">
                                    <h3 className="program-name">
                                        {program.name}{' '}
                                        <span className={`badge ${statusBadges[program.status]}`}>
                                            {statusLabels[program.status]}
                                        </span>
                                    </h3>
                                    <p className="program-meta">
                                        Creador: {program.createdBy}<br />
                                        Dificultad: {program.difficulty}
                                        {program.assignedPatients.length > 0 && (
                                            <>
                                                <br />
                                                Pacientes: {program.assignedPatients.map((patient) => patient.patientName).join(', ')}
                                            </>
                                        )}
                                    </p>
                                    <p className="program-date">{formattedDate}</p>
                                </div>
                            </div>
                            <div className="program-actions">
                                {canAssignPatient && (
                                    <Link to={`/programs/${program.id}/assign`} className="program-btn-assign">
                                        + Asignar paciente
                                    </Link>
                                )}
                                <div className="program-btns">
                                    {canSubmit && (
                                        <button type="button" className="library-btn library-btn-edit" onClick={() => handleSendToReview(program.id)}>
                                            Enviar a revisión
                                        </button>
                                    )}
                                    {canEvaluate && (
                                        <button type="button" className="library-btn library-btn-edit" onClick={() => navigate(`/programs/${program.id}/evaluate`)}>
                                            Evaluar
                                        </button>
                                    )}
                                    {canManage && (program.status === 'DRAFT' || program.status === 'REJECTED') && (
                                        <button type="button" className="library-btn library-btn-edit" onClick={() => navigate(`/programs/${program.id}/edit`)}>Editar</button>
                                    )}
                                    {canManage && (
                                        <button type="button" className="library-btn library-btn-delete" onClick={() => handleDelete(program.id)}>Eliminar</button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
                {currentPrograms.length === 0 && (
                    <p className="library-empty">No se encontraron programas.</p>
                )}
            </div>

            {totalPages > 1 && (
                <div className="library-pagination mt-4">
                    <button className="library-page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((prev) => prev - 1)}>← Anterior</button>
                    <span className="library-page-info">Página {currentPage} de {totalPages}</span>
                    <button className="library-page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage((prev) => prev + 1)}>Siguiente →</button>
                </div>
            )}
        </section>
    )
}

export default ProgramList;