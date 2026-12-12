import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { crearProducto } from '../../../utils/api';
import './NewProduct.css';

const formularioInicial = {
    name: '',
    precio: '0',
    stock: '0',
    categoria: '',
    image: '',
    destacado: false
};

function NewProduct() {
    const navigate = useNavigate();

    const [formulario, setFormulario] = useState(formularioInicial);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const manejarCambio = (evento) => {
        const { name, value, type, checked } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const manejarEnvio = async (evento) => {
        evento.preventDefault();

        setError('');
        setMensaje('');

        const nombre = formulario.name.trim();
        const precio = Number(formulario.precio);
        const stock = Number(formulario.stock);

        if (!nombre) {
            setError('El nombre del producto es obligatorio.');
            return;
        }

        if (
            formulario.precio.trim() === '' ||
            !Number.isInteger(precio) ||
            precio < 0
        ) {
            setError('El precio debe ser un número entero mayor o igual a 0.');
            return;
        }

        if (
            formulario.stock.trim() === '' ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            setError('El stock debe ser un número entero mayor o igual a 0.');
            return;
        }

        const datosProducto = {
            name: nombre,
            precio: precio,
            stock: stock,
            categoria: formulario.categoria.trim() || null,
            image: formulario.image.trim() || null,
            destacado: formulario.destacado ? 1 : 0
        };

        try {
            setGuardando(true);

            await crearProducto(datosProducto);

            setMensaje('El producto se creó correctamente.');
            setFormulario({ ...formularioInicial });

        } catch (error) {
            setError(error.message);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <section className="new-product-page">
            <div className="new-product-header">
                <div>
                    <h2>Nuevo producto</h2>
                    <p>Completá los datos para registrar un producto.</p>
                </div>

                <Link to="/products" className="new-product-back">
                    Volver a productos
                </Link>
            </div>

            <form className="new-product-form" onSubmit={manejarEnvio}>
                <div className="new-product-fields">

                    <div className="new-product-field">
                        <label htmlFor="name">Nombre del producto *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formulario.name}
                            onChange={manejarCambio}
                            placeholder="Ingresá el nombre"
                            required
                        />
                    </div>

                    <div className="new-product-field">
                        <label htmlFor="precio">Precio *</label>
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

                    <div className="new-product-field">
                        <label htmlFor="stock">Stock *</label>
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
                    </div>

                    <div className="new-product-field">
                        <label htmlFor="categoria">Categoría</label>
                        <input
                            type="text"
                            id="categoria"
                            name="categoria"
                            value={formulario.categoria}
                            onChange={manejarCambio}
                            placeholder="Ingresá la categoría"
                        />
                    </div>

                    <div className="new-product-field new-product-field-full">
                        <label htmlFor="image">URL de la imagen</label>
                        <input
                            type="url"
                            id="image"
                            name="image"
                            value={formulario.image}
                            onChange={manejarCambio}
                            placeholder="https://..."
                        />
                    </div>

                    <div className="new-product-featured">
                        <input
                            type="checkbox"
                            id="destacado"
                            name="destacado"
                            checked={formulario.destacado}
                            onChange={manejarCambio}
                        />

                        <label htmlFor="destacado">
                            Marcar como producto destacado
                        </label>
                    </div>

                </div>

                {error && (
                    <p className="new-product-error" role="alert">
                        {error}
                    </p>
                )}

                {mensaje && (
                    <div className="new-product-success" role="status">
                        <p>{mensaje}</p>
                        <button
                            type="button"
                            onClick={() => navigate('/products')}
                        >
                            Ver productos
                        </button>
                    </div>
                )}

                <div className="new-product-actions">
                    <Link to="/products" className="new-product-cancel">
                        Cancelar
                    </Link>

                    <button
                        type="submit"
                        className="new-product-submit"
                        disabled={guardando}
                    >
                        {guardando ? 'Guardando...' : 'Crear producto'}
                    </button>
                </div>
            </form>
        </section>
    );
}

export default NewProduct;