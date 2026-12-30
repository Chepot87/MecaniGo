# MechaniGo by Norvak

**Norvak Labs · Prototipo 0.5.0 · Demo geográfica nacional**

[GitHub público](https://github.com/Chepot87/MechaniGo) · [Cloudflare Pages](https://pitlinks-by-norvak.pages.dev) · [Versión original de Kira](https://github.com/Chepot87/MechaniGo/tree/6485daec128ee42f29056226ab87abd03d040ea6)

Aplicación bilingüe de demostración. Los perfiles, pines de proveedores, credenciales, precios, horarios y contactos son ficticios. No se realiza ninguna llamada, no se despacha asistencia y no se procesa dinero. Los cambios, favoritos, idioma y tema se guardan localmente en este navegador; Reiniciar demo restaura los datos de ejemplo. No hay sincronización entre dispositivos. Usa datos ficticios.

## Búsqueda geográfica (v0.5.0)

La búsqueda ZIP incluye los 50 estados y Puerto Rico con datos locales (sin API pagada ni backend): U.S. Census Bureau Gazetteer 2024 (ZCTA, dominio público) complementado con GeoNames (CC BY 4.0) para ZIP sin ZCTA como el 00604 de Aguadilla. Detalle y licencias en [DATA_SOURCES.md](DATA_SOURCES.md). El catálogo de demostración incluye 12 perfiles ficticios en Winter Haven (11 cubren 33880). Cualquier otro ZIP válido genera nueve perfiles distintos de forma determinista cerca de su punto de referencia, con servicios, precios, ratings, horarios y direcciones simulados. No representa comercios reales, direcciones verificadas ni límites postales exactos. Los catálogos visitados se guardan localmente para preservar citas y favoritos. GPS y pines filtran el catálogo conocido por distancia (25 mi para talleres y 15 mi para móviles); se muestran hasta 12 resultados, y los ZIP locales mantienen su cobertura declarada. ZIP desconocidos o incompletos no generan comercios. El mapa en línea se puede explorar fuera de Winter Haven, pero la cartografía de respaldo sin Internet solo cubre esa localidad.

## Mapa de Winter Haven

La vista de calles usa [OpenFreeMap](https://openfreemap.org/) con datos de [OpenStreetMap](https://www.openstreetmap.org/copyright) y el esquema de [OpenMapTiles](https://openmaptiles.org/). El mapa tiene un estilo propio para día y noche. Los precios y las ubicaciones de los mecánicos son ejemplos. No uses estos pines para dirigirte a un taller.

- **Ubicarme** solicita la ubicación una sola vez al pulsar el botón. **Quitar** borra la referencia.
- **Marcar punto** permite tocar o desplazar el mapa hasta donde está el vehículo. Confirma con **Usar punto** para sustituir el ZIP o el GPS y ordenar las tarjetas por distancia en línea recta. Puedes cancelar con la X o con Escape.
- **Ampliar mapa** muestra más espacio para explorar. Usa los botones de zoom o dos dedos para ver las calles. **Centrar resultados** recupera la vista de todos los perfiles filtrados.
- La cartografía offline de la demo cubre Winter Haven. Si no hay conexión, el navegador no admite WebGL 2 o el proveedor falla, se muestra un mapa local de menor detalle. Pulsa **Local** para volver a intentar la conexión. Al recuperarse la red la app también reintenta automáticamente.

## Recorridos

**Buscar mecánicos:** escribe un ZIP de cinco dígitos, pulsa **Ubicarme** o marca un punto, y selecciona un servicio. Las tarjetas y pines de demostración se filtran automáticamente; los pines muestran el precio ficticio del servicio elegido. Pulsa **Buscar** para centrar los resultados del mapa y llegar directamente a la lista, sin perder los filtros. El resumen indica servicio, ubicación y cantidad. Por ahora solo hay proveedores ficticios: no se importan ni se simulan reservas con negocios reales no registrados.

**Ayuda ahora** muestra mecánicos disponibles, ordenados por distancia en línea recta. Usa **Ubicarme** para solicitar permiso o selecciona un ZIP. Prueba **Llamar** o **Mensaje** y revisa la simulación desde el portal. WhatsApp genera únicamente una vista previa local de un mensaje. Los contactos no reservan turnos. Uno de los perfiles móviles permite consultas fuera de horario.

**Planificar cita** abre el directorio. Selecciona un servicio, entra por una tarjeta o un pin y solicita una hora. El estimador usa el precio base ficticio, separa piezas y mano de obra y ajusta el rango según el tipo de vehículo; no es una cotización. En el portal, acepta o rechaza la solicitud. Vuelve a **Explorar** para ver el estado. Al rechazar, se libera el intervalo salvo otros bloqueos. El portal también permite bloquear horas y pausar al proveedor por el resto de hoy.

## Ejecutar y probar

Usa Node.js 24 y npm. Desde la raíz del proyecto

```sh
npm ci
npm run dev
```

Para generar la demo portátil, ejecuta `npm run demo` y abre `dist/Norvak-Auto-v0.5.0.html` en el navegador. El archivo incluye la app y el mapa local. El detalle de calles en línea requiere Internet y WebGL 2. Al abrir con file://, el navegador puede bloquear la carga de los archivos ZIP nacionales; los tres ZIP de demostración funcionan sin esa carga. En la web prueba el GPS desde HTTPS o localhost.

Para reproducir las pruebas de interfaz

```sh
npx playwright install chromium
npm test
```

Playwright compila con Vite y prueba Chromium en dos tamaños de pantalla. Puedes definir `CHROMIUM_PATH` para usar un ejecutable local. El comando npm test ejecuta TypeScript (tsc --noEmit) antes de Playwright; los módulos JS existentes no tienen checkJs habilitado. Las pruebas de interfaz interceptan el servicio externo para que la suite sea reproducible. Para comprobar la integración en vivo, abre la demo con Internet y confirma los créditos de OpenFreeMap. Acércate hasta leer un nombre de calle. Cambia de tema y marca un punto. Al desconectar la red, verifica el crédito del Censo. Al reconectar, comprueba que vuelve la cartografía en línea y se conserva la selección.

## Cómo funciona

- `src/App.tsx` mantiene el estado compartido de la sesión. `src/Contact.jsx` simula contactos sin enviar datos. Los perfiles y textos se encuentran en `src/providers.js` y `src/translations.js`.
- `src/schedule.js` calcula siete fechas en la zona America/New_York. El prototipo supone un recurso por proveedor, inicios a las horas indicadas entre las 8 a. m. y las 5:30 p. m., cierre de agenda a las 7 p. m. y 30 minutos adicionales por servicio móvil. Las duraciones son ejemplos, no estimaciones comerciales.
- Las solicitudes pendientes y aceptadas ocupan el intervalo completo. El calendario no permite inicios pasados. Se recalcula la disponibilidad antes de solicitar. Los cambios de estado del portal son controles de demostración.
- `src/location.js` incluye puntos de referencia aproximados para los ZIP 33880, 33881 y 33884 y las reglas de distancia para las otras búsquedas. La ubicación se solicita solo cuando se pulsa el botón y la app la procesa en memoria. La búsqueda ZIP devuelve coordenadas aproximadas de los datos locales, no una dirección exacta; no hay rutas ni tiempos de viaje reales.
- No hay cuentas ni sincronización entre dispositivos. La prevención de solapamientos solo funciona dentro de una sesión. Antes de aceptar reservas reales se necesitan acceso por rol, validación de proveedores y control transaccional en el servidor.

## Cartografía y ubicación

Leaflet mantiene la cámara, los gestos y los botones de los perfiles. MapLibre GL JS se carga bajo demanda en la compilación web y dibuja las calles con el estilo de `src/map/streetStyle.js`. `src/map/useStreetMap.js` sincroniza las dos vistas y activa el respaldo. La demo en un solo HTML incluye ambas bibliotecas. El servidor público de OpenFreeMap no requiere una clave. Revisa las condiciones y la disponibilidad del servicio antes de lanzar el producto.

La aplicación mantiene las coordenadas del GPS o del punto marcado en memoria. Las solicitudes a `tiles.openfreemap.org` incluyen los índices de las áreas visibles y los recursos para los rótulos. El proveedor puede inferir la zona consultada y recibe la IP del cliente. La app no incluye las coordenadas GPS exactas, los datos del vehículo ni las solicitudes de cita en esas peticiones.

Para el respaldo, Leaflet dibuja un recorte simplificado de las capas de Polk County del U.S. Census Bureau, TIGER/Line 2024. Los rótulos son de referencia. La geometría se incluye con el proyecto y no requiere peticiones a servidores de mapas. No usar para navegación.

- [Carreteras y calles](https://www2.census.gov/geo/tiger/TIGER2024/ROADS/tl_2024_12105_roads.zip)
- [Cuerpos de agua](https://www2.census.gov/geo/tiger/TIGER2024/AREAWATER/tl_2024_12105_areawater.zip)

Para regenerar el archivo, extrae las dos descargas en una carpeta y ejecuta `python3 scripts/build-map.py /ruta/carpeta` con los módulos de GDAL para Python. No hace falta para ejecutar el prototipo.

En móvil, la navegación Explorar / Portal Mecánico está abajo y el mapa siempre precede a los resultados. Los grupos de más de seis resultados usan marcadores compactos; al filtrar servicios se conservan precios en las fichas y etiquetas de los pines. Los perfiles de 24 horas son simulados y no implican disponibilidad real.

**Inicio y guía:** toca el logo MechaniGo para volver a Explorar, limpiar filtros y recuperar el mapa inicial. Las citas, los favoritos, el idioma y el tema se conservan. El botón Guía / Help abre un recorrido bilingüe de cinco pasos; puedes cerrarlo sin perder la búsqueda actual o empezar desde Inicio al terminar.
