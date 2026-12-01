const CLAVE_INVENTARIO =
    "restaurante_ia_inventario";

const CLAVE_PEDIDOS =
    "restaurante_ia_pedidos";


let graficoCompras = null;
let graficoInventario = null;


/* DATOS INICIALES */

const inventarioInicial = [

    {
        id: 1,
        nombre: "Lomo de res",
        stock: 25,
        minimo: 10
    },

    {
        id: 2,
        nombre: "Pollo",
        stock: 8,
        minimo: 10
    },

    {
        id: 3,
        nombre: "Pescado",
        stock: 15,
        minimo: 5
    },

    {
        id: 4,
        nombre: "Arroz",
        stock: 5,
        minimo: 10
    },

    {
        id: 5,
        nombre: "Tomate",
        stock: 30,
        minimo: 10
    },

    {
        id: 6,
        nombre: "Aceite",
        stock: 0,
        minimo: 5
    },

    {
        id: 7,
        nombre: "Leche",
        stock: 20,
        minimo: 8
    }

];


const pedidosIniciales = [

    {
        id: 1,
        numero: "PED-001",
        proveedor: "Distribuidora A&B",
        fecha: "2026-09-20",
        total: 480.50,
        estado: "Recibido"
    },

    {
        id: 2,
        numero: "PED-002",
        proveedor: "Frutas del Valle",
        fecha: "2026-09-22",
        total: 350,
        estado: "Pendiente"
    },

    {
        id: 3,
        numero: "PED-003",
        proveedor: "Carnes Premium",
        fecha: "2026-09-23",
        total: 750,
        estado: "Pendiente"
    },

    {
        id: 4,
        numero: "PED-004",
        proveedor: "Lácteos Andinos",
        fecha: "2026-09-24",
        total: 420,
        estado: "Recibido"
    },

    {
        id: 5,
        numero: "PED-005",
        proveedor: "Pescados del Mar",
        fecha: "2026-09-25",
        total: 680,
        estado: "Cancelado"
    }

];


/* CARGAR LOCALSTORAGE */

function obtenerDatos(clave, iniciales) {

    const guardados =
        localStorage.getItem(clave);


    if (guardados !== null) {

        try {

            const datos =
                JSON.parse(guardados);


            if (Array.isArray(datos)) {
                return datos;
            }

        } catch (error) {

            console.error(error);

        }

    }


    return iniciales.map(
        dato => ({ ...dato })
    );

}


/* MONEDA */

const moneda =
    new Intl.NumberFormat(
        "es-PE",
        {
            style: "currency",
            currency: "PEN"
        }
    );


/* GENERAR REPORTE */

function generarReporte() {

    const inventario =
        obtenerDatos(
            CLAVE_INVENTARIO,
            inventarioInicial
        );


    const pedidos =
        obtenerDatos(
            CLAVE_PEDIDOS,
            pedidosIniciales
        );


    actualizarTarjetas(
        inventario,
        pedidos
    );


    crearGraficoInventario(
        inventario
    );


    crearGraficoCompras(
        pedidos
    );


    mostrarTabla(
        pedidos
    );

}


/* TARJETAS */

function actualizarTarjetas(
    inventario,
    pedidos
) {

    const stockBajo =
        inventario.filter(
            producto =>
                Number(producto.stock) <=
                Number(producto.minimo)
        ).length;


    const totalCompras =
        pedidos
            .filter(
                pedido =>
                    pedido.estado ===
                    "Recibido"
            )
            .reduce(
                (total, pedido) =>
                    total +
                    Number(
                        pedido.total || 0
                    ),
                0
            );


    document.getElementById(
        "totalProductos"
    ).textContent =
        inventario.length;


    document.getElementById(
        "stockBajo"
    ).textContent =
        stockBajo;


    document.getElementById(
        "totalPedidos"
    ).textContent =
        pedidos.length;


    document.getElementById(
        "totalCompras"
    ).textContent =
        moneda.format(totalCompras);

}


/* GRÁFICO INVENTARIO */

function crearGraficoInventario(
    inventario
) {

    let normal = 0;
    let bajo = 0;
    let agotado = 0;


    inventario.forEach(producto => {

        const stock =
            Number(producto.stock);

        const minimo =
            Number(producto.minimo);


        if (stock <= 0) {

            agotado++;

        } else if (stock <= minimo) {

            bajo++;

        } else {

            normal++;

        }

    });


    if (graficoInventario) {
        graficoInventario.destroy();
    }


    const canvas =
        document.getElementById(
            "graficoInventario"
        );


    graficoInventario =
        new Chart(canvas, {

            type: "doughnut",

            data: {

                labels: [
                    "Stock normal",
                    "Stock bajo",
                    "Agotado"
                ],

                datasets: [

                    {
                        data: [
                            normal,
                            bajo,
                            agotado
                        ],

                        backgroundColor: [
                            "#22c55e",
                            "#f59e0b",
                            "#ef4444"
                        ],

                        borderWidth: 0
                    }

                ]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                cutout: "65%",

                plugins: {

                    legend: {
                        position: "bottom"
                    }

                }

            }

        });

}


/* GRÁFICO COMPRAS */

function crearGraficoCompras(
    pedidos
) {

    const compras = {};


    pedidos.forEach(pedido => {

        if (
            pedido.estado ===
            "Cancelado"
        ) {
            return;
        }


        const proveedor =
            pedido.proveedor ||
            "Sin proveedor";


        if (!compras[proveedor]) {
            compras[proveedor] = 0;
        }


        compras[proveedor] +=
            Number(
                pedido.total || 0
            );

    });


    const proveedores =
        Object.keys(compras);


    const montos =
        Object.values(compras);


    if (graficoCompras) {
        graficoCompras.destroy();
    }


    const canvas =
        document.getElementById(
            "graficoCompras"
        );


    graficoCompras =
        new Chart(canvas, {

            type: "bar",

            data: {

                labels: proveedores,

                datasets: [

                    {
                        label:
                            "Compras (S/)",

                        data:
                            montos,

                        backgroundColor:
                            "#3b82f6",

                        borderRadius: 5
                    }

                ]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    y: {

                        beginAtZero: true

                    }

                },

                plugins: {

                    legend: {
                        display: false
                    }

                }

            }

        });

}


/* TABLA */

function mostrarTabla(pedidos) {

    const tabla =
        document.getElementById(
            "tablaResumen"
        );


    tabla.replaceChildren();


    const ultimos =
        [...pedidos]
            .sort(
                (a, b) =>
                    new Date(b.fecha) -
                    new Date(a.fecha)
            )
            .slice(0, 6);


    if (ultimos.length === 0) {

        const fila =
            document.createElement("tr");

        const celda =
            document.createElement("td");

        celda.colSpan = 5;

        celda.className =
            "sin-datos";

        celda.textContent =
            "No existen pedidos registrados.";

        fila.appendChild(celda);

        tabla.appendChild(fila);

        return;

    }


    ultimos.forEach(pedido => {

        const fila =
            document.createElement("tr");


        agregarCelda(
            fila,
            pedido.numero
        );


        agregarCelda(
            fila,
            pedido.proveedor
        );


        agregarCelda(
            fila,
            formatearFecha(
                pedido.fecha
            )
        );


        agregarCelda(
            fila,
            moneda.format(
                Number(
                    pedido.total || 0
                )
            )
        );


        const tdEstado =
            document.createElement("td");


        const estado =
            document.createElement("span");


        estado.className =
            "estado " +
            pedido.estado.toLowerCase();


        estado.textContent =
            pedido.estado;


        tdEstado.appendChild(
            estado
        );


        fila.appendChild(
            tdEstado
        );


        tabla.appendChild(
            fila
        );

    });

}


/* CELDA */

function agregarCelda(
    fila,
    contenido
) {

    const td =
        document.createElement("td");

    td.textContent =
        contenido || "-";

    fila.appendChild(td);

}


/* FECHA */

function formatearFecha(fecha) {

    if (!fecha) {
        return "-";
    }


    const partes =
        fecha.split("-");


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


/* FILTROS */

document.getElementById(
    "btnAplicar"
).addEventListener(
    "click",
    () => {

        generarReporte();

    }
);


/* IMPRIMIR */

document.getElementById(
    "btnImprimir"
).addEventListener(
    "click",
    () => {

        window.print();

    }
);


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

generarReporte();