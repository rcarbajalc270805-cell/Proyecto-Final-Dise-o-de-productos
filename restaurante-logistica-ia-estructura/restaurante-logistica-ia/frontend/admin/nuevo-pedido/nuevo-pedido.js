const CLAVE_PEDIDOS = "restaurante_ia_pedidos";
const CLAVE_PROVEEDORES = "restaurante_ia_proveedores";
const CLAVE_INVENTARIO = "restaurante_ia_inventario";


const formulario =
    document.getElementById("formPedido");

const proveedorSelect =
    document.getElementById("proveedor");

const fechaInput =
    document.getElementById("fecha");

const listaProductos =
    document.getElementById("listaProductos");

const btnAgregar =
    document.getElementById("btnAgregarProducto");

const mensaje =
    document.getElementById("mensaje");

const toast =
    document.getElementById("toast");


/* PRODUCTOS POR DEFECTO */

const productosIniciales = [

    {
        id: 1,
        nombre: "Lomo de res",
        categoria: "Carnes",
        stock: 25,
        minimo: 10,
        unidad: "kg",
        precio: 25
    },

    {
        id: 2,
        nombre: "Pollo",
        categoria: "Aves",
        stock: 8,
        minimo: 10,
        unidad: "kg",
        precio: 12
    },

    {
        id: 3,
        nombre: "Pescado",
        categoria: "Pescados",
        stock: 15,
        minimo: 5,
        unidad: "kg",
        precio: 22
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
        precio: 5
    },

    {
        id: 6,
        nombre: "Aceite",
        categoria: "Abarrotes",
        stock: 0,
        minimo: 5,
        unidad: "L",
        precio: 12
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


/* PROVEEDORES POR DEFECTO */

const proveedoresIniciales = [

    {
        id: 1,
        empresa: "Distribuidora A&B",
        estado: "Activo"
    },

    {
        id: 2,
        empresa: "Frutas del Valle",
        estado: "Activo"
    },

    {
        id: 3,
        empresa: "Carnes Premium",
        estado: "Activo"
    },

    {
        id: 4,
        empresa: "Lácteos Andinos",
        estado: "Activo"
    },

    {
        id: 5,
        empresa: "Pescados del Mar",
        estado: "Inactivo"
    }

];


/* OBTENER DATOS */

function obtenerDatos(clave, datosIniciales) {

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

    return datosIniciales.map(
        dato => ({ ...dato })
    );
}


const inventario =
    obtenerDatos(
        CLAVE_INVENTARIO,
        productosIniciales
    );


const proveedores =
    obtenerDatos(
        CLAVE_PROVEEDORES,
        proveedoresIniciales
    );


/* CARGAR PROVEEDORES */

function cargarProveedores() {

    proveedorSelect.innerHTML =
        '<option value="">Seleccionar proveedor</option>';


    proveedores
        .filter(proveedor =>
            proveedor.estado === "Activo"
        )
        .forEach(proveedor => {

            const opcion =
                document.createElement("option");

            opcion.value =
                proveedor.empresa;

            opcion.textContent =
                proveedor.empresa;

            proveedorSelect.appendChild(
                opcion
            );

        });
}


/* FECHA ACTUAL */

function establecerFecha() {

    const hoy = new Date();

    const anio =
        hoy.getFullYear();

    const mes =
        String(
            hoy.getMonth() + 1
        ).padStart(2, "0");

    const dia =
        String(
            hoy.getDate()
        ).padStart(2, "0");


    fechaInput.value =
        `${anio}-${mes}-${dia}`;
}


/* AGREGAR FILA */

function agregarProducto() {

    const fila =
        document.createElement("tr");


    /* PRODUCTO */

    const tdProducto =
        document.createElement("td");

    const selectProducto =
        document.createElement("select");

    selectProducto.className =
        "producto-select";

    selectProducto.innerHTML =
        '<option value="">Seleccionar producto</option>';


    inventario.forEach(producto => {

        const opcion =
            document.createElement("option");

        opcion.value =
            producto.id;

        opcion.textContent =
            producto.nombre;

        selectProducto.appendChild(
            opcion
        );

    });


    tdProducto.appendChild(
        selectProducto
    );


    /* CANTIDAD */

    const tdCantidad =
        document.createElement("td");

    const cantidad =
        document.createElement("input");

    cantidad.type = "number";

    cantidad.min = "0.01";

    cantidad.step = "0.01";

    cantidad.value = "1";

    cantidad.className =
        "cantidad";


    tdCantidad.appendChild(
        cantidad
    );


    /* UNIDAD */

    const tdUnidad =
        document.createElement("td");

    const unidad =
        document.createElement("input");

    unidad.type = "text";

    unidad.className =
        "unidad";

    unidad.value = "unidad";

    unidad.readOnly = true;


    tdUnidad.appendChild(
        unidad
    );


    /* PRECIO */

    const tdPrecio =
        document.createElement("td");

    const precio =
        document.createElement("input");

    precio.type = "number";

    precio.min = "0";

    precio.step = "0.01";

    precio.value = "0.00";

    precio.className =
        "precio";


    tdPrecio.appendChild(
        precio
    );


    /* SUBTOTAL */

    const tdSubtotal =
        document.createElement("td");

    tdSubtotal.className =
        "subtotal-fila";

    tdSubtotal.textContent =
        "S/ 0.00";


    /* ELIMINAR */

    const tdEliminar =
        document.createElement("td");

    const eliminar =
        document.createElement("button");

    eliminar.type = "button";

    eliminar.className =
        "btn-eliminar";

    eliminar.innerHTML =
        '<i class="bi bi-trash"></i>';


    tdEliminar.appendChild(
        eliminar
    );


    fila.append(
        tdProducto,
        tdCantidad,
        tdUnidad,
        tdPrecio,
        tdSubtotal,
        tdEliminar
    );


    listaProductos.appendChild(
        fila
    );


    /* SELECCIONAR PRODUCTO */

    selectProducto.addEventListener(
        "change",
        () => {

            const producto =
                inventario.find(
                    producto =>
                        String(producto.id) ===
                        selectProducto.value
                );


            if (producto) {

                unidad.value =
                    producto.unidad || "unidad";

                precio.value =
                    Number(
                        producto.precio || 0
                    ).toFixed(2);

            } else {

                unidad.value =
                    "unidad";

                precio.value =
                    "0.00";

            }


            calcularFila(fila);

        }
    );


    /* ACTUALIZAR */

    cantidad.addEventListener(
        "input",
        () => calcularFila(fila)
    );


    precio.addEventListener(
        "input",
        () => calcularFila(fila)
    );


    /* ELIMINAR */

    eliminar.addEventListener(
        "click",
        () => {

            fila.remove();

            calcularTotal();

        }
    );


    calcularTotal();
}


/* CALCULAR FILA */

function calcularFila(fila) {

    const cantidad =
        Number(
            fila.querySelector(
                ".cantidad"
            ).value
        ) || 0;


    const precio =
        Number(
            fila.querySelector(
                ".precio"
            ).value
        ) || 0;


    const subtotal =
        cantidad * precio;


    fila.dataset.subtotal =
        subtotal;


    fila.querySelector(
        ".subtotal-fila"
    ).textContent =
        "S/ " +
        subtotal.toFixed(2);


    calcularTotal();
}


/* CALCULAR TOTAL */

function calcularTotal() {

    const filas =
        listaProductos.querySelectorAll(
            "tr"
        );


    let total = 0;


    filas.forEach(fila => {

        total +=
            Number(
                fila.dataset.subtotal
            ) || 0;

    });


    document.getElementById(
        "cantidadProductos"
    ).textContent =
        filas.length;


    document.getElementById(
        "subtotalPedido"
    ).textContent =
        "S/ " + total.toFixed(2);


    document.getElementById(
        "totalPedido"
    ).textContent =
        "S/ " + total.toFixed(2);


    return total;
}


/* BOTÓN AGREGAR */

btnAgregar.addEventListener(
    "click",
    agregarProducto
);


/* GUARDAR PEDIDO */

formulario.addEventListener(
    "submit",
    event => {

        event.preventDefault();

        mensaje.textContent = "";


        const proveedor =
            proveedorSelect.value;


        const fecha =
            fechaInput.value;


        if (!proveedor) {

            mensaje.textContent =
                "Selecciona un proveedor.";

            return;
        }


        const filas =
            listaProductos.querySelectorAll(
                "tr"
            );


        if (filas.length === 0) {

            mensaje.textContent =
                "Agrega al menos un producto.";

            return;
        }


        const productosPedido = [];

        let valido = true;


        filas.forEach(fila => {

            const productoId =
                fila.querySelector(
                    ".producto-select"
                ).value;


            const producto =
                inventario.find(
                    producto =>
                        String(producto.id) ===
                        productoId
                );


            const cantidad =
                Number(
                    fila.querySelector(
                        ".cantidad"
                    ).value
                );


            const precio =
                Number(
                    fila.querySelector(
                        ".precio"
                    ).value
                );


            if (
                !producto ||
                cantidad <= 0 ||
                precio < 0
            ) {

                valido = false;

                return;
            }


            productosPedido.push({

                nombre:
                    producto.nombre,

                cantidad:
                    cantidad,

                unidad:
                    producto.unidad || "unidad",

                precio:
                    precio

            });

        });


        if (!valido) {

            mensaje.textContent =
                "Revisa los productos, cantidades y precios.";

            return;
        }


        const total =
            calcularTotal();


        if (total <= 0) {

            mensaje.textContent =
                "El total del pedido debe ser mayor a S/ 0.00.";

            return;
        }


        /* CARGAR PEDIDOS */

        let pedidos = [];


        const guardados =
            localStorage.getItem(
                CLAVE_PEDIDOS
            );


        if (guardados !== null) {

            try {

                const datos =
                    JSON.parse(guardados);

                if (Array.isArray(datos)) {
                    pedidos = datos;
                }

            } catch (error) {

                console.error(error);

            }

        }


        /* ID */

        const nuevoId =
            pedidos.reduce(

                (mayor, pedido) =>
                    Math.max(
                        mayor,
                        Number(pedido.id) || 0
                    ),

                0

            ) + 1;


        /* NÚMERO PEDIDO */

        const numero =
            "PED-" +
            String(nuevoId)
                .padStart(3, "0");


        /* TEXTO DE PRODUCTOS */

        const textoProductos =
            productosPedido
                .map(producto =>

                    producto.nombre +
                    " " +
                    producto.cantidad +
                    " " +
                    producto.unidad

                )
                .join(", ");


        /* NUEVO PEDIDO */

        const nuevoPedido = {

            id: nuevoId,

            numero: numero,

            proveedor: proveedor,

            fecha: fecha,

            productos: textoProductos,

            detalleProductos:
                productosPedido,

            total: total,

            estado: "Pendiente",

            observaciones:
                document.getElementById(
                    "observaciones"
                ).value.trim()

        };


        pedidos.push(
            nuevoPedido
        );


        try {

            localStorage.setItem(

                CLAVE_PEDIDOS,

                JSON.stringify(
                    pedidos
                )

            );


            toast.textContent =
                "Pedido registrado correctamente.";

            toast.classList.add(
                "visible"
            );


            setTimeout(() => {

                window.location.href =
                    "../abastecimiento/abastecimiento.html";

            }, 800);


        } catch (error) {

            console.error(error);

            mensaje.textContent =
                "No se pudo guardar el pedido.";

        }

    }
);


/* MENÚ MÓVIL */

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

cargarProveedores();

establecerFecha();

agregarProducto();