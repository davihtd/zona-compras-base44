import React, { useState, useEffect, useCallback } from 'react';
import { Tienda } from '@/api/entities';
import { Producto } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UploadFile, ExtractDataFromUploadedFile } from '@/api/integrations';
import { Download, RefreshCw } from 'lucide-react';

export default function AdminProductosPage() {
    const [tiendas, setTiendas] = useState([]);
    const [selectedTiendaId, setSelectedTiendaId] = useState('');
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [newProduct, setNewProduct] = useState({ nombre: '', categoria: '', precio: '' });
    const [creatingTestData, setCreatingTestData] = useState(false);

    useEffect(() => {
        const fetchTiendas = async () => {
            const data = await Tienda.list('nombre', 500);
            setTiendas(data);
        };
        fetchTiendas();
    }, []);

    const fetchProductos = useCallback(async () => {
        if (!selectedTiendaId) {
            setProductos([]);
            return;
        }
        setLoading(true);
        try {
            const data = await Producto.filter({ tienda_id: selectedTiendaId }, '-updated_at');
            setProductos(data);
        } catch (error) {
            console.error('Error cargando productos:', error);
        } finally {
            setLoading(false);
        }
    }, [selectedTiendaId]);

    useEffect(() => {
        fetchProductos();
    }, [fetchProductos]);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        if (!newProduct.nombre || !newProduct.precio) {
            alert('Nombre y precio son obligatorios');
            return;
        }
        try {
            await Producto.create({ 
                ...newProduct, 
                tienda_id: selectedTiendaId, 
                precio: parseFloat(newProduct.precio),
                updated_at: new Date().toISOString()
            });
            setNewProduct({ nombre: '', categoria: '', precio: '' });
            fetchProductos();
        } catch(error) {
            alert('Error al crear el producto.');
        }
    };

    const handleDeleteProduct = async (id) => {
        if (window.confirm("¿Seguro que quieres eliminar este producto?")) {
            await Producto.delete(id);
            fetchProductos();
        }
    };
    
    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!selectedTiendaId) {
            alert("Por favor, seleccione una tienda primero.");
            e.target.value = null;
            return;
        }
        
        setLoading(true);
        try {
            const { file_url } = await UploadFile({ file });

            const productSchema = {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        nombre: { type: 'string' },
                        categoria: { type: 'string' },
                        precio: { type: 'number' },
                    },
                    required: ['nombre', 'precio'],
                },
            };
            
            const result = await ExtractDataFromUploadedFile({ file_url, json_schema: productSchema });

            if (result.status === 'success' && Array.isArray(result.output)) {
                const productsToCreate = result.output.map(p => ({
                    ...p,
                    tienda_id: selectedTiendaId,
                    updated_at: new Date().toISOString(),
                }));
                
                await Producto.bulkCreate(productsToCreate);
                alert(`${productsToCreate.length} productos importados exitosamente.`);
                fetchProductos();
            } else {
                throw new Error(result.details || 'No se pudo extraer datos del archivo. Revise el formato del CSV/Excel.');
            }
        } catch (error) {
            console.error("Error en la importación:", error);
            alert(`Error en la importación: ${error.message}`);
        } finally {
            setLoading(false);
            e.target.value = null;
        }
    };
    
    const handleExportCSV = () => {
        if (productos.length === 0) {
            alert('No hay productos para exportar.');
            return;
        }
        let csvContent = "data:text/csv;charset=utf-8,ID,Nombre,Categoría,Precio\n";
        productos.forEach(p => {
            const row = [p.id, `"${p.nombre}"`, `"${p.categoria || ''}"`, p.precio].join(',');
            csvContent += row + "\n";
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `productos_tienda_${selectedTiendaId}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const createTestDataForSelectedStore = async () => {
        if (!selectedTiendaId) {
            alert('Por favor selecciona una tienda primero');
            return;
        }
        
        const selectedTienda = tiendas.find(t => t.id === selectedTiendaId);
        if (!selectedTienda) return;

        setCreatingTestData(true);

        try {
            let testProducts = [];
            
            if (selectedTienda.categoria === 'Moda') {
                // Productos de Casa López - Moda
                testProducts = [
                    { nombre: "Camisa de Lino Hombre", categoria: "Ropa Masculina", precio: 225000 },
                    { nombre: "Jean Skinny Mujer", categoria: "Ropa Femenina", precio: 195000 },
                    { nombre: "Vestido Floral de Verano", categoria: "Ropa Femenina", precio: 280000 },
                    { nombre: "Pantalón Chino Hombre", categoria: "Ropa Masculina", precio: 180000 },
                    { nombre: "Blusa de Seda", categoria: "Ropa Femenina", precio: 150000 },
                    { nombre: "Zapatos de Cuero Formales", categoria: "Calzado", precio: 450000 },
                    { nombre: "Saco de Tweed", categoria: "Abrigos", precio: 550000 },
                    { nombre: "Falda Plisada", categoria: "Ropa Femenina", precio: 175000 },
                    { nombre: "Bermuda Cargo", categoria: "Ropa Masculina", precio: 130000 },
                    { nombre: "Sandalias de Cuero Mujer", categoria: "Calzado", precio: 210000 },
                    { nombre: "Remera Básica Algodón", categoria: "Ropa Masculina", precio: 85000 },
                    { nombre: "Top de Lino", categoria: "Ropa Femenina", precio: 95000 },
                    { nombre: "Cinturón de Cuero Reversible", categoria: "Accesorios", precio: 120000 },
                    { nombre: "Bufanda de Lana", categoria: "Accesorios", precio: 110000 },
                    { nombre: "Sweater Escote V", categoria: "Ropa Femenina", precio: 240000 },
                    { nombre: "Medias x3 Pack", categoria: "Accesorios", precio: 60000 },
                    { nombre: "Campera de Jean", categoria: "Abrigos", precio: 320000 },
                    { nombre: "Pantalón Jogger", categoria: "Ropa Femenina", precio: 165000 },
                    { nombre: "Camisa a Cuadros", categoria: "Ropa Masculina", precio: 190000 },
                    { nombre: "Botas de Lluvia", categoria: "Calzado", precio: 250000 },
                    { nombre: "Mochila Urbana", categoria: "Accesorios", precio: 280000 },
                    { nombre: "Body de Encaje", categoria: "Ropa Interior", precio: 140000 },
                    { nombre: "Sombrero de Paja", categoria: "Accesorios", precio: 90000 },
                    { nombre: "Short de Jean Mujer", categoria: "Ropa Femenina", precio: 145000 },
                    { nombre: "Traje de Baño Enterizo", categoria: "Trajes de Baño", precio: 220000 },
                    { nombre: "Lentes de Sol Aviador", categoria: "Accesorios", precio: 180000 },
                    { nombre: "Pijama de Algodón", categoria: "Ropa de Dormir", precio: 160000 },
                    { nombre: "Chomba Piqué", categoria: "Ropa Masculina", precio: 155000 },
                    { nombre: "Kimono Estampado", categoria: "Ropa Femenina", precio: 190000 },
                    { nombre: "Zapatillas Urbanas", categoria: "Calzado", precio: 380000 },
                    { nombre: "Boxer de Microfibra x2", categoria: "Ropa Interior", precio: 95000 },
                    { nombre: "Billetera de Cuero Hombre", categoria: "Accesorios", precio: 150000 },
                    { nombre: "Pañuelo de Seda Estampado", categoria: "Accesorios", precio: 85000 },
                    { nombre: "Camisa de Jean", categoria: "Ropa Masculina", precio: 230000 },
                    { nombre: "Pollera de Tubo", categoria: "Ropa Femenina", precio: 160000 },
                    { nombre: "Corbata Slim", categoria: "Accesorios", precio: 110000 },
                    { nombre: "Top Deportivo Alto Impacto", categoria: "Ropa Deportiva", precio: 130000 },
                    { nombre: "Calza Deportiva", categoria: "Ropa Deportiva", precio: 150000 },
                    { nombre: "Pilot de Lluvia", categoria: "Abrigos", precio: 290000 },
                    { nombre: "Mocasines de Cuero", categoria: "Calzado", precio: 350000 },
                    { nombre: "Cartera de Cuero Grande", categoria: "Accesorios", precio: 480000 },
                    { nombre: "Tapado de Paño", categoria: "Abrigos", precio: 650000 },
                    { nombre: "Vestido de Noche Largo", categoria: "Ropa Femenina", precio: 750000 },
                    { nombre: "Ambo de Lino", categoria: "Trajes", precio: 950000 },
                    { nombre: "Enterizo de Fiesta", categoria: "Ropa Femenina", precio: 450000 },
                    { nombre: "Guantes de Cuero", categoria: "Accesorios", precio: 180000 }
                ];
            } else if (selectedTienda.categoria === 'Electrónicos') {
                // Productos de TecnoMax - Electrónicos
                testProducts = [
                    { nombre: "iPhone 15 Pro 256GB", categoria: "Celulares", precio: 9850000 },
                    { nombre: "Smart TV Samsung 55' 4K", categoria: "Televisores", precio: 4500000 },
                    { nombre: "Auriculares Sony WH-1000XM5", categoria: "Audio", precio: 2100000 },
                    { nombre: "Notebook Dell Inspiron 15", categoria: "Computadoras", precio: 5200000 },
                    { nombre: "Mouse Logitech MX Master 3S", categoria: "Periféricos", precio: 650000 },
                    { nombre: "Teclado Mecánico Keychron K2", categoria: "Periféricos", precio: 750000 },
                    { nombre: "Monitor Gamer LG 27' 144Hz", categoria: "Monitores", precio: 2900000 },
                    { nombre: "Parlante Bluetooth JBL Flip 6", categoria: "Audio", precio: 850000 },
                    { nombre: "Cargador Rápido Anker 65W", categoria: "Accesorios", precio: 350000 },
                    { nombre: "Router WiFi 6 TP-Link Archer", categoria: "Redes", precio: 680000 },
                    { nombre: "Impresora Epson EcoTank L3250", categoria: "Impresoras", precio: 1600000 },
                    { nombre: "Webcam Logitech C920", categoria: "Periféricos", precio: 550000 },
                    { nombre: "Power Bank 20000mAh", categoria: "Accesorios", precio: 280000 },
                    { nombre: "Tablet Samsung Galaxy Tab S8", categoria: "Tablets", precio: 4900000 },
                    { nombre: "Micrófono Blue Yeti", categoria: "Audio", precio: 950000 },
                    { nombre: "Disco Externo SSD 1TB", categoria: "Almacenamiento", precio: 750000 },
                    { nombre: "Smartwatch Amazfit GTR 4", categoria: "Wearables", precio: 1300000 },
                    { nombre: "Silla Gamer Cougar", categoria: "Muebles", precio: 1800000 },
                    { nombre: "Proyector Portátil Full HD", categoria: "Proyectores", precio: 2200000 },
                    { nombre: "Memoria RAM 16GB DDR4", categoria: "Componentes PC", precio: 450000 },
                    { nombre: "Placa de Video RTX 4060", categoria: "Componentes PC", precio: 3500000 },
                    { nombre: "Gabinete PC ATX Vidrio Templado", categoria: "Componentes PC", precio: 600000 },
                    { nombre: "Fuente de Poder 750W 80+ Gold", categoria: "Componentes PC", precio: 850000 },
                    { nombre: "Cooler CPU Líquido 240mm", categoria: "Componentes PC", precio: 950000 },
                    { nombre: "Nintendo Switch OLED", categoria: "Consolas", precio: 3200000 },
                    { nombre: "PlayStation 5 Slim", categoria: "Consolas", precio: 5500000 },
                    { nombre: "Joystick PS5 DualSense", categoria: "Accesorios Consolas", precio: 650000 },
                    { nombre: "Juego PS5: Spider-Man 2", categoria: "Videojuegos", precio: 450000 },
                    { nombre: "Kit de Limpieza para Pantallas", categoria: "Accesorios", precio: 75000 },
                    { nombre: "Soporte de Notebook Ergonómico", categoria: "Accesorios", precio: 180000 },
                    { nombre: "Candado para Notebook", categoria: "Seguridad", precio: 120000 },
                    { nombre: "Funda para Tablet 10 pulgadas", categoria: "Accesorios", precio: 150000 },
                    { nombre: "Lector de Tarjetas USB-C", categoria: "Accesorios", precio: 110000 },
                    { nombre: "Hub USB-C 7 en 1", categoria: "Accesorios", precio: 320000 },
                    { nombre: "Lápiz Óptico para Tablet", categoria: "Accesorios", precio: 250000 },
                    { nombre: "Repetidor WiFi Mesh", categoria: "Redes", precio: 450000 },
                    { nombre: "Cámara de Seguridad WiFi", categoria: "Seguridad", precio: 380000 },
                    { nombre: "Pendrive 128GB USB 3.2", categoria: "Almacenamiento", precio: 180000 },
                    { nombre: "Tarjeta MicroSD 256GB", categoria: "Almacenamiento", precio: 220000 },
                    { nombre: "Estabilizador de Tensión", categoria: "Accesorios", precio: 190000 },
                    { nombre: "Luz de Anillo LED para Selfies", categoria: "Accesorios", precio: 150000 },
                    { nombre: "Mochila para Notebook Antirrobo", categoria: "Accesorios", precio: 450000 },
                    { nombre: "Auriculares In-Ear con Cable", categoria: "Audio", precio: 90000 },
                    { nombre: "Base Refrigerante para Notebook", categoria: "Accesorios", precio: 220000 }
                ];
            } else {
                alert('Esta tienda no tiene productos de ejemplo definidos');
                return;
            }

            const productsToCreate = testProducts.map((product, index) => ({
                ...product,
                tienda_id: selectedTiendaId,
                updated_at: new Date(Date.now() - (index * 60000)).toISOString() // Espaciados por minutos
            }));

            await Producto.bulkCreate(productsToCreate);
            alert(`${productsToCreate.length} productos de ejemplo creados exitosamente!`);
            fetchProductos();

        } catch (error) {
            console.error('Error creando productos de ejemplo:', error);
            alert('Error al crear productos de ejemplo: ' + error.message);
        } finally {
            setCreatingTestData(false);
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Gestionar Productos por Tienda</h1>
            <div className="mb-4 flex flex-wrap items-center gap-4">
                <select 
                    value={selectedTiendaId} 
                    onChange={(e) => setSelectedTiendaId(e.target.value)} 
                    className="p-2 border rounded-md shadow-sm focus:border-brand-blue focus:ring-brand-blue"
                >
                    <option value="">-- Seleccione una Tienda --</option>
                    {tiendas.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                </select>
                {selectedTiendaId && (
                    <>
                        <Button asChild variant="outline">
                            <label htmlFor="csv-upload" className="cursor-pointer">
                                Importar desde Archivo
                                <Input id="csv-upload" type="file" className="hidden" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" onChange={handleFileUpload} />
                            </label>
                        </Button>
                        <Button variant="outline" onClick={handleExportCSV}>
                            <Download className="h-4 w-4 mr-2"/>
                            Exportar a CSV
                        </Button>
                        <Button 
                            variant="secondary" 
                            onClick={createTestDataForSelectedStore}
                            disabled={creatingTestData}
                        >
                            <RefreshCw className={`h-4 w-4 mr-2 ${creatingTestData ? 'animate-spin' : ''}`}/>
                            {creatingTestData ? 'Creando...' : 'Crear Productos de Ejemplo'}
                        </Button>
                    </>
                )}
            </div>
            
            {selectedTiendaId && (
                <div>
                    <form onSubmit={handleAddProduct} className="flex gap-2 mb-4 items-center">
                        <Input placeholder="Nombre producto *" value={newProduct.nombre} onChange={e => setNewProduct({...newProduct, nombre: e.target.value})} />
                        <Input placeholder="Categoría (opcional)" value={newProduct.categoria} onChange={e => setNewProduct({...newProduct, categoria: e.target.value})} />
                        <Input type="number" placeholder="Precio *" value={newProduct.precio} onChange={e => setNewProduct({...newProduct, precio: e.target.value})} />
                        <Button type="submit">Añadir Producto</Button>
                    </form>

                    {loading ? <p>Cargando productos...</p> : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Categoría</TableHead>
                                    <TableHead>Precio</TableHead>
                                    <TableHead>Últ. Act.</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {productos.map(p => (
                                    <TableRow key={p.id}>
                                        <TableCell className="font-medium">{p.nombre}</TableCell>
                                        <TableCell>{p.categoria || '-'}</TableCell>
                                        <TableCell>₲{p.precio.toLocaleString('es-PY')}</TableCell>
                                        <TableCell>{p.updated_at ? new Date(p.updated_at).toLocaleDateString() : new Date(p.created_date).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="destructive" size="sm" onClick={() => handleDeleteProduct(p.id)}>Eliminar</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                    {productos.length === 0 && !loading && <p className="text-center text-gray-500 py-4">Esta tienda no tiene productos cargados.</p>}
                </div>
            )}
        </div>
    );
}