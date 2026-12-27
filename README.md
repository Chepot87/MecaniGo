# Norvak Auto

**Norvak Labs · Prototipo 0.2.0 · Winter Haven, Florida**

[GitHub privado](https://github.com/Chepot87/Norvak-Auto) · Sin publicación en Cloudflare · [Versión original de Kira](https://github.com/Chepot87/Norvak-Auto/tree/6485daec128ee42f29056226ab87abd03d040ea6)

Aplicación bilingüe de demostración. Los perfiles, pines de proveedores, credenciales, precios, horarios y contactos son ficticios. No se realiza ninguna llamada, no se despacha asistencia y no se procesa dinero. Los cambios viven en la pestaña actual y se pierden al recargar. Usa datos ficticios.

## Recorridos

**Ayuda ahora** muestra mecánicos disponibles, ordenados por distancia en línea recta. Usa **Ubicarme** para solicitar permiso o selecciona un ZIP. Prueba **Llamar** o **Mensaje** y revisa la simulación desde el portal. Los contactos no reservan turnos. Uno de los perfiles móviles permite consultas fuera de horario.

**Planificar cita** abre el directorio. Selecciona un servicio, entra por una tarjeta o un pin y solicita una hora. En el portal, acepta o rechaza la solicitud. Vuelve a **Explorar** para ver el estado. Al rechazar, se libera el intervalo salvo otros bloqueos. El portal también permite bloquear horas y pausar al proveedor por el resto de hoy.

## Ejecutar y probar

Usa Node.js 24 y npm. Desde la raíz del proyecto

```sh
npm ci
npm run dev
```

Para generar la demo portátil, ejecuta `npm run demo` y abre `dist/Norvak-Auto-v0.2.0.html` en el navegador. El mapa viene incluido. Si el navegador restringe la ubicación en archivos locales, usa un ZIP o prueba desde localhost.

Para reproducir las pruebas de interfaz

```sh
npx playwright install chromium
npm test
```

Playwright compila con Vite y prueba Chromium en dos tamaños de pantalla. Puedes definir `CHROMIUM_PATH` para usar un ejecutable local. El proyecto transpila TSX sin ejecutar una validación de tipos. El paquete JS incluye la cartografía local para poder funcionar sin conexión.

## Cómo funciona

- `src/App.tsx` mantiene el estado compartido de la sesión. `src/Contact.jsx` simula contactos sin enviar datos. Los perfiles y textos se encuentran en `src/providers.js` y `src/translations.js`.
- `src/schedule.js` calcula siete fechas en la zona America/New_York. El prototipo supone un recurso por proveedor, inicios cada 90 minutos entre las 8 a. m. y las 5:30 p. m., cierre de agenda a las 7 p. m. y 30 minutos adicionales por servicio móvil. Las duraciones son ejemplos, no estimaciones comerciales.
- Las solicitudes pendientes y aceptadas ocupan el intervalo completo. El calendario no permite inicios pasados. Se recalcula la disponibilidad antes de solicitar. Los cambios de estado del portal son controles de demostración.
- `src/location.js` incluye puntos de referencia aproximados para los ZIP 33880, 33881 y 33884. La búsqueda por ZIP usa las zonas declaradas de cada proveedor. La búsqueda GPS calcula distancias locales con un radio móvil de prueba de 15 millas. La ubicación se solicita solo cuando se pulsa el botón y la app la procesa en memoria. No hay geocodificación, rutas ni tiempos de viaje reales.
- No hay cuentas ni sincronización entre dispositivos. La prevención de solapamientos solo funciona dentro de una sesión. Antes de aceptar reservas reales se necesitan acceso por rol, validación de proveedores y control transaccional en el servidor.

## Cartografía

Leaflet dibuja un recorte simplificado de las capas de Polk County del U.S. Census Bureau, TIGER/Line 2024. Los rótulos son de referencia. La geometría se incluye con el proyecto y no requiere peticiones a servidores de mapas. No usar para navegación.

- [Carreteras y calles](https://www2.census.gov/geo/tiger/TIGER2024/ROADS/tl_2024_12105_roads.zip)
- [Cuerpos de agua](https://www2.census.gov/geo/tiger/TIGER2024/AREAWATER/tl_2024_12105_areawater.zip)

Para regenerar el archivo, extrae las dos descargas en una carpeta y ejecuta `python3 scripts/build-map.py /ruta/carpeta` con los módulos de GDAL para Python. No hace falta para ejecutar el prototipo.
