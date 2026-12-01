# Restaurante Logística IA

Estructura inicial para Visual Studio Code con módulos **Administrador** y **Cliente**. Cada pantalla tiene su propia carpeta, HTML, CSS y JavaScript.

## Cómo abrir
1. Descomprime el ZIP.
2. Abre Visual Studio Code > Archivo > Abrir carpeta > `restaurante-logistica-ia`.
3. Instala Node.js y MySQL (puedes utilizar XAMPP para MySQL).
4. Importa `database/restaurante_db.sql` en phpMyAdmin; opcionalmente importa `datos_prueba.sql`.
5. Copia `.env.example` como `.env` y configura tus credenciales locales.
6. En la terminal ejecuta `npm install` y `npm start`.
7. Abre http://localhost:3000 para cliente o http://localhost:3000/admin/login/login.html para administrador.

**Estado:** estructura inicial con páginas de ejemplo, servidor básico y esquema MySQL inicial. Aún faltan autenticación, CRUD, integración de API, pagos y el modelo real de IA. No se incluyen contraseñas reales.
