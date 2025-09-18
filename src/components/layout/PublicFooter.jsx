import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';

export default function PublicFooter() {
  const handleLogin = () => {
    User.login();
  };

  return (
    <footer className="bg-slate-900 text-white">
            <div className="container mx-auto px-4 py-12 md:py-16">
                <div className="grid md:grid-cols-12 gap-8">
                    <div className="md:col-span-4">
                        <div className="h-8 px-4 py-1 bg-blue-600 text-white text-sm font-bold rounded inline-block">
                            Zona Compras
                        </div>
                        <p className="mt-4 text-sm text-slate-400">La guía de compras definitiva de Encarnación. Conectando comercios locales con compradores.</p>
                    </div>
                    <div className="md:col-span-2">
                        <h3 className="font-semibold">Nosotros</h3>
                        <ul className="mt-4 space-y-2 text-sm">
                            <li><Link to={createPageUrl('quienes-somos')} className="text-slate-400 hover:text-white">Quiénes Somos</Link></li>
                            <li><Link to={createPageUrl('politica-privacidad')} className="text-slate-400 hover:text-white">Política de Privacidad</Link></li>
                            <li><Link to={createPageUrl('terminos-condiciones')} className="text-slate-400 hover:text-white">Términos y Condiciones</Link></li>
                        </ul>
                    </div>
                    <div className="md:col-span-2">
                        <h3 className="font-semibold">Zona Tiendas</h3>
                        <ul className="mt-4 space-y-2 text-sm">
                            <li><button onClick={handleLogin} className="text-slate-400 hover:text-white text-left w-full">Ingresar</button></li>
                            <li><Link to={createPageUrl('quiero-ser-parte')} className="text-slate-400 hover:text-white">Quiero ser parte</Link></li>
                        </ul>
                    </div>
                    <div className="md:col-span-4">
                        <h3 className="font-semibold">Contacto y Redes</h3>
                        <p className="mt-4 text-sm text-slate-400">info@zonacompras.com.py</p>
                    </div>
                </div>
                <div className="mt-12 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
                    &copy; 2025 Zona Compras. Todos los derechos reservados.
                </div>
            </div>
        </footer>);

}