import { Routes, Route } from 'react-router-dom'
import './App.css'

import DashboardLayout from './components/templates/DashboardLayout'

// Importar páginas
import Home from './pages/Home/Home'
import ProductsList from './pages/Products/ProductsList/ProductsList'
import ProductView from './pages/Products/ProductView/ProductView'
import NewProduct from './pages/Products/NewProduct/NewProduct'
import CategoriesList from './pages/Categories/CategoriesList/CategoriesList'
import CategoryView from './pages/Categories/CategoryView/CategoryView'
import Profile from './pages/Profile/Profile'
import NotFound from './pages/NotFound/NotFound'
import NewCategory from './pages/Categories/NewCategory/NewCategory';

function App() {
    return (
        <DashboardLayout>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />

                <Route path="/products" element={<ProductsList />} />
                <Route path="/products/new" element={<NewProduct />} />
                <Route path="/products/:id" element={<ProductView />} />

                <Route path="/categories" element={<CategoriesList />} />
                <Route path="/categories/new" element={<NewCategory />} />
                <Route path="/categories/:id" element={<CategoryView />} />

                <Route path="/profile" element={<Profile />} />

                <Route path="*" element={<NotFound />} />
            </Routes>
        </DashboardLayout>
    )
}

export default App