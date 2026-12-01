const CLAVE_CONFIGURACION =
    "restaurante_ia_configuracion";


/* CONFIGURACIÓN INICIAL */

const configuracionInicial = {

    nombreRestaurante:
        "Restaurante IA",

    ruc:
        "20123456789",

    telefono:
        "987654321",

    correo:
        "contacto@restauranteia.com",

    direccion:
        "Av. Principal 123, Lima",

    stockMinimo:
        10,

    diasVencimiento:
        "7",

    alertaStock:
        true,

    alertaAgotado:
        true,

    notificarPedidos:
        true,

    notificarRecepcion:
        true,

    notificarIA:
        true,

    moneda:
        "PEN",

    idioma:
        "es",

    formatoFecha:
        "dd/mm/yyyy",

    zonaHoraria:
        "America/Lima"

};


/* ELEMENTOS */

const formulario =
    document.getElementById(
        "formConfiguracion"
    );

const toast =
    document.getElementById(
        "toast"
    );

const ruc =
    document.getElementById(
        "ruc"
    );

const telefono =
    document.getElementById(
        "telefono"
    );


let temporizadorToast;


/* CARGAR CONFIGURACIÓN */

function cargarConfiguracion() {

    const guardada =
        localStorage.getItem(
            CLAVE_CONFIGURACION
        );


    if (guardada !== null) {

        try {

            const datos =
                JSON.parse(guardada);


            return {
                ...configuracionInicial,
                ...datos
            };

        } catch (error) {

            console.error(
                "Error al cargar configuración:",
                error
            );

        }

    }


    return {
        ...configuracionInicial
    };

}


/* MOSTRAR CONFIGURACIÓN */

function mostrarConfiguracion() {

    const config =
        cargarConfiguracion();


    document.getElementById(
        "nombreRestaurante"
    ).value =
        config.nombreRestaurante;


    ruc.value =
        config.ruc;


    telefono.value =
        config.telefono;


    document.getElementById(
        "correo"
    ).value =
        config.correo;


    document.getElementById(
        "direccion"
    ).value =
        config.direccion;


    document.getElementById(
        "stockMinimo"
    ).value =
        config.stockMinimo;


    document.getElementById(
        "diasVencimiento"
    ).value =
        config.diasVencimiento;


    document.getElementById(
        "alertaStock"
    ).checked =
        config.alertaStock;


    document.getElementById(
        "alertaAgotado"
    ).checked =
        config.alertaAgotado;


    document.getElementById(
        "notificarPedidos"
    ).checked =
        config.notificarPedidos;


    document.getElementById(
        "notificarRecepcion"
    ).checked =
        config.notificarRecepcion;


    document.getElementById(
        "notificarIA"
    ).checked =
        config.notificarIA;


    document.getElementById(
        "moneda"
    ).value =
        config.moneda;


    document.getElementById(
        "idioma"
    ).value =
        config.idioma;


    document.getElementById(
        "formatoFecha"
    ).value =
        config.formatoFecha;


    document.getElementById(
        "zonaHoraria"
    ).value =
        config.zonaHoraria;

}


/* SOLO NÚMEROS RUC */

ruc.addEventListener(
    "input",
    () => {

        ruc.value =
            ruc.value.replace(
                /\D/g,
                ""
            );

    }
);


/* SOLO NÚMEROS TELÉFONO */

telefono.addEventListener(
    "input",
    () => {

        telefono.value =
            telefono.value.replace(
                /\D/g,
                ""
            );

    }
);


/* GUARDAR */

formulario.addEventListener(
    "submit",
    event => {

        event.preventDefault();


        const numeroRuc =
            ruc.value.trim();


        const numeroTelefono =
            telefono.value.trim();


        if (
            numeroRuc &&
            !/^\d{11}$/.test(numeroRuc)
        ) {

            mostrarMensaje(
                "El RUC debe contener 11 dígitos.",
                true
            );

            return;

        }


        if (
            numeroTelefono &&
            !/^\d{9}$/.test(
                numeroTelefono
            )
        ) {

            mostrarMensaje(
                "El teléfono debe contener 9 dígitos.",
                true
            );

            return;

        }


        const configuracion = {

            nombreRestaurante:
                document.getElementById(
                    "nombreRestaurante"
                ).value.trim(),

            ruc:
                numeroRuc,

            telefono:
                numeroTelefono,

            correo:
                document.getElementById(
                    "correo"
                ).value.trim(),

            direccion:
                document.getElementById(
                    "direccion"
                ).value.trim(),

            stockMinimo:
                Number(
                    document.getElementById(
                        "stockMinimo"
                    ).value
                ),

            diasVencimiento:
                document.getElementById(
                    "diasVencimiento"
                ).value,

            alertaStock:
                document.getElementById(
                    "alertaStock"
                ).checked,

            alertaAgotado:
                document.getElementById(
                    "alertaAgotado"
                ).checked,

            notificarPedidos:
                document.getElementById(
                    "notificarPedidos"
                ).checked,

            notificarRecepcion:
                document.getElementById(
                    "notificarRecepcion"
                ).checked,

            notificarIA:
                document.getElementById(
                    "notificarIA"
                ).checked,

            moneda:
                document.getElementById(
                    "moneda"
                ).value,

            idioma:
                document.getElementById(
                    "idioma"
                ).value,

            formatoFecha:
                document.getElementById(
                    "formatoFecha"
                ).value,

            zonaHoraria:
                document.getElementById(
                    "zonaHoraria"
                ).value

        };


        try {

            localStorage.setItem(

                CLAVE_CONFIGURACION,

                JSON.stringify(
                    configuracion
                )

            );


            mostrarMensaje(
                "Configuración guardada correctamente."
            );


        } catch (error) {

            console.error(error);


            mostrarMensaje(
                "No se pudo guardar la configuración.",
                true
            );

        }

    }
);


/* RESTAURAR */

document.getElementById(
    "btnRestaurar"
).addEventListener(
    "click",
    () => {

        const confirmar =
            confirm(
                "¿Deseas restaurar la configuración predeterminada?"
            );


        if (!confirmar) {
            return;
        }


        localStorage.setItem(

            CLAVE_CONFIGURACION,

            JSON.stringify(
                configuracionInicial
            )

        );


        mostrarConfiguracion();


        mostrarMensaje(
            "Configuración restaurada."
        );

    }
);


/* MENSAJE */

function mostrarMensaje(
    texto,
    error = false
) {

    toast.textContent =
        texto;


    toast.style.background =
        error
            ? "#b91c1c"
            : "#064c38";


    toast.classList.add(
        "visible"
    );


    clearTimeout(
        temporizadorToast
    );


    temporizadorToast =
        setTimeout(
            () => {

                toast.classList.remove(
                    "visible"
                );

            },
            3000
        );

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

mostrarConfiguracion();