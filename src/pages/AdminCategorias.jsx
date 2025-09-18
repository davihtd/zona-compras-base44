import React, { useState, useEffect } from 'react';
import { Categoria } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Pencil, Trash2 } from 'lucide-react';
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

export default function AdminCategoriasPage() {
    const [categorias, setCategorias] = useState([]);
    const [currentCategoria, setCurrentCategoria] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchCategorias = async () => {
        setLoading(true);
        try {
            const data = await Categoria.list('nombre', 500);
            setCategorias(data);
        } catch (error) {
            console.error('Error al cargar categorías:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategorias();
    }, []);

    const handleCreate = () => {
        setCurrentCategoria({ nombre: '' });
        setIsDialogOpen(true);
    };

    const handleEdit = (categoria) => {
        setCurrentCategoria({ ...categoria });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id, nombre) => {
        if (window.confirm(`¿Estás seguro de eliminar la categoría "${nombre}"?`)) {
            try {
                await Categoria.delete(id);
                fetchCategorias();
            } catch (error) {
                console.error('Error al eliminar categoría:', error);
                alert('Error al eliminar la categoría. Puede estar siendo utilizada por tiendas existentes.');
            }
        }
    };

    const handleSave = async () => {
        if (!currentCategoria.nombre.trim()) {
            alert('El nombre de la categoría es obligatorio');
            return;
        }

        try {
            if (currentCategoria.id) {
                await Categoria.update(currentCategoria.id, currentCategoria);
            } else {
                await Categoria.create(currentCategoria);
            }
            fetchCategorias();
            setIsDialogOpen(false);
            setCurrentCategoria(null);
        } catch (error) {
            console.error('Error al guardar categoría:', error);
            alert('Error al guardar la categoría. Verifica que no exista una con el mismo nombre.');
        }
    };

    const filteredCategorias = categorias.filter(cat => 
        cat.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Gestionar Categorías</h1>
                    <p className="text-gray-600">Administra las categorías disponibles para las tiendas</p>
                </div>
                <Button onClick={handleCreate}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nueva Categoría
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Categorías Registradas</CardTitle>
                    <div className="flex items-center space-x-2">
                        <Input 
                            placeholder="Buscar categorías..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="max-w-sm"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p>Cargando categorías...</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Fecha Creación</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCategorias.map(categoria => (
                                    <TableRow key={categoria.id}>
                                        <TableCell className="font-mono text-sm">{categoria.id.slice(0, 8)}...</TableCell>
                                        <TableCell className="font-medium">{categoria.nombre}</TableCell>
                                        <TableCell>{new Date(categoria.created_date).toLocaleDateString('es-PY')}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(categoria)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                onClick={() => handleDelete(categoria.id, categoria.nombre)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {currentCategoria?.id ? 'Editar Categoría' : 'Nueva Categoría'}
                        </DialogTitle>
                        <DialogDescription>
                            {currentCategoria?.id ? 'Modifica los datos de la categoría.' : 'Crea una nueva categoría para las tiendas.'}
                        </DialogDescription>
                    </DialogHeader>
                    {currentCategoria && (
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <label htmlFor="nombre" className="text-right">Nombre *</label>
                                <Input
                                    id="nombre"
                                    value={currentCategoria.nombre}
                                    onChange={(e) => setCurrentCategoria({...currentCategoria, nombre: e.target.value})}
                                    className="col-span-3"
                                    placeholder="Ej: Electrónicos"
                                />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancelar</Button>
                        </DialogClose>
                        <Button onClick={handleSave}>
                            {currentCategoria?.id ? 'Actualizar' : 'Crear'} Categoría
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}