const CLAVE_PROVEEDORES =
    "restaurante_ia_proveedores";


const formulario =
    document.getElementById("formProveedor");

const mensaje =
    document.getElementById("mensaje");

const toast =
    document.getElementById("toast");


/* DATOS INICIALES */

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


/* CARGAR PROVEEDORES */

function cargarProveedores() {

    const guardados =
        localStorage.getItem(
            CLAVE_PROVEEDORES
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


    return proveedoresIniciales.map(
        proveedor => ({ ...proveedor })
    );

}


/* SOLO NÚMEROS EN RUC */

const ruc =
    document.getElementById("ruc");


ruc.addEventListener("input", () => {

    ruc.value =
        ruc.value.replace(/\D/g, "");

});


/* SOLO NÚMEROS EN TELÉFONO */

const telefono =
    document.getElementById("telefono");


telefono.addEventListener("input", () => {

    telefono.value =
        telefono.value.replace(/\D/g, "");

});


/* GUARDAR PROVEEDOR */

formulario.addEventListener(
    "submit",
    event => {

        event.preventDefault();

        mensaje.textContent = "";


        const empresa =
            document.getElementById(
                "empresa"
            ).value.trim();


        const numeroRuc =
            ruc.value.trim();


        const categoria =
            document.getElementById(
                "categoria"
            ).value;


        const estado =
            document.getElementById(
                "estado"
            ).value;


        const contacto =
            document.getElementById(
                "contacto"
            ).value.trim();


        const numeroTelefono =
            telefono.value.trim();


        const correo =
            document.getElementById(
                "correo"
            ).value.trim();


        const direccion =
            document.getElementById(
                "direccion"
            ).value.trim();


        const frecuencia =
            document.getElementById(
                "frecuencia"
            ).value;


        const metodoPago =
            document.getElementById(
                "metodoPago"
            ).value;


        const productosSuministrados =
            document.getElementById(
                "productos"
            ).value.trim();


        const observaciones =
            document.getElementById(
                "observaciones"
            ).value.trim();


        /* VALIDAR RUC */

        if (!/^\d{11}$/.test(numeroRuc)) {

            mensaje.textContent =
                "El RUC debe contener exactamente 11 dígitos.";

            ruc.focus();

            return;

        }


        /* VALIDAR TELÉFONO */

        if (!/^\d{9}$/.test(numeroTelefono)) {

            mensaje.textContent =
                "El teléfono debe contener 9 dígitos.";

            telefono.focus();

            return;

        }


        const proveedores =
            cargarProveedores();


        /* EVITAR RUC REPETIDO */

        const rucExiste =
            proveedores.some(
                proveedor =>
                    proveedor.ruc === numeroRuc
            );


        if (rucExiste) {

            mensaje.textContent =
                "Ya existe un proveedor registrado con ese RUC.";

            return;

        }


        /* CREAR ID */

        const nuevoId =
            proveedores.reduce(

                (mayor, proveedor) =>
                    Math.max(
                        mayor,
                        Number(proveedor.id) || 0
                    ),

                0

            ) + 1;


        /* NUEVO PROVEEDOR */

        const nuevoProveedor = {

            id: nuevoId,

            empresa: empresa,

            ruc: numeroRuc,

            categoria: categoria,

            contacto: contacto,

            telefono: numeroTelefono,

            correo: correo,

            direccion: direccion,

            estado: estado,

            frecuencia: frecuencia,

            metodoPago: metodoPago,

            productos: productosSuministrados,

            observaciones: observaciones

        };


        proveedores.push(
            nuevoProveedor
        );


        /* GUARDAR */

        try {

            localStorage.setItem(

                CLAVE_PROVEEDORES,

                JSON.stringify(
                    proveedores
                )

            );


            mostrarMensaje(
                "Proveedor registrado correctamente."
            );


            setTimeout(() => {

                window.location.href =
                    "../proveedores/proveedores.html";

            }, 800);


        } catch (error) {

            console.error(error);

            mensaje.textContent =
                "No se pudo guardar el proveedor.";

        }

    }
);


/* MENSAJE */

function mostrarMensaje(texto) {

    toast.textContent = texto;

    toast.classList.add(
        "visible"
    );


    setTimeout(() => {

        toast.classList.remove(
            "visible"
        );

    }, 2500);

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