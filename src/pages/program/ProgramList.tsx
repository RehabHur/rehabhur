import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { usePrograms } from '../../context/usePrograms'
import { useAuth } from '../../context/useAuth'
import Tab from 'react-bootstrap/Tab'
import Tabs from 'react-bootstrap/Tabs'
import { updateProgramStatus, getProgramFeedbacks } from '../../services/programService'
import { getErrorMessage } from '../../services/http'
import { Icon } from '../../components/Icon'
import type { Program, ProgramStatus } from '../../types/program'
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

function getInitialTab(role: string | undefined): ProgramStatus {
    if (role === 'estudiante') return 'DRAFT'
    return 'PENDING'
}

function ProgramList() {
    const { programs, loading, error, removeProgram, setPrograms } = usePrograms()
    const { user } = useAuth()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()

    const [search, setSearch] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const [actionError, setActionError] = useState<string | null>(null)
    const [feedbacks, setFeedbacks] = useState<Record<number, any[]>>({})

    const [activeTab, setActiveTab] = useState<ProgramStatus>(() => {
        const tabFromUrl = searchParams.get('status')
        if (tabFromUrl && ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED'].includes(tabFromUrl)) {
            return tabFromUrl as ProgramStatus
        }
        return getInitialTab(user?.role)
    })

    useEffect(() => {
        if (user?.role !== 'estudiante') return
        programs.forEach(async (program) => {
            if (program.status === 'REJECTED' || program.status === 'DRAFT') {
                try {
                    const data = await getProgramFeedbacks(program.id)
                    setFeedbacks(prev => ({ ...prev, [program.id]: data }))
                } catch (e) {
                    console.error("Error al cargar feedback del programa", program.id, e)
                }
            }
        })
    }, [programs, user])

    const filteredPrograms = programs.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase())
        const isDocenteHidingDraft = user?.role === 'docente' && p.status === 'DRAFT'
        const matchesTab = p.status === activeTab
    
        return matchesSearch && !isDocenteHidingDraft && matchesTab
    })

    const totalPages = Math.ceil(filteredPrograms.length / ITEMS_PER_PAGE)
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    const currentPrograms = filteredPrograms.slice(startIndex, startIndex + ITEMS_PER_PAGE)

    const isOwner = (program: Program) => program.createdById === user?.id

    const canEdit = (program: Program) => {
        const isEditable = program.status === 'DRAFT' || program.status === 'REJECTED'
        return isEditable && (user?.role === 'admin' || isOwner(program))
    }

    const canDelete = (program: Program) => {
        const isDeletable = program.status === 'DRAFT'
        return isDeletable && (user?.role === 'admin' || isOwner(program))
    }

    const canAssignPatient = (program: Program) => {
        const isAssignable = program.status === 'DRAFT' || program.status === 'REJECTED'
        return user?.role === 'estudiante' && isOwner(program) && isAssignable
    }

    const canSubmit = (program: Program) => {
        const isSubmittable = (program.status === 'DRAFT' || program.status === 'REJECTED') && program.assignedPatients.length > 0
        return isSubmittable && (user?.role === 'admin' || isOwner(program))
    }

    const canEvaluate = (program: Program) => {
        return program.status === 'PENDING' && (user?.role === 'docente' || user?.role === 'admin')
    }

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

    const handleTabChange = (key: string | null) => {
        if (key === null) return
        const status = key as ProgramStatus
        setActiveTab(status)
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.set('status', status)
            return next
        }, { replace: true })
        setCurrentPage(1)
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

            <Tabs
                activeKey={activeTab}
                onSelect={handleTabChange}
                className="mb-4 custom-tabs"
            >
                {/* Solo el estudiante (y admin) ven Borradores */}
                {(user?.role === 'estudiante' || user?.role === 'admin') && (
                    <Tab eventKey="DRAFT" title="Borradores" />
                )}
                <Tab eventKey="PENDING" title="Pendientes" />
                <Tab eventKey="REJECTED" title="Rechazados" />
                <Tab eventKey="APPROVED" title="Aprobados" />
            </Tabs>

            {actionError && <p className="library-state library-state-error">{actionError}</p>}

            <div className="program-list">
                {currentPrograms.map((program) => {
                    const initials = (program.createdBy || '—').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                    const formattedDate = new Date(program.date).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('.', '')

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

                                    {feedbacks[program.id] && feedbacks[program.id].length > 0 && (
                                        <div className="program-feedback" style={{ backgroundColor: '#fff3cd', padding: '10px', borderRadius: '5px', marginTop: '10px', borderLeft: '4px solid #ffc107' }}>
                                            <strong style={{ color: '#664d03' }}>Observaciones:</strong>
                                            {feedbacks[program.id]
                                                .filter((fb: any) => fb.message && fb.message.trim() !== '')
                                                .map((fb: any) => (
                                                    <p key={fb.id} className="mb-0 mt-1" style={{ color: '#664d03' }}>
                                                        <strong>{fb.teacherName || 'Docente'}:</strong> {fb.message}
                                                    </p>
                                                ))
                                            }
                                            
                                            {user?.role === 'estudiante' && program.status === 'REJECTED' && (
                                                <button 
                                                    type="button" 
                                                    className="btn btn-sm btn-outline-warning mt-3"
                                                    onClick={async () => {
                                                        const msg = prompt("Escribí tu respuesta al docente (esto lo enviará de nuevo a revisión):");
                                                        if (msg && msg.trim()) {
                                                            try {
                                                                await updateProgramStatus(program.id, 'PENDING', msg);
                                                                alert("Respuesta enviada y programa enviado a revisión.");
                                                                window.location.reload(); 
                                                            } catch (e) {
                                                                alert("Error al enviar la respuesta.");
                                                            }
                                                        }
                                                    }}
                                                >
                                                    Responder y reenviar a evaluación
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="program-actions">
                                {canAssignPatient(program) && (
                                    <Link to={`/programs/${program.id}/assign`} className="program-btn-assign">
                                        + Asignar paciente
                                    </Link>
                                )}
                                
                                {canSubmit(program) && (
                                    <button type="button" className="library-btn library-btn-edit" onClick={() => handleSendToReview(program.id)}>
                                        Enviar a revisión
                                    </button>
                                )}
                                
                                <div className="program-btns">
                                    {canEvaluate(program) && (
                                        <button type="button" className="library-btn library-btn-edit" onClick={() => navigate(`/programs/${program.id}/evaluate`)}>Evaluar</button>
                                    )}

                                    {canEdit(program)&& (
                                        <button type="button" className="library-btn library-btn-edit" onClick={() => navigate(`/programs/${program.id}/edit`)}>Editar</button>
                                    )}

                                    {canDelete(program)&& (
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