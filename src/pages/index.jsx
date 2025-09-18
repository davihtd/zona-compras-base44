import Layout from "./Layout.jsx";

import Index from "./Index";

import tiendas from "./tiendas";

import tiendaperfil from "./tiendaperfil";

import quiero-ser-parte from "./quiero-ser-parte";

import AdminSolicitudes from "./AdminSolicitudes";

import AdminTiendas from "./AdminTiendas";

import AdminProductos from "./AdminProductos";

import AdminDashboard from "./AdminDashboard";

import AdminCategorias from "./AdminCategorias";

import MiTienda from "./MiTienda";

import AdminZonas from "./AdminZonas";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Index: Index,
    
    tiendas: tiendas,
    
    tiendaperfil: tiendaperfil,
    
    quiero-ser-parte: quiero-ser-parte,
    
    AdminSolicitudes: AdminSolicitudes,
    
    AdminTiendas: AdminTiendas,
    
    AdminProductos: AdminProductos,
    
    AdminDashboard: AdminDashboard,
    
    AdminCategorias: AdminCategorias,
    
    MiTienda: MiTienda,
    
    AdminZonas: AdminZonas,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Index />} />
                
                
                <Route path="/Index" element={<Index />} />
                
                <Route path="/tiendas" element={<tiendas />} />
                
                <Route path="/tiendaperfil" element={<tiendaperfil />} />
                
                <Route path="/quiero-ser-parte" element={<quiero-ser-parte />} />
                
                <Route path="/AdminSolicitudes" element={<AdminSolicitudes />} />
                
                <Route path="/AdminTiendas" element={<AdminTiendas />} />
                
                <Route path="/AdminProductos" element={<AdminProductos />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/AdminCategorias" element={<AdminCategorias />} />
                
                <Route path="/MiTienda" element={<MiTienda />} />
                
                <Route path="/AdminZonas" element={<AdminZonas />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}