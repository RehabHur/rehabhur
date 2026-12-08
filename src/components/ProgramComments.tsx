import { useEffect, useState, type SubmitEvent } from 'react'
import Alert from 'react-bootstrap/Alert'
import type { ProgramClinicalComment } from '../types/program'
import { addProgramComment, getProgramComments } from '../services/programService'
import { getErrorMessage } from '../services/http'
import './ProgramComments.css'

type ProgramCommentsProps = {
    programId: number
    title?: string
    placeholder?: string
    showHistory?: boolean
    canComment?: boolean
    onSent?: (comment: ProgramClinicalComment) => void
}

const roleLabels: Record<ProgramClinicalComment['authorRole'], string> = {
    admin: 'Administrador',
    docente: 'Docente',
    estudiante: 'Estudiante',
    paciente: 'Paciente',
}

function formatDateTime(value: string): string {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date
        .toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        .replace(',', '')
}

function ProgramComments({
    programId,
    title = 'Comentarios',
    placeholder = 'Escribí tu comentario...',
    showHistory = true,
    canComment = true,
    onSent,
}: ProgramCommentsProps) {
    const [comments, setComments] = useState<ProgramClinicalComment[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [message, setMessage] = useState('')
    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        async function load() {
            try {
                const data = await getProgramComments(programId)
                if (!cancelled) {
                    setComments(data)
                    setLoadError(null)
                }
            } catch (error) {
                if (!cancelled) setLoadError(getErrorMessage(error, 'No se pudieron cargar los comentarios.'))
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()

        return () => {
            cancelled = true
        }
    }, [programId])

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!message.trim()) return

        try {
            setSending(true)
            setSendError(null)
            const created = await addProgramComment(programId, message.trim())
            setComments((prev) => [...prev, created])
            setMessage('')
            onSent?.(created)
        } catch (error) {
            setSendError(getErrorMessage(error, 'No se pudo enviar el comentario.'))
        } finally {
            setSending(false)
        }
    }

    return (
        <div className="program-comments">
            <h3 className="program-comments-title">{title}</h3>

            {loading && <p className="text-muted mb-0">Cargando comentarios...</p>}

            {loadError && <Alert variant="info" className="mb-0">{loadError}</Alert>}

            {!loading && !loadError && (
                <>
                    {showHistory && comments.length === 0 && (
                        <p className="text-muted">Todavía no hay comentarios.</p>
                    )}

                    {showHistory && comments.length > 0 && (
                        <ul className="list-unstyled">
                            {comments.map((comment) => (
                                <li key={comment.id} className="mb-2 p-3 bg-light rounded">
                                    <strong>{comment.authorName} {comment.authorLastName}</strong>
                                    {' '}({roleLabels[comment.authorRole]}) - {formatDateTime(comment.createdAt)}
                                    <p className="mb-0 mt-1 program-comments-message">{comment.message}</p>
                                </li>
                            ))}
                        </ul>
                    )}

                    {canComment && (
                        <form onSubmit={handleSubmit} className="program-comments-form">
                            {sendError && <Alert variant="danger">{sendError}</Alert>}
                            <textarea
                                className="form-control"
                                rows={3}
                                maxLength={2000}
                                placeholder={placeholder}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                disabled={sending}
                                aria-label={title}
                            />
                            <button type="submit" className="btn btn-success" disabled={sending || !message.trim()}>
                                {sending ? 'Enviando...' : 'Enviar'}
                            </button>
                        </form>
                    )}
                </>
            )}
        </div>
    )
}

export default ProgramComments