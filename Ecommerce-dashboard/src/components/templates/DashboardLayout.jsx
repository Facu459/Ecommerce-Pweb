import { useState } from 'react'
import Sidebar from '../organisms/Sidebar'
import './DashboardLayout.css'

function DashboardLayout({ children }) {

    const [sidebarAbierto, setSidebarAbierto] = useState(false)

    const cerrarSidebar = () => {
        setSidebarAbierto(false)
    }

    const alternarSidebar = () => {
        setSidebarAbierto(!sidebarAbierto)
    }

    return (
        <div className="dashboard-layout">

            <Sidebar
                abierto={sidebarAbierto}
                onClose={cerrarSidebar}
            />

            {sidebarAbierto && (
                <div
                    className="sidebar-overlay"
                    onClick={cerrarSidebar}
                />
            )}

            <div className="main-area">

                <header className="main-header">

                    <button
                        className="menu-toggle"
                        onClick={alternarSidebar}
                        aria-label="Abrir menú"
                        aria-expanded={sidebarAbierto}
                    >
                        ☰
                    </button>

                    <h1>Dashboard</h1>

                    <div className="header-profile">
                        Mi Ecommerce
                    </div>

                </header>

                <main className="main-content">
                    {children}
                </main>

            </div>

        </div>
    )
}

export default DashboardLayout