import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerProductos } from '../../../utils/api';
import './ProductsList.css';

function ProductsList() {

    const [productos, setProductos] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // Obtener productos al cargar la página
    useEffect(() => {

        const controlador = new AbortController();

        const cargarProductos = async () => {

            try {
                setCargando(true);
                setError('');

                const datos = await obtenerProductos(controlador.signal);

                setProductos(datos);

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

        cargarProductos();

        return () => controlador.abort();

    }, []);

    // Filtrar productos por nombre
    const productosFiltrados = productos.filter(producto =>
        producto.name.toLowerCase().includes(busqueda.toLowerCase().trim())
    );

    // Formatear precios
    const formatearPrecio = (precio) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            maximumFractionDigits: 0
        }).format(precio);
    };

    return (

        <section className="products-page">

            {/* Encabezado */}
            <header className="products-page-header">

                <h1>Productos</h1>

                <div className="products-header-actions">

                    <input
                        type="search"
                        placeholder="Buscar productos..."
                        value={busqueda}
                        onChange={(event) => setBusqueda(event.target.value)}
                        aria-label="Buscar productos por nombre"
                    />

                    <Link
                        to="/products/new"
                        className="btn-agregar-producto"
                    >
                        + Agregar Producto
                    </Link>

                </div>

            </header>

            {/* Contenido */}
            <div className="products-list-content">

                {cargando && (
                    <p className="products-loading">
                        Cargando productos...
                    </p>
                )}

                {error && (
                    <p className="products-error">
                        {error}
                    </p>
                )}

                {!cargando && !error && (

                    <>

                        <p className="products-total">
                            Mostrando {productosFiltrados.length} de {productos.length} productos
                        </p>

                        {productosFiltrados.length === 0 ? (

                            <p className="products-empty">
                                No se encontraron productos coincidentes.
                            </p>

                        ) : (

                            <div className="products-table-container">

                                <table className="products-table">

                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Nombre</th>
                                            <th>Precio</th>
                                            <th>Categoría</th>
                                            <th>Stock</th>
                                            <th>Acción</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {productosFiltrados.map(producto => (

                                            <tr key={producto.id}>

                                                <td>#{producto.id}</td>

                                                <td className="product-name">
                                                    {producto.name}
                                                </td>

                                                <td>
                                                    {formatearPrecio(producto.precio)}
                                                </td>

                                                <td>
                                                    {producto.categoria || 'Sin categoría'}
                                                </td>

                                                <td>
                                                    {producto.stock}
                                                </td>

                                                <td>
                                                    <Link
                                                        to={`/products/${producto.id}`}
                                                        className="btn-ver-producto"
                                                    >
                                                        Ver detalles
                                                    </Link>
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </>

                )}

            </div>

        </section>
    );
}

export default ProductsList;