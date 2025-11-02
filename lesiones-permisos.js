// ========================================
// SISTEMA DE LESIONES Y PERMISOS CON FIREBASE
// ========================================

import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js';
import { 
    getFirestore,
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where,
    orderBy,
    Timestamp
} from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';

// ========================================
// CONFIGURACIÓN FIREBASE
// ========================================

const firebaseConfig = {
    apiKey: "AIzaSyA6vT7FF4O3v9ih9hy15uQJ_5AxsQJAZdQ",
    authDomain: "paneldecontrolpermisos.firebaseapp.com",
    projectId: "paneldecontrolpermisos",
    storageBucket: "paneldecontrolpermisos.firebasestorage.app",
    messagingSenderId: "317351539953",
    appId: "1:317351539953:web:d005d8ab379d80092e2550"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Colecciones
const COLECCION_LESIONES = 'lesiones';
const COLECCION_PERMISOS = 'permisos';

// ========================================
// ELEMENTOS DEL DOM
// ========================================

const form = document.getElementById('lesionesPermisosForm');
const tipoRegistroSelect = document.getElementById('tipoRegistro');
const camposLesion = document.getElementById('camposLesion');
const camposPermiso = document.getElementById('camposPermiso');
const loadingIndicator = document.getElementById('loadingIndicator');

// ========================================
// FUNCIONES DE FIRESTORE
// ========================================

/**
 * Guarda una lesión en Firestore
 */
async function guardarLesion(lesion) {
    try {
        const docRef = await addDoc(collection(db, COLECCION_LESIONES), {
            ...lesion,
            timestamp: Timestamp.now(),
            fechaRegistro: new Date().toISOString(),
            estado: 'activa'
        });
        console.log('✅ Lesión registrada con ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('❌ Error al guardar lesión:', error);
        throw error;
    }
}

/**
 * Guarda un permiso en Firestore
 */
async function guardarPermiso(permiso) {
    try {
        const docRef = await addDoc(collection(db, COLECCION_PERMISOS), {
            ...permiso,
            timestamp: Timestamp.now(),
            fechaRegistro: new Date().toISOString(),
            estado: 'pendiente'
        });
        console.log('✅ Permiso registrado con ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('❌ Error al guardar permiso:', error);
        throw error;
    }
}

/**
 * Verifica si un jugador tiene lesiones activas
 */
async function verificarLesionesActivas(celular) {
    try {
        const q = query(
            collection(db, COLECCION_LESIONES),
            where('celular', '==', celular),
            where('estado', '==', 'activa')
        );
        
        const querySnapshot = await getDocs(q);
        return querySnapshot.size > 0;
    } catch (error) {
        console.error('❌ Error al verificar lesiones:', error);
        return false;
    }
}

/**
 * Verifica si un jugador tiene permisos activos
 */
async function verificarPermisosActivos(celular) {
    try {
        const q = query(
            collection(db, COLECCION_PERMISOS),
            where('celular', '==', celular),
            where('estado', '==', 'pendiente')
        );
        
        const querySnapshot = await getDocs(q);
        return querySnapshot.size > 0;
    } catch (error) {
        console.error('❌ Error al verificar permisos:', error);
        return false;
    }
}

// ========================================
// UTILIDADES
// ========================================

/**
 * Muestra/oculta el indicador de carga
 */
function toggleLoading(mostrar) {
    if (loadingIndicator) {
        loadingIndicator.style.display = mostrar ? 'block' : 'none';
    }
    
    const btnEnviar = document.getElementById('btnEnviar');
    if (btnEnviar) {
        btnEnviar.disabled = mostrar;
        btnEnviar.style.opacity = mostrar ? '0.6' : '1';
    }
    
    if (form) {
        form.style.opacity = mostrar ? '0.6' : '1';
    }
}

/**
 * Muestra una notificación temporal
 */
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notif = document.createElement('div');
    notif.className = `notification ${tipo}`;
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${tipo === 'success' ? '#10B981' : '#EF4444'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 10000;
        font-weight: 500;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    
    notif.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            ${tipo === 'success' 
                ? '<polyline points="20 6 9 17 4 12"></polyline>' 
                : '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
            }
        </svg>
        <span>${mensaje}</span>
    `;
    
    // Agregar estilos de animación si no existen
    if (!document.getElementById('notificationStyles')) {
        const style = document.createElement('style');
        style.id = 'notificationStyles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(400px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(400px); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 4000);
}

/**
 * Valida número de celular (10 dígitos)
 */
function validarCelular(celular) {
    return /^[0-9]{10}$/.test(celular);
}

/**
 * Limpia el formulario
 */
function limpiarFormulario() {
    form.reset();
    camposLesion.style.display = 'none';
    camposPermiso.style.display = 'none';
    
    // Limpiar campos requeridos
    limpiarCamposRequeridos();
}

/**
 * Limpia todos los campos requeridos condicionales
 */
function limpiarCamposRequeridos() {
    // Campos de lesión
    document.getElementById('tipoLesion').required = false;
    document.getElementById('zonaAfectada').required = false;
    document.getElementById('nivelDolor').required = false;
    document.getElementById('descripcionLesion').required = false;
    
    // Campos de permiso
    document.getElementById('motivoPermiso').required = false;
    document.getElementById('fechaInicio').required = false;
    document.getElementById('fechaFin').required = false;
    document.getElementById('descripcionPermiso').required = false;
}

/**
 * Valida los datos básicos del formulario
 */
function validarDatosBasicos(nombre, celular, categoria) {
    if (!nombre || nombre.length < 3) {
        mostrarNotificacion('El nombre debe tener al menos 3 caracteres', 'error');
        return false;
    }
    
    if (!validarCelular(celular)) {
        mostrarNotificacion('El celular debe tener exactamente 10 dígitos', 'error');
        return false;
    }
    
    if (!categoria) {
        mostrarNotificacion('Debes seleccionar una categoría', 'error');
        return false;
    }
    
    return true;
}

/**
 * Valida los datos de lesión
 */
function validarDatosLesion(tipoLesion, zonaAfectada, nivelDolor, descripcion) {
    if (!tipoLesion) {
        mostrarNotificacion('Debes seleccionar el tipo de lesión', 'error');
        return false;
    }
    
    if (!zonaAfectada || zonaAfectada.length < 3) {
        mostrarNotificacion('Debes especificar la zona afectada', 'error');
        return false;
    }
    
    if (!nivelDolor) {
        mostrarNotificacion('Debes seleccionar el nivel de dolor', 'error');
        return false;
    }
    
    if (!descripcion || descripcion.length < 10) {
        mostrarNotificacion('La descripción debe tener al menos 10 caracteres', 'error');
        return false;
    }
    
    return true;
}

/**
 * Valida los datos de permiso
 */
function validarDatosPermiso(motivo, fechaInicio, fechaFin, descripcion) {
    if (!motivo) {
        mostrarNotificacion('Debes seleccionar el motivo del permiso', 'error');
        return false;
    }
    
    if (!fechaInicio) {
        mostrarNotificacion('Debes especificar la fecha de inicio', 'error');
        return false;
    }
    
    if (!fechaFin) {
        mostrarNotificacion('Debes especificar la fecha de regreso', 'error');
        return false;
    }
    
    // Validar que la fecha de fin sea posterior a la de inicio
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    
    if (fin < inicio) {
        mostrarNotificacion('La fecha de regreso debe ser posterior a la de inicio', 'error');
        return false;
    }
    
    if (!descripcion || descripcion.length < 10) {
        mostrarNotificacion('Los detalles deben tener al menos 10 caracteres', 'error');
        return false;
    }
    
    return true;
}

// ========================================
// EVENTOS DEL FORMULARIO
// ========================================

/**
 * Muestra/oculta campos según el tipo de registro seleccionado
 * CRÍTICO: Este es el evento principal que controla la visibilidad de los campos
 */
tipoRegistroSelect.addEventListener('change', (e) => {
    const tipo = e.target.value;
    
    console.log('📝 Tipo de registro seleccionado:', tipo);
    
    // Primero ocultar todo y limpiar requeridos
    camposLesion.style.display = 'none';
    camposPermiso.style.display = 'none';
    limpiarCamposRequeridos();
    
    if (tipo === 'lesion') {
        // Mostrar campos de LESIÓN
        console.log('🩹 Mostrando campos de LESIÓN');
        camposLesion.style.display = 'block';
        
        // Hacer campos de lesión obligatorios
        document.getElementById('tipoLesion').required = true;
        document.getElementById('zonaAfectada').required = true;
        document.getElementById('nivelDolor').required = true;
        document.getElementById('descripcionLesion').required = true;
        
        // Scroll suave a los campos de lesión
        setTimeout(() => {
            camposLesion.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
        
    } else if (tipo === 'permiso') {
        // Mostrar campos de PERMISO
        console.log('📋 Mostrando campos de PERMISO');
        camposPermiso.style.display = 'block';
        
        // Hacer campos de permiso obligatorios
        document.getElementById('motivoPermiso').required = true;
        document.getElementById('fechaInicio').required = true;
        document.getElementById('fechaFin').required = true;
        document.getElementById('descripcionPermiso').required = true;
        
        // Scroll suave a los campos de permiso
        setTimeout(() => {
            camposPermiso.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
        
    } else {
        console.log('⚠️ No se seleccionó tipo válido');
    }
});

/**
 * Maneja el envío del formulario
 */
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    console.log('📤 Enviando formulario...');
    
    // Obtener datos básicos
    const nombre = document.getElementById('nombre').value.trim();
    const celular = document.getElementById('celular').value.trim();
    const categoria = document.getElementById('categoria').value;
    const tipoRegistro = document.getElementById('tipoRegistro').value;
    
    // Validar datos básicos
    if (!validarDatosBasicos(nombre, celular, categoria)) {
        return;
    }
    
    if (!tipoRegistro) {
        mostrarNotificacion('Debes seleccionar qué deseas registrar', 'error');
        return;
    }
    
    // Mostrar loading
    toggleLoading(true);
    
    try {
        if (tipoRegistro === 'lesion') {
            // Procesar lesión
            console.log('🩹 Procesando registro de LESIÓN');
            
            const tipoLesion = document.getElementById('tipoLesion').value;
            const zonaAfectada = document.getElementById('zonaAfectada').value.trim();
            const nivelDolor = document.getElementById('nivelDolor').value;
            const descripcionLesion = document.getElementById('descripcionLesion').value.trim();
            
            // Validar datos de lesión
            if (!validarDatosLesion(tipoLesion, zonaAfectada, nivelDolor, descripcionLesion)) {
                toggleLoading(false);
                return;
            }
            
            // Crear objeto lesión
            const lesion = {
                nombre,
                celular,
                categoria,
                tipoLesion,
                zonaAfectada,
                nivelDolor: parseInt(nivelDolor),
                descripcion: descripcionLesion
            };
            
            console.log('💾 Guardando lesión:', lesion);
            
            // Guardar en Firestore
            await guardarLesion(lesion);
            
            // Mostrar éxito
            mostrarNotificacion('Lesión registrada correctamente. ¡Pronta recuperación!');
            
        } else if (tipoRegistro === 'permiso') {
            // Procesar permiso
            console.log('📋 Procesando registro de PERMISO');
            
            const motivoPermiso = document.getElementById('motivoPermiso').value;
            const fechaInicio = document.getElementById('fechaInicio').value;
            const fechaFin = document.getElementById('fechaFin').value;
            const descripcionPermiso = document.getElementById('descripcionPermiso').value.trim();
            
            // Validar datos de permiso
            if (!validarDatosPermiso(motivoPermiso, fechaInicio, fechaFin, descripcionPermiso)) {
                toggleLoading(false);
                return;
            }
            
            // Calcular días de permiso
            const inicio = new Date(fechaInicio);
            const fin = new Date(fechaFin);
            const diasPermiso = Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24)) + 1;
            
            // Crear objeto permiso
            const permiso = {
                nombre,
                celular,
                categoria,
                motivo: motivoPermiso,
                fechaInicio,
                fechaFin,
                diasPermiso,
                descripcion: descripcionPermiso
            };
            
            console.log('💾 Guardando permiso:', permiso);
            
            // Guardar en Firestore
            await guardarPermiso(permiso);
            
            // Mostrar éxito
            mostrarNotificacion(`Permiso registrado correctamente (${diasPermiso} día${diasPermiso > 1 ? 's' : ''})`);
        }
        
        // Limpiar formulario
        limpiarFormulario();
        
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarNotificacion('Error al registrar. Intenta de nuevo.', 'error');
    } finally {
        toggleLoading(false);
    }
});

// ========================================
// VALIDACIÓN DE CONEXIÓN
// ========================================

async function verificarConexion() {
    try {
        // Intenta hacer una consulta simple para verificar conexión
        const q = query(collection(db, COLECCION_LESIONES));
        await getDocs(q);
        console.log('✅ Conexión a Firebase establecida');
        return true;
    } catch (error) {
        console.error('❌ Error de conexión a Firebase:', error);
        mostrarNotificacion('Error de conexión. Verifica tu internet.', 'error');
        return false;
    }
}

// ========================================
// INICIALIZACIÓN
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Iniciando sistema de Lesiones y Permisos...');
    console.log('📋 Verificando elementos del DOM...');
    
    // Verificar que los elementos existan
    if (!tipoRegistroSelect) {
        console.error('❌ No se encontró el select de tipo de registro');
    }
    if (!camposLesion) {
        console.error('❌ No se encontró el contenedor de campos de lesión');
    }
    if (!camposPermiso) {
        console.error('❌ No se encontró el contenedor de campos de permiso');
    }
    
    try {
        // Verificar conexión
        const conectado = await verificarConexion();
        
        if (conectado) {
            console.log('✅ Sistema de Lesiones y Permisos inicializado correctamente');
            console.log('👉 Selecciona "Lesión" o "Permiso" para ver los campos adicionales');
        }
    } catch (error) {
        console.error('❌ Error en inicialización:', error);
        mostrarNotificacion('Error al inicializar el sistema', 'error');
    }
});