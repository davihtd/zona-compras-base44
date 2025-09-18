
import React, { useState, useEffect } from 'react';
import { Tienda } from '@/api/entities';
import { Categoria } from '@/api/entities';
import { Zona } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import HorarioEditor from '@/components/shared/HorarioEditor'; // New import
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";

export default function AdminTiendasPage() {
    const [tiendas, setTiendas] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [zonas, setZonas] = useState([]);
    const [currentTienda, setCurrentTienda] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const fetchTiendas = async () => {
        const data = await Tienda.list('-created_date', 500);
        setTiendas(data);
    };

    const fetchCategorias = async () => {
        const data = await Categoria.list('nombre');
        setCategorias(data);
    };

    const fetchZonas = async () => {
        const data = await Zona.list('nombre');
        setZonas(data);
    };

    useEffect(() => {
        fetchTiendas();
        fetchCategorias();
        fetchZonas();
    }, []);

    const handleEdit = (tienda) => {
        // Solo incluir los campos editables, no los campos del sistema
        setCurrentTienda({
            ...tienda,
            // Ensure exchangeRates and socials are objects if they are null/undefined
            exchangeRates: tienda.exchangeRates || { ARS: 0, USD: 0, BRL: 0 },
            socials: tienda.socials || { fb: '', ig: '', tt: '' }
        });
        setIsDialogOpen(true);
    };

    const handleCreate = () => {
        setCurrentTienda({
            nombre: '', categoria: '', zona: '', logo_url: '', telefono: '', whatsapp: '', email: '', destacado: false,
            direccion: '', ciudad: 'Encarnación', referencia: '', latitud: null, longitud: null, horario: '', about: '', socials: { fb: '', ig: '', tt: '' },
            exchangeRates: { ARS: 0, USD: 0, BRL: 0 }
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("¿Estás seguro de que quieres eliminar esta tienda? Esta acción no se puede deshacer.")) {
            await Tienda.delete(id);
            fetchTiendas();
        }
    };
    
    const handleSave = async () => {
        if (!currentTienda.nombre || !currentTienda.categoria) {
            alert('Nombre y categoría son obligatorios');
            return;
        }

        // Filtrar solo los campos que queremos actualizar, excluyendo campos del sistema
        const tiendaData = {
            nombre: currentTienda.nombre,
            categoria: currentTienda.categoria,
            zona: currentTienda.zona,
            logo_url: currentTienda.logo_url,
            telefono: currentTienda.telefono,
            whatsapp: currentTienda.whatsapp,
            email: currentTienda.email,
            destacado: currentTienda.destacado,
            direccion: currentTienda.direccion,
            ciudad: currentTienda.ciudad,
            referencia: currentTienda.referencia,
            // Parse latitud and longitud to float or null
            latitud: currentTienda.latitud ? parseFloat(currentTienda.latitud) : null,
            longitud: currentTienda.longitud ? parseFloat(currentTienda.longitud) : null,
            horario: currentTienda.horario,
            about: currentTienda.about,
            socials: currentTienda.socials,
            exchangeRates: currentTienda.exchangeRates
        };

        try {
            if (currentTienda.id) {
                await Tienda.update(currentTienda.id, tiendaData);
            } else {
                await Tienda.create(tiendaData);
            }
            fetchTiendas();
            setIsDialogOpen(false);
            setCurrentTienda(null);
        } catch (error) {
            console.error('Error al guardar tienda:', error);
            alert('Error al guardar la tienda. Por favor, inténtelo de nuevo.');
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name.startsWith('socials.')) {
            const socialKey = name.split('.')[1];
            setCurrentTienda(prev => ({ ...prev, socials: { ...prev.socials, [socialKey]: value } }));
        } else if (name.startsWith('exchangeRates.')) {
            const rateKey = name.split('.')[1];
            setCurrentTienda(prev => ({ ...prev, exchangeRates: { ...prev.exchangeRates, [rateKey]: parseFloat(value) || 0 } }));
        } else {
            setCurrentTienda(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        }
    };

    // Handler specifically for HorarioEditor if it returns just the value
    const handleHorarioChange = (newHorarioValue) => {
        setCurrentTienda(prev => ({ ...prev, horario: newHorarioValue }));
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Gestionar Tiendas</h1>
                <Button onClick={handleCreate}>Crear Tienda</Button>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[625px]">
                    <DialogHeader>
                        <DialogTitle>{currentTienda?.id ? 'Editar' : 'Crear'} Tienda</DialogTitle>
                        <DialogDescription>
                            Completa los detalles de la tienda. Los campos con * son obligatorios.
                        </DialogDescription>
                    </DialogHeader>
                    {currentTienda && (
                        <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
                             <Input name="nombre" placeholder="Nombre *" value={currentTienda.nombre} onChange={handleChange} />
                             <select name="categoria" value={currentTienda.categoria} onChange={handleChange} className="w-full p-2 border-gray-300 rounded-md shadow-sm">
                                <option value="">Seleccionar Categoría *</option>
                                {categorias.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
                            </select>
                            <select name="zona" value={currentTienda.zona} onChange={handleChange} className="w-full p-2 border-gray-300 rounded-md shadow-sm">
                                <option value="">Seleccionar Zona *</option>
                                {zonas.map(z => <option key={z.id} value={z.nombre}>{z.nombre}</option>)}
                            </select>
                            <Input name="logo_url" placeholder="URL del Logo" value={currentTienda.logo_url} onChange={handleChange} />
                            <Input name="direccion" placeholder="Dirección" value={currentTienda.direccion} onChange={handleChange} />
                            {/* New: Latitude and Longitude inputs */}
                            <div className="grid grid-cols-2 gap-2">
                                <Input name="latitud" type="number" step="any" placeholder="Latitud" value={currentTienda.latitud || ''} onChange={handleChange} />
                                <Input name="longitud" type="number" step="any" placeholder="Longitud" value={currentTienda.longitud || ''} onChange={handleChange} />
                            </div>
                            <Input name="ciudad" placeholder="Ciudad" value={currentTienda.ciudad} onChange={handleChange} />
                            <Input name="referencia" placeholder="Referencia" value={currentTienda.referencia} onChange={handleChange} />
                            <Input name="telefono" placeholder="Teléfono de contacto" value={currentTienda.telefono} onChange={handleChange} />
                            <Input name="whatsapp" placeholder="WhatsApp (ej: 595985123456)" value={currentTienda.whatsapp} onChange={handleChange} />
                            <Input name="email" type="email" placeholder="Email de contacto" value={currentTienda.email} onChange={handleChange} />
                            
                            {/* New: HorarioEditor component */}
                            <HorarioEditor name="horario" value={currentTienda.horario} onChange={handleHorarioChange} />
                            
                            <Textarea name="about" placeholder="Descripción de la tienda" value={currentTienda.about} onChange={handleChange} />
                            <Input name="socials.fb" placeholder="URL Facebook" value={currentTienda.socials?.fb || ''} onChange={handleChange} />
                            <Input name="socials.ig" placeholder="URL Instagram" value={currentTienda.socials?.ig || ''} onChange={handleChange} />
                            <Input name="socials.tt" placeholder="URL TikTok" value={currentTienda.socials?.tt || ''} onChange={handleChange} />
                            
                            <div className="mt-4 pt-4 border-t">
                                <h4 className="text-md font-semibold mb-2">Tipos de Cambio (por 1 PYG)</h4>
                                <div className="grid grid-cols-3 gap-2">
                                    <Input name="exchangeRates.ARS" type="number" step="any" placeholder="ARS" value={currentTienda.exchangeRates?.ARS || ''} onChange={handleChange} />
                                    <Input name="exchangeRates.USD" type="number" step="any" placeholder="USD" value={currentTienda.exchangeRates?.USD || ''} onChange={handleChange} />
                                    <Input name="exchangeRates.BRL" type="number" step="any" placeholder="BRL" value={currentTienda.exchangeRates?.BRL || ''} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="flex items-center space-x-2 mt-4">
                                <Checkbox id="destacado" name="destacado" checked={currentTienda.destacado} onCheckedChange={(checked) => setCurrentTienda(prev => ({...prev, destacado: checked}))} />
                                <label htmlFor="destacado" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Marcar como Tienda Destacada
                                </label>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
                        <Button onClick={handleSave}>Guardar Cambios</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nombre</TableHead>
                        <TableHead>Categoría</TableHead>
                        <TableHead>Zona</TableHead>
                        <TableHead>Destacado</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tiendas.map(tienda => (
                        <TableRow key={tienda.id}>
                            <TableCell className="font-medium">{tienda.nombre}</TableCell>
                            <TableCell>{tienda.categoria}</TableCell>
                            <TableCell>{tienda.zona}</TableCell>
                            <TableCell>
                                <Badge variant={tienda.destacado ? 'default' : 'secondary'}>
                                    {tienda.destacado ? 'Sí' : 'No'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="sm" onClick={() => handleEdit(tienda)}>Editar</Button>
                                <Button variant="destructive" size="sm" className="ml-2" onClick={() => handleDelete(tienda.id)}>Eliminar</Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
