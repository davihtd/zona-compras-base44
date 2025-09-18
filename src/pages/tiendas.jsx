
import React, { useEffect, useState } from 'react';
import { Categoria } from '@/api/entities';
import { Tienda } from '@/api/entities';
import { Producto } from '@/api/entities';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';
import { formatPrice } from '@/components/shared/formatting';

export default function TiendasPage() {
    const [allStores, setAllStores] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [filteredStores, setFilteredStores] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [storeMap, setStoreMap] = useState(new Map());
    const [categories, setCategories] = useState([]);
    const [zones, setZones] = useState([]);
    const [filters, setFilters] = useState({ q: '', categoria: '', zona: '', sort: 'nombre-asc' });
    const [loading, setLoading] = useState(true);

    // Initial data loading
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const [storesData, productsData, categoriesData] = await Promise.all([
                    Tienda.list('-created_date', 500),
                    Producto.list('', 10000), // Load a large number of products for searching
                    Categoria.list('nombre')
                ]);
                
                const storeMapData = new Map(storesData.map(s => [s.id, s]));
                const uniqueZones = [...new Set(storesData.map(s => s.zona).filter(Boolean))].sort();

                setAllStores(storesData);
                setAllProducts(productsData);
                setStoreMap(storeMapData);
                setCategories(categoriesData);
                setZones(uniqueZones);
                
                const urlParams = new URLSearchParams(window.location.search);
                setFilters({
                    q: urlParams.get('q') || '',
                    categoria: urlParams.get('categoria') || '',
                    zona: urlParams.get('zona') || '',
                    sort: 'nombre-asc'
                });

            } catch (error) {
                console.error("Error loading data for stores page:", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // Filtering logic - Enfocado solo en productos para búsquedas
    useEffect(() => {
        if (loading) return;

        const query = filters.q.toLowerCase().trim();
        
        // 1. Si hay búsqueda, filtrar productos por nombre
        const matchingProducts = query 
            ? allProducts.filter(p => p.nombre.toLowerCase().includes(query))
            : [];
        setFilteredProducts(matchingProducts);

        // 2. Para tiendas, solo aplicar filtros de categoría y zona (no búsqueda de texto)
        let storesToShow = allStores.filter(store => {
            const categoryMatch = !filters.categoria || store.categoria === filters.categoria;
            const zoneMatch = !filters.zona || store.zona === filters.zona;
            
            // Si hay búsqueda, mostrar solo tiendas que tengan productos coincidentes
            if (query) {
                const storesWithMatchingProducts = new Set(matchingProducts.map(p => p.tienda_id));
                return categoryMatch && zoneMatch && storesWithMatchingProducts.has(store.id);
            }
            
            return categoryMatch && zoneMatch;
        });

        // 3. Sort stores
        const [sortKey, sortOrder] = filters.sort.split('-');
        storesToShow.sort((a, b) => {
            let valA = a[sortKey], valB = b[sortKey];
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();
            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        setFilteredStores(storesToShow);

    }, [filters, allStores, allProducts, loading]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };
    
    if (loading) {
        return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-brand-blue"></div></div>;
    }

    const StoreCard = ({ tienda }) => (
        <Link to={createPageUrl(`tiendaperfil?id=${tienda.id}`)} className="block group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300">
            <div className="h-32 bg-slate-100 flex items-center justify-center p-4">
                <img src={tienda.logo_url || 'https://placehold.org/150x80?text=Logo'} alt={`Logo de ${tienda.nombre}`} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="p-4">
                <h3 className="font-bold text-slate-800 truncate group-hover:text-brand-blue">{tienda.nombre}</h3>
                <p className="text-sm text-slate-500">{tienda.categoria}</p>
                <p className="text-xs text-slate-400 mt-2">{tienda.zona}</p>
            </div>
        </Link>
    );

    const ProductCard = ({ producto }) => {
        const tienda = storeMap.get(producto.tienda_id);
        if (!tienda) return null;

        return (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden transition-all duration-300 flex flex-col p-4">
                <div className="flex-grow">
                    <h3 className="font-bold text-slate-800 text-lg mb-2">{producto.nombre}</h3>
                    <p className="text-sm text-slate-500 mb-1">{producto.categoria || 'Sin categoría'}</p>
                    <p className="text-xs text-slate-600 mb-3">en {tienda.nombre}</p>
                    <p className="text-lg font-semibold text-red-600 mb-4">
                        ₲ {producto.precio.toLocaleString('es-PY')}
                    </p>
                </div>
                <div className="flex justify-between items-center pt-3 border-t bg-slate-50 -mx-4 -mb-4 px-4 py-3">
                    <Link to={createPageUrl(`tiendaperfil?id=${tienda.id}`)} className="text-sm text-blue-600 font-semibold hover:underline">
                        Ver tienda
                    </Link>
                    {tienda.whatsapp && (
                        <a 
                            href={`https://wa.me/${tienda.whatsapp.replace(/\D/g, '')}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-md bg-green-500 px-4 py-2 text-sm font-semibold text-white hover:bg-green-600"
                            aria-label={`Consultar ${producto.nombre} por WhatsApp`}
                        >
                            Consultar
                        </a>
                    )}
                </div>
            </div>
        );
    };

    const hasSearchResults = filters.q && filteredProducts.length > 0;
    const hasStoreResults = filteredStores.length > 0;
    const noResults = !hasSearchResults && !hasStoreResults && (filters.q || filters.categoria || filters.zona);

    return (
        <div className="bg-slate-50 min-h-screen">
            <PublicHeader />
            <main>
                <div className="container py-8 md:py-12">
                    <div className="md:flex md:items-center md:justify-between">
                        <div className="flex-1 min-w-0">
                            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Tiendas y Productos</h1>
                            <p className="mt-1 text-slate-500">Encontrá tu próxima tienda favorita en Encarnación.</p>
                        </div>
                    </div>
                    
                    <form className="mt-6 p-4 bg-white rounded-xl shadow-sm border border-slate-200 grid md:grid-cols-4 gap-4" onSubmit={e => e.preventDefault()}>
                        <div>
                            <label htmlFor="q" className="block text-sm font-medium text-slate-700">Buscar productos</label>
                            <input 
                                type="search" 
                                id="q" 
                                name="q" 
                                placeholder="Ej: 'iPhone 15'" 
                                value={filters.q} 
                                onChange={handleFilterChange} 
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="categoria" className="block text-sm font-medium text-slate-700">Categoría de Tienda</label>
                            <select id="categoria" name="categoria" value={filters.categoria} onChange={handleFilterChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                <option value="">Todas</option>
                                {categories.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="zona" className="block text-sm font-medium text-slate-700">Zona de Tienda</label>
                            <select id="zona" name="zona" value={filters.zona} onChange={handleFilterChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                <option value="">Todas</option>
                                {zones.map(z => <option key={z} value={z}>{z}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="sort" className="block text-sm font-medium text-slate-700">Ordenar por</label>
                            <select id="sort" name="sort" value={filters.sort} onChange={handleFilterChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                <option value="nombre-asc">Nombre (A-Z)</option>
                                <option value="nombre-desc">Nombre (Z-A)</option>
                                <option value="created_date-desc">Más Recientes</option>
                            </select>
                        </div>
                    </form>

                    {hasSearchResults && (
                        <section className="mt-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-6">Productos Encontrados ({filteredProducts.length})</h2>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {filteredProducts.map(p => <ProductCard key={p.id} producto={p} />)}
                            </div>
                        </section>
                    )}

                    {!hasSearchResults && hasStoreResults && (
                        <section className="mt-12">
                            <h2 className="text-2xl font-bold text-slate-900 mb-6">Tiendas Disponibles</h2>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {filteredStores.map(s => <StoreCard key={s.id} tienda={s} />)}
                            </div>
                        </section>
                    )}

                    {noResults && !loading && (
                        <div className="mt-8 text-center bg-white p-12 rounded-lg border border-dashed border-slate-300">
                            <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-slate-900">No se encontraron resultados</h3>
                            <p className="mt-1 text-sm text-slate-500">Probá ajustando los filtros de búsqueda.</p>
                        </div>
                    )}
                </div>
            </main>
            <PublicFooter />
        </div>
    );
}
