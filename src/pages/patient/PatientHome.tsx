import { useAuth } from '../../context/useAuth'
import logoUnahur from '../../assets/logo-unahur.png'
import '../home/Home.css'
import './PatientPrograms.css'

function PatientHome() {
    const { user } = useAuth()

    return (
        <section className="home-page patient-home">
            <div className="home-welcome-card patient-home-card">
                <img src={logoUnahur} alt="Logo UNAHUR" className="home-unahur-logo" />
                <p className="patient-home-greeting">Hola, {user?.firstName}</p>
                <h1 className="home-unahur-text">¡Bienvenida/o a tu plataforma de Telerehabilitación!</h1>
            </div>
        </section>
    )
}

export default PatientHome