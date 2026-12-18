import { useAuth } from '../../context/useAuth'
import logoUnahur from '../../assets/logo-unahur.png'
import '../home/Home.css'
import './PatientPrograms.css'

function PatientHome() {
    const { user } = useAuth()

    return (
        <section className="home-page patient-home">
            <div className="home-welcome-card patient-home-card">
                <h1 className="patient-home-greeting">
                    Hola, {user?.firstName} <span className="patient-home-wave">👋</span>
                </h1>
                <img src={logoUnahur} alt="Logo UNAHUR" className="home-unahur-logo" />
                <p className="patient-home-phrase">
                    ¡Bienvenida/o a tu plataforma de Telerehabilitación!
                </p>
                <p className="patient-home-hint">
                    Desde acá podés ver tus programas asignados y dejar comentarios a tu estudiante.
                </p>
            </div>
        </section>
    )
}

export default PatientHome;