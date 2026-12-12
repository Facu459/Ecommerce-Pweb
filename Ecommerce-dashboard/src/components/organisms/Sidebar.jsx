import { NavLink } from 'react-router-dom'
import './Sidebar.css'

function Sidebar({ abierto, onClose }) {

    const obtenerClase = ({ isActive }) =>
        isActive ? 'sidebar-link activo' : 'sidebar-link'

    return (
        <aside className={`sidebar ${abierto ? 'sidebar-abierto' : ''}`}>

            <div className="sidebar-logo">
                <h2>Mi Ecommerce</h2>
            </div>

            <nav className="sidebar-nav">

                <NavLink to="/home" className={obtenerClase} onClick={onClose}>
                    <span>⌂</span>
                    Inicio
                </NavLink>

                <NavLink to="/products" className={obtenerClase} onClick={onClose}>
                    <span>▣</span>
                    Productos
                </NavLink>

                <NavLink to="/categories" className={obtenerClase} onClick={onClose}>
                    <span>▤</span>
                    Categorías
                </NavLink>

                <NavLink to="/profile" className={obtenerClase} onClick={onClose}>
                    <span>◉</span>
                    Perfil
                </NavLink>

            </nav>

        </aside>
    )
}

export default Sidebar