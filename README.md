# Where Are You?

## Ejecutar
Necesitás Node.js 20 o más nuevo.

    npm install
    npm run dev

## Subir a GitHub (repositorio privado)
Creá un repositorio **privado** y vacío en github.com, y en esta carpeta:

    git init
    git add .
    git commit -m "Base del juego"
    git branch -M main
    git remote add origin https://github.com/TU_USUARIO/where-are-you.git
    git push -u origin main

## Publicar en Vercel
Importá el repositorio. Vercel detecta Vite solo. El enlace que genera puede abrirlo cualquiera que lo tenga.

## Editar textos
`src/dialogs/mensajes.ts`
