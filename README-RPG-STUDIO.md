# Code Frames RPG Studio

Aplicación de escritorio para crear y editar recursos Pixel Art destinados a RPG 2D. Esta primera base añade el nuevo módulo sin eliminar el motor Anime original del repositorio.

## Requisitos
- Node.js 20 LTS o superior
- npm

## Desarrollo
```bash
npm install
npm run dev
```
Abre la dirección local que muestra Vite.

## Aplicación de escritorio
```bash
npm install
npm run dev:desktop
```

Para generar el instalador de Windows:
```bash
npm run desktop:dist
```
El instalador se genera en `release/`.

## Estado de la primera iteración
- Lienzo RGBA de resolución personalizada (1 a 512 px por eje).
- Herramientas lápiz, borrador y relleno.
- Paleta de colores.
- Deshacer y rehacer.
- Cuadrícula, zoom y exportación PNG.
- Preparación de Electron para escritorio.

## Próximas iteraciones
- Capas reales e importación de sprites.
- Generador procedural por componentes.
- Direcciones y animaciones.
- Administrador de proyectos y exportación de spritesheets.

El motor Anime original permanece en sus carpetas originales.
