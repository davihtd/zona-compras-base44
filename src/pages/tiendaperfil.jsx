
import React, { useState, useEffect, useMemo } from 'react';
import { Tienda } from '@/api/entities';
import { Producto } from '@/api/entities';
import { User } from '@/api/entities';
import { UploadFile, ExtractDataFromUploadedFile } from '@/api/integrations';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, Upload, ArrowUpDown, ArrowUp, ArrowDown, ExternalLink, MapPin, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import CurrencySelector from '@/components/shared/CurrencySelector';
import { formatPrice } from '@/components/shared/formatting';

import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';

export default function TiendaPerfilPage() {
    const [tienda, setTienda] = useState(null);
    const [productos, setProductos] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'updated_date', direction: 'desc' });
    const [importing, setImporting] = useState(false);
    const [currency, setCurrency] = useState('PYG');
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 50;

    useEffect(() => {
        async function loadData() {
            try {
                setLoading(true);
                const params = new URLSearchParams(window.location.search);
                const tiendaId = params.get('id');

                if (!tiendaId) {
                    setError('No se especificó una tienda.');
                    return;
                }

                const [tiendaData, productosData] = await Promise.all([
                    Tienda.get(tiendaId),
                    Producto.filter({ tienda_id: tiendaId }, '-updated_date')
                ]);

                if (!tiendaData) {
                    setError('La tienda solicitada no se pudo encontrar.');
                    return;
                }

                setTienda(tiendaData);
                setProductos(productosData);

                // Verificar usuario para permisos
                try {
                    const currentUser = await User.me();
                    setUser(currentUser);
                } catch {
                    setUser(null);
                }

            } catch (err) {
                console.error("Error loading store profile:", err);
                setError('Ocurrió un error al cargar la información.');
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    // Filtrar y ordenar productos
    const processedProducts = useMemo(() => {
        let filtered = productos.filter(p =>
            p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (p.categoria || '').toLowerCase().includes(searchTerm.toLowerCase())
        );

        // Ordenar
        if (sortConfig.key) {
            filtered.sort((a, b) => {
                let aVal = a[sortConfig.key];
                let bVal = b[sortConfig.key];

                if (sortConfig.key === 'precio') {
                    aVal = Number(aVal);
                    bVal = Number(bVal);
                }

                if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return filtered;
    }, [productos, searchTerm, sortConfig]);

    // Paginación
    const totalPages = Math.ceil(processedProducts.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const paginatedProducts = processedProducts.slice(startIndex, startIndex + productsPerPage);

    // Verificar permisos (admin o dueño de la tienda)
    const canEdit = user && (user.role === 'admin' || (user.email === tienda?.created_by));

    // Ordenar columnas
    const handleSort = (key) => {
        setSortConfig(prevConfig => ({
            key,
            direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
        }));
        setCurrentPage(1); // Reset to first page when sorting
    };

    // Exportar TXT con formato de catálogo
    const exportTXT = () => {
        if (processedProducts.length === 0) return;
        
        const now = new Date();
        const fechaHora = now.toLocaleDateString('es-PY', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
        }) + ' - ' + now.toLocaleTimeString('es-PY', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        // Crear contenido del catálogo
        const separator = "=".repeat(80);
        let content = `${separator}\n`;
        content += `                          ${tienda.nombre.toUpperCase()}\n`;
        if (tienda.website) {
            content += `                            ${tienda.website}\n`;
        }
        content += `${separator}\n\n`;
        content += `IMPORTANTE: Esta lista de precios es informativa y puede estar sujeta a\n`;
        content += `cambios sin previo aviso. Los precios mostrados están en Guaraníes (₲).\n`;
        content += `Para confirmar disponibilidad y precios actuales, contacte directamente\n`;
        content += `con la tienda.\n\n`;
        content += `${separator}\n`;
        content += `Generado: ${fechaHora}\n`;
        content += `${separator}\n\n`;

        // Agregar productos con formato alineado
        content += `LISTADO DE PRODUCTOS:\n\n`;
        
        processedProducts.forEach((producto, index) => {
            const numero = (index + 1).toString().padStart(3, '0');
            const categoria = producto.categoria ? ` (${producto.categoria})` : '';
            const nombreCompleto = `${producto.nombre}${categoria}`;
            const precio = `₲${producto.precio.toLocaleString('es-PY')}`;
            
            // Calcular puntos necesarios para alinear precio a la derecha (línea de 80 chars)
            const espaciosUsados = numero.length + 6 + nombreCompleto.length + precio.length; // 6 por "......"
            const puntosNecesarios = Math.max(6, 80 - espaciosUsados);
            const puntos = ".".repeat(puntosNecesarios);
            
            content += `${numero}......${nombreCompleto}${puntos}${precio}\n`;
        });

        content += `\n${separator}\n`;
        content += `Total de productos: ${processedProducts.length}\n`;
        content += `${separator}\n`;

        // Crear y descargar archivo
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `catalogo-${tienda.nombre.toLowerCase().replace(/\s+/g, '-')}-${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}.txt`;
        link.click();
    };


    // Importar archivo
    const handleFileImport = async (event) => {
        const file = event.target.files[0];
        if (!file || !canEdit) return;

        setImporting(true);
        try {
            const { file_url } = await UploadFile({ file });
            
            const result = await ExtractDataFromUploadedFile({
                file_url,
                json_schema: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            nombre: { type: 'string' },
                            categoria: { type: 'string' },
                            precio: { type: 'number' }
                        },
                        required: ['nombre', 'precio']
                    }
                }
            });

            if (result.status === 'success' && Array.isArray(result.output)) {
                const productsToCreate = result.output.map(p => ({
                    ...p,
                    tienda_id: tienda.id,
                    updated_date: new Date().toISOString()
                }));

                await Producto.bulkCreate(productsToCreate);
                
                // Recargar productos
                const updatedProducts = await Producto.filter({ tienda_id: tienda.id }, '-updated_date');
                setProductos(updatedProducts);
                
                alert(`${productsToCreate.length} productos importados exitosamente`);
            } else {
                throw new Error(result.details || 'Error al procesar el archivo');
            }
        } catch (error) {
            alert(`Error al importar: ${error.message}`);
        } finally {
            setImporting(false);
            event.target.value = '';
        }
    };

    // Obtener última fecha de actualización
    const lastUpdate = useMemo(() => {
        if (productos.length === 0) return null;
        const dates = productos.map(p => new Date(p.updated_date || p.created_date));
        return new Date(Math.max(...dates));
    }, [productos]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-brand-blue"></div>
            </div>
        );
    }

    if (error) {
        return (
            <>
                <PublicHeader />
                <div className="container text-center py-16">
                    <h1 className="text-2xl font-bold text-red-600">Error</h1>
                    <p className="mt-2 text-slate-500">{error}</p>
                    <Link to={createPageUrl('tiendas')} className="mt-4 inline-block text-brand-blue hover:underline">← Volver a tiendas</Link>
                </div>
                <PublicFooter />
            </>
        );
    }
    
    return (
        <div className="bg-slate-50 text-slate-800 antialiased min-h-screen">
            <PublicHeader />
            <main>
                {/* Breadcrumb */}
                <section className="border-b border-slate-200 bg-white">
                    <div className="container py-3 text-sm">
                        <Link to={createPageUrl('Index')} className="hover:text-brand-blue">Inicio</Link> / 
                        <Link to={createPageUrl('tiendas')} className="hover:text-brand-blue"> Tiendas</Link> / 
                        <span className="font-medium text-slate-900"> {tienda.nombre}</span>
                    </div>
                </section>
                
                {/* Header con portada y logo */}
                <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
                    <div className="container">
                        <div className="flex flex-col lg:flex-row lg:items-end gap-6">
                            {/* Logo de la tienda */}
                            <div className="flex-shrink-0">
                                <div className="w-32 h-32 bg-white rounded-xl p-4 shadow-lg">
                                    <img 
                                        src={tienda.logo_url || 'https://placehold.org/150x150?text=Logo'} 
                                        alt={`Logo de ${tienda.nombre}`} 
                                        className="w-full h-full object-contain" 
                                    />
                                </div>
                            </div>
                            
                            {/* Información principal */}
                            <div className="flex-1">
                                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6">
                                    <div>
                                        <h1 className="text-3xl lg:text-4xl font-bold mb-2">{tienda.nombre}</h1>
                                        <div className="flex flex-wrap gap-2 text-lg">
                                            <span className="bg-white/20 px-3 py-1 rounded-full">{tienda.categoria}</span>
                                            <span className="bg-white/20 px-3 py-1 rounded-full">{tienda.zona}</span>
                                            {tienda.destacado && (
                                                <span className="bg-yellow-500 text-yellow-900 px-3 py-1 rounded-full font-medium">⭐ Destacado</span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {/* Bloque de contacto y enlaces */}
                                    <div className="flex flex-col gap-2 min-w-fit">
                                        {tienda.website && (
                                            <Button asChild variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
                                                <a href={tienda.website} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="h-4 w-4 mr-2" />
                                                    Visitar sitio web
                                                </a>
                                            </Button>
                                        )}
                                        <Button variant="secondary" onClick={exportTXT} disabled={processedProducts.length === 0} className="bg-white text-blue-600 hover:bg-gray-100">
                                            <Download className="h-4 w-4 mr-2" />
                                            Bajar lista de precios
                                        </Button>
                                        {tienda.whatsapp && (
                                            <Button asChild className="bg-green-500 hover:bg-green-600">
                                                <a 
                                                    href={`https://wa.me/${tienda.whatsapp.replace(/\D/g, '')}`}
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                >
                                                    Consultar
                                                </a>
                                            </Button>
                                        )}
                                        <div className="text-sm text-white/80 mt-2">
                                            {tienda.telefono && <div>📞 {tienda.telefono}</div>}
                                            {tienda.email && <div>✉️ {tienda.email}</div>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="container py-8 space-y-8">
                    {/* Información General en Tarjetas */}
                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Descripción */}
                        <div className="bg-white rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                📖 Acerca de nosotros
                            </h3>
                            <p className="text-gray-600">
                                {tienda.about || 'No hay descripción disponible.'}
                            </p>
                        </div>

                        {/* Horarios */}
                        <div className="bg-white rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Horarios
                            </h3>
                            <div className="text-gray-600 whitespace-pre-line">
                                {tienda.horario ? tienda.horario.replace(/;/g, '\n') : 'No hay horario disponible.'}
                            </div>
                        </div>

                        {/* Ubicación */}
                        <div className="bg-white rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <MapPin className="h-5 w-5" />
                                Ubicación
                            </h3>
                            <div className="space-y-2 text-gray-600">
                                <div>{tienda.direccion || 'Dirección no especificada'}</div>
                                <div>{tienda.ciudad || 'Encarnación'}</div>
                                {tienda.referencia && <div className="text-sm">{tienda.referencia}</div>}
                                {(tienda.latitud && tienda.longitud) || tienda.direccion ? (
                                    <Button asChild variant="outline" size="sm" className="mt-3">
                                        <a 
                                            href={
                                                (tienda.latitud && tienda.longitud)
                                                ? `https://www.google.com/maps/search/?api=1&query=${tienda.latitud},${tienda.longitud}`
                                                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${tienda.direccion}, ${tienda.ciudad || 'Encarnación'}`)}`
                                            }
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                        >
                                            <MapPin className="h-4 w-4 mr-2" />
                                            Ver en el mapa
                                        </a>
                                    </Button>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    {/* Lista de Productos */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold">Lista de Productos</h2>
                                    <p className="text-gray-600">{processedProducts.length} producto{processedProducts.length !== 1 ? 's' : ''} disponible{processedProducts.length !== 1 ? 's' : ''}</p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                                    <Input 
                                        type="search" 
                                        placeholder="Buscar productos..." 
                                        value={searchTerm} 
                                        onChange={e => setSearchTerm(e.target.value)} 
                                        className="w-full sm:w-64"
                                    />
                                    <CurrencySelector onCurrencyChange={setCurrency} />
                                    {canEdit && (
                                        <div className="flex gap-2">
                                            <Button asChild variant="outline" size="sm" disabled={importing}>
                                                <label className="cursor-pointer flex items-center gap-2">
                                                    <Upload className="h-4 w-4" />
                                                    {importing ? 'Importando...' : 'Importar'}
                                                    <input 
                                                        type="file" 
                                                        className="hidden" 
                                                        accept=".csv,.xlsx,.xls" 
                                                        onChange={handleFileImport}
                                                    />
                                                </label>
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {lastUpdate && (
                                <p className="text-xs text-gray-500 mt-2">
                                    Última actualización: {lastUpdate.toLocaleDateString('es-PY', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                </p>
                            )}
                        </div>

                        {paginatedProducts.length > 0 ? (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('nombre')}>
                                                    <div className="flex items-center gap-1">
                                                        Producto
                                                        {sortConfig.key === 'nombre' ? (
                                                            sortConfig.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                                        ) : <ArrowUpDown className="h-3 w-3" />}
                                                    </div>
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('categoria')}>
                                                    <div className="flex items-center gap-1">
                                                        Categoría
                                                        {sortConfig.key === 'categoria' ? (
                                                            sortConfig.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                                        ) : <ArrowUpDown className="h-3 w-3" />}
                                                    </div>
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('precio')}>
                                                    <div className="flex items-center gap-1">
                                                        Precio
                                                        {sortConfig.key === 'precio' ? (
                                                            sortConfig.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                                        ) : <ArrowUpDown className="h-3 w-3" />}
                                                    </div>
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('updated_date')}>
                                                    <div className="flex items-center gap-1">
                                                        Actualización
                                                        {sortConfig.key === 'updated_date' ? (
                                                            sortConfig.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                                        ) : <ArrowUpDown className="h-3 w-3" />}
                                                    </div>
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Consultar
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {paginatedProducts.map(producto => {
                                                const whatsappMessage = encodeURIComponent(`Hola, quiero consultar por el producto: ${producto.nombre}`);
                                                return (
                                                    <tr key={producto.id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4">
                                                            <div className="font-medium text-gray-900">{producto.nombre}</div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-600">
                                                            {producto.categoria || '-'}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                                            {formatPrice(producto.precio, currency, tienda.exchangeRates)}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-500">
                                                            {new Date(producto.updated_date || producto.created_date).toLocaleDateString('es-PY')}
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            {tienda.whatsapp && (
                                                                <Button 
                                                                    asChild
                                                                    size="sm" 
                                                                    className="bg-green-500 hover:bg-green-600 text-white"
                                                                >
                                                                    <a 
                                                                        href={`https://wa.me/${tienda.whatsapp.replace(/\D/g, '')}?text=${whatsappMessage}`}
                                                                        target="_blank" 
                                                                        rel="noopener noreferrer"
                                                                        aria-label={`Consultar ${producto.nombre} por WhatsApp`}
                                                                    >
                                                                        Consultar
                                                                    </a>
                                                                </Button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                                
                                {/* Paginación */}
                                {totalPages > 1 && (
                                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                                        <div className="text-sm text-gray-500">
                                            Mostrando {startIndex + 1}-{Math.min(startIndex + productsPerPage, processedProducts.length)} de {processedProducts.length} productos
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                disabled={currentPage === 1}
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                                Anterior
                                            </Button>
                                            <span className="text-sm text-gray-600">
                                                Página {currentPage} de {totalPages}
                                            </span>
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                                disabled={currentPage === totalPages}
                                            >
                                                Siguiente
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12">
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No hay productos disponibles</h3>
                                <p className="text-gray-500">Esta tienda aún no ha cargado su catálogo de productos.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
            <PublicFooter />
        </div>
    );
}
