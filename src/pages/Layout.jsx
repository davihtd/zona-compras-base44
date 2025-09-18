

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User } from '@/api/entities';
import { createPageUrl } from '@/utils';
import { LayoutDashboard, ShoppingBag, Store, FileText, Tag, MapPin, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

function AdminLayout({ children, currentPageName, user }) {
    const handleLogout = async () => {
        await User.logout();
        window.location.href = createPageUrl('Index');
    };

    const navLinks = [
        { name: 'Dashboard', page: 'AdminDashboard', icon: LayoutDashboard },
        { name: 'Solicitudes', page: 'AdminSolicitudes', icon: FileText },
        { name: 'Tiendas', page: 'AdminTiendas', icon: Store },
        { name: 'Productos', page: 'AdminProductos', icon: ShoppingBag },
        { name: 'Categorías', page: 'AdminCategorias', icon: Tag },
        { name: 'Zonas', page: 'AdminZonas', icon: MapPin },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-20">
                <div className="flex items-center justify-between">
                    <Link to={createPageUrl('AdminDashboard')} className="font-bold text-xl text-blue-600">Zona Compras Admin</Link>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600">Hola, <span className="font-medium">{user?.full_name || user?.email}</span></span>
                        <Link to={createPageUrl('Index')} className="text-sm text-blue-600 hover:underline">Ver Sitio</Link>
                        <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="h-4 w-4 mr-2" />Salir</Button>
                    </div>
                </div>
            </header>
            <div className="flex">
                <aside className="w-64 bg-white border-r border-gray-200 h-[calc(100vh-73px)] sticky top-[73px]">
                    <nav className="p-4">
                        <ul className="space-y-1">
                            {navLinks.map(link => (
                                <li key={link.name}>
                                    <Link 
                                        to={createPageUrl(link.page)} 
                                        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                            currentPageName === link.page 
                                                ? 'bg-blue-100 text-blue-700' 
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                    >
                                        <link.icon className="h-5 w-5" />
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </aside>
                <main className="flex-1 p-8 overflow-auto">{children}</main>
            </div>
        </div>
    );
}

export default function Layout({ children, currentPageName }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const isOwnerPage = currentPageName === 'MiTienda';
    const isAdminPage = currentPageName.startsWith('Admin');
    const isPublicPage = !isOwnerPage && !isAdminPage;

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const currentUser = await User.me();
                setUser(currentUser);
            } catch (e) {
                setUser(null);
                 if (isAdminPage || isOwnerPage) {
                    // Corregido: Llamar al flujo de login incorporado en lugar de redirigir a una página custom.
                    User.login();
                }
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [currentPageName, isAdminPage, isOwnerPage]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }
    
    if (isPublicPage) {
        return <>{children}</>;
    }
    
    if (isAdminPage) {
        if (user?.role === 'admin') {
            return <AdminLayout user={user} currentPageName={currentPageName}>{children}</AdminLayout>;
        }
        // Si no es admin, el useEffect ya habrá iniciado el proceso de login. 
        // No se renderiza nada mientras tanto.
        return null;
    }
    
    if (isOwnerPage) {
        if (user) { // Cualquier usuario logueado (admin o user) puede ver su panel.
            return <>{children}</>;
        }
        // Si no está logueado, el useEffect ya inició el login.
        return null;
    }

    return <>{children}</>;
}

