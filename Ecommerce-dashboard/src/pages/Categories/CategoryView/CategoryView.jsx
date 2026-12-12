import { useParams } from 'react-router-dom'
import './CategoryView.css'

function CategoryView() {
    const { id } = useParams()

    return (
        <section>
            <h1>Detalle de categoría</h1>
            <p>Identificador de la categoría: {id}</p>
        </section>
    )
}

export default CategoryView