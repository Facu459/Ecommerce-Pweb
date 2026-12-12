const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Obtener las estadísticas generales
export const obtenerEstadisticas = async (signal) => {
    const respuesta = await fetch(`${API_URL}/stats`, { signal });

    if (!respuesta.ok) {
        throw new Error('No se pudieron obtener las estadísticas');
    }

    return await respuesta.json();
};

// Obtener todos los productos
export const obtenerProductos = async (signal) => {
    const respuesta = await fetch(`${API_URL}/products`, { signal });

    if (!respuesta.ok) {
        throw new Error('No se pudieron obtener los productos');
    }

    return await respuesta.json();
};

// Obtener un producto por ID
export const obtenerProducto = async (id, signal) => {
    const respuesta = await fetch(`${API_URL}/products/${id}`, { signal });

    if (!respuesta.ok) {
        const datos = await respuesta.json();
        throw new Error(datos.error || 'No se pudo obtener el producto');
    }

    return await respuesta.json();
};

// Obtener los encabezados para operaciones protegidas
const obtenerEncabezadosProtegidos = () => {
    const token = sessionStorage.getItem('adminToken');

    if (!token) {
        throw new Error('No hay un token administrativo disponible. Iniciá sesión para continuar.');
    }

    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

// Actualizar un producto
export const actualizarProducto = async (id, datos) => {
    const respuesta = await fetch(`${API_URL}/products/${id}`, {
        method: 'PUT',
        headers: obtenerEncabezadosProtegidos(),
        body: JSON.stringify(datos)
    });

    if (!respuesta.ok) {
        const datosError = await respuesta.json();
        throw new Error(datosError.error || 'No se pudo actualizar el producto');
    }

    return await respuesta.json();
};

// Eliminar un producto
export const eliminarProducto = async (id) => {
    const respuesta = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: obtenerEncabezadosProtegidos()
    });

    if (!respuesta.ok) {
        const datosError = await respuesta.json();
        throw new Error(datosError.error || 'No se pudo eliminar el producto');
    }
};

// Crear un producto
export const crearProducto = async (datos) => {
    const respuesta = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: obtenerEncabezadosProtegidos(),
        body: JSON.stringify(datos)
    });

    let datosRespuesta = null;

    try {
        datosRespuesta = await respuesta.json();
    } catch {
        // La respuesta puede no contener un cuerpo JSON.
    }

    if (!respuesta.ok) {
        throw new Error(
            datosRespuesta?.error || 'No se pudo crear el producto'
        );
    }

    return datosRespuesta;
};