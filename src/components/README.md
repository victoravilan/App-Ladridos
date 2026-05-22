# App Ladridos 🐶

Bienvenido a **App Ladridos**, una aplicación web interactiva diseñada para los amantes de los perros. Aquí podrás explorar una enciclopedia canina, ver videos divertidos y gestionar tu perfil de usuario.

## 🚀 Características

*   **Inicio**: Un feed social con una red social canina, reacciones y comentarios.
*   **Caninoteca**: Una completa base de datos de razas de perros con buscador y filtros.
*   **Detalle de Raza**: Información profunda sobre temperamento, origen, cuidados y salud de cada raza.
*   **Perfil de Usuario**: Área privada para gestionar tu cuenta y subir tus propios videos (simulación).
*   **Autenticación**: Sistema de Login y Registro simulado mediante Context API.

## 🛠️ Tecnologías

*   **React**: Biblioteca de JavaScript para la interfaz.
*   **React Router DOM**: Para la navegación entre páginas.
*   **Vite**: Herramienta de construcción y servidor de desarrollo.
*   **CSS**: Estilos personalizados y diseño responsivo.

## 📦 Instalación y Uso

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/tu-usuario/app-ladridos.git
    cd app-ladridos
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```

3.  **Correr el servidor de desarrollo:**
    ```bash
    npm run dev
    ```

## 📂 Estructura del Proyecto

*   `src/assets`: Contiene los datos estáticos (`breeds.json`) e imágenes.
*   `src/components`: Componentes reutilizables como `Header` y `BreedCard`.
*   `src/context`: Manejo del estado de autenticación (`AuthContext`).
*   `src/data`: Datos de ejemplo para los videos.
*   `src/pages`: Las vistas principales (`Home`, `Caninoteca`, `Profile`, etc.).

## 📄 Licencia

Este proyecto es de uso libre para fines educativos.