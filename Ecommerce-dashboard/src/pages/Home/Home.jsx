import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerEstadisticas } from '../../utils/api';
import './Home.css';

function Home({ usuario }) {

    const [estadisticas, setEstadisticas] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // Dejar preparado el saludo para cuando exista información de sesión
    const nombreUsuario = usuario?.name || 'Usuario';

    // Obtener estadísticas desde la API
    useEffect(() => {

        const controlador = new AbortController();

        const cargarEstadisticas = async () => {
            try {
                setCargando(true);
                setError('');

                const datos = await obtenerEstadisticas(controlador.signal);

                setEstadisticas(datos);

            } catch (error) {
                if (error.name !== 'AbortError') {
                    setError(error.message);
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false);
                }
            }
        };

        cargarEstadisticas();

        return () => controlador.abort();

    }, []);

    return (
        <section className="home-dashboard">

            <div className="home-bienvenida">
                <h1>¡Hola {nombreUsuario}!</h1>
                <p>Bienvenido al panel de administración de tu ecommerce.</p>
            </div>

            {cargando && (
                <p className="home-estado">Cargando estadísticas...</p>
            )}

            {error && (
                <p className="home-error">{error}</p>
            )}

            {!cargando && !error && estadisticas && (

                <div className="home-estadisticas">

                    <article className="home-card">
                        <h2>Productos</h2>

                        <p className="home-cantidad">
                            {estadisticas.totalProducts}
                        </p>

                        <div className="home-acciones">
                            <Link to="/products">Ver listado</Link>
                            <Link to="/products/new">Agregar producto</Link>
                        </div>
                    </article>

                    <article className="home-card">
                        <h2>Categorías</h2>

                        <p className="home-cantidad">
                            {estadisticas.totalCategories}
                        </p>

                        <div className="home-acciones">
                            <Link to="/categories">Ver listado</Link>
                            <Link to="/categories/new">Agregar categoría</Link>
                        </div>
                    </article>

                </div>
            )}

        </section>
    );
}

export default Home;