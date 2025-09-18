import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Plus } from 'lucide-react';

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export default function HorarioEditor({ value, onChange }) {
    const [horarios, setHorarios] = useState([]);

    useEffect(() => {
        if (value) {
            const parsed = value.split(';').map(item => {
                const parts = item.trim().split(' ');
                if (parts.length < 2) return null;
                const [dias, horas] = parts;
                const [desde, hasta] = horas.split('–');
                return { dias, desde, hasta };
            }).filter(Boolean);
            setHorarios(parsed);
        } else {
            setHorarios([]);
        }
    }, [value]);

    const updateParent = (newHorarios) => {
        const stringValue = newHorarios.map(h => `${h.dias} ${h.desde}–${h.hasta}`).join('; ');
        onChange({ target: { name: 'horario', value: stringValue } });
    };

    const handleAdd = () => {
        const newHorarios = [...horarios, { dias: 'Lun-Vie', desde: '08:00', hasta: '18:00' }];
        setHorarios(newHorarios);
        updateParent(newHorarios);
    };

    const handleRemove = (index) => {
        const newHorarios = horarios.filter((_, i) => i !== index);
        setHorarios(newHorarios);
        updateParent(newHorarios);
    };

    const handleChange = (index, field, val) => {
        const newHorarios = [...horarios];
        newHorarios[index][field] = val;
        setHorarios(newHorarios);
        updateParent(newHorarios);
    };

    return (
        <div className="space-y-3 p-3 border rounded-md">
             <label className="text-sm font-medium">Editor de Horarios</label>
            {horarios.map((horario, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                    <Input 
                        placeholder="Días (ej: Lun-Vie)" 
                        value={horario.dias} 
                        onChange={(e) => handleChange(index, 'dias', e.target.value)}
                    />
                    <Input 
                        type="time" 
                        value={horario.desde}
                        onChange={(e) => handleChange(index, 'desde', e.target.value)}
                    />
                    <Input 
                        type="time" 
                        value={horario.hasta}
                        onChange={(e) => handleChange(index, 'hasta', e.target.value)}
                    />
                    <Button variant="ghost" size="icon" onClick={() => handleRemove(index)}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            ))}
            <Button variant="outline" size="sm" onClick={handleAdd}>
                <Plus className="h-4 w-4 mr-2" /> Añadir Horario
            </Button>
        </div>
    );
}