import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import type { Role } from '../types/person'

function RequireRole({ roles }: { roles: Role[] }) {
    const { user } = useAuth()

    if (!user || !roles.includes(user.role)) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}

export default RequireRole
