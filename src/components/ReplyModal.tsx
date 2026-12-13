import { useState, useEffect } from 'react'
import Modal from 'react-bootstrap/Modal'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'

type ReplyModalProps = {
    show: boolean
    onHide: () => void
    onSubmit: (message: string) => Promise<void>
}

export function ReplyModal({ show, onHide, onSubmit }: ReplyModalProps) {
    const [message, setMessage] = useState('')
    const [submitting, setSubmitting] = useState(false)

    // Limpiamos el texto cuando se abre/cierra
    useEffect(() => {
        if (show) setMessage('')
    }, [show])

    const handleSubmit = async () => {
        if (!message.trim()) return
        setSubmitting(true)
        try {
            await onSubmit(message)
            onHide()
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Responder al docente</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form.Group controlId="replyMessage">
                    <Form.Label>Escribí tu respuesta a la observacion del docente:</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Ej: Listo profe, ya agregué el ejercicio, ¿Pero tengo que eliminar al paciente?."
                        disabled={submitting}
                    />
                </Form.Group>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide} disabled={submitting}>
                    Cancelar
                </Button>
                <Button variant="success" onClick={handleSubmit} disabled={submitting || !message.trim()}>
                    {submitting ? 'Enviando...' : 'Enviar respuesta'}
                </Button>
            </Modal.Footer>
        </Modal>
    )
}