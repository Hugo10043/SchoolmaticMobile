# SchoolmaticMobile

Aplicación móvil construida con React Native y Expo para la gestión académica de un centro educativo. La app consume una API PHP externa y adapta la experiencia según el rol autenticado: `admin`, `profesor` o `alumno`.

## 1. Objetivo del proyecto

SchoolmaticMobile centraliza operaciones habituales de un entorno escolar:

- autenticación de usuarios
- gestión de alumnos
- gestión de profesores
- control de asistencia
- registro de calificaciones
- consulta de boletines
- resumen de medias por curso
- calendario escolar con festivos

La aplicación está preparada para ejecutarse en Android, iOS y Web a través de Expo.

## 2. Tecnologías utilizadas

### Base de la aplicación

- `React 19`
- `React Native 0.83`
- `Expo 55`

### Navegación

- `@react-navigation/native`
- `@react-navigation/native-stack`
- `@react-navigation/bottom-tabs`

### UI y experiencia visual

- `expo-linear-gradient` para gradientes
- `@expo/vector-icons` para iconografía
- `react-native-safe-area-context` para áreas seguras

### Almacenamiento local

- `expo-secure-store` para almacenar sesión en dispositivos móviles
- `localStorage` como fallback en entorno web

### Funcionalidades auxiliares

- `expo-image-picker` para seleccionar imágenes desde la galería
- `@react-native-picker/picker` para selects nativos

## 3. Estructura del proyecto

```text
SchoolmaticMobile/
|-- App.js
|-- app.json
|-- index.js
|-- src/
|   |-- components/
|   |-- config/
|   |-- context/
|   |-- navigation/
|   |-- screens/
|   |-- services/
|   |-- styles/
|   `-- utils/
`-- assets/
```

### Carpetas principales

- `src/screens`: pantallas funcionales de la app.
- `src/navigation`: navegación principal y pestañas por rol.
- `src/context`: contexto global de autenticación y alertas.
- `src/services`: cliente HTTP y persistencia local de sesión.
- `src/config`: configuración de endpoints del backend.
- `src/utils`: validaciones, opciones de formularios e integración con selector de imágenes.
- `src/styles`: paleta de colores y gradientes globales.

## 4. Arquitectura general

La app sigue una arquitectura sencilla basada en:

1. `App.js` monta proveedores globales y el contenedor de navegación.
2. `AuthProvider` restaura la sesión guardada, expone `login/logout` y controla si el usuario está autenticado.
3. `AppNavigator` decide entre pantalla de login o la aplicación principal.
4. `RoleTabs` muestra pantallas distintas según el rol autenticado.
5. Cada pantalla consume la API mediante funciones compartidas de `src/services/apiClient.js`.

No hay estado global complejo ni Redux. El estado se gestiona con `useState`, `useEffect`, `useMemo` y `Context API`.

## 5. Roles y permisos funcionales

### Admin

- acceso al panel principal
- gestión de alumnos
- gestión de profesores
- asignación de clases a profesores
- resumen de medias por curso
- acceso al calendario

### Profesor

- edición de su perfil
- consulta de clases asignadas
- registro de asistencia por fecha/curso/clase
- registro de notas por trimestre
- acceso al calendario

### Alumno

- edición de su perfil
- consulta de faltas
- envío de justificaciones
- consulta de boletín de notas
- acceso al calendario

## 6. Pantallas principales

### `LoginScreen`

- formulario de usuario y contraseña
- validación básica en cliente
- autenticación contra la API

### `DashboardScreen`

- pantalla visual de presentación
- contenido informativo y comercial

### `StudentsScreen`

- para `admin`: listado, filtros, alta y edición de alumnos
- para `alumno`: edición de su propio perfil
- soporta subida de foto mediante `FormData`

### `TeachersScreen`

- para `admin`: listado, filtros, alta y edición de profesores
- para `profesor`: edición de su propio perfil
- soporta subida de foto mediante `FormData`

### `AttendanceScreen`

- para `profesor`: carga de alumnos por clase y guardado de asistencia
- para `alumno`: consulta de faltas y envío de justificación
- para `admin`: asignación de clases a profesores

### `GradesScreen`

- exclusiva para `profesor`
- carga materia y clases asociadas
- permite registrar notas por trimestre

### `ReportCardScreen`

- exclusiva para `alumno`
- muestra notas por materia y promedios trimestrales

### `SummaryScreen`

- orientada a `admin`
- muestra medias por curso y materia en formato gráfico y detalle tabular

### `CalendarScreen`

- calendario visual mensual
- consulta festivos oficiales de España desde un servicio público externo

## 7. Conexión con el backend

La app se conecta a una API HTTP externa definida en `src/config/api.js`.

### URL base

```text
https://hugobr.alumnosatlantida.es/backend/api
```

### Endpoints configurados

- `apiAuth.php`
- `apiAlumno.php`
- `apiProfesor.php`
- `apiAsistencia.php`
- `apiNotas.php`

### Cliente HTTP compartido

Toda la comunicación pasa por `src/services/apiClient.js`, que:

- usa `fetch`
- intenta parsear respuestas JSON
- captura errores de red
- construye mensajes de error legibles
- detecta sesión caducada por `401` o ciertos `403`
- ejecuta un cierre automático de sesión cuando el token ya no es válido

### Autenticación con token

Tras iniciar sesión, la API devuelve:

- `token`
- `usuario`
- `rol`

Ese token se envía en cada petición autenticada con esta cabecera:

```http
Authorization: Bearer <token>
```

La función `withAuth()` centraliza esta construcción.

## 8. Flujos de comunicación con la API

### Login

- `POST apiAuth.php`
- body JSON:

```json
{
  "usuario": "admin",
  "password": "admin"
}
```

### Alumnos

- `GET apiAlumno.php` para perfil de alumno
- `GET apiAlumno.php?page=1&limit=30...` para listado filtrado de admin
- `POST apiAlumno.php` con `FormData` para alta o edición

Campos enviados habitualmente:

- `id` en edición
- `nombre`
- `apellidos`
- `telefono`
- `dni`
- `tipo`
- `curso`
- `clase`
- `usuario` en creación
- `password`
- `foto`

### Profesores

- `GET apiProfesor.php` para perfil o listado
- `POST apiProfesor.php` con `FormData` para alta o edición

Campos enviados habitualmente:

- `id` en edición
- `nombre`
- `apellidos`
- `dni`
- `materia`
- `usuario` en creación
- `password`
- `foto`

### Asistencia

- `GET apiAsistencia.php?clases` para clases del profesor
- `GET apiAsistencia.php?profesores` para listado de profesores en admin
- `GET apiAsistencia.php?...` para cargar alumnos de una clase
- `GET apiAsistencia.php` para consultar faltas del alumno
- `POST apiAsistencia.php` con JSON para registrar asistencia
- `POST apiAsistencia.php` con JSON para asignar clase a profesor
- `PUT apiAsistencia.php` con JSON para justificar faltas

### Notas

- `GET apiNotas.php?materia`
- `GET apiNotas.php?clases`
- `GET apiNotas.php?...` para cargar alumnos y nota existente
- `PUT apiNotas.php` con JSON para guardar notas por trimestre
- `GET apiNotas.php` para boletín del alumno
- `GET apiNotas.php?resumen=medias&trimestre=N` para resumen de medias

## 9. Cómo se almacenan y protegen los datos

### 9.1 Sesión local

La sesión guarda tres valores:

- `token`
- `usuario`
- `rol`

### En Android e iOS

Se almacenan con `expo-secure-store`, que utiliza almacenamiento seguro del sistema operativo.

### En Web

Se almacenan en `localStorage`.

Esto implica una diferencia importante:

- en móvil hay una capa de almacenamiento seguro proporcionada por el sistema
- en web no hay cifrado adicional implementado por la aplicación para esos datos

### 9.2 Encriptación de datos

La app no implementa una capa propia de cifrado criptográfico para los datos de negocio ni para las credenciales antes de enviarlas. La protección observada en el código depende de:

1. `HTTPS` en la URL base del backend, que cifra el transporte entre cliente y servidor.
2. `SecureStore` para persistencia local de sesión en móvil.

## 10. Gestión de sesión y expiración

Cuando una respuesta del backend devuelve:

- `401`
- o `403` con mensajes relacionados con token o sesión expirada

el cliente:

1. limpia el almacenamiento local
2. pone la sesión a `null`
3. fuerza la vuelta al flujo de login

Esto evita seguir operando con un token inválido.

## 11. Subida de imágenes

La subida de fotos de alumnos y profesores funciona así:

1. la app solicita permiso a la galería con `expo-image-picker`
2. el usuario selecciona una imagen
3. se construye un `FormData`
4. se envía el archivo al backend en el campo `foto`

Las imágenes almacenadas se muestran desde:

```text
https://hugobr.alumnosatlantida.es/backend/uploads
```

## 12. Servicios externos adicionales

Además del backend principal, el proyecto consume:

- `https://date.nager.at/api/v3/PublicHolidays/{year}/ES`

Ese servicio se usa únicamente para mostrar festivos oficiales en la pantalla de calendario.

## 13. Validaciones en cliente

El frontend aplica validaciones básicas antes de enviar datos:

- usuario mínimo en login
- contraseña mínima en login
- teléfono español de 9 dígitos para alumnos
- longitud mínima de contraseña en creación/edición
- justificación de faltas con longitud mínima
- normalización de notas al rango `0` a `10`

Estas validaciones mejoran UX, pero no sustituyen la validación del backend.

## 14. Diseño y experiencia de usuario

El proyecto usa una línea visual basada en:

- gradientes de marca
- tarjetas con esquinas redondeadas
- colores definidos en `src/styles/theme.js`
- alertas modales globales mediante `AlertContext`

La app mantiene una navegación por pestañas y adapta títulos y pantallas según el rol activo.

## 15. Configuración y ejecución en local

### Requisitos

- Node.js
- npm
- Expo CLI o `npx expo`

### Instalación

```bash
npm install
```

### Arranque

```bash
npm start
```

Opciones disponibles:

```bash
npm run android
npm run ios
npm run web
```

## 16. Configuración de despliegue

El proyecto incluye:

- `app.json` para configuración de Expo
- `eas.json` para compilaciones con EAS

Identificadores definidos:

- iOS bundle id: `com.hugobr.SchoolmaticMobile`
- Android package: `com.hugobr.SchoolmaticMobile`

## 17. Limitaciones actuales detectadas en el código

- la URL del backend está hardcodeada y no usa variables de entorno
- no hay capa de repositorios ni tipado fuerte
- no hay tests automatizados en el repositorio
- el entorno web usa `localStorage` para sesión, menos seguro que `SecureStore`
- el frontend depende del formato exacto de respuestas de una API PHP externa
- no se observa refresh token ni renovación automática de sesión

## 18. Posibles mejoras

- mover URLs y configuración sensible a variables de entorno
- unificar contratos de API y documentarlos con OpenAPI/Swagger
- añadir tests unitarios e integración
- endurecer seguridad en web con una estrategia distinta a `localStorage`
- añadir manejo centralizado de loading, retry y caché
- tipar el proyecto con TypeScript
- separar mejor la lógica de negocio de la capa de presentación

## 19. Resumen técnico

SchoolmaticMobile es un frontend móvil/web de gestión educativa construido con Expo y React Native, orientado a tres perfiles de usuario y conectado a un backend PHP mediante `fetch` y autenticación Bearer. La seguridad en el cliente se apoya en `HTTPS` y en `expo-secure-store` para móvil, pero no existe cifrado propio en el frontend ni una capa adicional de protección de datos en web más allá de `localStorage`.
