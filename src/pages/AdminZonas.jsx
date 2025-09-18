import React, { useState, useEffect } from 'react';
import { Zona } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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

export default function AdminZonasPage() {
    const [zonas, setZonas] = useState([]);
    const [currentZona, setCurrentZona] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const fetchZonas = async () => {
        const data = await Zona.list('nombre');
        setZonas(data);
    };

    useEffect(() => {
        fetchZonas();
    }, []);

    const handleEdit = (zona) => {
        setCurrentZona({ ...zona });
        setIsDialogOpen(true);
    };

    const handleCreate = () => {
        setCurrentZona({
            nombre: '',
            descripcion: ''
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("¿Estás seguro de que quieres eliminar esta zona?")) {
            await Zona.delete(id);
            fetchZonas();
        }
    };
    
    const handleSave = async () => {
        if (!currentZona.nombre) {
            alert('El nombre de la zona es obligatorio');
            return;
        }

        const zonaData = {
            nombre: currentZona.nombre,
            descripcion: currentZona.descripcion
        };

        try {
            if (currentZona.id) {
                await Zona.update(currentZona.id, zonaData);
            } else {
                await Zona.create(zonaData);
            }
            fetchZonas();
            setIsDialogOpen(false);
            setCurrentZona(null);
        } catch (error) {
            console.error('Error al guardar zona:', error);
            alert('Error al guardar la zona. Por favor, inténtelo de nuevo.');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCurrentZona(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Gestionar Zonas</h1>
                <Button onClick={handleCreate}>Crear Zona</Button>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{currentZona?.id ? 'Editar' : 'Crear'} Zona</DialogTitle>
                        <DialogDescription>
                            Completa la información de la zona.
                        </DialogDescription>
                    </DialogHeader>
                    {currentZona && (
                        <div className="grid gap-4 py-4">
                            <Input 
                                name="nombre" 
                                placeholder="Nombre de la zona *" 
                                value={currentZona.nombre} 
                                onChange={handleChange} 
                            />
                            <Textarea 
                                name="descripcion" 
                                placeholder="Descripción (opcional)" 
                                value={currentZona.descripcion} 
                                onChange={handleChange} 
                            />
                        </div>
                    )}
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancelar</Button>
                        </DialogClose>
                        <Button onClick={handleSave}>Guardar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nombre</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {zonas.map(zona => (
                        <TableRow key={zona.id}>
                            <TableCell className="font-medium">{zona.nombre}</TableCell>
                            <TableCell>{zona.descripcion || '-'}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="sm" onClick={() => handleEdit(zona)}>Editar</Button>
                                <Button variant="destructive" size="sm" className="ml-2" onClick={() => handleDelete(zona.id)}>Eliminar</Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}