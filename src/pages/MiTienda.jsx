
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Tienda } from '@/api/entities';
import { Producto } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LogOut, Upload, Plus, Trash2, RefreshCw, Save } from 'lucide-react';
import { useToast, Toaster } from "@/components/ui/use-toast";
import { UploadFile, ExtractDataFromUploadedFile } from '@/api/integrations';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createPageUrl } from '@/utils';
import HorarioEditor from '@/components/shared/HorarioEditor';

export default function MiTiendaPage() {
    // State variables
    const [user, setUser] = useState(null);
    const [tienda, setTienda] = useState(null);
    const [productos, setProductos] = useState([]);
    const [loadingPage, setLoadingPage] = useState(true); // For initial page load
    const [loadingProducts, setLoadingProducts] = useState(false); // For product operations
    const [error, setError] = useState('');
    const [newProduct, setNewProduct] = useState({ nombre: '', categoria: '', precio: '' });

    const { toast } = useToast();

    // Data fetching on component mount
    const loadData = useCallback(async () => {
        setLoadingPage(true);
        setError('');
        try {
            const currentUser = await User.me();
            if (!currentUser) {
                // If no user, redirect to login/index
                window.location.href = createPageUrl('Index');
                return;
            }
            setUser(currentUser);

            const userTiendas = await Tienda.filter({ created_by: currentUser.email });
            if (userTiendas.length === 0) {
                setError('No tienes una tienda asignada.');
                setLoadingPage(false);
                return;
            }
            const myTienda = {
                ...userTiendas[0],
                socials: userTiendas[0].socials || {},
                exchangeRates: userTiendas[0].exchangeRates || {},
                horario: userTiendas[0].horario || {}, // Initialize as object for HorarioEditor, or '' if string
            };
            setTienda(myTienda);

            // Fetch products
            const tiendaProductos = await Producto.filter({ tienda_id: myTienda.id }, '-updated_at');
            setProductos(tiendaProductos);

        } catch (e) {
            console.error("Failed to load MiTiendaPage data:", e);
            setError('Error al cargar la información de tu tienda. Por favor, intenta de nuevo.');
            // window.location.href = createPageUrl('Index'); // Redirect on error
        } finally {
            setLoadingPage(false);
        }
    }, []); // Removed toast from dependency array, as it's stable

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Handler for Tienda data changes
    const handleTiendaChange = (e) => {
        let name;
        let value;

        if (e && e.target && e.target.name) { // It's a synthetic event
            name = e.target.name;
            value = e.target.value;
        } else if (typeof e === 'string' && arguments.length === 2) { // Custom component passing (name, value)
            name = e;
            value = arguments[1];
        } else {
            console.warn("Unexpected input to handleTiendaChange:", e);
            return;
        }

        setTienda(prev => {
            if (!prev) return prev; // Should not happen if page is correctly loaded

            const newState = { ...prev };

            if (name.startsWith('socials.')) {
                const socialKey = name.split('.')[1];
                newState.socials = { ...newState.socials, [socialKey]: value };
            } else if (name.startsWith('exchangeRates.')) {
                const rateKey = name.split('.')[1];
                newState.exchangeRates = { ...newState.exchangeRates, [rateKey]: parseFloat(value) || 0 };
            } else if (name === 'latitud' || name === 'longitud') {
                newState[name] = value !== '' ? parseFloat(value) : null;
            } else {
                newState[name] = value;
            }
            return newState;
        });
    };

    // Handler to save Tienda information
    const handleSaveTienda = async () => {
        if (!tienda) {
            toast({ title: "Error", description: "No hay información de tienda para guardar.", variant: "destructive" });
            return;
        }
        try {
            // Ensure fields are clean before sending
            const tiendaToSave = {
                nombre: tienda.nombre || '',
                categoria: tienda.categoria || '',
                zona: tienda.zona || '',
                logo_url: tienda.logo_url || '',
                telefono: tienda.telefono || '',
                whatsapp: tienda.whatsapp || '',
                email: tienda.email || '',
                direccion: tienda.direccion || '',
                ciudad: tienda.ciudad || '', // New field
                referencia: tienda.referencia || '', // New field
                latitud: tienda.latitud,
                longitud: tienda.longitud,
                horario: tienda.horario, // Could be an object now, HorarioEditor should ensure it's valid
                about: tienda.about || '',
                socials: tienda.socials || {},
                exchangeRates: tienda.exchangeRates || {},
            };

            await Tienda.update(tienda.id, tiendaToSave);
            toast({ title: "Éxito", description: "Información de la tienda actualizada." });
        } catch (e) {
            console.error("Error saving tienda:", e);
            toast({ title: "Error", description: `Error al actualizar la tienda: ${e.message || 'Error desconocido'}`, variant: "destructive" });
        }
    };

    // Product Management Functions
    const fetchProductos = useCallback(async () => {
        if (!tienda?.id) return;
        setLoadingProducts(true);
        try {
            const data = await Producto.filter({ tienda_id: tienda.id }, '-updated_at');
            setProductos(data);
        } catch (e) {
            console.error("Error fetching products:", e);
            toast({ title: "Error", description: "Error al cargar productos.", variant: "destructive" });
        } finally {
            setLoadingProducts(false);
        }
    }, [tienda?.id, toast]);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        if (!newProduct.nombre || !newProduct.precio) {
            return toast({ title: "Error", description: "Nombre y precio del producto son obligatorios.", variant: "destructive" });
        }
        setLoadingProducts(true);
        try {
            await Producto.create({
                ...newProduct,
                tienda_id: tienda.id,
                precio: parseFloat(newProduct.precio),
                updated_at: new Date().toISOString()
            });
            setNewProduct({ nombre: '', categoria: '', precio: '' });
            await fetchProductos();
            toast({ title: "Éxito", description: "Producto añadido." });
        } catch (e) {
            console.error("Error adding product:", e);
            toast({ title: "Error", description: `Error al añadir producto: ${e.message || 'Error desconocido'}`, variant: "destructive" });
        } finally {
            setLoadingProducts(false);
        }
    };

    const handleDeleteProduct = async (id) => {
        setLoadingProducts(true);
        try {
            await Producto.delete(id);
            await fetchProductos();
            toast({ title: "Éxito", description: "Producto eliminado." });
        } catch (e) {
            console.error("Error deleting product:", e);
            toast({ title: "Error", description: `Error al eliminar producto: ${e.message || 'Error desconocido'}`, variant: "destructive" });
        } finally {
            setLoadingProducts(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setLoadingProducts(true);
        try {
            const { file_url } = await UploadFile({ file });
            const result = await ExtractDataFromUploadedFile({ file_url, json_schema: { type: 'array', items: { type: 'object', properties: { nombre: { type: 'string' }, categoria: { type: 'string' }, precio: { type: 'number' } }, required: ['nombre', 'precio'] } } });
            if (result.status !== 'success' || !Array.isArray(result.output)) {
                throw new Error(result.details || 'Error al extraer datos del archivo.');
            }
            const productsToCreate = result.output.map(p => ({
                ...p,
                tienda_id: tienda.id,
                precio: parseFloat(p.precio), // Ensure price is float from imported data
                updated_at: new Date().toISOString()
            }));
            await Producto.bulkCreate(productsToCreate);
            await fetchProductos();
            toast({ title: "Éxito", description: `${productsToCreate.length} productos importados.` });
        } catch (error) {
            console.error("Error importing products:", error);
            toast({ title: "Error de Importación", description: error.message, variant: "destructive" });
        } finally {
            setLoadingProducts(false);
            e.target.value = null; // Clear file input
        }
    };

    const handleLogout = async () => {
        await User.logout();
        window.location.href = createPageUrl('Index');
    };

    if (loadingPage) {
        return <div className="flex items-center justify-center h-screen"><RefreshCw className="h-8 w-8 animate-spin" /></div>;
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50">
                <Card className="text-center p-8 max-w-md mx-auto">
                    <CardTitle className="text-xl font-bold mb-4">Error</CardTitle>
                    <CardContent>
                        <p className="text-gray-700 mb-4">{error}</p>
                        <Button onClick={() => window.location.href = createPageUrl('Index')}>Ir al inicio</Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!tienda) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50">
                <Card className="text-center p-8 max-w-md mx-auto">
                    <CardTitle className="text-xl font-bold mb-4">No se encontró la tienda</CardTitle>
                    <CardContent>
                        <p className="text-gray-700 mb-4">Tu cuenta de usuario ha sido creada, pero aún no tienes una tienda vinculada.</p>
                        <p className="text-gray-700 mb-4">Por favor, contacta con el administrador para que te asigne una tienda.</p>
                        <Button onClick={handleLogout}>Cerrar Sesión</Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <>
            <Toaster />
            <div className="min-h-screen bg-slate-50">
                <header className="bg-white border-b sticky top-0 z-10">
                    <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                        <h1 className="text-xl font-bold text-slate-800">Panel de Mi Tienda</h1>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-slate-600 hidden sm:inline">Hola, {user?.full_name}</span>
                            <Button variant="ghost" size="sm" onClick={handleLogout} className="flex items-center gap-2"><LogOut className="h-4 w-4" /> Salir</Button>
                        </div>
                    </div>
                </header>
                <main className="container mx-auto px-4 py-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Columna de Información de la Tienda */}
                        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-2xl font-semibold mb-4">Editar Información de la Tienda</h2>
                            <div className="space-y-4">
                                <Input name="nombre" placeholder="Nombre de la tienda" value={tienda.nombre || ''} onChange={handleTiendaChange} />
                                <Input name="categoria" placeholder="Categoría" value={tienda.categoria || ''} onChange={handleTiendaChange} />
                                <Input name="zona" placeholder="Zona" value={tienda.zona || ''} onChange={handleTiendaChange} />
                                <Input name="logo_url" placeholder="URL del Logo" value={tienda.logo_url || ''} onChange={handleTiendaChange} />
                                <Input name="telefono" placeholder="Teléfono" value={tienda.telefono || ''} onChange={handleTiendaChange} />
                                <Input name="whatsapp" placeholder="WhatsApp" value={tienda.whatsapp || ''} onChange={handleTiendaChange} />
                                <Input name="email" type="email" placeholder="Email" value={tienda.email || ''} onChange={handleTiendaChange} />
                                <Textarea name="direccion" placeholder="Dirección" value={tienda.direccion || ''} onChange={handleTiendaChange} />
                                <Input name="ciudad" placeholder="Ciudad" value={tienda.ciudad || ''} onChange={handleTiendaChange} />
                                <Textarea name="referencia" placeholder="Referencia de dirección" value={tienda.referencia || ''} onChange={handleTiendaChange} />

                                <div className="grid grid-cols-2 gap-2">
                                    <Input name="latitud" type="number" step="any" placeholder="Latitud" value={tienda.latitud || ''} onChange={handleTiendaChange} />
                                    <Input name="longitud" type="number" step="any" placeholder="Longitud" value={tienda.longitud || ''} onChange={handleTiendaChange} />
                                </div>
                                <Textarea name="about" placeholder="Sobre tu tienda..." value={tienda.about || ''} onChange={handleTiendaChange} />

                                <HorarioEditor name="horario" value={tienda.horario} onChange={handleTiendaChange} />

                                <h3 className="text-lg font-medium pt-4 border-t">Redes Sociales</h3>
                                <Input name="socials.fb" placeholder="Facebook URL" value={tienda.socials?.fb || ''} onChange={handleTiendaChange} />
                                <Input name="socials.ig" placeholder="Instagram URL" value={tienda.socials?.ig || ''} onChange={handleTiendaChange} />

                                <h3 className="text-lg font-medium pt-4 border-t">Tipos de Cambio (cuánto vale 1 PYG en otra moneda)</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    <Input name="exchangeRates.ARS" type="number" step="any" placeholder="ARS por 1 PYG" value={tienda.exchangeRates?.ARS || ''} onChange={handleTiendaChange} />
                                    <Input name="exchangeRates.USD" type="number" step="any" placeholder="USD por 1 PYG" value={tienda.exchangeRates?.USD || ''} onChange={handleTiendaChange} />
                                    <Input name="exchangeRates.BRL" type="number" step="any" placeholder="BRL por 1 PYG" value={tienda.exchangeRates?.BRL || ''} onChange={handleTiendaChange} />
                                </div>

                                <Button onClick={handleSaveTienda} className="w-full flex items-center justify-center gap-2">
                                    <Save className="h-4 w-4" />
                                    Guardar Cambios
                                </Button>
                            </div>
                        </div>

                        {/* Columna de Gestión de Productos */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-2xl font-semibold mb-4">Gestionar Lista de Precios</h2>
                            <div className="flex flex-wrap items-center gap-2 pt-2">
                                <Button asChild variant="outline" size="sm">
                                    <label htmlFor="csv-upload" className="cursor-pointer flex items-center gap-2">
                                        <Upload className="h-4 w-4" /> Importar de Archivo
                                        <Input id="csv-upload" type="file" className="hidden" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" onChange={handleFileUpload} />
                                    </label>
                                </Button>
                            </div>

                            <form onSubmit={handleAddProduct} className="flex flex-col md:flex-row gap-2 mb-4 mt-4">
                                <Input placeholder="Nombre producto *" value={newProduct.nombre} onChange={e => setNewProduct({...newProduct, nombre: e.target.value})} />
                                <Input placeholder="Categoría (opcional)" value={newProduct.categoria} onChange={e => setNewProduct({...newProduct, categoria: e.target.value})} />
                                <Input type="number" placeholder="Precio *" value={newProduct.precio} onChange={e => setNewProduct({...newProduct, precio: e.target.value})} />
                                <Button type="submit" className="flex items-center gap-2" disabled={loadingProducts}><Plus className="h-4 w-4" />Añadir</Button>
                            </form>
                            {loadingProducts ? <p>Cargando productos...</p> : (
                                <div className="overflow-x-auto">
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
                                                    <TableCell>{p.nombre}</TableCell>
                                                    <TableCell>{p.categoria || '-'}</TableCell>
                                                    <TableCell>₲{p.precio.toLocaleString('es-PY')}</TableCell>
                                                    <TableCell>{p.updated_at ? new Date(p.updated_at).toLocaleDateString() : new Date(p.created_date).toLocaleDateString()}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="icon" onClick={() => handleDeleteProduct(p.id)} disabled={loadingProducts}>
                                                            <Trash2 className="h-4 w-4 text-red-500" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                            {productos.length === 0 && !loadingProducts && <p className="text-center text-gray-500 py-4">Aún no has cargado productos.</p>}
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
