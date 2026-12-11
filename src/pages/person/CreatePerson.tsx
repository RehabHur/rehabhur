import { useEffect } from 'react'
import { useState, type SubmitEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Button from 'react-bootstrap/Button'
import Alert from 'react-bootstrap/Alert'

import type { Person, PersonInput, Role } from '../../types/person'
import { usePersons } from '../../context/usePersons'
import { apiFetch, getErrorMessage, readJson } from '../../services/http'
import { getCommissions } from '../../services/commissionService'
import type { Commission } from '../../types/commision'

import '../exercise/CreateExercise.css'
import { getTeachers } from '../../services/teacherService'
import { getStudents } from '../../services/studentService'
import { getPatients } from '../../services/patientService'
import { BASE_URL } from '../../api'

const initialPerson: Person = {
    id: 0,
    firstName: '',
    lastName: '',
    dni: '',
    email: '',
    nationality: 'Argentina',
    role: 'paciente',
}

type PersonFormProps = {
    isEditing: boolean
    existingPerson?: Person
}

//con esta funcion puedo traer las comisiones de los docentes para editar persona.
async function fetchTeacherCommissions(email: string): Promise<number[]> {
    const teachers = await getTeachers()
    const teacher = teachers.find(t => t.email === email)
    
    if (!teacher) return []

    const url = `${BASE_URL}/teachers/${teacher.id}`
    const response = await apiFetch(url)
    const data = await readJson<any>(response, 'No se pudo cargar el docente')
    
    return data?.commissions?.map((c: any) => c.id) || []
}

function PersonForm({ isEditing, existingPerson }: PersonFormProps) {
    const navigate = useNavigate()
    const { addPerson, updatePerson } = usePersons()

    const [person, setPerson] = useState<Person>(existingPerson ?? initialPerson)
    const [password, setPassword] = useState('')
    const [formValidated, setFormValidated] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    const [commissions, setCommissions] = useState<Commission[]>([])
    const [selectedCommissionIds, setSelectedCommissionIds] = useState<number[]>([])

    useEffect(() => {
        async function loadCommissions() {
            try {
                const data = await getCommissions()
                setCommissions(data)
            } catch (error) {
                console.error('Error al cargar comisiones', error)
            }
        }
        loadCommissions()
    }, [])

    useEffect(() => {
        if (!isEditing || !existingPerson) return

        async function loadExistingCommissions() {
            try {
                const commissionFetchers: Record<string, () => Promise<number[]>> = {
                    docente: () => fetchTeacherCommissions(existingPerson!.email),

                    estudiante: async () => {
                        const students = await getStudents()
                        const student = students.find(s => s.email === existingPerson!.email)
                        return student?.commissionId ? [student.commissionId] : []
                    },
                    paciente: async () => {
                        const patients = await getPatients()
                        const patient = patients.find(p => p.email === existingPerson!.email)
                        return patient?.commissionId ? [patient.commissionId] : []
                    },
                }

                const fetcher = commissionFetchers[existingPerson!.role]
                const profileCommissions = fetcher ? await fetcher() : []

                setSelectedCommissionIds(profileCommissions)
            } catch (error) {
                console.error('Error al cargar las comisiones existentes:', error)
            }
        }

        loadExistingCommissions()
    }, [isEditing, existingPerson])

    const handleCommissionToggle = (id: number) => {
        setSelectedCommissionIds(prev => 
            prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
        )
    }

    const handleSave = async (payload: PersonInput, isEditingMode: boolean) => {
        try {
            setSubmitError(null)
            setSubmitting(true)

            if (isEditingMode && existingPerson) {
                await updatePerson({ ...payload, id: existingPerson.id }, payload.password)
            } else {
                await addPerson(payload)
            }

            setFormValidated(false)
            navigate(`/persons?role=${payload.role}`)
        } catch (error) {
            setSubmitError(getErrorMessage(error, 'No se pudo guardar la persona.'))
        } finally {
            setSubmitting(false)
        }
    }

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = event.currentTarget

        if (!form.checkValidity()) {
            event.stopPropagation()
            setFormValidated(true)
            return
        }

        // Diccionario para armar las comisiones según el rol
        const commissionPayloadBuilders: Record<string, () => Record<string, any>> = {
            docente: () => ({ commissionIds: selectedCommissionIds }),
            estudiante: () => ({ commissionId: selectedCommissionIds[0] || null }),
            paciente: () => ({ commissionId: selectedCommissionIds[0] || null }),
        }

        const payload: PersonInput = {
            firstName: person.firstName,
            lastName: person.lastName,
            dni: person.dni,
            email: person.email,
            nationality: person.nationality,
            role: person.role,
            password,
            ...(commissionPayloadBuilders[person.role]?.() || {})
        }

        handleSave(payload, isEditing)
    }

    const handleCancel = () => navigate(`/persons?role=${person.role}`)


    return (
        <section className="exercise-page">
            <p className="exercise-breadcrumb">
                <span className="exercise-breadcrumb-current">Personas</span>
                <span className="exercise-breadcrumb-separator">{' > '}</span>
                {isEditing ? 'Editar persona' : 'Nueva persona'}
            </p>

            <h1 className="exercise-title">
                {isEditing ? 'Editar persona' : 'Agregar nueva persona'}
            </h1>

            {submitError && <Alert variant="danger">{submitError}</Alert>}

            <Card className="exercise-card">
                <Card.Body className="p-4 p-md-5">
                    <Form noValidate validated={formValidated} onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-4" controlId="firstName">
                                    <Form.Label className="fw-semibold">Nombre<span className="required-mark"> *</span></Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Ej.: Martina"
                                        value={person.firstName}
                                        minLength={2}
                                        onChange={(e) => setPerson({ ...person, firstName: e.target.value })}
                                        required
                                    />
                                    <Form.Control.Feedback type="invalid">Ingresá un nombre válido.</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-4" controlId="lastName">
                                    <Form.Label className="fw-semibold">Apellido<span className="required-mark"> *</span></Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Ej.: Rodríguez"
                                        value={person.lastName}
                                        minLength={2}
                                        onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
                                        required
                                    />
                                    <Form.Control.Feedback type="invalid">Ingresá un apellido válido.</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-4" controlId="dni">
                                    <Form.Label className="fw-semibold">DNI<span className="required-mark"> *</span></Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Ej.: 38456789"
                                        value={person.dni}
                                        minLength={7}
                                        maxLength={8}
                                        pattern="[0-9]+"
                                        title="Solo números, sin puntos ni espacios"
                                        onChange={(e) => setPerson({ ...person, dni: e.target.value })}
                                        required
                                    />
                                    <Form.Control.Feedback type="invalid">Ingresá un DNI válido (solo números).</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-4" controlId="role">
                                    <Form.Label className="fw-semibold">Rol de usuario<span className="required-mark"> *</span></Form.Label>
                                    <Form.Select
                                        value={person.role}
                                        onChange={(e) => setPerson({ ...person, role: e.target.value as Role })}
                                        required
                                        disabled={isEditing} // El rol no suele cambiarse en edición
                                    >
                                        <option value="paciente">Paciente</option>
                                        <option value="estudiante">Estudiante</option>
                                        <option value="docente">Docente</option>
                                        <option value="admin">Administrador</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-4" controlId="email">
                            <Form.Label className="fw-semibold">Email<span className="required-mark"> *</span></Form.Label>
                            <Form.Control
                                type="email"
                                placeholder="Ej.: persona@email.com"
                                value={person.email}
                                onChange={(e) => setPerson({ ...person, email: e.target.value })}
                                required
                            />
                            <Form.Control.Feedback type="invalid">Ingresá un correo válido.</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-4" controlId="nationality">
                            <Form.Label className="fw-semibold">Nacionalidad<span className="required-mark"> *</span></Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Ej.: Argentina"
                                value={person.nationality}
                                onChange={(e) => setPerson({ ...person, nationality: e.target.value })}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-4" controlId="password">
                            <Form.Label className="fw-semibold">
                                Contraseña
                                {!isEditing && <span className="required-mark"> *</span>}
                            </Form.Label>
                            <Form.Control
                                type="password"
                                placeholder={isEditing ? 'Dejar vacío para mantener la actual' : 'Mínimo 8 caracteres, con letras y números'}
                                value={password}
                                minLength={8}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password"
                                required={!isEditing}
                            />
                            <Form.Text className="text-muted">
                                {isEditing
                                    ? 'Solo completá este campo si querés cambiar la contraseña.'
                                    : 'La persona usará este correo y contraseña para iniciar sesión.'}
                            </Form.Text>
                            <Form.Control.Feedback type="invalid">
                                Ingresá una contraseña de al menos 8 caracteres con letras y números.
                            </Form.Control.Feedback>
                        </Form.Group>

                        {(person.role === 'estudiante' || person.role === 'docente' || person.role === 'paciente') && (
                            <Form.Group className="mb-4" controlId="commission">
                                <Form.Label className="fw-semibold">
                                    Comisión(es) asignada(s)<span className="required-mark"> *</span>
                                </Form.Label>

                                {person.role === 'docente' ? (
                                    <div className="p-3 border rounded" style={{ maxHeight: '200px', overflowY: 'auto', backgroundColor: '#f8f9fa' }}>
                                        {commissions.map((c) => (
                                            <Form.Check
                                                key={c.id}
                                                type="checkbox"
                                                id={`commission-${c.id}`}
                                                label={`${c.name} - ${c.turno} (${c.cuatrimestre}° Cuatrimestre)`}
                                                checked={selectedCommissionIds.includes(c.id)}
                                                onChange={() => handleCommissionToggle(c.id)}
                                                className="mb-2"
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <Form.Select
                                        value={selectedCommissionIds[0] || ''}
                                        onChange={(e) => setSelectedCommissionIds([Number(e.target.value)])}
                                        required
                                    >
                                        <option value="">Seleccioná una comisión</option>
                                        {commissions.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} - {c.turno} ({c.cuatrimestre}° Cuatrimestre)
                                            </option>
                                        ))}
                                    </Form.Select>
                                )}
                                
                                <Form.Control.Feedback type="invalid">
                                    Seleccioná una comisión.
                                </Form.Control.Feedback>
                            </Form.Group>
                        )}

                        <div className="exercise-actions d-flex justify-content-end gap-3">
                            <Button type="button" variant="outline-secondary" onClick={handleCancel}>
                                Cancelar
                            </Button>
                            <Button type="submit" className="exercise-save-button" disabled={submitting}>
                                {submitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Guardar'}
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </section>
    )
}

function CreatePerson() {
    const { id } = useParams<{ id: string }>()
    const { persons, loading, error } = usePersons()

    const isEditing = Boolean(id)
    const existingPerson = isEditing
        ? persons.find((p) => p.id === Number(id))
        : undefined

    if (isEditing && loading) {
        return <section className="exercise-page"><p className="library-state">Cargando persona...</p></section>
    }

    if (isEditing && error) {
        return <section className="exercise-page"><p className="library-state library-state-error">{error}</p></section>
    }

    if (isEditing && !existingPerson) {
        return (
            <section className="exercise-page">
                <Alert variant="warning">No se encontró la persona solicitada.</Alert>
            </section>
        )
    }

    return (
        <PersonForm
            key={existingPerson?.id ?? 'new'}
            isEditing={isEditing}
            existingPerson={existingPerson}
        />
    )
}

export default CreatePerson;