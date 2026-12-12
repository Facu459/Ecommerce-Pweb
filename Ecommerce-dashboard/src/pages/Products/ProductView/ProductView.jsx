import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

import {
    obtenerProducto,
    actualizarProducto,
    eliminarProducto
} from '../../../utils/api';

import './ProductView.css';

function ProductView() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [productoOriginal, setProductoOriginal] = useState(null);
    const [formulario, setFormulario] = useState(null);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [eliminando, setEliminando] = useState(false);

    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    // Cargar el producto desde la API
    useEffect(() => {

        const controlador = new AbortController();

        const cargarProducto = async () => {

            try {
                setCargando(true);
                setError('');

                const datos = await obtenerProducto(
                    id,
                    controlador.signal
                );

                setProductoOriginal(datos);
                setFormulario({
                    ...datos,
                    precio: String(datos.precio ?? 0),
                    stock: String(datos.stock ?? 0),
                    categoria: datos.categoria || '',
                    image: datos.image || '',
                    destacado: Boolean(datos.destacado)
                });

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

        cargarProducto();

        return () => controlador.abort();

    }, [id]);

    // Modificar un campo del formulario
    const manejarCambio = (event) => {

        const { name, value, type, checked } = event.target;

        setFormulario((actual) => ({
            ...actual,
            [name]: type === 'checkbox' ? checked : value
        }));

        setMensaje('');
        setError('');
    };

    // Modificar el stock mediante los botones
    const modificarStock = (cantidad) => {

        setFormulario((actual) => ({
            ...actual,
            stock: String(
                Math.max(0, Number(actual.stock || 0) + cantidad)
            )
        }));
    };

    // Cancelar modificaciones
    const cancelarCambios = () => {

        setFormulario({
            ...productoOriginal,
            precio: String(productoOriginal.precio ?? 0),
            stock: String(productoOriginal.stock ?? 0),
            categoria: productoOriginal.categoria || '',
            image: productoOriginal.image || '',
            destacado: Boolean(productoOriginal.destacado)
        });

        setError('');
        setMensaje('');
    };

    // Guardar modificaciones
    const guardarCambios = async (event) => {

        event.preventDefault();

        setError('');
        setMensaje('');

        if (!formulario.name.trim()) {
            setError('El nombre del producto es obligatorio.');
            return;
        }

        const precio = Number(formulario.precio);
        const stock = Number(formulario.stock);

        if (
            formulario.precio === '' ||
            !Number.isInteger(precio) ||
            precio < 0
        ) {
            setError('El precio debe ser un número entero igual o mayor a 0.');
            return;
        }

        if (
            formulario.stock === '' ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            setError('El stock debe ser un número entero igual o mayor a 0.');
            return;
        }

        try {

            setGuardando(true);

            const datosActualizados = {
                name: formulario.name.trim(),
                precio,
                stock,
                image: formulario.image.trim() || null,
                categoria: formulario.categoria.trim() || null,
                destacado: formulario.destacado ? 1 : 0
            };

            const productoActualizado = await actualizarProducto(
                id,
                datosActualizados
            );

            setProductoOriginal(productoActualizado);

            setFormulario({
                ...productoActualizado,
                precio: String(productoActualizado.precio ?? 0),
                stock: String(productoActualizado.stock ?? 0),
                categoria: productoActualizado.categoria || '',
                image: productoActualizado.image || '',
                destacado: Boolean(productoActualizado.destacado)
            });

            setMensaje('Producto actualizado correctamente.');

        } catch (error) {

            setError(error.message);

        } finally {
            setGuardando(false);
        }
    };

    // Eliminar producto
    const confirmarEliminacion = async () => {

        const confirmar = window.confirm(
            '¿Estás seguro de que querés eliminar este producto?'
        );

        if (!confirmar) return;

        try {

            setEliminando(true);
            setError('');

            await eliminarProducto(id);

            navigate('/products');

        } catch (error) {

            setError(error.message);
            setEliminando(false);
        }
    };

    // Mostrar estado de carga
    if (cargando) {
        return <p>Cargando producto...</p>;
    }

    // Mostrar errores de carga
    if (error && !formulario) {
        return (
            <section>
                <p className="product-error">{error}</p>
                <Link to="/products">Volver a productos</Link>
            </section>
        );
    }

    if (!productoOriginal || !formulario) {
        return null;
    }

    return (

        <section className="product-view">

            {/* Encabezado */}
            <header className="product-view-header">

                <h1>
                    Productos <span>›</span> #{productoOriginal.id}
                </h1>

                <button
                    type="button"
                    className="btn-eliminar-producto"
                    onClick={confirmarEliminacion}
                    disabled={eliminando}
                >
                    {eliminando ? 'Eliminando...' : 'Eliminar'}
                </button>

            </header>

            {/* Resumen del producto */}
            <div className="product-summary">

                <div className="product-image-preview">

                    {formulario.image ? (
                        <img
                            src={formulario.image}
                            alt={formulario.name}
                        />
                    ) : (
                        <span>Sin imagen</span>
                    )}

                </div>

                <div className="product-summary-info">

                    <h2>{formulario.name}</h2>

                    <div className="product-summary-details">
                        <strong>
                            {new Intl.NumberFormat('es-AR', {
                                style: 'currency',
                                currency: 'ARS',
                                maximumFractionDigits: 0
                            }).format(Number(formulario.precio))}
                        </strong>

                        <span>
                            {formulario.stock} unidades disponibles
                        </span>
                    </div>

                </div>

            </div>

            {/* Formulario */}
            <form
                className="product-form"
                onSubmit={guardarCambios}
            >

                <h2>Información</h2>

                {error && (
                    <p className="product-error">{error}</p>
                )}

                {mensaje && (
                    <p className="product-success">{mensaje}</p>
                )}

                <div className="product-form-group">

                    <label htmlFor="name">Nombre</label>

                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formulario.name}
                        onChange={manejarCambio}
                        required
                    />

                </div>

                <div className="product-form-group">

                    <label htmlFor="precio">Valor</label>

                    <input
                        type="number"
                        id="precio"
                        name="precio"
                        min="0"
                        step="1"
                        value={formulario.precio}
                        onChange={manejarCambio}
                        required
                    />

                </div>

                <div className="product-form-group">

                    <label htmlFor="stock">Stock</label>

                    <div className="stock-control">

                        <button
                            type="button"
                            onClick={() => modificarStock(-1)}
                        >
                            −
                        </button>

                        <input
                            type="number"
                            id="stock"
                            name="stock"
                            min="0"
                            step="1"
                            value={formulario.stock}
                            onChange={manejarCambio}
                            required
                        />

                        <button
                            type="button"
                            onClick={() => modificarStock(1)}
                        >
                            +
                        </button>

                    </div>

                </div>

                <div className="product-form-group">

                    <label htmlFor="categoria">Categoría</label>

                    <input
                        type="text"
                        id="categoria"
                        name="categoria"
                        value={formulario.categoria}
                        onChange={manejarCambio}
                    />

                </div>

                <div className="product-form-group">

                    <label className="product-checkbox">

                        <input
                            type="checkbox"
                            name="destacado"
                            checked={formulario.destacado}
                            onChange={manejarCambio}
                        />

                        Producto destacado

                    </label>

                </div>

                <h2>Galería de imágenes</h2>

                <div className="product-form-group">

                    <label htmlFor="image">URL de imagen</label>

                    <div className="image-input-group">

                        <input
                            type="text"
                            id="image"
                            name="image"
                            placeholder="Ingresá la URL de la imagen"
                            value={formulario.image}
                            onChange={manejarCambio}
                        />

                        <button
                            type="button"
                            onClick={() => setFormulario(actual => ({
                                ...actual,
                                image: ''
                            }))}
                        >
                            Quitar imagen
                        </button>

                    </div>

                </div>

                {/* Botones */}
                <div className="product-form-actions">

                    <button
                        type="button"
                        className="btn-cancelar"
                        onClick={cancelarCambios}
                        disabled={guardando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        className="btn-guardar"
                        disabled={guardando}
                    >
                        {guardando ? 'Guardando...' : 'Guardar'}
                    </button>

                </div>

            </form>

        </section>
    );
}

export default ProductView;