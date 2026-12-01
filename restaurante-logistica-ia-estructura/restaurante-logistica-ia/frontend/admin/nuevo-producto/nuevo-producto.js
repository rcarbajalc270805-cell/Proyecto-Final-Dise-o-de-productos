
const CLAVE_INVENTARIO = "restaurante_ia_inventario";

const formulario = document.getElementById("formProducto");
const fotoInput = document.getElementById("fotoProducto");
const vistaFoto = document.getElementById("vistaFoto");
const indicadorFoto = document.getElementById("indicadorFoto");
const mensaje = document.getElementById("mensaje");

let fotoBase64 = "";


// VISTA PREVIA DE LA FOTOGRAFÍA

fotoInput.addEventListener("change", () => {

    const archivo = fotoInput.files[0];

    fotoBase64 = "";
    vistaFoto.hidden = true;
    indicadorFoto.hidden = false;

    if (!archivo) return;

    const tiposPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!tiposPermitidos.includes(archivo.type)) {
        mensaje.textContent = "Selecciona una imagen válida.";
        fotoInput.value = "";
        return;
    }

    if (archivo.size > 1024 * 1024) {
        mensaje.textContent =
            "La fotografía no debe superar 1 MB.";
        fotoInput.value = "";
        return;
    }

    mensaje.textContent = "";

    const lector = new FileReader();

    lector.onload = () => {
        fotoBase64 = lector.result;
        vistaFoto.src = fotoBase64;
        vistaFoto.hidden = false;
        indicadorFoto.hidden = true;
    };

    lector.readAsDataURL(archivo);

});


// CARGAR INVENTARIO

function cargarInventario() {

    const guardado =
        localStorage.getItem(CLAVE_INVENTARIO);

    if (guardado !== null) {
        try {
            const datos = JSON.parse(guardado);

            if (Array.isArray(datos)) {
                return datos;
            }
        } catch (error) {
            console.error(error);
        }
    }

    // Los mismos datos iniciales del Inventario.
    return [
        {id:1,nombre:"Lomo de res",categoria:"Carnes",stock:25,minimo:10,unidad:"kg",precio:25},
        {id:2,nombre:"Pollo",categoria:"Aves",stock:8,minimo:10,unidad:"kg",precio:12},
        {id:3,nombre:"Pescado",categoria:"Pescados",stock:15,minimo:5,unidad:"kg",precio:22},
        {id:4,nombre:"Arroz",categoria:"Abarrotes",stock:5,minimo:10,unidad:"kg",precio:4.5},
        {id:5,nombre:"Tomate",categoria:"Verduras",stock:30,minimo:10,unidad:"kg",precio:5},
        {id:6,nombre:"Aceite",categoria:"Abarrotes",stock:0,minimo:5,unidad:"L",precio:12},
        {id:7,nombre:"Leche",categoria:"Lácteos",stock:20,minimo:8,unidad:"L",precio:5.5}
    ];
}


// REGISTRAR PRODUCTO

formulario.addEventListener("submit", event => {

    event.preventDefault();

    const productos = cargarInventario();

    const nombre =
        document.getElementById("nombre").value.trim();

    const categoria =
        document.getElementById("categoria").value;

    const proveedor =
        document.getElementById("proveedor").value;

    const precio =
        Number(document.getElementById("precio").value);

    const unidad =
        document.getElementById("unidad").value;

    const stock =
        Number(document.getElementById("stock").value);

    const minimo =
        Number(document.getElementById("minimo").value);

    const vencimiento =
        document.getElementById("vencimiento").value;

    const descripcion =
        document.getElementById("descripcion").value.trim();


    if (!nombre || !categoria) {
        mensaje.textContent =
            "Completa los campos obligatorios.";
        return;
    }

    if (
        !Number.isFinite(precio) ||
        !Number.isFinite(stock) ||
        !Number.isFinite(minimo) ||
        precio < 0 ||
        stock < 0 ||
        minimo < 0
    ) {
        mensaje.textContent =
            "Ingresa cantidades y precios válidos.";
        return;
    }


    const nuevoId = productos.reduce(
        (maximo, producto) =>
            Math.max(maximo, producto.id),
        0
    ) + 1;


    const nuevoProducto = {
        id: nuevoId,
        nombre,
        categoria,
        proveedor,
        precio,
        unidad,
        stock,
        minimo,
        vencimiento,
        descripcion,
        foto: fotoBase64
    };


    productos.push(nuevoProducto);


    try {

        localStorage.setItem(
            CLAVE_INVENTARIO,
            JSON.stringify(productos)
        );

        window.location.href =
            "../inventario/inventario.html";

    } catch (error) {

        mensaje.textContent =
            "No hay espacio suficiente para guardar. " +
            "Prueba con una fotografía más pequeña.";

    }

});


// MENÚ PARA CELULARES

const menuToggle =
    document.getElementById("menuToggle");

const sidebar =
    document.getElementById("sidebar");

const overlay =
    document.getElementById("overlay");


menuToggle.addEventListener("click", () => {

    const abierto =
        sidebar.classList.toggle("abierto");

    overlay.classList.toggle("activo", abierto);

    menuToggle.setAttribute(
        "aria-expanded",
        String(abierto)
    );

});


overlay.addEventListener("click", () => {

    sidebar.classList.remove("abierto");

    overlay.classList.remove("activo");

    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

});