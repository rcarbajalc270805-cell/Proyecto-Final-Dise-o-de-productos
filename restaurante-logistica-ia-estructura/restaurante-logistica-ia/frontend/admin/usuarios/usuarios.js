const CLAVE_USUARIOS =
    "restaurante_ia_usuarios";


/* USUARIOS DE PRUEBA */

const usuariosIniciales = [

    {
        id: 1,
        nombre: "Administrador General",
        correo: "admin@restaurante.com",
        usuario: "admin",
        password: "admin123",
        rol: "Administrador",
        estado: "Activo"
    },

    {
        id: 2,
        nombre: "Carlos Mendoza",
        correo: "carlos@restaurante.com",
        usuario: "cmendoza",
        password: "123456",
        rol: "Almacén",
        estado: "Activo"
    },

    {
        id: 3,
        nombre: "María Torres",
        correo: "maria@restaurante.com",
        usuario: "mtorres",
        password: "123456",
        rol: "Empleado",
        estado: "Activo"
    },

    {
        id: 4,
        nombre: "José Ramírez",
        correo: "jose@restaurante.com",
        usuario: "jramirez",
        password: "123456",
        rol: "Empleado",
        estado: "Inactivo"
    }

];


/* ELEMENTOS */

const tabla =
    document.getElementById("tablaUsuarios");

const buscador =
    document.getElementById("buscarUsuario");

const filtroRol =
    document.getElementById("filtroRol");

const filtroEstado =
    document.getElementById("filtroEstado");

const modal =
    document.getElementById("modalUsuario");

const formulario =
    document.getElementById("formUsuario");

const mensajeError =
    document.getElementById("mensajeError");

const toast =
    document.getElementById("toast");


let modoEdicion = false;
let temporizadorToast;


/* CARGAR */

function cargarUsuarios() {

    const guardados =
        localStorage.getItem(
            CLAVE_USUARIOS
        );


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


    return usuariosIniciales.map(
        usuario => ({ ...usuario })
    );

}


let usuarios =
    cargarUsuarios();


/* GUARDAR */

function guardarUsuarios() {

    localStorage.setItem(

        CLAVE_USUARIOS,

        JSON.stringify(usuarios)

    );

}


/* TABLA */

function mostrarUsuarios() {

    const texto =
        buscador.value
            .trim()
            .toLowerCase();


    const rol =
        filtroRol.value;


    const estado =
        filtroEstado.value;


    const filtrados =
        usuarios.filter(usuario => {

            const coincideTexto =

                usuario.nombre
                    .toLowerCase()
                    .includes(texto)

                ||

                usuario.correo
                    .toLowerCase()
                    .includes(texto)

                ||

                usuario.usuario
                    .toLowerCase()
                    .includes(texto);


            const coincideRol =

                rol === "todos"

                ||

                usuario.rol === rol;


            const coincideEstado =

                estado === "todos"

                ||

                usuario.estado === estado;


            return (
                coincideTexto &&
                coincideRol &&
                coincideEstado
            );

        });


    tabla.replaceChildren();


    if (filtrados.length === 0) {

        const fila =
            document.createElement("tr");

        const celda =
            document.createElement("td");

        celda.colSpan = 5;

        celda.className =
            "sin-resultados";

        celda.textContent =
            "No se encontraron usuarios.";

        fila.appendChild(celda);

        tabla.appendChild(fila);

    }


    filtrados.forEach(usuario => {

        const fila =
            document.createElement("tr");


        /* USUARIO */

        const tdUsuario =
            document.createElement("td");


        const datos =
            document.createElement("div");

        datos.className =
            "datos-usuario";


        const avatar =
            document.createElement("div");

        avatar.className =
            "avatar";

        avatar.textContent =
            obtenerIniciales(
                usuario.nombre
            );


        const informacion =
            document.createElement("div");


        const nombre =
            document.createElement("strong");

        nombre.textContent =
            usuario.nombre;


        const username =
            document.createElement("span");

        username.textContent =
            "@" + usuario.usuario;


        informacion.append(
            nombre,
            username
        );


        datos.append(
            avatar,
            informacion
        );


        tdUsuario.appendChild(
            datos
        );


        fila.appendChild(
            tdUsuario
        );


        /* CORREO */

        fila.appendChild(
            crearCelda(
                usuario.correo
            )
        );


        /* ROL */

        const tdRol =
            document.createElement("td");

        const rolEtiqueta =
            document.createElement("span");


        rolEtiqueta.className =
            "rol " +
            obtenerClaseRol(
                usuario.rol
            );


        rolEtiqueta.textContent =
            usuario.rol;


        tdRol.appendChild(
            rolEtiqueta
        );


        fila.appendChild(
            tdRol
        );


        /* ESTADO */

        const tdEstado =
            document.createElement("td");

        const estadoEtiqueta =
            document.createElement("span");


        estadoEtiqueta.className =
            "estado " +
            usuario.estado.toLowerCase();


        estadoEtiqueta.textContent =
            usuario.estado;


        tdEstado.appendChild(
            estadoEtiqueta
        );


        fila.appendChild(
            tdEstado
        );


        /* ACCIONES */

        const tdAcciones =
            document.createElement("td");

        const acciones =
            document.createElement("div");

        acciones.className =
            "acciones-tabla";


        const editar =
            document.createElement("button");

        editar.className =
            "btn-editar";

        editar.title =
            "Editar usuario";

        editar.innerHTML =
            '<i class="bi bi-pencil-square"></i>';


        editar.addEventListener(
            "click",
            () => abrirEditar(
                usuario.id
            )
        );


        const eliminar =
            document.createElement("button");

        eliminar.className =
            "btn-eliminar";

        eliminar.title =
            "Eliminar usuario";

        eliminar.innerHTML =
            '<i class="bi bi-trash"></i>';


        eliminar.addEventListener(
            "click",
            () => eliminarUsuario(
                usuario.id
            )
        );


        acciones.append(
            editar,
            eliminar
        );


        tdAcciones.appendChild(
            acciones
        );


        fila.appendChild(
            tdAcciones
        );


        tabla.appendChild(
            fila
        );

    });


    document.getElementById(
        "contadorUsuarios"
    ).textContent =

        "Mostrando " +
        filtrados.length +
        " de " +
        usuarios.length +
        " usuarios";

}


/* CELDA */

function crearCelda(texto) {

    const td =
        document.createElement("td");

    td.textContent =
        texto || "-";

    return td;

}


/* INICIALES */

function obtenerIniciales(nombre) {

    return nombre
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(palabra =>
            palabra.charAt(0)
        )
        .join("")
        .toUpperCase();

}


/* CLASE ROL */

function obtenerClaseRol(rol) {

    if (rol === "Administrador") {
        return "administrador";
    }

    if (rol === "Almacén") {
        return "almacen";
    }

    return "empleado";

}


/* ESTADÍSTICAS */

function actualizarEstadisticas() {

    const activos =
        usuarios.filter(
            usuario =>
                usuario.estado ===
                "Activo"
        ).length;


    const inactivos =
        usuarios.filter(
            usuario =>
                usuario.estado ===
                "Inactivo"
        ).length;


    const administradores =
        usuarios.filter(
            usuario =>
                usuario.rol ===
                "Administrador"
        ).length;


    document.getElementById(
        "totalUsuarios"
    ).textContent =
        usuarios.length;


    document.getElementById(
        "usuariosActivos"
    ).textContent =
        activos;


    document.getElementById(
        "usuariosInactivos"
    ).textContent =
        inactivos;


    document.getElementById(
        "totalAdministradores"
    ).textContent =
        administradores;

}


/* NUEVO USUARIO */

document.getElementById(
    "btnNuevoUsuario"
).addEventListener(
    "click",
    () => {

        modoEdicion = false;

        formulario.reset();


        document.getElementById(
            "usuarioId"
        ).value = "";


        document.getElementById(
            "tituloModal"
        ).textContent =
            "Nuevo usuario";


        document.getElementById(
            "password"
        ).required = true;


        document.getElementById(
            "ayudaPassword"
        ).textContent =
            "Obligatoria para usuarios nuevos.";


        mensajeError.textContent = "";


        abrirModal();

    }
);


/* EDITAR */

function abrirEditar(id) {

    const usuario =
        usuarios.find(
            usuario =>
                usuario.id === id
        );


    if (!usuario) return;


    modoEdicion = true;


    document.getElementById(
        "usuarioId"
    ).value =
        usuario.id;


    document.getElementById(
        "nombre"
    ).value =
        usuario.nombre;


    document.getElementById(
        "correo"
    ).value =
        usuario.correo;


    document.getElementById(
        "nombreUsuario"
    ).value =
        usuario.usuario;


    document.getElementById(
        "rol"
    ).value =
        usuario.rol;


    document.getElementById(
        "estado"
    ).value =
        usuario.estado;


    document.getElementById(
        "password"
    ).value = "";


    document.getElementById(
        "password"
    ).required = false;


    document.getElementById(
        "tituloModal"
    ).textContent =
        "Editar usuario";


    document.getElementById(
        "ayudaPassword"
    ).textContent =
        "Déjala vacía para conservar la contraseña actual.";


    mensajeError.textContent = "";


    abrirModal();

}


/* GUARDAR FORMULARIO */

formulario.addEventListener(
    "submit",
    event => {

        event.preventDefault();


        mensajeError.textContent = "";


        const id =
            Number(
                document.getElementById(
                    "usuarioId"
                ).value
            );


        const nombre =
            document.getElementById(
                "nombre"
            ).value.trim();


        const correo =
            document.getElementById(
                "correo"
            ).value.trim();


        const nombreUsuario =
            document.getElementById(
                "nombreUsuario"
            ).value.trim();


        const rol =
            document.getElementById(
                "rol"
            ).value;


        const password =
            document.getElementById(
                "password"
            ).value;


        const estado =
            document.getElementById(
                "estado"
            ).value;


        if (
            !nombre ||
            !correo ||
            !nombreUsuario ||
            !rol
        ) {

            mensajeError.textContent =
                "Completa todos los campos obligatorios.";

            return;

        }


        /* VALIDAR CONTRASEÑA NUEVA */

        if (
            !modoEdicion &&
            password.length < 6
        ) {

            mensajeError.textContent =
                "La contraseña debe tener al menos 6 caracteres.";

            return;

        }


        if (
            modoEdicion &&
            password &&
            password.length < 6
        ) {

            mensajeError.textContent =
                "La nueva contraseña debe tener al menos 6 caracteres.";

            return;

        }


        /* EVITAR USUARIO REPETIDO */

        const usuarioExiste =
            usuarios.some(usuario =>

                usuario.usuario
                    .toLowerCase() ===
                    nombreUsuario
                        .toLowerCase()

                &&

                usuario.id !== id

            );


        if (usuarioExiste) {

            mensajeError.textContent =
                "Ese nombre de usuario ya está registrado.";

            return;

        }


        /* EVITAR CORREO REPETIDO */

        const correoExiste =
            usuarios.some(usuario =>

                usuario.correo
                    .toLowerCase() ===
                    correo.toLowerCase()

                &&

                usuario.id !== id

            );


        if (correoExiste) {

            mensajeError.textContent =
                "Ese correo ya está registrado.";

            return;

        }


        if (modoEdicion) {

            const indice =
                usuarios.findIndex(
                    usuario =>
                        usuario.id === id
                );


            if (indice === -1) return;


            const passwordActual =
                usuarios[indice].password;


            usuarios[indice] = {

                ...usuarios[indice],

                nombre:
                    nombre,

                correo:
                    correo,

                usuario:
                    nombreUsuario,

                rol:
                    rol,

                estado:
                    estado,

                password:
                    password
                    ? password
                    : passwordActual

            };


            mostrarMensaje(
                "Usuario actualizado correctamente."
            );

        } else {

            const nuevoId =
                usuarios.reduce(

                    (mayor, usuario) =>
                        Math.max(
                            mayor,
                            Number(
                                usuario.id
                            ) || 0
                        ),

                    0

                ) + 1;


            usuarios.push({

                id:
                    nuevoId,

                nombre:
                    nombre,

                correo:
                    correo,

                usuario:
                    nombreUsuario,

                password:
                    password,

                rol:
                    rol,

                estado:
                    estado

            });


            mostrarMensaje(
                "Usuario registrado correctamente."
            );

        }


        guardarUsuarios();

        cerrarModal();

        mostrarUsuarios();

        actualizarEstadisticas();

    }
);


/* ELIMINAR */

function eliminarUsuario(id) {

    const usuario =
        usuarios.find(
            usuario =>
                usuario.id === id
        );


    if (!usuario) return;


    /* EVITAR BORRAR ADMIN PRINCIPAL */

    if (
        usuario.usuario === "admin"
    ) {

        alert(
            "El administrador principal no puede eliminarse."
        );

        return;

    }


    const confirmar =
        confirm(
            "¿Deseas eliminar al usuario " +
            usuario.nombre +
            "?"
        );


    if (!confirmar) return;


    usuarios =
        usuarios.filter(
            usuario =>
                usuario.id !== id
        );


    guardarUsuarios();

    mostrarUsuarios();

    actualizarEstadisticas();


    mostrarMensaje(
        "Usuario eliminado correctamente."
    );

}


/* MODAL */

function abrirModal() {

    modal.classList.add(
        "activo"
    );

    document.body.style.overflow =
        "hidden";

}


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


document.getElementById(
    "cancelarModal"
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


/* FILTROS */

buscador.addEventListener(
    "input",
    mostrarUsuarios
);


filtroRol.addEventListener(
    "change",
    mostrarUsuarios
);


filtroEstado.addEventListener(
    "change",
    mostrarUsuarios
);


/* TOAST */

function mostrarMensaje(texto) {

    toast.textContent =
        texto;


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


/* SIDEBAR MÓVIL */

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

mostrarUsuarios();

actualizarEstadisticas();