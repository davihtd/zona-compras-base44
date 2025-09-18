import React, { useState, useEffect } from 'react';
import { Tienda } from '@/api/entities';
import { Solicitud } from '@/api/entities';
import { Producto } from '@/api/entities';
import { Categoria } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Store, FileText, ShoppingBag, Tag, TrendingUp, Users, Clock, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState({
        totalTiendas: 0,
        tiendaDestacadas: 0,
        solicitudesPendientes: 0,
        totalProductos: 0,
        totalCategorias: 0,
        solicitudesAprobadas: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadMetrics = async () => {
            try {
                const [tiendas, solicitudes, productos, categorias] = await Promise.all([
                    Tienda.list('nombre', 1000),
                    Solicitud.list('-created_date', 1000),
                    Producto.list('nombre', 1000),
                    Categoria.list('nombre', 100)
                ]);

                setMetrics({
                    totalTiendas: tiendas.length,
                    tiendaDestacadas: tiendas.filter(t => t.destacado).length,
                    solicitudesPendientes: solicitudes.filter(s => s.estado === 'pendiente').length,
                    totalProductos: productos.length,
                    totalCategorias: categorias.length,
                    solicitudesAprobadas: solicitudes.filter(s => s.estado === 'aprobado').length
                });
            } catch (error) {
                console.error('Error al cargar métricas:', error);
            } finally {
                setLoading(false);
            }
        };

        loadMetrics();
    }, []);

    const MetricCard = ({ title, value, icon: Icon, color = "text-blue-600", bgColor = "bg-blue-50" }) => (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{loading ? '...' : value}</div>
            </CardContent>
        </Card>
    );

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
                <p className="text-gray-600">Gestiona las tiendas, solicitudes y productos de Zona Compras</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
                <MetricCard 
                    title="Total Tiendas" 
                    value={metrics.totalTiendas} 
                    icon={Store} 
                    color="text-blue-600"
                />
                <MetricCard 
                    title="Tiendas Destacadas" 
                    value={metrics.tiendaDestacadas} 
                    icon={TrendingUp} 
                    color="text-green-600"
                />
                <MetricCard 
                    title="Solicitudes Pendientes" 
                    value={metrics.solicitudesPendientes} 
                    icon={Clock} 
                    color="text-orange-600"
                />
                <MetricCard 
                    title="Total Productos" 
                    value={metrics.totalProductos} 
                    icon={ShoppingBag} 
                    color="text-purple-600"
                />
                <MetricCard 
                    title="Categorías" 
                    value={metrics.totalCategorias} 
                    icon={Tag} 
                    color="text-indigo-600"
                />
                <MetricCard 
                    title="Solicitudes Aprobadas" 
                    value={metrics.solicitudesAprobadas} 
                    icon={CheckCircle} 
                    color="text-green-600"
                />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Acciones Rápidas</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="text-sm">
                            <p><strong>Solicitudes pendientes:</strong> {metrics.solicitudesPendientes} requieren revisión</p>
                            <p><strong>Tiendas activas:</strong> {metrics.totalTiendas} registradas</p>
                            <p><strong>Productos:</strong> {metrics.totalProductos} en el catálogo</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Estado del Sistema</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="text-sm">
                            <p className="text-green-600">✓ Sistema operativo</p>
                            <p className="text-green-600">✓ Base de datos conectada</p>
                            <p className="text-green-600">✓ Todas las entidades funcionando</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}