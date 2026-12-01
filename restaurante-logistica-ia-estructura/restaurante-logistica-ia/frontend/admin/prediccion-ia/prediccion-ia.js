"use strict";

/* =========================================================
   SABORSTOCK - AGENTE IA DE INVENTARIO Y ABASTECIMIENTO

   Metodología de desarrollo: CRISP-DM
   Técnica de predicción: promedio móvil
   Motor de decisiones: reglas de inventario

   IMPORTANTE:
   - Los datos de demostración no son datos reales.
   - La asistente funciona con reglas locales; no es un LLM.
   - Las pruebas verifican el comportamiento del prototipo.
========================================================= */

const CLAVES = {
    inventario: "restaurante_ia_inventario",
    pedidos: "restaurante_ia_pedidos",
    proveedores: "restaurante_ia_proveedores"
};

const CONFIG = {
    periodosHistoricos: 7,
    diasSeguridad: 3
};

let productos = [];
let resultados = [];
let grafico = null;
let ultimoAnalisis = null;
let toastTimeout = null;
let inventarioEsDemo = false;
let analisisEjecutado = false;

/* =========================================================
   DATOS DE DEMOSTRACIÓN
========================================================= */

const inventarioDemo = [
    {
        id: "demo-1",
        nombre: "Lomo de res",
        categoria: "Carnes",
        stock: 25,
        stockMinimo: 10,
        unidad: "kg",
        consumoHistorico: [3, 4, 3, 5, 4, 3, 4]
    },
    {
        id: "demo-2",
        nombre: "Pollo",
        categoria: "Aves",
        stock: 8,
        stockMinimo: 10,
        unidad: "kg",
        consumoHistorico: [3, 4, 4, 5, 4, 3, 5]
    },
    {
        id: "demo-3",
        nombre: "Pescado",
        categoria: "Pescados",
        stock: 15,
        stockMinimo: 5,
        unidad: "kg",
        consumoHistorico: [2, 2, 3, 2, 3, 2, 3]
    },
    {
        id: "demo-4",
        nombre: "Arroz",
        categoria: "Abarrotes",
        stock: 5,
        stockMinimo: 10,
        unidad: "kg",
        consumoHistorico: [4, 5, 4, 6, 5, 4, 5]
    },
    {
        id: "demo-5",
        nombre: "Tomate",
        categoria: "Verduras",
        stock: 30,
        stockMinimo: 10,
        unidad: "kg",
        consumoHistorico: [3, 4, 3, 4, 5, 4, 3]
    },
    {
        id: "demo-6",
        nombre: "Aceite",
        categoria: "Abarrotes",
        stock: 0,
        stockMinimo: 5,
        unidad: "L",
        consumoHistorico: [1, 2, 1, 2, 2, 1, 2]
    },
    {
        id: "demo-7",
        nombre: "Leche",
        categoria: "Lácteos",
        stock: 20,
        stockMinimo: 8,
        unidad: "L",
        consumoHistorico: [2, 2, 3, 2, 2, 3, 2]
    }
];

/* =========================================================
   FUNCIONES AUXILIARES
========================================================= */

function obtenerElemento(id) {
    return document.getElementById(id);
}

function numero(valor, defecto = 0) {
    if (valor === null || valor === undefined || valor === "") {
        return defecto;
    }

    const convertido = Number(valor);

    return Number.isFinite(convertido) ? convertido : defecto;
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

function redondear(valor, decimales = 2) {
    const factor = 10 ** decimales;
    return Math.round((numero(valor) + Number.EPSILON) * factor) / factor;
}

function formatearCantidad(valor) {
    return new Intl.NumberFormat("es-PE", {
        maximumFractionDigits: 2
    }).format(numero(valor));
}

function nombreUnidad(unidad) {
    const u = String(unidad || "unidades").toLowerCase();

    if (u === "kg" || u === "kilo" || u === "kilos") return "kg";
    if (u === "l" || u === "litro" || u === "litros") return "L";
    if (u === "g" || u === "gramo" || u === "gramos") return "g";
    if (u === "ml") return "ml";
    if (u === "unidad" || u === "unidades" || u === "und") return "unid.";

    return unidad || "unid.";
}

function mostrarToast(mensaje) {
    const toast = obtenerElemento("toast");

    if (!toast) return;

    toast.textContent = mensaje;
    toast.classList.add("visible");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("visible");
    }, 3200);
}

function guardarLocalStorage(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
        return true;
    } catch (error) {
        console.error("No se pudo guardar en localStorage:", error);
        mostrarToast("No se pudieron guardar los datos en este navegador.");
        return false;
    }
}

function leerLocalStorage(clave) {
    try {
        const valor = localStorage.getItem(clave);

        if (!valor) return null;

        return JSON.parse(valor);
    } catch (error) {
        console.warn(`No se pudo leer ${clave}:`, error);
        return null;
    }
}

/* =========================================================
   CARGA Y NORMALIZACIÓN DEL INVENTARIO

   Se aceptan algunos nombres de propiedades habituales.
   Si el inventario real usa otros nombres, adapta aquí
   el mapeo para conservar la compatibilidad.
========================================================= */

function normalizarProducto(item, indice) {
    const nombre = item.nombre
        ?? item.producto
        ?? item.name
        ?? item.nombreProducto
        ?? `Producto ${indice + 1}`;

    const stock = numero(
        item.stock
        ?? item.stockActual
        ?? item.cantidad
        ?? item.cantidadActual
    );

    const stockMinimo = numero(
        item.stockMinimo
        ?? item.stock_minimo
        ?? item.minimo
        ?? item.stockMin
    );

    const historico = Array.isArray(item.consumoHistorico)
        ? item.consumoHistorico
        : Array.isArray(item.historialConsumo)
            ? item.historialConsumo
            : Array.isArray(item.consumos)
                ? item.consumos
                : null;

    const historicoValido = historico
        ? historico.map(valor => numero(valor, NaN))
            .filter(valor => Number.isFinite(valor) && valor >= 0)
        : null;

    return {
        id: String(item.id ?? item.codigo ?? `producto-${indice + 1}`),
        nombre: String(nombre),
        categoria: String(item.categoria ?? item.tipo ?? "Sin categoría"),
        stock: Math.max(0, stock),
        stockMinimo: Math.max(0, stockMinimo),
        unidad: nombreUnidad(item.unidad ?? item.unidadMedida ?? "unid."),
        consumoHistorico: historicoValido,
        precio: numero(item.precio ?? item.costoUnitario, 0)
    };
}

function cargarInventario() {
    const guardado = leerLocalStorage(CLAVES.inventario);

    let lista = null;

    if (Array.isArray(guardado) && guardado.length > 0) {
        lista = guardado;
    } else if (
        guardado &&
        Array.isArray(guardado.productos) &&
        guardado.productos.length > 0
    ) {
        lista = guardado.productos;
    }

    if (lista) {
        inventarioEsDemo = false;
        productos = lista.map(normalizarProducto);
    } else {
        inventarioEsDemo = true;
        productos = inventarioDemo.map(normalizarProducto);

        console.info(
            "SaborStock: se utiliza el inventario de demostración."
        );
    }

    poblarFiltros();
    actualizarEstadoDatos();
}

function actualizarEstadoDatos() {
    const estado = obtenerElemento("estadoDatos");
    const detalle = obtenerElemento("detalleDatos");

    if (estado) {
        estado.textContent = inventarioEsDemo ? "Demo" : "Cargado";
    }

    if (detalle) {
        detalle.textContent = inventarioEsDemo
            ? "Inventario de ejemplo"
            : "Inventario de localStorage";
    }
}

/* =========================================================
   FILTROS
========================================================= */

function poblarFiltros() {
    const selectorProducto = obtenerElemento("producto");
    const selectorCategoria = obtenerElemento("categoria");

    if (!selectorProducto || !selectorCategoria) return;

    const productoSeleccionado = selectorProducto.value || "todos";
    const categoriaSeleccionada = selectorCategoria.value || "todas";

    selectorProducto.innerHTML =
        '<option value="todos">Todos los productos</option>';

    selectorCategoria.innerHTML =
        '<option value="todas">Todas las categorías</option>';

    productos.forEach(producto => {
        const opcion = document.createElement("option");

        opcion.value = producto.id;
        opcion.textContent = producto.nombre;

        selectorProducto.appendChild(opcion);
    });

    const categorias = [
        ...new Set(productos.map(p => p.categoria))
    ].sort((a, b) => a.localeCompare(b, "es"));

    categorias.forEach(categoria => {
        const opcion = document.createElement("option");

        opcion.value = categoria;
        opcion.textContent = categoria;

        selectorCategoria.appendChild(opcion);
    });

    if ([...selectorProducto.options].some(o => o.value === productoSeleccionado)) {
        selectorProducto.value = productoSeleccionado;
    }

    if ([...selectorCategoria.options].some(o => o.value === categoriaSeleccionada)) {
        selectorCategoria.value = categoriaSeleccionada;
    }
}

function obtenerProductosFiltrados() {
    const idProducto = obtenerElemento("producto")?.value || "todos";
    const categoria = obtenerElemento("categoria")?.value || "todas";

    return productos.filter(producto => {
        const coincideProducto =
            idProducto === "todos" || producto.id === idProducto;

        const coincideCategoria =
            categoria === "todas" || producto.categoria === categoria;

        return coincideProducto && coincideCategoria;
    });
}

/* =========================================================
   PEDIDOS PENDIENTES

   Se descuentan pedidos pendientes para evitar sugerir
   nuevamente cantidades que ya están solicitadas.
========================================================= */

function obtenerCantidadPendiente(producto) {
    const pedidosGuardados = leerLocalStorage(CLAVES.pedidos);

    if (!Array.isArray(pedidosGuardados)) return 0;

    return pedidosGuardados.reduce((total, pedido) => {
        const estado = String(
            pedido.estado ?? pedido.estadoPedido ?? ""
        ).toLowerCase();

        const pendiente =
            estado.includes("pendiente") ||
            estado.includes("enviado") ||
            estado.includes("proceso");

        if (!pendiente) return total;

        const detalles = Array.isArray(pedido.detalles)
            ? pedido.detalles
            : Array.isArray(pedido.productos)
                ? pedido.productos
                : [pedido];

        return total + detalles.reduce((suma, detalle) => {
            const id = String(
                detalle.productoId
                ?? detalle.idProducto
                ?? detalle.id
                ?? ""
            );

            const nombre = String(
                detalle.nombreProducto
                ?? detalle.producto
                ?? detalle.nombre
                ?? ""
            ).toLowerCase();

            const coincide =
                (id && id === producto.id) ||
                (nombre && nombre === producto.nombre.toLowerCase());

            if (!coincide) return suma;

            const cantidad = numero(
                detalle.cantidad
                ?? detalle.cantidadSolicitada
                ?? detalle.cantidadPedido
            );

            return suma + Math.max(0, cantidad);
        }, 0);
    }, 0);
}

/* =========================================================
   TÉCNICA DE PREDICCIÓN: PROMEDIO MÓVIL

   Si existe un historial de consumo, calcula el promedio
   de los últimos periodos disponibles.

   Si no existe, no inventa un historial: utiliza una
   estimación de demostración basada en el stock mínimo.
========================================================= */

function calcularPromedioMovil(historial) {
    if (!Array.isArray(historial) || historial.length === 0) {
        return null;
    }

    const datos = historial
        .map(valor => numero(valor, NaN))
        .filter(valor => Number.isFinite(valor) && valor >= 0)
        .slice(-CONFIG.periodosHistoricos);

    if (datos.length === 0) return null;

    const suma = datos.reduce((total, valor) => total + valor, 0);

    return {
        promedio: suma / datos.length,
        periodos: datos.length,
        datos
    };
}

function calcularDemanda(producto, dias) {
    const calculo = calcularPromedioMovil(producto.consumoHistorico);

    if (calculo) {
        return {
            demanda: redondear(calculo.promedio * dias),
            consumoDiario: calculo.promedio,
            metodo: "Promedio móvil",
            datosHistoricos: true,
            periodos: calculo.periodos
        };
    }

    /*
     * Estimación demostrativa.
     * NO representa una predicción entrenada con datos reales.
     */
    const consumoDiarioDemo = Math.max(
        0.1,
        producto.stockMinimo / 7
    );

    return {
        demanda: redondear(consumoDiarioDemo * dias),
        consumoDiario: consumoDiarioDemo,
        metodo: "Estimación demostrativa",
        datosHistoricos: false,
        periodos: 0
    };
}

/* =========================================================
   MOTOR DE DECISIONES DEL AGENTE
========================================================= */

function analizarProducto(producto, dias) {
    const prediccion = calcularDemanda(producto, dias);
    const pendiente = obtenerCantidadPendiente(producto);

    const demandaDiaria = prediccion.consumoDiario;

    /*
     * Objetivo de stock:
     * demanda estimada + stock de seguridad.
     *
     * El stock de seguridad se calcula como tres días
     * de consumo estimado, sin incluir pedidos pendientes.
     */
    const stockSeguridad = redondear(
        demandaDiaria * CONFIG.diasSeguridad
    );

    const stockObjetivo = redondear(
        prediccion.demanda + stockSeguridad
    );

    const stockProyectado = redondear(
        producto.stock - prediccion.demanda
    );

    const cantidadSugerida = Math.max(
        0,
        redondear(
            stockObjetivo - producto.stock - pendiente
        )
    );

    let prioridad = "Baja";
    let motivo = "El stock parece suficiente para el periodo.";

    const riesgoStockMinimo =
        producto.stock <= producto.stockMinimo;

    const riesgoDemanda =
        prediccion.demanda > producto.stock;

    const riesgoPedido =
        cantidadSugerida > 0;

    if (producto.stock <= 0) {
        prioridad = "Alta";
        motivo = "No hay existencias disponibles.";
    } else if (riesgoStockMinimo && riesgoDemanda) {
        prioridad = "Alta";
        motivo = "El stock está en el mínimo o por debajo y no cubre la demanda estimada.";
    } else if (riesgoStockMinimo || riesgoDemanda) {
        prioridad = "Media";
        motivo = riesgoStockMinimo
            ? "El stock está en el mínimo o por debajo."
            : "La demanda estimada supera las existencias.";
    } else if (riesgoPedido) {
        prioridad = "Media";
        motivo = "Conviene revisar la reposición para mantener stock de seguridad.";
    }

    return {
        ...producto,
        dias,
        prediccion,
        demanda: prediccion.demanda,
        consumoDiario: prediccion.consumoDiario,
        metodo: prediccion.metodo,
        datosHistoricos: prediccion.datosHistoricos,
        periodosHistoricos: prediccion.periodos,
        stockSeguridad,
        stockObjetivo,
        stockProyectado,
        pendiente,
        cantidadSugerida,
        prioridad,
        motivo,
        requiereReposicion: cantidadSugerida > 0
    };
}

/* =========================================================
   EJECUTAR EL ANÁLISIS
========================================================= */

function ejecutarAnalisis(mostrarAviso = true) {
    const lista = obtenerProductosFiltrados();
    const dias = numero(obtenerElemento("periodo")?.value, 30);

    if (lista.length === 0) {
        resultados = [];
        actualizarInterfaz();
        mostrarToast("No hay productos para analizar con estos filtros.");
        return;
    }

    resultados = lista.map(producto => analizarProducto(producto, dias));

    ultimoAnalisis = {
        fecha: new Date(),
        dias,
        cantidadProductos: resultados.length
    };

    analisisEjecutado = true;

    actualizarInterfaz();
    ejecutarPruebas();

    if (mostrarAviso) {
        mostrarToast("Análisis terminado. Revisa las recomendaciones.");
    }
}

/* =========================================================
   ACTUALIZAR LA INTERFAZ
========================================================= */

function actualizarInterfaz() {
    actualizarTarjetas();
    actualizarGrafico();
    actualizarRecomendacion();
    actualizarTabla();
    actualizarFechaAnalisis();
    actualizarEstadoDatos();
}

function actualizarTarjetas() {
    const total = resultados.length;

    const requieren = resultados.filter(
        p => p.requiereReposicion
    ).length;

    const demanda = resultados.reduce(
        (totalDemanda, p) => totalDemanda + p.demanda,
        0
    );

    const todosConHistorico =
        resultados.length > 0 &&
        resultados.every(p => p.datosHistoricos);

    obtenerElemento("productosAnalizados").textContent = total;
    obtenerElemento("requierenReposicion").textContent = requieren;

    obtenerElemento("demandaEstimada").textContent =
        formatearCantidad(demanda);

    obtenerElemento("unidadDemanda").textContent =
        todosConHistorico
            ? "Suma de unidades según los productos"
            : "Estimación del periodo seleccionado";

    const estado = obtenerElemento("estadoDatos");
    const detalle = obtenerElemento("detalleDatos");

    if (estado && detalle) {
        if (inventarioEsDemo) {
            estado.textContent = "Demo";
            detalle.textContent = "Inventario de ejemplo";
        } else if (todosConHistorico) {
            estado.textContent = "Histórico";
            detalle.textContent = "Consumo histórico disponible";
        } else {
            estado.textContent = "Parcial";
            detalle.textContent = "Faltan datos históricos";
        }
    }
}

function actualizarFechaAnalisis() {
    const elemento = obtenerElemento("fechaAnalisis");
    const fecha = obtenerElemento("fechaActual");

    const opciones = {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    };

    const ahora = new Date();

    if (elemento) {
        elemento.textContent = "Último análisis: " +
            ahora.toLocaleString("es-PE", opciones);
    }

    if (fecha) {
        fecha.textContent = ahora.toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }
}

/* =========================================================
   GRÁFICO
========================================================= */

function actualizarGrafico() {
    const canvas = obtenerElemento("graficoPrediccion");

    if (!canvas || typeof Chart === "undefined") return;

    const dias = numero(obtenerElemento("periodo")?.value, 30);
    const textoPeriodo = obtenerElemento("textoPeriodo");

    if (textoPeriodo) {
        textoPeriodo.textContent =
            `Demanda estimada para los próximos ${dias} días.`;
    }

    const etiquetas = resultados.map(p => p.nombre);
    const stocks = resultados.map(p => p.stock);
    const demandas = resultados.map(p => p.demanda);
    const minimos = resultados.map(p => p.stockMinimo);

    if (grafico) {
        grafico.destroy();
    }

    grafico = new Chart(canvas, {
        type: "bar",
        data: {
            labels: etiquetas,
            datasets: [
                {
                    label: "Stock actual",
                    data: stocks,
                    backgroundColor: "#13845a",
                    borderRadius: 5
                },
                {
                    label: "Demanda estimada",
                    data: demandas,
                    backgroundColor: "#f2a43a",
                    borderRadius: 5
                },
                {
                    label: "Stock mínimo",
                    data: minimos,
                    type: "line",
                    borderColor: "#3985c6",
                    backgroundColor: "#3985c6",
                    borderDash: [5, 5],
                    pointRadius: 2,
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: "index",
                intersect: false
            },
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        usePointStyle: true,
                        boxWidth: 8,
                        padding: 16,
                        font: {
                            family: "Inter",
                            size: 10
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label(context) {
                            return `${context.dataset.label}: ${formatearCantidad(context.raw)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        maxRotation: 35,
                        minRotation: 0,
                        font: {
                            family: "Inter",
                            size: 10
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    },
                    grid: {
                        color: "#edf2ef"
                    }
                }
            }
        }
    });
}

/* =========================================================
   RECOMENDACIÓN GENERAL
========================================================= */

function actualizarRecomendacion() {
    const contenedor = obtenerElemento("recomendacionIA");
    if (!contenedor) return;

    const urgentes = resultados.filter(p => p.prioridad === "Alta");
    const reposicion = resultados.filter(p => p.requiereReposicion);

    if (resultados.length === 0) {
        contenedor.textContent = "No hay productos para analizar.";
        return;
    }

    const titulo = reposicion.length > 0
        ? `Se identificaron ${reposicion.length} producto(s) que requieren reposición.`
        : "No se identificaron necesidades de reposición con las reglas actuales.";

    const descripcion = inventarioEsDemo
        ? "Se utilizan datos de demostración. Las cantidades deben validarse con el inventario real."
        : "La recomendación se basa en el inventario disponible, el consumo registrado y las reglas configuradas.";

    const recomendaciones = [...reposicion]
        .sort((a, b) => {
            const orden = { Alta: 0, Media: 1, Baja: 2 };
            return orden[a.prioridad] - orden[b.prioridad];
        })
        .slice(0, 5);

    contenedor.innerHTML = `
        <p><strong>${escaparHTML(titulo)}</strong></p>
        <p>${escaparHTML(descripcion)}</p>
        <div class="lista-recomendaciones">
            ${
                recomendaciones.length
                    ? recomendaciones.map(p => `
                        <div class="item-recomendacion">
                            <i class="bi bi-check-circle-fill"></i>
                            <div>
                                <strong>${escaparHTML(p.nombre)}: comprar ${formatearCantidad(p.cantidadSugerida)} ${escaparHTML(p.unidad)}</strong>
                                <small>
                                    Prioridad ${escaparHTML(p.prioridad.toLowerCase())}.
                                    ${escaparHTML(p.motivo)}
                                </small>
                            </div>
                        </div>
                    `).join("")
                    : `<p>No se necesitan compras según estas reglas.</p>`
            }
        </div>
        <p class="texto-secundario">
            Revisa las cantidades antes de generar una orden de compra.
        </p>
    `;
}

/* =========================================================
   TABLA DE PREDICCIONES
========================================================= */

function actualizarTabla() {
    const tbody = obtenerElemento("tablaPredicciones");
    if (!tbody) return;

    if (resultados.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="6" class="sin-datos">
                No hay productos para mostrar.
            </td></tr>
        `;
        return;
    }

    const lista = [...resultados].sort((a, b) => {
        const orden = { Alta: 0, Media: 1, Baja: 2 };

        if (orden[a.prioridad] !== orden[b.prioridad]) {
            return orden[a.prioridad] - orden[b.prioridad];
        }

        return b.cantidadSugerida - a.cantidadSugerida;
    });

    tbody.innerHTML = lista.map(p => {
        const claseStock =
            p.stock <= p.stockMinimo ? "stock-critico" : "";

        return `
            <tr>
                <td>
                    <div class="producto-celda">
                        <i class="bi bi-box-seam"></i>
                        ${escaparHTML(p.nombre)}
                    </div>
                </td>
                <td class="${claseStock}">
                    ${formatearCantidad(p.stock)} ${escaparHTML(p.unidad)}
                </td>
                <td>
                    ${formatearCantidad(p.stockMinimo)} ${escaparHTML(p.unidad)}
                </td>
                <td>
                    ${formatearCantidad(p.demanda)} ${escaparHTML(p.unidad)}
                </td>
                <td>
                    ${
                        p.requiereReposicion
                            ? `Comprar ${formatearCantidad(p.cantidadSugerida)} ${escaparHTML(p.unidad)}`
                            : "Sin compra sugerida"
                    }
                </td>
                <td>
                    <span class="prioridad ${p.prioridad.toLowerCase()}">
                        ${escaparHTML(p.prioridad)}
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}

/* =========================================================
   PRUEBAS AUTOMÁTICAS DEL PROTOTIPO
========================================================= */

function ejecutarPruebas() {
    const pruebas = [];

    function registrar(nombre, correcto, detalle) {
        pruebas.push({
            nombre,
            correcto: Boolean(correcto),
            detalle
        });
    }

    // Prueba 1: comprobar que hay productos.
    registrar(
        "Carga de inventario",
        resultados.length > 0,
        `${resultados.length} producto(s) analizados.`
    );

    // Prueba 2: comprobar que no hay cantidades negativas.
    const cantidadesValidas = resultados.every(p =>
        p.stock >= 0 &&
        p.stockMinimo >= 0 &&
        p.demanda >= 0 &&
        p.cantidadSugerida >= 0
    );

    registrar(
        "Validación de cantidades",
        cantidadesValidas,
        cantidadesValidas
            ? "No se encontraron cantidades negativas."
            : "Hay una cantidad negativa que debe revisarse."
    );

    // Prueba 3: un stock cero debe tener prioridad alta.
    const productosSinStock = resultados.filter(p => p.stock === 0);

    const stockCeroCorrecto = productosSinStock.every(
        p => p.prioridad === "Alta"
    );

    registrar(
        "Detección de stock cero",
        stockCeroCorrecto,
        productosSinStock.length
            ? `${productosSinStock.length} producto(s) sin existencias revisados.`
            : "No hay productos con stock cero en la selección."
    );

    // Prueba 4: el promedio móvil debe calcularse correctamente.
    const promedioPrueba = calcularPromedioMovil([2, 4, 6]);

    const promedioCorrecto =
        promedioPrueba !== null &&
        promedioPrueba.promedio === 4;

    registrar(
        "Cálculo del promedio móvil",
        promedioCorrecto,
        promedioCorrecto
            ? "La prueba con [2, 4, 6] devuelve 4."
            : "El promedio calculado no coincide con el resultado esperado."
    );

    // Prueba 5: la sugerencia no debe ser negativa.
    const sugerenciasValidas = resultados.every(
        p => p.cantidadSugerida >= 0
    );

    registrar(
        "Cantidad de reposición",
        sugerenciasValidas,
        sugerenciasValidas
            ? "Todas las cantidades sugeridas son cero o positivas."
            : "Se detectó una sugerencia negativa."
    );

    // Prueba 6: los productos con necesidad de reposición
    // deben coincidir con las sugerencias positivas.
    const reglasConsistentes = resultados.every(p =>
        p.requiereReposicion === (p.cantidadSugerida > 0)
    );

    registrar(
        "Consistencia de recomendaciones",
        reglasConsistentes,
        reglasConsistentes
            ? "Las recomendaciones coinciden con las cantidades calculadas."
            : "Hay recomendaciones que no coinciden con su cantidad."
    );

    mostrarPruebas(pruebas);
}

function mostrarPruebas(pruebas) {
    const resumen = obtenerElemento("resumenPruebas");
    const tbody = obtenerElemento("tablaPruebas");

    if (!resumen || !tbody) return;

    const aprobadas = pruebas.filter(p => p.correcto).length;
    const fallidas = pruebas.length - aprobadas;

    resumen.innerHTML = `
        <article class="prueba-resumen">
            <i class="bi bi-clipboard-check"></i>
            <div>
                <h3>Pruebas ejecutadas</h3>
                <strong>${pruebas.length} pruebas</strong>
                <p>Comprobaciones automáticas del prototipo.</p>
            </div>
        </article>
        <article class="prueba-resumen">
            <i class="bi bi-check-circle"></i>
            <div>
                <h3>Pruebas aprobadas</h3>
                <strong>${aprobadas} de ${pruebas.length}</strong>
                <p>Reglas que se comportaron según lo esperado.</p>
            </div>
        </article>
        <article class="prueba-resumen">
            <i class="bi bi-exclamation-circle"></i>
            <div>
                <h3>Pruebas con observaciones</h3>
                <strong>${fallidas}</strong>
                <p>Comprobaciones que necesitan revisión.</p>
            </div>
        </article>
    `;

    tbody.innerHTML = pruebas.map(p => `
        <tr>
            <td>${escaparHTML(p.nombre)}</td>
            <td>
                <span class="resultado-prueba ${p.correcto ? "" : "fallo"}">
                    <i class="bi ${p.correcto ? "bi-check-circle-fill" : "bi-x-circle-fill"}"></i>
                    ${p.correcto ? "Aprobada" : "Revisar"}
                </span>
            </td>
            <td>${escaparHTML(p.detalle)}</td>
        </tr>
    `).join("");
}

/* =========================================================
   ASISTENTE CONVERSACIONAL BASADA EN REGLAS

   Esta versión responde preguntas frecuentes usando los
   resultados calculados por el propio sistema.
   No envía mensajes a servicios externos.
========================================================= */

function agregarMensajeChat(texto, tipo = "bot") {
    const contenedor = obtenerElemento("chatMensajes");
    if (!contenedor) return;

    const mensaje = document.createElement("div");
    mensaje.className = `mensaje mensaje-${tipo}`;

    if (tipo === "bot") {
        const avatar = document.createElement("div");
        avatar.className = "avatar-chat";
        avatar.innerHTML = '<i class="bi bi-robot"></i>';

        const burbuja = document.createElement("div");
        burbuja.className = "burbuja";
        burbuja.textContent = texto;

        mensaje.append(avatar, burbuja);
    } else {
        const burbuja = document.createElement("div");
        burbuja.className = "burbuja";
        burbuja.textContent = texto;

        mensaje.appendChild(burbuja);
    }

    contenedor.appendChild(mensaje);
    contenedor.scrollTop = contenedor.scrollHeight;
}

function obtenerRespuestaAsistente(pregunta) {
    const texto = pregunta.toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (!analisisEjecutado || resultados.length === 0) {
        return "Primero ejecuta «Ejecutar análisis». Después podré responder usando los resultados del inventario.";
    }

    if (
        texto.includes("compr") ||
        texto.includes("abaste") ||
        texto.includes("pedido")
    ) {
        const lista = resultados
            .filter(p => p.requiereReposicion)
            .sort((a, b) => {
                const orden = { Alta: 0, Media: 1, Baja: 2 };
                return orden[a.prioridad] - orden[b.prioridad];
            });

        if (!lista.length) {
            return "Según las reglas actuales, no hay productos con compra sugerida. Revisa los niveles mínimos y confirma que los datos estén actualizados.";
        }

        const primeros = lista.slice(0, 5).map((p, i) =>
            `${i + 1}. ${p.nombre}: comprar ${formatearCantidad(p.cantidadSugerida)} ${p.unidad}. Prioridad ${p.prioridad.toLowerCase()}.`
        );

        return `Productos con sugerencia de compra para los próximos ${ultimoAnalisis.dias} días:\n${primeros.join("\n")}\n\nSon cantidades estimadas. El administrador debe validarlas antes de crear pedidos.`;
    }

    if (
        texto.includes("riesgo") ||
        texto.includes("agot") ||
        texto.includes("critico") ||
        texto.includes("crítico") ||
        texto.includes("falta")
    ) {
        const lista = resultados.filter(p =>
            p.stock <= p.stockMinimo ||
            p.stock < p.demanda
        );

        if (!lista.length) {
            return "No se han detectado productos en riesgo según las reglas actuales. Esto no garantiza que nunca haya faltantes; comprueba que los datos de consumo sean correctos.";
        }

        return "Productos que necesitan revisión:\n" +
            lista.slice(0, 6).map(p =>
                `• ${p.nombre}: stock ${formatearCantidad(p.stock)} ${p.unidad}, mínimo ${formatearCantidad(p.stockMinimo)} ${p.unidad}. Prioridad ${p.prioridad.toLowerCase()}.`
            ).join("\n");
    }

    if (
        texto.includes("metodo") ||
        texto.includes("funciona") ||
        texto.includes("tecnica") ||
        texto.includes("crisp") ||
        texto.includes("promedio")
    ) {
        return "El desarrollo se organiza con CRISP-DM: comprender el problema, revisar los datos, prepararlos, modelar, evaluar e implementar. Para predecir, usamos el promedio móvil cuando hay historial de consumo. Después aplicamos reglas de decisión para comparar stock, demanda estimada, stock de seguridad y pedidos pendientes.";
    }

    if (
        texto.includes("prueba") ||
        texto.includes("resultado") ||
        texto.includes("evaluacion") ||
        texto.includes("evaluación")
    ) {
        const tbody = obtenerElemento("tablaPruebas");
        const filas = tbody ? tbody.querySelectorAll("tr") : [];

        if (!filas.length || !analisisEjecutado) {
            return "Todavía no hay pruebas ejecutadas. Presiona «Ejecutar análisis» para comprobar la carga de datos, el promedio móvil y las reglas de reposición.";
        }

        const total = filas.length;
        const aprobadas = [...filas].filter(f =>
            f.querySelector(".resultado-prueba:not(.fallo)")
        ).length;

        return `Las pruebas automáticas registradas muestran ${aprobadas} comprobaciones aprobadas de ${total}. Estas pruebas revisan cálculos y reglas del prototipo; no miden todavía el impacto real en costos ni la precisión de un modelo entrenado.`;
    }

    if (
        texto.includes("demanda") ||
        texto.includes("predic") ||
        texto.includes("consumo")
    ) {
        const total = resultados.reduce((suma, p) => suma + p.demanda, 0);
        const conHistorico = resultados.filter(p => p.datosHistoricos).length;

        return `La demanda total estimada para los próximos ${ultimoAnalisis.dias} días es ${formatearCantidad(total)} unidades sumadas entre los productos seleccionados. ${conHistorico} de ${resultados.length} productos tienen historial de consumo reconocido. En los demás se utiliza una estimación demostrativa, no una predicción basada en datos históricos.`;
    }

    if (
        texto.includes("aceite") ||
        texto.includes("arroz") ||
        texto.includes("pollo") ||
        texto.includes("leche") ||
        texto.includes("pescado") ||
        texto.includes("tomate") ||
        texto.includes("res")
    ) {
        const producto = resultados.find(p =>
            texto.includes(p.nombre.toLowerCase())
        );

        if (!producto) {
            return "Ese producto no está incluido en los resultados del filtro actual. Selecciona «Todos los productos» y vuelve a ejecutar el análisis.";
        }

        return `${producto.nombre}: stock actual ${formatearCantidad(producto.stock)} ${producto.unidad}; stock mínimo ${formatearCantidad(producto.stockMinimo)} ${producto.unidad}; demanda estimada ${formatearCantidad(producto.demanda)} ${producto.unidad} en ${producto.dias} días. ${producto.motivo} ${producto.requiereReposicion ? `Sugerencia: comprar ${formatearCantidad(producto.cantidadSugerida)} ${producto.unidad}.` : "No hay una compra sugerida por las reglas actuales."}`;
    }

    return "Puedo ayudarte a revisar qué productos comprar, qué productos están en riesgo, cómo se calcula la demanda y qué resultados dieron las pruebas. Prueba una de las preguntas rápidas.";
}

function enviarPregunta(pregunta) {
    const texto = String(pregunta || "").trim();

    if (!texto) return;

    agregarMensajeChat(texto, "usuario");

    const respuesta = obtenerRespuestaAsistente(texto);

    agregarMensajeChat(respuesta, "bot");
}

/* =========================================================
   EVENTOS
========================================================= */

function configurarEventos() {
    const botonAnalizar = obtenerElemento("btnAnalizar");

    if (botonAnalizar) {
        botonAnalizar.addEventListener("click", () => {
            ejecutarAnalisis(true);
        });
    }

    ["producto", "periodo", "categoria"].forEach(id => {
        const control = obtenerElemento(id);

        if (control) {
            control.addEventListener("change", () => {
                if (analisisEjecutado) {
                    ejecutarAnalisis(false);
                }
            });
        }
    });

    const formulario = obtenerElemento("formChat");

    if (formulario) {
        formulario.addEventListener("submit", evento => {
            evento.preventDefault();

            const entrada = obtenerElemento("entradaChat");
            if (!entrada) return;

            enviarPregunta(entrada.value);
            entrada.value = "";
            entrada.focus();
        });
    }

    document.querySelectorAll("[data-pregunta]").forEach(boton => {
        boton.addEventListener("click", () => {
            const preguntas = {
                comprar: "¿Qué productos debo comprar?",
                riesgo: "¿Qué productos están en riesgo de agotarse?",
                metodo: "¿Cómo funciona el agente y qué metodología utiliza?",
                pruebas: "¿Qué resultados dieron las pruebas?"
            };

            enviarPregunta(preguntas[boton.dataset.pregunta] || "");
        });
    });

    const menuToggle = obtenerElemento("menuToggle");
    const sidebar = obtenerElemento("sidebar");
    const overlay = obtenerElemento("overlay");

    function cerrarMenu() {
        sidebar?.classList.remove("abierto");
        overlay?.classList.remove("activo");
    }

    if (menuToggle) {
        menuToggle.addEventListener("click", () => {
            sidebar?.classList.toggle("abierto");
            overlay?.classList.toggle("activo");
        });
    }

    if (overlay) {
        overlay.addEventListener("click", cerrarMenu);
    }

    window.addEventListener("resize", () => {
        if (window.innerWidth > 1000) {
            cerrarMenu();
        }
    });
}

/* =========================================================
   INICIALIZACIÓN
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    cargarInventario();
    configurarEventos();

    // Primera ejecución para que la página abra con resultados.
    ejecutarAnalisis(false);

    console.info("SaborStock: agente de inventario inicializado.");
});