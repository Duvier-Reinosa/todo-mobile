# Prueba Tecnica Mobile - Ionic + Angular

Aplicacion To-Do List desarrollada con Ionic + Angular, con soporte de compilacion hibrida para Android e iOS via Cordova.

## Funcionalidades implementadas

- Crear tareas.
- Marcar tareas como completadas.
- Eliminar tareas.
- Crear, editar y eliminar categorias.
- Asignar categoria a cada tarea.
- Filtrar tareas por categoria.
- Buscar tareas por texto.
- Persistencia local con `localStorage`.
- Feature flag con Firebase Remote Config para activar/desactivar el panel de estadisticas.

## Arquitectura breve

- `src/app/core/models`: modelos `Task`, `Category`, `AppState`.
- `src/app/core/services/todo.service.ts`: logica de tareas/categorias y persistencia.
- `src/app/core/services/feature-flag.service.ts`: integracion con Firebase Remote Config.
- `src/app/home`: pantalla principal con UI de To-Do, filtros y controles de categorias.

## Requisitos previos

- Node.js recomendado: `>=20.19` o `>=22.12`.
- npm.
- Ionic CLI (`npx` ya lo ejecuta sin instalacion global).
- Java + Android SDK para build Android.
- Xcode + CocoaPods + certificados Apple para build iOS/IPA.

## Instalacion

```bash
npm install
```

## Ejecucion local (web)

```bash
npm run ionic:serve
```

## Configuracion Firebase + Remote Config

1. Crear proyecto en Firebase Console.
2. Registrar una app Web dentro del proyecto.
3. Copiar credenciales a:
   - `src/environments/environment.ts`
   - `src/environments/environment.prod.ts`
4. En Remote Config, crear el parametro booleano:
   - `show_task_stats`
5. Publicar cambios en Remote Config.

Comportamiento:
- `show_task_stats=true`: se muestra la tarjeta de resumen (total, pendientes, completadas).
- `show_task_stats=false`: la tarjeta no aparece.

## Cordova: preparar plataformas

```bash
npx ionic cordova platform add android
npx ionic cordova platform add ios
npm run cordova:prepare
```

## Compilar Android

Debug:

```bash
npm run cordova:build:android
```

Release (APK):

```bash
npm run apk
```

Ruta esperada del APK:
- `platforms/android/app/build/outputs/apk/`

## Compilar iOS

Debug:

```bash
npm run cordova:build:ios
```

Release (IPA):

```bash
npm run ipa
```

Notas importantes iOS:
- La firma y exportacion de IPA se finaliza en Xcode.
- Debes configurar Team, Bundle Identifier, Certificates y Provisioning Profile.
- El `.ipa` se genera desde `Product > Archive` en Xcode Organizer.

## Optimizaciones de rendimiento aplicadas

- `ChangeDetectionStrategy.OnPush` en la pagina principal.
- Uso de señales (`signal`, `computed`) para recalculo eficiente de vistas.
- `trackBy` en listas de tareas y categorias para minimizar re-render.
- Render incremental de tareas (carga por bloques de 50) para listas grandes.
- Persistencia en `localStorage` con escritura en lote (debounce) para reducir presion en el hilo principal.

## Calidad y mantenibilidad

- Separacion de responsabilidades por modelos/servicios/pagina.
- Tipado estricto en TypeScript.
- Validaciones de datos al restaurar estado de `localStorage`.
- README con pasos de ejecucion, configuracion y build por plataforma.

## Entregables sugeridos

1. Repositorio Git publico con este codigo.
2. Capturas o video mostrando:
   - CRUD de tareas.
   - CRUD de categorias.
   - Filtro por categoria.
   - Feature flag prendido/apagado.
3. APK e IPA (o evidencia de proceso iOS si dependes de firma externa).

## Respuestas a preguntas de la prueba

### 1) Principales desafios al implementar nuevas funcionalidades

- Disenar la gestion de categorias sin romper la simplicidad del flujo To-Do.
- Mantener buen rendimiento con volumen alto de tareas.
- Integrar Remote Config sin bloquear la experiencia cuando Firebase no esta disponible.

### 2) Tecnicas de optimizacion aplicadas y por que

- OnPush + signals para reducir trabajo de deteccion de cambios.
- `trackBy` para evitar reconstrucciones completas del DOM en listas.
- Paginacion incremental visual para no renderizar miles de items al tiempo.
- Debounce de persistencia para disminuir escrituras frecuentes a `localStorage`.

### 3) Como se aseguro calidad y mantenibilidad

- Organizacion del dominio en modelos y servicios reutilizables.
- Validaciones de integridad del estado persistido.
- Código tipado y legible, con funciones de responsabilidad unica.
- Documentacion de setup/build para facilitar reproduccion del proyecto.
