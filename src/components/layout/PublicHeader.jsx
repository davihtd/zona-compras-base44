import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Menu, X, LogIn, Facebook, Instagram } from 'lucide-react';

export default function PublicHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogin = () => {
    User.login();
  };

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
            <div className="container flex items-center justify-between gap-4 py-3">
                <Link to={createPageUrl('Index')} className="flex items-center gap-2" aria-label="Zona Compras - Inicio">
                    <img src="https://zonacompras.com.py/imagenes/logozc.png" alt="Zona Compras" className="h-8 md:h-10 w-auto object-contain" />
                </Link>

                <nav className="hidden md:flex items-center gap-6" role="navigation" aria-label="Principal">
                    <Link to={createPageUrl('tiendas')} className="text-sm font-medium hover:text-brand-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded">Tiendas</Link>
                    <a href="#" className="text-sm font-medium hover:text-brand-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded"></a>
                    <a href="#" className="text-sm font-medium hover:text-brand-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded">En Vivo</a>
                </nav>

                <div className="hidden md:flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <a href="https://www.facebook.com/zonacompraspy" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-blue-600" aria-label="Síguenos en Facebook">
                            <Facebook className="h-5 w-5" />
                        </a>
                        <a href="https://www.instagram.com/zonacompraspy" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-pink-600" aria-label="Síguenos en Instagram">
                            <Instagram className="h-5 w-5" />
                        </a>
                    </div>
                    <Button onClick={handleLogin} variant="ghost" size="sm" className="text-sm font-medium text-slate-700 hover:text-brand-blue">
                        <LogIn className="h-4 w-4 mr-2" />
                        Ingresar
                    </Button>
                    <Link to={createPageUrl('quiero-ser-parte')} className="inline-flex items-center justify-center rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500">Quiero ser parte</Link>
                </div>

                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-300 p-2 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue" aria-controls="mobileMenu" aria-expanded={isMenuOpen}>
                    {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>

            {isMenuOpen &&
      <div id="mobileMenu" className="md:hidden border-t border-slate-200" role="navigation" aria-label="Móvil">
                    <div className="container py-3 grid gap-2">
                        <Link to={createPageUrl('tiendas')} className="py-2 text-sm font-medium hover:text-brand-blue">Tiendas</Link>
                        <a href="#" className="py-2 text-sm font-medium hover:text-brand-blue">Zonas</a>
                        <a href="#" className="py-2 text-sm font-medium hover:text-brand-blue">En Vivo</a>
                        <div className="flex items-center gap-4 py-2">
                            <a href="https://www.facebook.com/zonacompraspy" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-blue-600" aria-label="Síguenos en Facebook">
                                <Facebook className="h-5 w-5" />
                            </a>
                            <a href="https://www.instagram.com/zonacompraspy" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-pink-600" aria-label="Síguenos en Instagram">
                                <Instagram className="h-5 w-5" />
                            </a>
                        </div>
                        <Button onClick={handleLogin} variant="ghost" className="w-full justify-start py-2 text-sm font-medium hover:text-brand-blue">
                             <LogIn className="h-4 w-4 mr-2" />
                             Ingresar
                        </Button>
                        <Link to={createPageUrl('quiero-ser-parte')} className="mt-2 inline-flex items-center justify-center rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600">Quiero ser parte</Link>
                    </div>
                </div>
      }
        </header>);

}