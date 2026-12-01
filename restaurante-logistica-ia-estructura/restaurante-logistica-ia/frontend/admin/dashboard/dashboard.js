// Funcionalidad de Dashboard (admin)
// DATOS DE EJEMPLO DEL DASHBOARD

const datosDashboard = {
    productos: 120,
    stockBajo: 8,
    proveedores: 15,
    pedidos: 12,

    ventas: [18, 25, 32, 41, 23, 35, 48]
};


// MOSTRAR ESTADÍSTICAS

document.getElementById("totalProductos")
    .textContent = datosDashboard.productos;

document.getElementById("stockBajo")
    .textContent = datosDashboard.stockBajo;

document.getElementById("totalProveedores")
    .textContent = datosDashboard.proveedores;

document.getElementById("totalPedidos")
    .textContent = datosDashboard.pedidos;


// GRÁFICO DE VENTAS

const canvas = document.getElementById("graficoVentas");

if (canvas && typeof Chart !== "undefined") {

    new Chart(canvas, {

        type: "bar",

        data: {
            labels: [
                "Lunes",
                "Martes",
                "Miércoles",
                "Jueves",
                "Viernes",
                "Sábado",
                "Domingo"
            ],

            datasets: [{
                label: "Ventas",
                data: datosDashboard.ventas,
                backgroundColor: "#168451",
                borderRadius: 6,
                maxBarThickness: 42
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "#edf2f0"
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }

    });

}


// MENÚ RESPONSIVE

const menuToggle =
    document.getElementById("menuToggle");

const sidebar =
    document.getElementById("sidebar");

const overlay =
    document.getElementById("overlay");


function cerrarMenu() {
    sidebar.classList.remove("abierto");
    overlay.classList.remove("activo");
    menuToggle.setAttribute("aria-expanded", "false");
}


menuToggle.addEventListener("click", () => {

    const abierto =
        sidebar.classList.toggle("abierto");

    overlay.classList.toggle("activo", abierto);

    menuToggle.setAttribute(
        "aria-expanded",
        String(abierto)
    );

});


overlay.addEventListener("click", cerrarMenu);


// BÚSQUEDA DEMOSTRATIVA

const buscador = document.getElementById("buscador");

buscador.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        const termino = buscador.value.trim();

        if (termino) {
            alert(
                "Búsqueda de demostración: " + termino
            );
        }

    }

});


// NOTIFICACIONES

const btnNotificaciones =
    document.getElementById("btnNotificaciones");

btnNotificaciones.addEventListener("click", () => {

    alert(
        "Tienes 8 productos con stock bajo. " +
        "Revisa las alertas de inventario."
    );

});