
const formulario = document.getElementById("loginForm");

const usuarioInput = document.getElementById("usuario");

const passwordInput = document.getElementById("password");

const mensajeError = document.getElementById("mensajeError");

const mostrarPassword =
    document.getElementById("mostrarPassword");

const recuperarPassword =
    document.getElementById("recuperarPassword");


// MOSTRAR Y OCULTAR CONTRASEÑA

mostrarPassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        mostrarPassword.textContent = "Ocultar";

    } else {

        passwordInput.type = "password";

        mostrarPassword.textContent = "Mostrar";

    }

});


// INICIO DE SESIÓN DE DEMOSTRACIÓN

formulario.addEventListener("submit", function (event) {

    event.preventDefault();

    const usuario = usuarioInput.value.trim();

    const password = passwordInput.value;

    mensajeError.textContent = "";

    if (
        usuario === "admin" &&
        password === "admin123"
    ) {

        alert("¡Bienvenido, administrador!");
        
        window.location.href =
        "../dashboard/dashboard.html";
        // Cuando terminemos el Dashboard,
        // activaremos la navegación aquí.

        // window.location.href =
        // "../dashboard/dashboard.html";

    } else {

        mensajeError.textContent =
            "Usuario o contraseña incorrectos.";

    }

});


// RECUPERAR CONTRASEÑA

recuperarPassword.addEventListener("click", function (event) {

    event.preventDefault();

    alert(
        "La recuperación de contraseña estará " +
        "disponible cuando conectemos la base de datos."
    );

});
