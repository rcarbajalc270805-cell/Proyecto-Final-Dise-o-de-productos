const CLAVE_PEDIDOS =
    "restaurante_ia_pedidos";


/* DATOS DE PRUEBA */

const pedidosIniciales = [

    {
        id: 1,
        numero: "PED-001",
        proveedor: "Distribuidora A&B",
        fecha: "2026-09-20",
        productos: "Arroz 20 kg, Aceite 10 L, Azúcar 10 kg",
        total: 480.50,
        estado: "Recibido"
    },

    {
        id: 2,
        numero: "PED-002",
        proveedor: "Frutas del Valle",
        fecha: "2026-09-22",
        productos: "Tomate 15 kg, Cebolla 20 kg, Papa 30 kg",
        total: 350.00,
        estado: "Pendiente"
    },

    {
        id: 3,
        numero: "PED-003",
        proveedor: "Carnes Premium",
        fecha: "2026-09-23",
        productos: "Lomo de res 20 kg",
        total: 750.00,
        estado: "Pendiente"
    },

    {
        id: 4,
        numero: "PED-004",
        proveedor: "Lácteos Andinos",
        fecha: "2026-09-24",
        productos: "Leche 30 L, Queso 10 kg",
        total: 420.00,
        estado: "Recibido"
    },

    {
        id: 5,
        numero: "PED-005",
        proveedor: "Pescados del Mar",
        fecha: "2026-09-25",
        productos: "Pescado 20 kg",
        total: 680.00,
        estado: "Cancelado"
    }

];


/* CARGAR PEDIDOS */

function cargarPedidos() {

    const guardados =
        localStorage.getItem(CLAVE_PEDIDOS);


    if (guardados !== null) {

        try {

            const datos =
                JSON.parse(guardados);

            if (Array.isArray(datos)) {
                return datos;
            }

        } catch (error) {

            console.error(
                "Error al cargar pedidos:",
                error
            );

        }

    }


    return pedidosIniciales.map(
        pedido => ({ ...pedido })
    );

}


let pedidos = cargarPedidos();


/* ELEMENTOS */

const tabla =
    document.getElementById("tablaPedidos");

const buscador =
    document.getElementById("buscarPedido");

const filtroEstado =
    document.getElementById("filtroEstado");

const modal =
    document.getElementById("modalDetalle");

const toast =
    document.getElementById("toast");

let temporizadorToast;


/* FORMATO MONEDA */

const formatoSoles =
    new Intl.NumberFormat(
        "es-PE",
        {
            style: "currency",
            currency: "PEN"
        }
    );


/* GUARDAR */

function guardarPedidos() {

    localStorage.setItem(
        CLAVE_PEDIDOS,
        JSON.stringify(pedidos)
    );

}


/* CREAR CELDA */

function crearCelda(texto) {

    const td =
        document.createElement("td");

    td.textContent = texto;

    return td;

}


/* FORMATEAR FECHA */

function formatearFecha(fecha) {

    const partes = fecha.split("-");

    if (partes.length !== 3) {
        return fecha;
    }

    return (
        partes[2] +
        "/" +
        partes[1] +
        "/" +
        partes[0]
    );

}


/* MOSTRAR PEDIDOS */

function mostrarPedidos() {

    const texto =
        buscador.value
            .trim()
            .toLowerCase();


    const estado =
        filtroEstado.value;


    const filtrados =
        pedidos.filter(pedido => {

            const coincideTexto =

                pedido.numero
                    .toLowerCase()
                    .includes(texto)

                ||

                pedido.proveedor
                    .toLowerCase()
                    .includes(texto);


            const coincideEstado =

                estado === "todos"

                ||

                pedido.estado === estado;


            return (
                coincideTexto &&
                coincideEstado
            );

        });


    tabla.replaceChildren();


    if (filtrados.length === 0) {

        const fila =
            document.createElement("tr");

        const celda =
            document.createElement("td");

        celda.colSpan = 7;

        celda.className =
            "sin-resultados";

        celda.textContent =
            "No se encontraron pedidos.";

        fila.appendChild(celda);

        tabla.appendChild(fila);

    }


    filtrados.forEach(pedido => {

        const fila =
            document.createElement("tr");


        /* NÚMERO */

        const numero =
            crearCelda(pedido.numero);

        numero.className =
            "numero-pedido";

        fila.appendChild(numero);


        /* PROVEEDOR */

        fila.appendChild(
            crearCelda(pedido.proveedor)
        );


        /* FECHA */

        fila.appendChild(
            crearCelda(
                formatearFecha(pedido.fecha)
            )
        );


        /* PRODUCTOS */

        fila.appendChild(
            crearCelda(pedido.productos)
        );


        /* TOTAL */

        fila.appendChild(
            crearCelda(
                formatoSoles.format(
                    pedido.total
                )
            )
        );


        /* ESTADO */

        const tdEstado =
            document.createElement("td");

        const etiqueta =
            document.createElement("span");

        etiqueta.className =
            "estado " +
            pedido.estado.toLowerCase();

        etiqueta.textContent =
            pedido.estado;

        tdEstado.appendChild(etiqueta);

        fila.appendChild(tdEstado);


        /* ACCIONES */

        const tdAcciones =
            document.createElement("td");

        const acciones =
            document.createElement("div");

        acciones.className =
            "acciones";


        /* VER */

        const ver =
            document.createElement("button");

        ver.className =
            "btn-ver";

        ver.title =
            "Ver detalle";

        ver.innerHTML =
            '<i class="bi bi-eye"></i>';

        ver.addEventListener(
            "click",
            () => verDetalle(pedido.id)
        );


        acciones.appendChild(ver);


        /* SOLO SI ESTÁ PENDIENTE */

        if (pedido.estado === "Pendiente") {

            const recibir =
                document.createElement("button");

            recibir.className =
                "btn-recibir";

            recibir.title =
                "Marcar como recibido";

            recibir.innerHTML =
                '<i class="bi bi-check-lg"></i>';

            recibir.addEventListener(
                "click",
                () => recibirPedido(
                    pedido.id
                )
            );


            const cancelar =
                document.createElement("button");

            cancelar.className =
                "btn-cancelar-pedido";

            cancelar.title =
                "Cancelar pedido";

            cancelar.innerHTML =
                '<i class="bi bi-x-lg"></i>';

            cancelar.addEventListener(
                "click",
                () => cancelarPedido(
                    pedido.id
                )
            );


            acciones.append(
                recibir,
                cancelar
            );

        }


        tdAcciones.appendChild(
            acciones
        );

        fila.appendChild(
            tdAcciones
        );


        tabla.appendChild(fila);

    });


    document.getElementById(
        "contadorResultados"
    ).textContent =

        "Mostrando " +
        filtrados.length +
        " de " +
        pedidos.length +
        " pedidos";

}


/* ESTADÍSTICAS */

function actualizarEstadisticas() {

    const pendientes =
        pedidos.filter(
            pedido =>
                pedido.estado ===
                "Pendiente"
        ).length;


    const recibidos =
        pedidos.filter(
            pedido =>
                pedido.estado ===
                "Recibido"
        ).length;


    const cancelados =
        pedidos.filter(
            pedido =>
                pedido.estado ===
                "Cancelado"
        ).length;


    document.getElementById(
        "totalPedidos"
    ).textContent =
        pedidos.length;


    document.getElementById(
        "pedidosPendientes"
    ).textContent =
        pendientes;


    document.getElementById(
        "pedidosRecibidos"
    ).textContent =
        recibidos;


    document.getElementById(
        "pedidosCancelados"
    ).textContent =
        cancelados;

}


/* VER DETALLE */

function verDetalle(id) {

    const pedido =
        pedidos.find(
            pedido =>
                pedido.id === id
        );


    if (!pedido) return;


    document.getElementById(
        "detalleNumero"
    ).textContent =
        pedido.numero;


    document.getElementById(
        "detalleProveedor"
    ).textContent =
        pedido.proveedor;


    document.getElementById(
        "detalleFecha"
    ).textContent =
        formatearFecha(
            pedido.fecha
        );


    document.getElementById(
        "detalleTotal"
    ).textContent =
        formatoSoles.format(
            pedido.total
        );


    document.getElementById(
        "detalleEstado"
    ).textContent =
        pedido.estado;


    document.getElementById(
        "detalleProductos"
    ).textContent =
        pedido.productos;


    modal.classList.add(
        "activo"
    );


    document.body.style.overflow =
        "hidden";

}


/* RECIBIR PEDIDO */

function recibirPedido(id) {

    const pedido =
        pedidos.find(
            pedido =>
                pedido.id === id
        );


    if (!pedido) return;


    const confirmar =
        confirm(
            "¿Confirmar la recepción de " +
            pedido.numero +
            "?"
        );


    if (!confirmar) return;


    pedido.estado =
        "Recibido";


    guardarPedidos();

    mostrarPedidos();

    actualizarEstadisticas();


    mostrarMensaje(
        "Pedido marcado como recibido."
    );

}


/* CANCELAR PEDIDO */

function cancelarPedido(id) {

    const pedido =
        pedidos.find(
            pedido =>
                pedido.id === id
        );


    if (!pedido) return;


    const confirmar =
        confirm(
            "¿Deseas cancelar " +
            pedido.numero +
            "?"
        );


    if (!confirmar) return;


    pedido.estado =
        "Cancelado";


    guardarPedidos();

    mostrarPedidos();

    actualizarEstadisticas();


    mostrarMensaje(
        "Pedido cancelado."
    );

}


/* CERRAR MODAL */

function cerrarModal() {

    modal.classList.remove(
        "activo"
    );

    document.body.style.overflow =
        "";

}


document.getElementById(
    "cerrarModal"
).addEventListener(
    "click",
    cerrarModal
);


modal.addEventListener(
    "click",
    event => {

        if (event.target === modal) {
            cerrarModal();
        }

    }
);


/* BUSCADOR */

buscador.addEventListener(
    "input",
    mostrarPedidos
);


filtroEstado.addEventListener(
    "change",
    mostrarPedidos
);


/* NUEVO PEDIDO */

document.getElementById(
    "btnNuevoPedido"
).addEventListener(
    "click",
    () => {

        window.location.href =
            "../nuevo-pedido/nuevo-pedido.html";

    }
);


/* TOAST */

function mostrarMensaje(texto) {

    toast.textContent = texto;

    toast.classList.add(
        "visible"
    );


    clearTimeout(
        temporizadorToast
    );


    temporizadorToast =
        setTimeout(() => {

            toast.classList.remove(
                "visible"
            );

        }, 3000);

}


/* MENÚ RESPONSIVE */

const menuToggle =
    document.getElementById(
        "menuToggle"
    );

const sidebar =
    document.getElementById(
        "sidebar"
    );

const overlay =
    document.getElementById(
        "overlay"
    );


menuToggle.addEventListener(
    "click",
    () => {

        const abierto =
            sidebar.classList.toggle(
                "abierto"
            );


        overlay.classList.toggle(
            "activo",
            abierto
        );

    }
);


overlay.addEventListener(
    "click",
    () => {

        sidebar.classList.remove(
            "abierto"
        );

        overlay.classList.remove(
            "activo"
        );

    }
);


/* INICIAR */

mostrarPedidos();

actualizarEstadisticas();