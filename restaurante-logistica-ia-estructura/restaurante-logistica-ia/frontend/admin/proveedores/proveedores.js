const CLAVE_PROVEEDORES = "restaurante_ia_proveedores";

const proveedoresIniciales = [
    {
        id: 1,
        empresa: "Distribuidora A&B",
        contacto: "Carlos Mendoza",
        telefono: "987654321",
        correo: "ventas@distribuidoraab.com",
        direccion: "Av. Los Alimentos 245, Lima",
        estado: "Activo"
    },

    {
        id: 2,
        empresa: "Frutas del Valle",
        contacto: "María Torres",
        telefono: "956123478",
        correo: "pedidos@frutasvalle.com",
        direccion: "Mercado Mayorista, Lima",
        estado: "Activo"
    },

    {
        id: 3,
        empresa: "Carnes Premium",
        contacto: "José Ramírez",
        telefono: "945852147",
        correo: "ventas@carnespremium.com",
        direccion: "Av. Industrial 540, Lima",
        estado: "Activo"
    },

    {
        id: 4,
        empresa: "Lácteos Andinos",
        contacto: "Ana Flores",
        telefono: "932741586",
        correo: "contacto@lacteosandinos.com",
        direccion: "Av. Los Andes 130, Lima",
        estado: "Activo"
    },

    {
        id: 5,
        empresa: "Pescados del Mar",
        contacto: "Luis Vargas",
        telefono: "921654783",
        correo: "ventas@pescadosdelmar.com",
        direccion: "Terminal Pesquero, Callao",
        estado: "Inactivo"
    }
];


/* CARGAR DATOS */

function cargarProveedores() {

    const guardados =
        localStorage.getItem(CLAVE_PROVEEDORES);

    if (guardados !== null) {

        try {

            const datos = JSON.parse(guardados);

            if (Array.isArray(datos)) {
                return datos;
            }

        } catch (error) {

            console.error(
                "Error al cargar proveedores:",
                error
            );

        }

    }

    return proveedoresIniciales.map(
        proveedor => ({ ...proveedor })
    );
}


let proveedores = cargarProveedores();


/* ELEMENTOS */

const tabla =
    document.getElementById("tablaProveedores");

const buscar =
    document.getElementById("buscarProveedor");

const filtroEstado =
    document.getElementById("filtroEstado");

const modal =
    document.getElementById("modalEditar");

const formulario =
    document.getElementById("formEditar");

const toast =
    document.getElementById("toast");

let temporizadorToast;


/* GUARDAR */

function guardarProveedores() {

    localStorage.setItem(
        CLAVE_PROVEEDORES,
        JSON.stringify(proveedores)
    );

}


/* MOSTRAR TABLA */

function mostrarProveedores() {

    const texto =
        buscar.value.trim().toLowerCase();

    const estado =
        filtroEstado.value;


    const filtrados = proveedores.filter(proveedor => {

        const coincideTexto =

            proveedor.empresa
                .toLowerCase()
                .includes(texto)

            ||

            proveedor.contacto
                .toLowerCase()
                .includes(texto);


        const coincideEstado =

            estado === "todos"

            ||

            proveedor.estado === estado;


        return coincideTexto && coincideEstado;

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
            "No se encontraron proveedores.";

        fila.appendChild(celda);

        tabla.appendChild(fila);

    }


    filtrados.forEach(proveedor => {

        const fila =
            document.createElement("tr");


        /* EMPRESA */

        const tdEmpresa =
            document.createElement("td");

        const empresa =
            document.createElement("div");

        empresa.className = "empresa";


        const icono =
            document.createElement("div");

        icono.className =
            "icono-empresa";

        icono.innerHTML =
            '<i class="bi bi-building"></i>';


        const nombre =
            document.createElement("strong");

        nombre.textContent =
            proveedor.empresa;


        empresa.append(icono, nombre);

        tdEmpresa.appendChild(empresa);

        fila.appendChild(tdEmpresa);


        /* CONTACTO */

        fila.appendChild(
            crearCelda(proveedor.contacto)
        );


        /* TELÉFONO */

        fila.appendChild(
            crearCelda(proveedor.telefono)
        );


        /* CORREO */

        fila.appendChild(
            crearCelda(proveedor.correo)
        );


        /* DIRECCIÓN */

        fila.appendChild(
            crearCelda(proveedor.direccion)
        );


        /* ESTADO */

        const tdEstado =
            document.createElement("td");

        const estadoSpan =
            document.createElement("span");

        estadoSpan.className =
            "estado " +
            proveedor.estado.toLowerCase();

        estadoSpan.textContent =
            proveedor.estado;

        tdEstado.appendChild(estadoSpan);

        fila.appendChild(tdEstado);


        /* ACCIONES */

        const tdAcciones =
            document.createElement("td");

        const acciones =
            document.createElement("div");

        acciones.className = "acciones";


        const editar =
            document.createElement("button");

        editar.className = "btn-editar";

        editar.title = "Editar";

        editar.innerHTML =
            '<i class="bi bi-pencil-square"></i>';

        editar.addEventListener(
            "click",
            () => editarProveedor(proveedor.id)
        );


        const eliminar =
            document.createElement("button");

        eliminar.className =
            "btn-eliminar";

        eliminar.title = "Eliminar";

        eliminar.innerHTML =
            '<i class="bi bi-trash"></i>';

        eliminar.addEventListener(
            "click",
            () => eliminarProveedor(proveedor.id)
        );


        acciones.append(
            editar,
            eliminar
        );

        tdAcciones.appendChild(acciones);

        fila.appendChild(tdAcciones);


        tabla.appendChild(fila);

    });


    document.getElementById(
        "contadorResultados"
    ).textContent =

        "Mostrando " +
        filtrados.length +
        " de " +
        proveedores.length +
        " proveedores";

}


/* CREAR CELDA */

function crearCelda(texto) {

    const td =
        document.createElement("td");

    td.textContent = texto;

    return td;

}


/* ESTADÍSTICAS */

function actualizarEstadisticas() {

    const activos =
        proveedores.filter(
            p => p.estado === "Activo"
        ).length;


    const inactivos =
        proveedores.filter(
            p => p.estado === "Inactivo"
        ).length;


    document.getElementById(
        "totalProveedores"
    ).textContent =
        proveedores.length;


    document.getElementById(
        "proveedoresActivos"
    ).textContent =
        activos;


    document.getElementById(
        "proveedoresInactivos"
    ).textContent =
        inactivos;

}


/* EDITAR */

function editarProveedor(id) {

    const proveedor =
        proveedores.find(
            p => p.id === id
        );


    if (!proveedor) return;


    document.getElementById(
        "editarId"
    ).value = proveedor.id;


    document.getElementById(
        "editarEmpresa"
    ).value = proveedor.empresa;


    document.getElementById(
        "editarContacto"
    ).value = proveedor.contacto;


    document.getElementById(
        "editarTelefono"
    ).value = proveedor.telefono;


    document.getElementById(
        "editarCorreo"
    ).value = proveedor.correo;


    document.getElementById(
        "editarDireccion"
    ).value = proveedor.direccion;


    document.getElementById(
        "editarEstado"
    ).value = proveedor.estado;


    modal.classList.add("activo");

    document.body.style.overflow = "hidden";

}


/* GUARDAR EDICIÓN */

formulario.addEventListener(
    "submit",
    event => {

        event.preventDefault();


        const id = Number(
            document.getElementById(
                "editarId"
            ).value
        );


        const indice =
            proveedores.findIndex(
                p => p.id === id
            );


        if (indice === -1) return;


        proveedores[indice] = {

            id,

            empresa:
                document.getElementById(
                    "editarEmpresa"
                ).value.trim(),

            contacto:
                document.getElementById(
                    "editarContacto"
                ).value.trim(),

            telefono:
                document.getElementById(
                    "editarTelefono"
                ).value.trim(),

            correo:
                document.getElementById(
                    "editarCorreo"
                ).value.trim(),

            direccion:
                document.getElementById(
                    "editarDireccion"
                ).value.trim(),

            estado:
                document.getElementById(
                    "editarEstado"
                ).value

        };


        guardarProveedores();

        cerrarModal();

        mostrarProveedores();

        actualizarEstadisticas();

        mostrarMensaje(
            "Proveedor actualizado correctamente."
        );

    }
);


/* ELIMINAR */

function eliminarProveedor(id) {

    const proveedor =
        proveedores.find(
            p => p.id === id
        );


    if (!proveedor) return;


    const confirmar = confirm(

        "¿Deseas eliminar al proveedor " +
        proveedor.empresa +
        "?"

    );


    if (!confirmar) return;


    proveedores =
        proveedores.filter(
            p => p.id !== id
        );


    guardarProveedores();

    mostrarProveedores();

    actualizarEstadisticas();


    mostrarMensaje(
        "Proveedor eliminado correctamente."
    );

}


/* CERRAR MODAL */

function cerrarModal() {

    modal.classList.remove("activo");

    document.body.style.overflow = "";

}


document.getElementById(
    "cerrarModal"
).addEventListener(
    "click",
    cerrarModal
);


document.getElementById(
    "cancelarEditar"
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


/* BUSCAR */

buscar.addEventListener(
    "input",
    mostrarProveedores
);


filtroEstado.addEventListener(
    "change",
    mostrarProveedores
);


/* NUEVO PROVEEDOR */

document.getElementById(
    "btnNuevoProveedor"
).addEventListener(
    "click",
    () => {

        window.location.href =
            "../nuevo-proveedor/nuevo-proveedor.html";

    }
);


/* MENSAJES */

function mostrarMensaje(texto) {

    toast.textContent = texto;

    toast.classList.add("visible");


    clearTimeout(temporizadorToast);


    temporizadorToast =
        setTimeout(() => {

            toast.classList.remove(
                "visible"
            );

        }, 3000);

}


/* MENÚ RESPONSIVE */

const menuToggle =
    document.getElementById("menuToggle");

const sidebar =
    document.getElementById("sidebar");

const overlay =
    document.getElementById("overlay");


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

mostrarProveedores();

actualizarEstadisticas();