
import React, { useState, useEffect } from 'react';
import { Solicitud } from '@/api/entities';
import { Tienda } from '@/api/entities';
import { SendEmail } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, X, Eye, MessageCircle } from 'lucide-react';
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

export default function AdminSolicitudesPage() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pendiente');
    const [searchTerm, setSearchTerm] = useState('');
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectDialog, setShowRejectDialog] = useState(false);
    const [selectedSolicitud, setSelectedSolicitud] = useState(null);

    const fetchSolicitudes = async () => {
        setLoading(true);
        try {
            const data = await Solicitud.list('-created_date', 200);
            setSolicitudes(data);
        } catch (error) {
            console.error('Error al cargar solicitudes:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSolicitudes();
    }, []);

    const handleApprove = async (solicitud) => {
        if (!window.confirm(`¿Aprobar la solicitud de "${solicitud.storeName}" y crear una cuenta de usuario para ${solicitud.email}?`)) return;

        try {
            // 1. Crear la tienda asignando el 'created_by' al email del solicitante
            await Tienda.create({
                nombre: solicitud.storeName,
                categoria: solicitud.category,
                zona: solicitud.zone,
                logo_url: solicitud.logoUrl || '',
                telefono: solicitud.phone,
                whatsapp: solicitud.phone, // Usar mismo número para WhatsApp
                email: solicitud.email,
                destacado: false,
                direccion: solicitud.street || '',
                ciudad: solicitud.city || 'Encarnación',
                referencia: solicitud.reference || '',
                horario: solicitud.hours || '',
                about: solicitud.about || '',
                socials: {
                    fb: solicitud.socialFB || '',
                    ig: solicitud.socialIG || '',
                    tt: solicitud.socialTT || ''
                },
                // La plataforma asociará este email al 'created_by' de la tienda
                // e invitará al usuario si no existe.
                created_by: solicitud.email
            });

            // 2. Actualizar estado de la solicitud
            await Solicitud.update(solicitud.id, { estado: 'aprobado' });

            // 3. Enviar email de confirmación
            try {
                await SendEmail({
                    to: solicitud.email,
                    from_name: 'Equipo Zona Compras',
                    subject: `¡Tu tienda "${solicitud.storeName}" ha sido aprobada!`,
                    body: `¡Hola ${solicitud.contactName}!

¡Excelentes noticias! Tu solicitud para registrar "${solicitud.storeName}" en Zona Compras ha sido APROBADA.

Hemos creado una cuenta de usuario para ti con el email ${solicitud.email}. Por favor, busca en tu bandeja de entrada un correo de invitación para establecer tu contraseña y acceder a tu panel.

Desde tu panel, podrás:
- Editar la información de tu tienda.
- Cargar y gestionar tu lista de precios.

¡Bienvenido a Zona Compras!

El equipo de Zona Compras`
                });
            } catch (emailError) {
                console.error('Error enviando email:', emailError);
                // No fallar todo el proceso si falla el email
            }

            // 4. Recargar datos
            fetchSolicitudes();
            alert('Solicitud aprobada exitosamente y tienda creada.');
        } catch (error) {
            console.error("Error al aprobar la solicitud:", error);
            alert("Hubo un error al aprobar la solicitud. Es posible que el email ya esté asociado a otra tienda.");
        }
    };

    const handleReject = async () => {
        if (!selectedSolicitud || !rejectReason.trim()) {
            alert('Debe proporcionar una razón para el rechazo');
            return;
        }

        try {
            await Solicitud.update(selectedSolicitud.id, { 
                estado: 'rechazado',
                observaciones: rejectReason 
            });

            // Enviar email de notificación de rechazo
            try {
                await SendEmail({
                    to: selectedSolicitud.email,
                    from_name: 'Equipo Zona Compras',
                    subject: `Actualización sobre tu solicitud - ${selectedSolicitud.storeName}`,
                    body: `Hola ${selectedSolicitud.contactName},

Gracias por tu interés en formar parte de Zona Compras.

Después de revisar tu solicitud para "${selectedSolicitud.storeName}", no podemos aprobarla en este momento.

Motivo: ${rejectReason}

Si tienes preguntas o deseas hacer ajustes para una nueva solicitud, no dudes en contactarnos.

Saludos,
El equipo de Zona Compras`
                });
            } catch (emailError) {
                console.error('Error enviando email de rechazo:', emailError);
            }

            fetchSolicitudes();
            setShowRejectDialog(false);
            setRejectReason('');
            setSelectedSolicitud(null);
            alert('Solicitud rechazada.');
        } catch (error) {
            console.error("Error al rechazar la solicitud:", error);
            alert("Hubo un error al rechazar la solicitud.");
        }
    };

    const handleDelete = async (id, storeName) => {
        if (!window.confirm(`¿Eliminar completamente la solicitud de "${storeName}"?`)) return;

        try {
            await Solicitud.delete(id);
            fetchSolicitudes();
        } catch (error) {
            console.error('Error al eliminar solicitud:', error);
            alert('Error al eliminar la solicitud.');
        }
    };

    const filteredSolicitudes = solicitudes.filter(s => {
        const matchesFilter = filter === 'todas' || s.estado === filter;
        const matchesSearch = searchTerm === '' || 
            s.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.category.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const SolicitudDetail = ({ solicitud }) => (
        <div className="text-sm space-y-4">
            <div>
                <h3 className="font-bold text-lg mb-2">{solicitud.storeName}</h3>
                <Badge variant={solicitud.estado === 'pendiente' ? 'secondary' : solicitud.estado === 'aprobado' ? 'default' : 'destructive'}>
                    {solicitud.estado}
                </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold mb-2">Información de la Tienda</h4>
                    <p><strong>Categoría:</strong> {solicitud.category}</p>
                    <p><strong>Zona:</strong> {solicitud.zone}</p>
                    <p><strong>Dirección:</strong> {solicitud.street || 'N/A'}, {solicitud.city || 'N/A'}</p>
                    <p><strong>Referencia:</strong> {solicitud.reference || 'N/A'}</p>
                    <p><strong>Horario:</strong> {solicitud.hours || 'N/A'}</p>
                    <p><strong>Website:</strong> {solicitud.website || 'N/A'}</p>
                </div>
                <div>
                    <h4 className="font-semibold mb-2">Información de Contacto</h4>
                    <p><strong>Contacto:</strong> {solicitud.contactName}</p>
                    <p><strong>Email:</strong> {solicitud.email}</p>
                    <p><strong>Teléfono:</strong> {solicitud.phone}</p>
                    <p><strong>Facebook:</strong> {solicitud.socialFB || 'N/A'}</p>
                    <p><strong>Instagram:</strong> {solicitud.socialIG || 'N/A'}</p>
                    <p><strong>TikTok:</strong> {solicitud.socialTT || 'N/A'}</p>
                </div>
            </div>
            
            {solicitud.about && (
                <div>
                    <h4 className="font-semibold mb-2">Descripción</h4>
                    <p className="text-slate-600">{solicitud.about}</p>
                </div>
            )}
            
            {solicitud.logoUrl && (
                <div>
                    <h4 className="font-semibold mb-2">Logo</h4>
                    <img src={solicitud.logoUrl} alt="Logo" className="h-20 w-auto border rounded"/>
                </div>
            )}
        </div>
    );

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Gestionar Solicitudes</h1>
                <p className="text-gray-600">Revisa y aprueba las solicitudes de nuevas tiendas</p>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                        <CardTitle>Solicitudes de Registro</CardTitle>
                        <div className="flex gap-2 flex-wrap">
                            <Input 
                                placeholder="Buscar solicitudes..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-64"
                            />
                            <select 
                                value={filter} 
                                onChange={(e) => setFilter(e.target.value)} 
                                className="px-3 py-2 border border-gray-300 rounded-md"
                            >
                                <option value="pendiente">Pendientes</option>
                                <option value="aprobado">Aprobadas</option>
                                <option value="rechazado">Rechazadas</option>
                                <option value="todas">Todas</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p>Cargando solicitudes...</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tienda</TableHead>
                                    <TableHead>Categoría</TableHead>
                                    <TableHead>Contacto</TableHead>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSolicitudes.map(solicitud => (
                                    <TableRow key={solicitud.id}>
                                        <TableCell className="font-medium">{solicitud.storeName}</TableCell>
                                        <TableCell>{solicitud.category}</TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{solicitud.contactName}</div>
                                                <div className="text-sm text-gray-500">{solicitud.email}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{new Date(solicitud.created_date).toLocaleDateString('es-PY')}</TableCell>
                                        <TableCell>
                                            <Badge variant={solicitud.estado === 'pendiente' ? 'secondary' : solicitud.estado === 'aprobado' ? 'default' : 'destructive'}>
                                                {solicitud.estado}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex gap-1 justify-end">
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="sm:max-w-[700px]">
                                                        <DialogHeader>
                                                            <DialogTitle>Detalle de Solicitud</DialogTitle>
                                                            <DialogDescription>
                                                                Revisa la información antes de tomar una acción.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <div className="max-h-[60vh] overflow-y-auto">
                                                            <SolicitudDetail solicitud={solicitud} />
                                                        </div>
                                                    </DialogContent>
                                                </Dialog>

                                                {solicitud.estado === 'pendiente' && (
                                                    <>
                                                        <Button variant="ghost" size="sm" onClick={() => handleApprove(solicitud)} className="text-green-600">
                                                            <Check className="h-4 w-4" />
                                                        </Button>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm" 
                                                            onClick={() => {
                                                                setSelectedSolicitud(solicitud);
                                                                setShowRejectDialog(true);
                                                            }}
                                                            className="text-red-600"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}

                                                {solicitud.estado !== 'pendiente' && (
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        onClick={() => handleDelete(solicitud.id, solicitud.storeName)}
                                                        className="text-red-600"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}

                    {filteredSolicitudes.length === 0 && !loading && (
                        <div className="text-center py-8 text-gray-500">
                            No se encontraron solicitudes con los filtros aplicados
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Dialog para rechazar con motivo */}
            <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Rechazar Solicitud</DialogTitle>
                        <DialogDescription>
                            Proporciona un motivo para el rechazo de "{selectedSolicitud?.storeName}"
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Textarea
                            placeholder="Motivo del rechazo (será enviado al solicitante)..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            rows={4}
                        />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancelar</Button>
                        </DialogClose>
                        <Button onClick={handleReject} variant="destructive">
                            Rechazar Solicitud
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
