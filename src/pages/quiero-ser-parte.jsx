
import React, { useEffect, useState } from 'react';
import { Solicitud } from '@/api/entities';
import { Categoria } from '@/api/entities';
import { Zona } from '@/api/entities';
import { SendEmail } from '@/api/integrations';
import { createPageUrl } from '@/utils';

const staticHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Quiero ser parte | Zona Compras</title>
  <meta name="description" content="Registrá tu tienda en Zona Compras y llegá a más clientes en Encarnación." />
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
  <script src="https://cdn.tailwindcss.com/3.4.10"></script>
  <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: { 'brand-red':'#EB5757','brand-blue':'#416A8D' },
          container: { center: true, padding: '1rem' }
        }
      }
    }
  </script>
  <style>
    html { font-family: 'Inter', system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial; }
    .form-group { margin-bottom: 1.5rem; }
    .form-error { color: #EF4444; font-size: 0.875rem; margin-top: 0.25rem; }
    .form-control {
      display: block;
      width: 100%;
      padding: 0.75rem;
      margin-top: 0.25rem;
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
      font-size: 0.875rem;
    }
    .form-control:focus {
      outline: none;
      border-color: #416A8D;
      box-shadow: 0 0 0 3px rgba(65, 106, 141, 0.1);
    }
    .form-label {
      display: block;
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
      margin-bottom: 0.25rem;
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 antialiased">
  <!-- Header -->
  <header class="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-40">
    <div class="container flex items-center justify-between py-3">
      <a href="#" data-link="index" class="flex items-center gap-2" aria-label="Zona Compras - Inicio">
        <img src="https://placehold.org/180x36/416a8d/ffffff?text=Zona+Compras" alt="Zona Compras" class="h-8 w-auto object-contain">
      </a>
      <nav class="hidden md:flex items-center gap-6" aria-label="Principal">
        <a href="#" data-link="index" class="text-sm font-medium hover:text-brand-blue">Inicio</a>
        <a href="#" data-link="tiendas" class="text-sm font-medium hover:text-brand-blue">Tiendas</a>
        <a href="#" class="text-sm font-medium hover:text-brand-blue">Zonas</a>
      </nav>
      <a href="#" data-link="quiero-ser-parte" class="hidden md:inline-flex items-center rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600">Quiero ser parte</a>
    </div>
  </header>

  <main class="container py-8 md:py-12">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl md:text-4xl font-bold text-slate-900">Quiero ser parte</h1>
        <p class="mt-2 text-lg text-slate-600">Registrá tu tienda y llegá a más clientes en Encarnación</p>
      </div>

      <!-- Formulario -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
        <form id="solicitudForm" novalidate>
          <!-- Honeypot -->
          <div class="hidden">
            <input type="text" id="website_hp" name="website_hp" tabindex="-1" autocomplete="off">
          </div>

          <!-- Información de la tienda -->
          <section class="mb-8">
            <h2 class="text-xl font-semibold text-slate-900 mb-6 border-b border-slate-200 pb-3">Información de la tienda</h2>
            
            <div class="grid md:grid-cols-2 gap-6">
              <div class="form-group">
                <label for="storeName" class="form-label">Nombre de la tienda *</label>
                <input type="text" id="storeName" name="storeName" required class="form-control">
                <p data-err-for="storeName" class="form-error hidden">El nombre de la tienda es obligatorio</p>
              </div>

              <div class="form-group">
                <label for="category" class="form-label">Categoría *</label>
                <select id="category" name="category" required class="form-control">
                  <option value="">Seleccionar categoría</option>
                  <!-- Las categorías se cargarán dinámicamente -->
                </select>
                <p data-err-for="category" class="form-error hidden">Debe seleccionar una categoría</p>
              </div>
            </div>

            <div class="grid md:grid-cols-2 gap-6">
              <div class="form-group">
                <label for="zone" class="form-label">Zona *</label>
                <select id="zone" name="zone" required class="form-control">
                  <option value="">Seleccionar zona</option>
                  <!-- Las zonas se cargarán dinámicamente -->
                </select>
                <p data-err-for="zone" class="form-error hidden">La zona es obligatoria</p>
              </div>

              <div class="form-group">
                <label for="website" class="form-label">Sitio web</label>
                <input type="url" id="website" name="website" placeholder="https://misitioweb.com" class="form-control">
                <p data-err-for="website" class="form-error hidden">Ingrese una URL válida</p>
              </div>
            </div>

            <div class="form-group">
              <label for="about" class="form-label">Descripción de la tienda</label>
              <textarea id="about" name="about" rows="4" 
                placeholder="Contanos sobre tu tienda, qué productos o servicios ofrecés..." class="form-control"></textarea>
            </div>

            <div class="form-group">
              <label for="logoUrl" class="form-label">Logo de la tienda (URL)</label>
              <input type="url" id="logoUrl" name="logoUrl" placeholder="https://ejemplo.com/mi-logo.png" class="form-control">
              <p data-err-for="logoUrl" class="form-error hidden">Ingrese una URL válida</p>
              
              <!-- Vista previa del logo -->
              <div id="logoPreview" class="mt-3 hidden">
                <p class="text-sm text-slate-600 mb-2">Vista previa:</p>
                <img id="logoPreviewImg" src="" alt="Vista previa del logo" class="h-20 w-20 object-contain border border-slate-200 rounded-lg">
              </div>
            </div>
          </section>

          <!-- Ubicación -->
          <section class="mb-8">
            <h2 class="text-xl font-semibold text-slate-900 mb-6 border-b border-slate-200 pb-3">Ubicación</h2>
            
            <div class="grid md:grid-cols-2 gap-6">
              <div class="form-group">
                <label for="street" class="form-label">Dirección/Calle</label>
                <input type="text" id="street" name="street" placeholder="Av. Mariscal López 123" class="form-control">
              </div>

              <div class="form-group">
                <label for="city" class="form-label">Ciudad</label>
                <input type="text" id="city" name="city" value="Encarnación" class="form-control">
              </div>
            </div>

            <div class="form-group">
              <label for="reference" class="form-label">Referencia</label>
              <input type="text" id="reference" name="reference" 
                placeholder="Frente a la Plaza de Armas, entre las calles..." class="form-control">
            </div>

            <div class="form-group">
              <label for="hours" class="form-label">Horario de atención</label>
              <textarea id="hours" name="hours" rows="3" 
                placeholder="Lun-Vie: 8:00-18:00, Sáb: 8:00-12:00" class="form-control"></textarea>
            </div>
          </section>

          <!-- Contacto -->
          <section class="mb-8">
            <h2 class="text-xl font-semibold text-slate-900 mb-6 border-b border-slate-200 pb-3">Información de contacto</h2>
            
            <div class="grid md:grid-cols-2 gap-6">
              <div class="form-group">
                <label for="contactName" class="form-label">Nombre del contacto *</label>
                <input type="text" id="contactName" name="contactName" required class="form-control">
                <p data-err-for="contactName" class="form-error hidden">El nombre del contacto es obligatorio</p>
              </div>

              <div class="form-group">
                <label for="email" class="form-label">Email *</label>
                <input type="email" id="email" name="email" required class="form-control">
                <p data-err-for="email" class="form-error hidden">Ingrese un email válido</p>
              </div>
            </div>

            <div class="form-group">
              <label for="phone" class="form-label">Teléfono *</label>
              <input type="tel" id="phone" name="phone" required placeholder="+595 985 123 456" class="form-control">
              <p data-err-for="phone" class="form-error hidden">El teléfono es obligatorio</p>
            </div>
          </section>

          <!-- Redes sociales -->
          <section class="mb-8">
            <h2 class="text-xl font-semibold text-slate-900 mb-6 border-b border-slate-200 pb-3">Redes sociales (opcional)</h2>
            
            <div class="grid md:grid-cols-3 gap-6">
              <div class="form-group">
                <label for="socialFB" class="form-label">Facebook</label>
                <input type="url" id="socialFB" name="socialFB" placeholder="https://facebook.com/mipagina" class="form-control">
                <p data-err-for="socialFB" class="form-error hidden">Ingrese una URL válida</p>
              </div>

              <div class="form-group">
                <label for="socialIG" class="form-label">Instagram</label>
                <input type="url" id="socialIG" name="socialIG" placeholder="https://instagram.com/micuenta" class="form-control">
                <p data-err-for="socialIG" class="form-error hidden">Ingrese una URL válida</p>
              </div>

              <div class="form-group">
                <label for="socialTT" class="form-label">TikTok</label>
                <input type="url" id="socialTT" name="socialTT" placeholder="https://tiktok.com/@micuenta" class="form-control">
                <p data-err-for="socialTT" class="form-error hidden">Ingrese una URL válida</p>
              </div>
            </div>
          </section>

          <!-- Términos y condiciones -->
          <div class="mb-6">
            <div class="flex items-start">
              <input id="terms" name="terms" type="checkbox" required
                class="mt-1 h-4 w-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue">
              <label for="terms" class="ml-3 block text-sm text-slate-700">
                Acepto los <a href="#" class="text-brand-blue hover:underline">términos y condiciones</a> y autorizo el uso de mis datos para el registro en Zona Compras *
              </label>
            </div>
            <p data-err-for="terms" class="form-error hidden ml-7">Debe aceptar los términos y condiciones</p>
          </div>

          <!-- Turnstile -->
          <div class="mb-6">
            <div class="cf-turnstile" data-sitekey="0x4AAAAAAABkMYinukE-pKIx"></div>
          </div>

          <!-- Estado del formulario -->
          <div id="formStatus" class="mb-6 hidden" aria-live="polite">
            <div id="statusMessage" class="p-4 rounded-lg text-sm"></div>
          </div>

          <!-- Botones -->
          <div class="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button type="button" id="resetBtn" 
              class="inline-flex items-center justify-center rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Limpiar formulario
            </button>
            <button type="submit" id="submitBtn"
              class="inline-flex items-center justify-center rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
              Enviar solicitud
            </button>
          </div>
        </form>
      </div>
    </div>
  </main>

  <footer class="bg-slate-900 text-white mt-16">
    <div class="container py-12 text-center text-sm text-slate-500">
      &copy; 2025 Zona Compras. Todos los derechos reservados.
    </div>
  </footer>
</body>
</html>
`;

export default function QuieroSerPartePage() {
    const [categorias, setCategorias] = useState([]);
    const [zonas, setZonas] = useState([]);
    
    useEffect(() => {
        const loadCategoriesAndZones = async () => {
            try {
                const [categoriasData, zonasData] = await Promise.all([
                    Categoria.list('nombre'),
                    Zona.list('nombre')
                ]);
                setCategorias(categoriasData);
                setZonas(zonasData);
            } catch (error) {
                console.error('Error al cargar categorías y zonas:', error);
            }
        };
        loadCategoriesAndZones();
    }, []);
    
    useEffect(() => {
        let isSubmitting = false;

        // Cargar categorías y zonas dinámicamente
        const populateSelects = () => {
            const categorySelect = document.getElementById('category');
            const zoneSelect = document.getElementById('zone');
            
            if (categorySelect && categorias.length > 0) {
                // Limpiar opciones existentes excepto la primera
                categorySelect.innerHTML = '<option value="">Seleccionar categoría</option>';
                categorias.forEach(categoria => {
                    const option = document.createElement('option');
                    option.value = categoria.nombre;
                    option.textContent = categoria.nombre;
                    categorySelect.appendChild(option);
                });
            }
            
            if (zoneSelect && zonas.length > 0) {
                // Limpiar opciones existentes excepto la primera
                zoneSelect.innerHTML = '<option value="">Seleccionar zona</option>';
                zonas.forEach(zona => {
                    const option = document.createElement('option');
                    option.value = zona.nombre;
                    option.textContent = zona.nombre;
                    zoneSelect.appendChild(option);
                });
            }
        };

        // Configurar navegación
        const setupNavigation = () => {
            document.querySelectorAll('[data-link]').forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = link.getAttribute('data-link');
                    const pageUrls = {
                        'index': createPageUrl('Index'),
                        'tiendas': createPageUrl('tiendas'),
                        'quiero-ser-parte': createPageUrl('quiero-ser-parte'),
                    };
                    if (pageUrls[target]) {
                        window.location.href = pageUrls[target];
                    }
                });
            });
        };

        // Vista previa del logo
        const setupLogoPreview = () => {
            const logoUrlInput = document.getElementById('logoUrl');
            const logoPreview = document.getElementById('logoPreview');
            const logoPreviewImg = document.getElementById('logoPreviewImg');

            if (logoUrlInput && logoPreview && logoPreviewImg) {
                logoUrlInput.addEventListener('input', () => {
                    const url = logoUrlInput.value.trim();
                    
                    if (url && isValidUrl(url)) {
                        logoPreviewImg.src = url;
                        logoPreview.classList.remove('hidden');
                        logoPreviewImg.onerror = () => {
                            logoPreview.classList.add('hidden');
                        };
                    } else {
                        logoPreview.classList.add('hidden');
                    }
                });
            }
        };

        // Utilidades de validación
        const isValidUrl = (string) => {
            try {
                new URL(string);
                return true;
            } catch (_) {
                return false;
            }
        };

        const isValidEmail = (email) => {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        };

        // Mostrar errores
        const showError = (fieldName, show = true) => {
            const errorElement = document.querySelector(`[data-err-for="${fieldName}"]`);
            if (errorElement) {
                if (show) {
                    errorElement.classList.remove('hidden');
                } else {
                    errorElement.classList.add('hidden');
                }
            }
        };

        // Limpiar todos los errores
        const clearAllErrors = () => {
            document.querySelectorAll('[data-err-for]').forEach(el => {
                el.classList.add('hidden');
            });
        };

        // Validar formulario
        const validateForm = (formData) => {
            let isValid = true;
            clearAllErrors();

            // Campos obligatorios
            const requiredFields = ['storeName', 'category', 'zone', 'contactName', 'email', 'phone'];
            
            requiredFields.forEach(field => {
                if (!formData.get(field)?.trim()) {
                    showError(field);
                    isValid = false;
                }
            });

            // Validación de email
            const email = formData.get('email');
            if (email && !isValidEmail(email)) {
                showError('email');
                isValid = false;
            }

            // Validación de URLs
            const urlFields = ['website', 'logoUrl', 'socialFB', 'socialIG', 'socialTT'];
            urlFields.forEach(field => {
                const url = formData.get(field);
                if (url && url.trim() && !isValidUrl(url)) {
                    showError(field);
                    isValid = false;
                }
            });

            // Términos y condiciones
            if (!formData.has('terms')) {
                showError('terms');
                isValid = false;
            }

            return isValid;
        };

        // Mostrar estado del formulario
        const showFormStatus = (message, type = 'info') => {
            const formStatus = document.getElementById('formStatus');
            const statusMessage = document.getElementById('statusMessage');
            
            const colors = {
                success: 'bg-green-50 text-green-800 border border-green-200',
                error: 'bg-red-50 text-red-800 border border-red-200',
                info: 'bg-blue-50 text-blue-800 border border-blue-200'
            };

            if (formStatus && statusMessage) {
                statusMessage.innerHTML = message; // Use innerHTML to allow for line breaks
                statusMessage.className = `p-4 rounded-lg text-sm ${colors[type]}`;
                formStatus.classList.remove('hidden');

                // Auto-ocultar mensajes de info después de 5 segundos
                if (type === 'info') {
                    setTimeout(() => {
                        formStatus.classList.add('hidden');
                    }, 5000);
                }
            }
        };

        // Manejar envío del formulario
        const handleFormSubmit = async (e) => {
            e.preventDefault();
            
            if (isSubmitting) return;

            const form = document.getElementById('solicitudForm');
            const formData = new FormData(form);
            
            // Verificar honeypot
            if (formData.get('website_hp')) {
                showFormStatus('Error: Solicitud no válida', 'error');
                return;
            }

            // Validar formulario
            if (!validateForm(formData)) {
                showFormStatus('Por favor, corrija los errores marcados', 'error');
                return;
            }

            isSubmitting = true;
            const submitBtn = document.getElementById('submitBtn');
            const originalText = submitBtn ? submitBtn.textContent : '';
            
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Enviando...';
            }
            
            showFormStatus('Enviando solicitud...', 'info');

            try {
                // Preparar datos para la entidad
                const solicitudData = {
                    storeName: formData.get('storeName'),
                    category: formData.get('category'),
                    zone: formData.get('zone'),
                    website: formData.get('website') || null,
                    about: formData.get('about') || null,
                    street: formData.get('street') || null,
                    city: formData.get('city') || null,
                    reference: formData.get('reference') || null,
                    hours: formData.get('hours') || null,
                    logoUrl: formData.get('logoUrl') || null,
                    contactName: formData.get('contactName'),
                    email: formData.get('email'),
                    phone: formData.get('phone'),
                    socialFB: formData.get('socialFB') || null,
                    socialIG: formData.get('socialIG') || null,
                    socialTT: formData.get('socialTT') || null,
                    terms: formData.has('terms'),
                    estado: 'pendiente'
                };

                // Guardar solicitud
                const nuevaSolicitud = await Solicitud.create(solicitudData);

                // Enviar notificación al administrador
                await SendEmail({
                    to: 'admin@zonacompras.com.py', // Asegúrate que este es el email correcto del admin
                    from_name: 'Zona Compras Notificaciones',
                    subject: `Nueva solicitud de registro: ${solicitudData.storeName}`,
                    body: `Se ha recibido una nueva solicitud de registro de "${solicitudData.storeName}".\n\nRevisa el panel de administración para aprobarla o rechazarla.`
                });
                
                // Enviar email de confirmación al solicitante
                await SendEmail({
                    to: solicitudData.email,
                    from_name: 'Equipo de Zona Compras',
                    subject: 'Hemos recibido tu solicitud de registro',
                    body: `¡Hola ${solicitudData.contactName}!\n\nConfirmamos que hemos recibido correctamente tu solicitud para registrar "${solicitudData.storeName}" en Zona Compras.\n\nNuestro equipo la revisará pronto. Te notificaremos por este medio cuando sea aprobada.\n\nGracias por tu interés,\nEl equipo de Zona Compras`
                });

                // Mostrar éxito y limpiar formulario
                showFormStatus('<b>¡Solicitud enviada exitosamente!</b><br>Su pedido de habilitación de tienda está sujeto a aprobación por parte del administrador de Zona Compras.', 'success');
                form.reset();
                clearAllErrors();
                document.getElementById('logoPreview')?.classList.add('hidden');

            } catch (error) {
                console.error('Error al enviar solicitud:', error);
                showFormStatus('Error al enviar la solicitud. Por favor, inténtalo de nuevo.', 'error');
            } finally {
                isSubmitting = false;
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            }
        };

        // Manejar reset del formulario
        const handleFormReset = () => {
            const form = document.getElementById('solicitudForm');
            if (form) {
                form.reset();
                clearAllErrors();
                document.getElementById('logoPreview')?.classList.add('hidden');
                document.getElementById('formStatus')?.classList.add('hidden');
            }
        };

        // Configurar event listeners
        const setupEventListeners = () => {
            const form = document.getElementById('solicitudForm');
            const resetBtn = document.getElementById('resetBtn');
            
            if (form) {
                form.addEventListener('submit', handleFormSubmit);
            }
            if (resetBtn) {
                resetBtn.addEventListener('click', handleFormReset);
            }
        };

        // Inicializar todo
        const init = () => {
            populateSelects();
            setupNavigation();
            setupLogoPreview();
            setupEventListeners();
        };

        // Esperar un poco para que el DOM esté listo y las categorías/zonas estén cargadas
        const initTimer = setTimeout(init, 100);

        return () => {
            clearTimeout(initTimer);
        };

    }, [categorias, zonas]);

    return <div dangerouslySetInnerHTML={{ __html: staticHtml }} />;
}
