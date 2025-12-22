// URL base de la API - Se construye dinámicamente basada en el host actual
const API_URL = `${window.location.protocol}//${window.location.hostname}:3000/api`;

// Variables globales para elementos del DOM
let btnBuscar, btnImprimir, btnLimpiar;
let codigoEmpleadoInput, formEvaluacion, loadingMsg, errorMsg;
let scoreInputs, puntajeTotalElement;

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    btnBuscar = document.getElementById('btnBuscar');
    btnImprimir = document.getElementById('btnImprimir');
    btnLimpiar = document.getElementById('btnLimpiar');
    codigoEmpleadoInput = document.getElementById('codigoEmpleado');
    formEvaluacion = document.getElementById('formEvaluacion');
    loadingMsg = document.getElementById('loadingMsg');
    errorMsg = document.getElementById('errorMsg');

    // Inputs de puntaje
    scoreInputs = document.querySelectorAll('.score-input');
    puntajeTotalElement = document.getElementById('puntajeTotal');

    // Event Listeners
    btnBuscar.addEventListener('click', buscarEmpleado);
    codigoEmpleadoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            buscarEmpleado();
        }
    });

    scoreInputs.forEach(input => {
        input.addEventListener('input', function() {
            validarPuntaje(this);
            calcularPuntajeTotal();
        });
        input.addEventListener('blur', function() {
            validarPuntaje(this);
        });
    });

    btnImprimir.addEventListener('click', imprimirFormulario);
    btnLimpiar.addEventListener('click', limpiarFormulario);

    // Inicializar fechas con la fecha actual
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('fechaRH').value = hoy;
    document.getElementById('fechaSupervisor').value = hoy;
});

// Función para validar puntaje
function validarPuntaje(input) {
    const valor = parseInt(input.value);
    
    // Eliminar clases previas
    input.classList.remove('input-error', 'input-success');
    
    if (!input.value) {
        input.classList.add('input-error');
        return false;
    }
    
    if (isNaN(valor) || valor < 1 || valor > 4) {
        input.classList.add('input-error');
        input.value = '';
        mostrarNotificacion('⚠️ El puntaje debe estar entre 1 y 4', 'warning');
        return false;
    }
    
    input.classList.add('input-success');
    return true;
}

// Función para mostrar notificaciones
function mostrarNotificacion(mensaje, tipo = 'info') {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion notificacion-${tipo}`;
    notificacion.textContent = mensaje;
    
    // Agregar al body
    document.body.appendChild(notificacion);
    
    // Mostrar con animación
    setTimeout(() => notificacion.classList.add('show'), 10);
    
    // Duración según el tipo y longitud del mensaje
    let duracion = 3000; // Por defecto 3 segundos
    
    // Si es un mensaje de error o warning y es largo, darle más tiempo
    if ((tipo === 'error' || tipo === 'warning') && mensaje.length > 50) {
        duracion = 8000; // 8 segundos para mensajes largos de error/warning
    } else if (tipo === 'error' || tipo === 'warning') {
        duracion = 5000; // 5 segundos para errores/warnings cortos
    }
    
    // Ocultar después del tiempo calculado
    setTimeout(() => {
        notificacion.classList.remove('show');
        setTimeout(() => notificacion.remove(), 300);
    }, duracion);
}

// Función para buscar empleado
async function buscarEmpleado() {
    const codigo = codigoEmpleadoInput.value.trim();
    
    if (!codigo) {
        mostrarError('Por favor ingrese un código de empleado');
        return;
    }

    try {
        loadingMsg.style.display = 'inline';
        errorMsg.style.display = 'none';

        // 1. Buscar datos del empleado
        const response = await fetch(`${API_URL}/empleados/${codigo}`);
        const result = await response.json();

        if (!result.success) {
            loadingMsg.style.display = 'none';
            mostrarError(result.message || 'Empleado no encontrado');
            return;
        }

        llenarDatosEmpleado(result.data);

        // 2. Buscar si existe una evaluación guardada para este empleado
        loadingMsg.textContent = 'Buscando evaluación existente...';
        const evalResponse = await fetch(`${API_URL}/evaluaciones/${codigo}`);
        const evalResult = await evalResponse.json();

        loadingMsg.style.display = 'none';

        if (evalResult.success && evalResult.data) {
            // Encontró evaluación guardada - cargar todos los datos
            cargarEvaluacionExistente(evalResult.data);
            mostrarNotificacion('✓ Empleado encontrado. Se cargó evaluación existente del año actual', 'success');
            
            // Mostrar botón de solo imprimir
            mostrarBotonSoloImprimir();
        } else {
            // No hay evaluación guardada - formulario en blanco
            limpiarCamposEvaluacion();
            mostrarNotificacion('✓ Empleado encontrado. Puede llenar una nueva evaluación', 'success');
            
            // Ocultar botón de solo imprimir
            ocultarBotonSoloImprimir();
        }

    } catch (error) {
        loadingMsg.style.display = 'none';
        mostrarError('Error al conectar con el servidor: ' + error.message);
        console.error('Error:', error);
    }
}

// Función para llenar datos del empleado
function llenarDatosEmpleado(data) {
    document.getElementById('nombreEmpleado').value = data.NOMBRE || '';
    document.getElementById('departamento').value = data.Departamento || '';
    document.getElementById('puestoActual').value = data.Puesto || '';
    document.getElementById('nombreSupervisor').value = data.NombreSuperior || '';
    
    // Formatear fecha de ingreso
    if (data.FECHA_INGRESO) {
        const fecha = new Date(data.FECHA_INGRESO);
        document.getElementById('fechaIngreso').value = fecha.toLocaleDateString('es-ES');
    }
    
    mostrarNotificacion('✓ Empleado encontrado correctamente', 'success');
}

// Función para cargar evaluación existente en el formulario
function cargarEvaluacionExistente(eval) {
    console.log('Cargando evaluación existente:', eval);
    
    // Cargar puntajes
    if (eval.conocimientoPuesto) document.querySelector('input[name="conocimientoPuesto"]').value = eval.conocimientoPuesto;
    if (eval.confiabilidad) document.querySelector('input[name="confiabilidad"]').value = eval.confiabilidad;
    if (eval.entregaOportuna) document.querySelector('input[name="entregaOportuna"]').value = eval.entregaOportuna;
    if (eval.confidencialidad) document.querySelector('input[name="confidencialidad"]').value = eval.confidencialidad;
    if (eval.responsabilidad) document.querySelector('input[name="responsabilidad"]').value = eval.responsabilidad;
    if (eval.actitudServicio) document.querySelector('input[name="actitudServicio"]').value = eval.actitudServicio;
    if (eval.comunicacion) document.querySelector('input[name="comunicacion"]').value = eval.comunicacion;
    if (eval.innovacion) document.querySelector('input[name="innovacion"]').value = eval.innovacion;
    if (eval.disciplina) document.querySelector('input[name="disciplina"]').value = eval.disciplina;
    if (eval.trato) document.querySelector('input[name="trato"]').value = eval.trato;
    if (eval.utilizaEPP) document.querySelector('input[name="utilizaEPP"]').value = eval.utilizaEPP;
    if (eval.cuidaHerramientas) document.querySelector('input[name="cuidaHerramientas"]').value = eval.cuidaHerramientas;
    
    // Cargar resumen y acciones
    if (eval.resumen) document.getElementById('resumen').value = eval.resumen;
    if (eval.accionesCapacitacion) document.getElementById('accionesCapacitacion').value = eval.accionesCapacitacion;
    
    // Recalcular puntaje total
    calcularPuntajeTotal();
}

// Función para limpiar campos de evaluación
function limpiarCamposEvaluacion() {
    scoreInputs.forEach(input => {
        input.value = '';
        input.classList.remove('input-error', 'input-success');
    });
    document.getElementById('resumen').value = '';
    document.getElementById('accionesCapacitacion').value = '';
    puntajeTotalElement.textContent = '0';
}

// Función para mostrar botón "Solo Imprimir"
function mostrarBotonSoloImprimir() {
    let btnSoloImprimir = document.getElementById('btnSoloImprimir');
    if (!btnSoloImprimir) {
        // Crear el botón si no existe
        btnSoloImprimir = document.createElement('button');
        btnSoloImprimir.type = 'button';
        btnSoloImprimir.id = 'btnSoloImprimir';
        btnSoloImprimir.className = 'btn btn-info';
        btnSoloImprimir.textContent = '🖨️ Solo Imprimir';
        btnSoloImprimir.addEventListener('click', soloImprimir);
        
        // Insertar después del botón "Guardar e Imprimir"
        const formActions = document.querySelector('.form-actions');
        formActions.insertBefore(btnSoloImprimir, btnImprimir.nextSibling);
    }
    btnSoloImprimir.style.display = 'inline-block';
}

// Función para ocultar botón "Solo Imprimir"
function ocultarBotonSoloImprimir() {
    const btnSoloImprimir = document.getElementById('btnSoloImprimir');
    if (btnSoloImprimir) {
        btnSoloImprimir.style.display = 'none';
    }
}

// Función para mostrar error
function mostrarError(mensaje) {
    errorMsg.textContent = mensaje;
    errorMsg.style.display = 'inline';
    
    // Limpiar campos
    document.getElementById('nombreEmpleado').value = '';
    document.getElementById('departamento').value = '';
    document.getElementById('puestoActual').value = '';
    document.getElementById('fechaIngreso').value = '';
}

// Función para calcular puntaje total
function calcularPuntajeTotal() {
    let total = 0;
    scoreInputs.forEach(input => {
        const valor = parseInt(input.value) || 0;
        if (valor >= 1 && valor <= 4) {
            total += valor;
        }
    });
    puntajeTotalElement.textContent = total;
}

// Función para guardar evaluación en SharePoint
async function guardarEvaluacion() {
    // Validar que se haya buscado un empleado
    if (!document.getElementById('nombreEmpleado').value) {
        mostrarNotificacion('⚠️ Por favor busque un empleado primero', 'warning');
        return false;
    }

    // Validar que todos los campos de puntaje estén llenos y sean válidos
    let todosCompletos = true;
    let mensajesError = [];
    
    scoreInputs.forEach((input, index) => {
        const valor = parseInt(input.value);
        if (!input.value) {
            todosCompletos = false;
            input.classList.add('input-error');
            mensajesError.push(`Falta completar el factor ${index + 1}`);
        } else if (isNaN(valor) || valor < 1 || valor > 4) {
            todosCompletos = false;
            input.classList.add('input-error');
            mensajesError.push(`El factor ${index + 1} debe estar entre 1 y 4`);
        }
    });

    if (!todosCompletos) {
        mostrarNotificacion('⚠️ Complete todos los campos de evaluación con valores entre 1 y 4', 'error');
        return false;
    }

    // Recopilar datos del formulario (solo campos que existen en SharePoint)
    const evaluacion = {
        codigoEmpleado: document.getElementById('codigoEmpleado').value.trim(),
        nombreEmpleado: document.getElementById('nombreEmpleado').value.trim(),
        fechaIngreso: document.getElementById('fechaIngreso').value.trim(),
        puestoActual: document.getElementById('puestoActual').value.trim(),
        departamento: document.getElementById('departamento').value.trim(),
        conocimientoPuesto: parseInt(document.querySelector('input[name="conocimientoPuesto"]').value) || 0,
        confiabilidad: parseInt(document.querySelector('input[name="confiabilidad"]').value) || 0,
        entregaOportuna: parseInt(document.querySelector('input[name="entregaOportuna"]').value) || 0,
        confidencialidad: parseInt(document.querySelector('input[name="confidencialidad"]').value) || 0,
        responsabilidad: parseInt(document.querySelector('input[name="responsabilidad"]').value) || 0,
        actitudServicio: parseInt(document.querySelector('input[name="actitudServicio"]').value) || 0,
        comunicacion: parseInt(document.querySelector('input[name="comunicacion"]').value) || 0,
        innovacion: parseInt(document.querySelector('input[name="innovacion"]').value) || 0,
        disciplina: parseInt(document.querySelector('input[name="disciplina"]').value) || 0,
        trato: parseInt(document.querySelector('input[name="trato"]').value) || 0,
        utilizaEPP: parseInt(document.querySelector('input[name="utilizaEPP"]').value) || 0,
        cuidaHerramientas: parseInt(document.querySelector('input[name="cuidaHerramientas"]').value) || 0,
        puntajeTotal: parseInt(document.getElementById('puntajeTotal').textContent) || 0,
        resumen: document.getElementById('resumen').value.trim(),
        accionesCapacitacion: document.getElementById('accionesCapacitacion').value.trim(),
        nombreSupervisor: document.getElementById('nombreSupervisor').value.trim()
    };

    // Debug: Mostrar en consola los valores capturados
    console.log('=== DATOS CAPTURADOS DEL FORMULARIO ===');
    console.log('Datos:', evaluacion);
    console.log('Puntaje Total:', evaluacion.puntajeTotal);
    console.log('Puesto Actual:', evaluacion.puestoActual);
    console.log('Nombre Supervisor:', evaluacion.nombreSupervisor);

    try {
        const response = await fetch(`${API_URL}/evaluaciones`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(evaluacion)
        });

        const result = await response.json();

        if (result.success) {
            mostrarNotificacion('✓ Evaluación guardada exitosamente en SharePoint', 'success');
            return true; // Retornar éxito
        } else {
            // Mostrar mensaje de error más específico
            if (result.message.includes('Ya existe una evaluación')) {
                mostrarNotificacion('⚠️ ' + result.message, 'warning');
            } else if (result.message.includes('tenant') || result.message.includes('Azure')) {
                mostrarNotificacion('⚠️ Configuración de SharePoint incompleta. Contacte al administrador.', 'warning');
            } else {
                mostrarNotificacion('❌ Error al guardar: ' + result.message, 'error');
            }
            return false; // Retornar fallo
        }
    } catch (error) {
        mostrarNotificacion('❌ Error al conectar con el servidor: ' + error.message, 'error');
        console.error('Error:', error);
        return false; // Retornar fallo
    }
}

// Función para imprimir formulario
async function imprimirFormulario() {
    console.log('=== BOTÓN IMPRIMIR CLICKEADO ===');
    
    // Validar que se haya buscado un empleado
    if (!document.getElementById('nombreEmpleado').value) {
        console.log('Error: No hay empleado buscado');
        mostrarNotificacion('⚠️ Por favor busque un empleado primero', 'warning');
        return;
    }
    console.log('✓ Empleado encontrado');

    // Validar que todos los campos de evaluación estén completos
    const scoreInputs = document.querySelectorAll('.score-input');
    let camposIncompletos = false;
    let camposInvalidos = false;
    
    console.log('Validando', scoreInputs.length, 'campos de puntaje...');
    
    scoreInputs.forEach((input, index) => {
        const valor = parseInt(input.value);
        console.log(`Campo ${index + 1}:`, input.value, '-> parseado:', valor);
        
        if (!input.value || input.value.trim() === '') {
            camposIncompletos = true;
            input.classList.add('input-error');
            console.log(`  ⚠️ Campo ${index + 1} está vacío`);
        } else if (isNaN(valor) || valor < 1 || valor > 4) {
            camposInvalidos = true;
            input.classList.add('input-error');
            console.log(`  ⚠️ Campo ${index + 1} tiene valor inválido:`, valor);
        } else {
            input.classList.remove('input-error');
            console.log(`  ✓ Campo ${index + 1} OK`);
        }
    });

    if (camposIncompletos) {
        console.log('Error: Campos incompletos detectados');
        mostrarNotificacion('⚠️ Complete todos los campos de evaluación (12 factores) antes de guardar/imprimir', 'warning');
        return;
    }

    if (camposInvalidos) {
        console.log('Error: Campos con valores inválidos detectados');
        mostrarNotificacion('⚠️ Todos los puntajes deben estar entre 1 y 4', 'warning');
        return;
    }

    console.log('✓ Validación completada. Procediendo a guardar...');
    
    // Primero guardar en SharePoint
    btnImprimir.disabled = true;
    btnImprimir.textContent = 'Guardando...';
    
    const guardadoExitoso = await guardarEvaluacion();
    console.log('Resultado del guardado:', guardadoExitoso);
    
    if (!guardadoExitoso) {
        console.log('Error: No se pudo guardar en SharePoint');
        btnImprimir.disabled = false;
        btnImprimir.textContent = 'Guardar e Imprimir';
        return; // Si no se guardó exitosamente, no imprimir
    }

    console.log('✓ Guardado exitoso. Procediendo a imprimir...');
    
    // Si se guardó exitosamente, proceder a imprimir
    btnImprimir.textContent = 'Imprimiendo...';
    
    // Ocultar botones y elementos no imprimibles antes de imprimir
    const nav = document.querySelector('.main-nav');
    const footer = document.querySelector('footer');
    const formActions = document.querySelector('.form-actions');
    const searchButton = document.getElementById('btnBuscar');
    const loadingElement = document.getElementById('loadingMsg');
    const errorElement = document.getElementById('errorMsg');
    
    nav.style.display = 'none';
    footer.style.display = 'none';
    formActions.style.display = 'none';
    searchButton.style.display = 'none';
    loadingElement.style.display = 'none';
    errorElement.style.display = 'none';

    // Hacer readonly los inputs de búsqueda
    codigoEmpleadoInput.style.border = 'none';
    codigoEmpleadoInput.style.background = 'transparent';

    // Imprimir
    window.print();

    // Restaurar elementos después de imprimir
    setTimeout(() => {
        nav.style.display = 'block';
        footer.style.display = 'block';
        formActions.style.display = 'flex';
        searchButton.style.display = 'inline-block';
        codigoEmpleadoInput.style.border = '';
        codigoEmpleadoInput.style.background = '';
        btnImprimir.disabled = false;
        btnImprimir.textContent = 'Guardar e Imprimir';
    }, 100);
}

// Función para solo imprimir (sin guardar)
async function soloImprimir() {
    console.log('=== SOLO IMPRIMIR ===');
    
    // Validar que haya datos cargados
    if (!document.getElementById('nombreEmpleado').value) {
        mostrarNotificacion('⚠️ Por favor busque un empleado primero', 'warning');
        return;
    }

    // Ocultar botones y elementos no imprimibles
    const nav = document.querySelector('.main-nav');
    const footer = document.querySelector('footer');
    const formActions = document.querySelector('.form-actions');
    const searchButton = document.getElementById('btnBuscar');
    const loadingElement = document.getElementById('loadingMsg');
    const errorElement = document.getElementById('errorMsg');
    
    nav.style.display = 'none';
    footer.style.display = 'none';
    formActions.style.display = 'none';
    searchButton.style.display = 'none';
    loadingElement.style.display = 'none';
    errorElement.style.display = 'none';

    // Hacer readonly los inputs de búsqueda
    codigoEmpleadoInput.style.border = 'none';
    codigoEmpleadoInput.style.background = 'transparent';

    // Imprimir
    window.print();

    // Restaurar elementos después de imprimir
    setTimeout(() => {
        nav.style.display = 'block';
        footer.style.display = 'block';
        formActions.style.display = 'flex';
        searchButton.style.display = 'inline-block';
        codigoEmpleadoInput.style.border = '';
        codigoEmpleadoInput.style.background = '';
    }, 100);
}

// Función para limpiar formulario
function limpiarFormulario() {
    if (confirm('¿Está seguro que desea limpiar el formulario?')) {
        formEvaluacion.reset();
        puntajeTotalElement.textContent = '0';
        errorMsg.style.display = 'none';
    }
}
