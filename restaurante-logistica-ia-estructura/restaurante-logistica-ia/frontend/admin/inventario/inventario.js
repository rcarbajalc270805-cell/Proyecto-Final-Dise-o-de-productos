
// INVENTARIO DE DEMOSTRACIÓN

const CLAVE_INVENTARIO = "restaurante_ia_inventario";

const productosIniciales = [
    {
        id: 1,
        nombre: "Lomo de res",
        categoria: "Carnes",
        stock: 25,
        minimo: 10,
        unidad: "kg",
        precio: 25.00
    },
    {
        id: 2,
        nombre: "Pollo",
        categoria: "Aves",
        stock: 8,
        minimo: 10,
        unidad: "kg",
        precio: 12.00
    },
    {
        id: 3,
        nombre: "Pescado",
        categoria: "Pescados",
        stock: 15,
        minimo: 5,
        unidad: "kg",
        precio: 22.00
    },
    {
        id: 4,
        nombre: "Arroz",
        categoria: "Abarrotes",
        stock: 5,
        minimo: 10,
        unidad: "kg",
        precio: 4.50
    },
    {
        id: 5,
        nombre: "Tomate",
        categoria: "Verduras",
        stock: 30,
        minimo: 10,
        unidad: "kg",
        precio: 5.00
    },
    {
        id: 6,
        nombre: "Aceite",
        categoria: "Abarrotes",
        stock: 0,
        minimo: 5,
        unidad: "L",
        precio: 12.00
    },
    {
        id: 7,
        nombre: "Leche",
        categoria: "Lácteos",
        stock: 20,
        minimo: 8,
        unidad: "L",
        precio: 5.50
    }
];


// CARGAR DATOS

function cargarProductos() {

    const guardados =
        localStorage.getItem(CLAVE_INVENTARIO);

    if (guardados !== null) {
        try {
            const datos = JSON.parse(guardados);

            if (Array.isArray(datos)) {
                return datos;
            }
        } catch (error) {
            console.error(
                "No se pudo cargar el inventario:",
                error
            );
        }
    }

    return productosIniciales.map(
        producto => ({ ...producto })
    );
}

let productos = cargarProductos();


// ELEMENTOS HTML

const tabla = document.getElementById("tablaInventario");

const buscar = document.getElementById("buscarProducto");

const filtroCategoria =
    document.getElementById("filtroCategoria");

const filtroEstado =
    document.getElementById("filtroEstado");

const modal =
    document.getElementById("modalProducto");

const formulario =
    document.getElementById("formProducto");

const toast =
    document.getElementById("toast");

let temporizadorToast;


// GUARDAR CAMBIOS

function guardarProductos() {

    try {
        localStorage.setItem(
            CLAVE_INVENTARIO,
            JSON.stringify(productos)
        );

        return true;

    } catch (error) {

        console.error(error);

        mostrarMensaje(
            "No se pudieron guardar los cambios."
        );

        return false;
    }
}


// CALCULAR ESTADO

function obtenerEstado(producto) {

    if (producto.stock <= 0) {
        return "Agotado";
    }

    if (producto.stock <= producto.minimo) {
        return "Bajo";
    }

    return "Normal";
}


// ICONOS POR CATEGORÍA

function obtenerIcono(categoria) {

    const iconos = {
        Carnes: "bi-egg-fried",
        Aves: "bi-egg",
        Pescados: "bi-water",
        Verduras: "bi-flower1",
        Abarrotes: "bi-basket",
        Lácteos: "bi-cup-straw",
        Otros: "bi-box"
    };

    return iconos[categoria] || "bi-box";
}


// FORMATO DE PRECIOS

const formatoSoles = new Intl.NumberFormat(
    "es-PE",
    {
        style: "currency",
        currency: "PEN"
    }
);


// CREAR CELDAS DE FORMA SEGURA

function crearCelda(texto) {

    const celda = document.createElement("td");

    celda.textContent = texto;

    return celda;
}


// MOSTRAR TABLA

function mostrarProductos() {

    const texto =
        buscar.value.trim().toLowerCase();

    const categoria =
        filtroCategoria.value;

    const estado =
        filtroEstado.value;

    const filtrados = productos.filter(producto => {

        const coincideTexto =
            producto.nombre.toLowerCase().includes(texto);

        const coincideCategoria =
            categoria === "todos" ||
            producto.categoria === categoria;

        const coincideEstado =
            estado === "todos" ||
            obtenerEstado(producto) === estado;

        return coincideTexto &&
               coincideCategoria &&
               coincideEstado;

    });

    tabla.replaceChildren();

    if (filtrados.length === 0) {

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 8;

        celda.className = "sin-resultados";

        celda.textContent =
            "No se encontraron productos.";

        fila.appendChild(celda);

        tabla.appendChild(fila);

    }

    filtrados.forEach(producto => {

        const estadoProducto =
            obtenerEstado(producto);

        const fila = document.createElement("tr");


        // NOMBRE

        const celdaNombre =
            document.createElement("td");

        const contenedor =
            document.createElement("div");

        contenedor.className = "nombre-producto";

        const icono =
            document.createElement("div");

        icono.className = "icono-producto";

        const elementoIcono =
            document.createElement("i");

        elementoIcono.className =
            "bi " + obtenerIcono(producto.categoria);

        icono.appendChild(elementoIcono);

        const nombre =
            document.createElement("strong");

        nombre.textContent = producto.nombre;

        contenedor.append(icono, nombre);

        celdaNombre.appendChild(contenedor);

        fila.appendChild(celdaNombre);


        // CATEGORÍA

        fila.appendChild(
            crearCelda(producto.categoria)
        );


        // STOCK

        const celdaStock =
            crearCelda(producto.stock);

        if (estadoProducto !== "Normal") {
            celdaStock.classList.add("stock-bajo");
        }

        fila.appendChild(celdaStock);


        // STOCK MÍNIMO Y UNIDAD

        fila.appendChild(
            crearCelda(producto.minimo)
        );

        fila.appendChild(
            crearCelda(producto.unidad)
        );


        // PRECIO

        fila.appendChild(
            crearCelda(formatoSoles.format(producto.precio))
        );


        // ESTADO

        const celdaEstado =
            document.createElement("td");

        const etiqueta =
            document.createElement("span");

        etiqueta.className =
            "estado " + estadoProducto.toLowerCase();

        etiqueta.textContent =
            estadoProducto === "Bajo"
                ? "Stock bajo"
                : estadoProducto;

        celdaEstado.appendChild(etiqueta);

        fila.appendChild(celdaEstado);


        // ACCIONES

        const celdaAcciones =
            document.createElement("td");

        const acciones =
            document.createElement("div");

        acciones.className = "acciones";

        const editar =
            document.createElement("button");

        editar.className = "btn-editar";

        editar.title = "Editar producto";

        editar.setAttribute(
            "aria-label",
            "Editar " + producto.nombre
        );

        editar.innerHTML =
            '<i class="bi bi-pencil-square"></i>';

        editar.addEventListener(
            "click",
            () => editarProducto(producto.id)
        );


        const eliminar =
            document.createElement("button");

        eliminar.className = "btn-eliminar";

        eliminar.title = "Eliminar producto";

        eliminar.setAttribute(
            "aria-label",
            "Eliminar " + producto.nombre
        );

        eliminar.innerHTML =
            '<i class="bi bi-trash"></i>';

        eliminar.addEventListener(
            "click",
            () => eliminarProducto(producto.id)
        );

        acciones.append(editar, eliminar);

        celdaAcciones.appendChild(acciones);

        fila.appendChild(celdaAcciones);

        tabla.appendChild(fila);

    });


    document.getElementById(
        "contadorResultados"
    ).textContent =
        "Mostrando " + filtrados.length +
        " de " + productos.length + " productos";

}


// ACTUALIZAR TARJETAS

function actualizarEstadisticas() {

    const normales = productos.filter(
        p => obtenerEstado(p) === "Normal"
    ).length;

    const bajos = productos.filter(
        p => obtenerEstado(p) === "Bajo"
    ).length;

    const agotados = productos.filter(
        p => obtenerEstado(p) === "Agotado"
    ).length;

    document.getElementById(
        "totalProductos"
    ).textContent = productos.length;

    document.getElementById(
        "stockNormal"
    ).textContent = normales;

    document.getElementById(
        "stockBajo"
    ).textContent = bajos;

    document.getElementById(
        "agotados"
    ).textContent = agotados;

}


// ABRIR MODAL

function abrirModal() {

    modal.classList.add("activo");

    document.body.style.overflow = "hidden";

    document.getElementById(
        "nombreProducto"
    ).focus();

}


// CERRAR MODAL

function cerrarModal() {

    modal.classList.remove("activo");

    document.body.style.overflow = "";

    formulario.reset();

    document.getElementById(
        "productoId"
    ).value = "";

}


// NUEVO PRODUCTO

document.getElementById(
    "btnNuevoProducto"
).addEventListener("click", () => {
    window.location.href =
    "../nuevo-producto/nuevo-producto.html";
    
    formulario.reset();

    document.getElementById(
        "productoId"
    ).value = "";

    document.getElementById(
        "tituloModal"
    ).textContent = "Nuevo producto";

    abrirModal();

});


// EDITAR PRODUCTO

function editarProducto(id) {

    const producto = productos.find(
        p => p.id === id
    );

    if (!producto) return;

    document.getElementById(
        "tituloModal"
    ).textContent = "Editar producto";

    document.getElementById(
        "productoId"
    ).value = producto.id;

    document.getElementById(
        "nombreProducto"
    ).value = producto.nombre;

    document.getElementById(
        "categoriaProducto"
    ).value = producto.categoria;

    document.getElementById(
        "unidadProducto"
    ).value = producto.unidad;

    document.getElementById(
        "stockProducto"
    ).value = producto.stock;

    document.getElementById(
        "stockMinimoProducto"
    ).value = producto.minimo;

    document.getElementById(
        "precioProducto"
    ).value = producto.precio;

    abrirModal();

}


// GUARDAR PRODUCTO

formulario.addEventListener("submit", event => {

    event.preventDefault();

    const idTexto =
        document.getElementById("productoId").value;

    const producto = {

        nombre:
            document.getElementById(
                "nombreProducto"
            ).value.trim(),

        categoria:
            document.getElementById(
                "categoriaProducto"
            ).value,

        unidad:
            document.getElementById(
                "unidadProducto"
            ).value,

        stock:
            Number(document.getElementById(
                "stockProducto"
            ).value),

        minimo:
            Number(document.getElementById(
                "stockMinimoProducto"
            ).value),

        precio:
            Number(document.getElementById(
                "precioProducto"
            ).value)

    };


    if (!producto.nombre) {
        mostrarMensaje("Ingresa un nombre válido.");
        return;
    }

    if (
        !Number.isFinite(producto.stock) ||
        !Number.isFinite(producto.minimo) ||
        !Number.isFinite(producto.precio) ||
        producto.stock < 0 ||
        producto.minimo < 0 ||
        producto.precio < 0
    ) {
        mostrarMensaje("Revisa los valores numéricos.");
        return;
    }


    if (idTexto) {

        const id = Number(idTexto);

        const indice = productos.findIndex(
            p => p.id === id
        );

        if (indice === -1) return;

        productos[indice] = {
            ...producto,
            id
        };

    } else {

        const nuevoId = productos.reduce(
            (maximo, p) => Math.max(maximo, p.id),
            0
        ) + 1;

        productos.push({
            ...producto,
            id: nuevoId
        });

    }


    if (!guardarProductos()) {
        return;
    }

    cerrarModal();

    mostrarProductos();

    actualizarEstadisticas();

    mostrarMensaje(
        idTexto
            ? "Producto actualizado correctamente."
            : "Producto registrado correctamente."
    );

});


// ELIMINAR PRODUCTO

function eliminarProducto(id) {

    const producto = productos.find(
        p => p.id === id
    );

    if (!producto) return;

    const confirmar = confirm(
        "¿Deseas eliminar " +
        producto.nombre + " del inventario?"
    );

    if (!confirmar) return;

    const anteriores = productos;

    productos = productos.filter(
        p => p.id !== id
    );

    if (!guardarProductos()) {
        productos = anteriores;
        return;
    }

    mostrarProductos();

    actualizarEstadisticas();

    mostrarMensaje(
        "Producto eliminado correctamente."
    );

}


// CERRAR FORMULARIO

document.getElementById(
    "cerrarModal"
).addEventListener("click", cerrarModal);

document.getElementById(
    "cancelarModal"
).addEventListener("click", cerrarModal);

modal.addEventListener("click", event => {

    if (event.target === modal) {
        cerrarModal();
    }

});

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        modal.classList.contains("activo")
    ) {
        cerrarModal();
    }

});


// BUSCADOR Y FILTROS

buscar.addEventListener(
    "input",
    mostrarProductos
);

filtroCategoria.addEventListener(
    "change",
    mostrarProductos
);

filtroEstado.addEventListener(
    "change",
    mostrarProductos
);


// MENSAJES

function mostrarMensaje(mensaje) {

    toast.textContent = mensaje;

    toast.classList.add("visible");

    clearTimeout(temporizadorToast);

    temporizadorToast = setTimeout(() => {

        toast.classList.remove("visible");

    }, 3000);

}


// NOTIFICACIONES

document.getElementById(
    "btnNotificaciones"
).addEventListener("click", () => {

    const alertas = productos.filter(
        p => obtenerEstado(p) !== "Normal"
    );

    if (alertas.length === 0) {
        mostrarMensaje(
            "No hay alertas de inventario."
        );
        return;
    }

    filtroEstado.value = "todos";

    buscar.value = "";

    filtroCategoria.value = "todos";

    mostrarProductos();

    mostrarMensaje(
        "Tienes " + alertas.length +
        " productos que requieren atención."
    );

});


// MENÚ PARA CELULARES

const menuToggle =
    document.getElementById("menuToggle");

const sidebar =
    document.getElementById("sidebar");

const overlay =
    document.getElementById("overlay");


function cerrarMenu() {

    sidebar.classList.remove("abierto");

    overlay.classList.remove("activo");

    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

}


menuToggle.addEventListener("click", () => {

    const abierto =
        sidebar.classList.toggle("abierto");

    overlay.classList.toggle(
        "activo",
        abierto
    );

    menuToggle.setAttribute(
        "aria-expanded",
        String(abierto)
    );

});


overlay.addEventListener(
    "click",
    cerrarMenu
);


// INICIALIZAR

mostrarProductos();

actualizarEstadisticas();
