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

Arquitectura usada: arquitectura por capas con organizacion feature-first.

- Capa de presentacion (feature Home): `src/app/home`
   - Maneja UI, eventos del usuario y estado derivado para render.
- Capa de aplicacion (servicios): `src/app/core/services`
   - Contiene casos de uso y reglas de negocio de tareas/categorias (`todo.service.ts`).
   - Gestiona feature flags remotos/locales (`feature-flag.service.ts`).
- Capa de dominio (modelos): `src/app/core/models`
   - Define entidades (`Task`, `Category`) y contrato de estado (`AppState`).
- Capa de infraestructura (adaptadores externos)
   - Persistencia local con `localStorage`.
   - Integracion con Firebase Remote Config.

Esta estructura permite separar responsabilidades, probar servicios sin acoplar UI y escalar nuevas features sin mezclar logica transversal.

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

## Tests unitarios

```bash
npm test
```

Suites agregadas:
- `src/app/core/services/todo.service.spec.ts`
- `src/app/core/services/feature-flag.service.spec.ts`
- `src/app/home/home.page.spec.ts`
- `src/app/app.component.spec.ts`

Enfoque de pruebas:
- Patron AAA (Arrange, Act, Assert).
- Reglas de negocio criticas (CRUD de tareas/categorias y persistencia).
- Comportamiento de UI desacoplado via mocks de servicios.

### Enfoque TDD (primero pruebas, luego codigo)

Para que el desarrollo sea mantenible y demostrable, se siguio un flujo tipo TDD:

1. Red (definir la regla con prueba)
- Se escribio primero el comportamiento esperado en tests unitarios.
- Cada caso se redacto como regla funcional verificable (por ejemplo: "si no hay categoria, enviar null", "si hay override local, priorizarlo").

2. Green (implementar lo minimo necesario)
- Se implemento solo el codigo requerido para que cada prueba pasara.
- Se evitaron cambios grandes sin cobertura previa.

3. Consolidacion guiada por pruebas
- Solo despues de tener los tests en verde se ajusto el diseno funcional.
- Cada ajuste se mantuvo respaldado por cobertura para evitar regresiones.

Trazabilidad prueba -> funcionalidad:
- `src/app/core/services/todo.service.spec.ts` -> reglas de dominio To-Do (CRUD, validaciones, persistencia).
- `src/app/core/services/feature-flag.service.spec.ts` -> reglas de feature flag (remoto, override local, restauracion).
- `src/app/home/home.page.spec.ts` -> comportamiento UI (acciones de usuario, toggles, integracion con servicios).
- `src/app/app.component.spec.ts` -> inicializacion de feature flags en arranque.

Resultado:
- El proyecto queda presentado con mentalidad "tests first", donde cada funcionalidad principal tiene evidencia automatizada previa y verificable.

Constancia AAA en pruebas implementadas:
- `TodoService`: cada caso esta separado por bloques `Arrange`, `Act`, `Assert` para validar reglas del dominio y persistencia.
- `FeatureFlagService`: pruebas AAA para override local, fallback remoto y restauracion desde `localStorage`.
- `HomePage`: pruebas AAA para acciones de UI (`addTask`, `refreshFeatureFlags`, `toggleFeatureFlag`) usando mocks.
- `AppComponent`: prueba AAA para validar inicializacion de `FeatureFlagService` en el arranque.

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

Control desde frontend:
- La app incluye una tarjeta llamada "Control de Feature Flag" con un solo boton: "Cambiar estado".
- Este boton alterna la flag localmente (ON/OFF) para demostracion rapida sin entrar a Firebase Console.
- El estado local queda persistido en `localStorage` del dispositivo.

### Datos que debes traer de Firebase

Desde Firebase Console > Project Settings > Your apps (Web app), necesito:
- `apiKey`
- `authDomain`
- `projectId`
- `appId`
- `storageBucket` (opcional pero recomendado)
- `messagingSenderId` (opcional pero recomendado)

Con esos datos llenas:
- `src/environments/environment.ts`
- `src/environments/environment.prod.ts`

### Demostracion breve del feature flag

1. Ejecuta la app (`npm run dev`).
2. En la app, valida la tarjeta "Control de Feature Flag":
   - "Firebase configurado: Si".
3. Pulsa "Cambiar estado" una vez.
4. Verifica que cambia el estado de `show_task_stats` y aparece/desaparece la tarjeta "Resumen (Feature Flag)".
5. Pulsa "Cambiar estado" nuevamente para volver al estado anterior.

Demostracion opcional con Firebase Console:
1. Cambia `show_task_stats` en Remote Config y publica.
2. Recarga la app para tomar el nuevo valor remoto base.

## Cordova: preparar plataformas

```bash
npx cordova platform add android
npx cordova platform add ios
npm run cordova:prepare
```

## Build paso a paso (constancia de entrega)

Este flujo deja evidencia clara para el evaluador de que la app compila en web, Android e iOS.

1. Verificar version de Node

```bash
node -v
```

Debe ser `>=20.19` o `>=22.12`.

2. Instalar dependencias

```bash
npm install
```

3. Build web (Angular)

```bash
npm run build
```

Salida esperada:
- carpeta `dist/` generada correctamente.

4. Preparar Cordova

```bash
npm run cordova:prepare
```

O por plataforma:

```bash
npm run cordova:prepare:ios
npm run cordova:prepare:android
```

5. Build Android debug

```bash
npm run cordova:build:android
```

Salida esperada:
- `platforms/android/app/build/outputs/apk/debug/app-debug.apk`

6. Build Android release (APK)

```bash
npm run apk
```

Salida esperada:
- `platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk` (o firmado segun configuracion)

7. Build iOS debug

```bash
npm run cordova:build:ios
```

Salida esperada:
- proyecto iOS generado en `platforms/ios/`

8. Build iOS release (paso previo al IPA)

```bash
npm run ipa
```

Salida esperada:
- artefactos de release en `platforms/ios/build/`
- la exportacion final a `.ipa` se realiza desde Xcode Organizer.

9. Evidencia recomendada para anexar
- Captura de terminal con `npm run build` exitoso.
- Captura de terminal con `npm run apk` exitoso y ruta del APK.
- Captura de Xcode Archive/Organizer mostrando la exportacion IPA.

Notas de soporte:
- Si `npm run start` falla por version de Node, actualizar Node y reinstalar dependencias.
- En macOS, si aparece bloqueo de licencia Apple, ejecutar `sudo xcodebuild -license accept`.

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
- Uso de senales (`signal`, `computed`) para recalculo eficiente de vistas.
- `trackBy` en listas de tareas y categorias para minimizar re-render.
- Render incremental de tareas (carga por bloques de 50) para listas grandes.
- Persistencia en `localStorage` con escritura en lote (debounce) para reducir presion en el hilo principal.

### Validacion del criterio 4 (Rendimiento)

Se aplicaron medidas segun 3 criterios de optimizacion concretos:

1. Carga inicial
- Criterio: reducir trabajo de render en el primer paint.
- Tecnicas: `OnPush` + `signal/computed` para recalcular solo cuando cambia estado relevante.
- Evidencia: `src/app/home/home.page.ts`.

2. Escalabilidad de listas (muchas tareas)
- Criterio: mantener UI fluida con volumen alto.
- Tecnicas: render incremental por bloques (`visibleCount`) y `trackBy` para evitar recreacion completa del DOM.
- Evidencia: `src/app/home/home.page.ts` y `src/app/home/home.page.html`.

3. Uso de memoria e I/O local
- Criterio: evitar operaciones costosas repetitivas al persistir estado.
- Tecnica: debounce de persistencia (escritura en lote) para reducir accesos a `localStorage` en rafagas de acciones.
- Evidencia: `src/app/core/services/todo.service.ts`.

Conclusion tecnica:
- Se optimizo rendimiento donde aporta mas valor: inicio, render de listas y persistencia local.

## Calidad y mantenibilidad

- Separacion de responsabilidades por modelos/servicios/pagina.
- Tipado estricto en TypeScript.
- Validaciones de datos al restaurar estado de `localStorage`.
- README con pasos de ejecucion, configuracion y build por plataforma.

## Entregables

1. Codigo fuente actualizado en repositorio Git
- Incluye este README con instrucciones de ejecucion, build y resumen de cambios.

2. Evidencia de funcionalidades (capturas o video)
- Video incluido en el repositorio: [demoApp.mov](demoApp.mov)
- El video muestra flujo principal: CRUD de tareas, CRUD de categorias, filtrado y feature flag.

Vista embebida (cuando el visor de Markdown lo permite):

<video src="demoApp.mov" controls muted playsinline width="720"></video>

Si no se visualiza embebido en tu plataforma, abrir directamente: [Ver demoApp.mov](demoApp.mov)

3. Respuestas solicitadas

### 3.1 Cuales fueron los principales desafios que enfrentaste al implementar las nuevas funcionalidades?

- Mantener una UI simple mientras se agregaban categorias, filtros y feature flags.
- Evitar regresiones al extender logica de tareas y persistencia.
- Integrar Firebase Remote Config con fallback robusto para entornos sin conectividad o sin soporte.

### 3.2 Que tecnicas de optimizacion de rendimiento aplicaste y por que?

- `OnPush` + senales para limitar recalculos a cambios reales de estado (mejor carga inicial y actualizacion de vistas).
- `trackBy` para minimizar trabajo de DOM en listas dinamicas.
- Render incremental de tareas para que la UI se mantenga fluida con colecciones grandes.
- Debounce de persistencia para reducir escrituras repetitivas en `localStorage`.

### 3.3 Como aseguraste la calidad y mantenibilidad del codigo?

- Separacion por capas (presentacion, aplicacion, dominio, infraestructura) para reducir acoplamiento.
- Cobertura unitaria con enfoque AAA/TDD en servicios y componentes criticos.
- Validaciones defensivas en lectura/escritura de estado persistido.
- Tipado estricto y documentacion operativa para ejecucion y build.

### 4. **Archivos APK e IPA generados**
- APK: generado con `npm run apk` en `platforms/android/app/build/outputs/apk/release/`.
- IPA: generado desde build iOS release (`npm run ipa`) y exportacion final en Xcode Organizer. Los artefactos quedan en `platforms/ios/build/Release-iphoneos/`.
- Entrega incluida: carpeta `ipa and apk files` con ambos compilados listos para revision:
   - `ipa and apk files/todo-mobile.apk`
   - `ipa and apk files/todo-mobile.ipa`
