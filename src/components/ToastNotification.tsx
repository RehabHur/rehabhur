import { Toast, ToastContainer } from 'react-bootstrap'

export type ToastData = {
    show: boolean
    message: string
    type: 'success' | 'danger' | 'warning'
}

export function ToastNotification({ data, onClose }: { data: ToastData, onClose: () => void }) {
    if (!data.show) return null;

    return (
        <ToastContainer position="top-end" className="p-3" style={{ position: 'fixed', zIndex: 9999 }}>
            <Toast 
                bg={data.type} 
                onClose={onClose} 
                show={data.show} 
                delay={3000} 
                autohide
            >
                <Toast.Header closeButton={true}>
                    <strong className="me-auto">RehabHur</strong>
                </Toast.Header>
                <Toast.Body className={data.type === 'warning' ? 'text-dark' : 'text-white'}>
                    {data.message}
                </Toast.Body>
            </Toast>
        </ToastContainer>
    )
}