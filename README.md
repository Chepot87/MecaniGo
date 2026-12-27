# Norvak Auto

**Norvak Labs · Prototipo 0.1.0 · Winter Haven, Florida**

[GitHub privado](https://github.com/Chepot87/Norvak-Auto) · Sin publicación en Cloudflare

Este prototipo permite explorar un directorio bilingüe, abrir un perfil desde el mapa y simular una cita desde la vista del cliente. El portal del mecánico permite revisar solicitudes y bloquear horas.

Los cinco perfiles, tarifas, credenciales y citas son ficticios. El mapa es una ilustración interactiva y las distancias son de ejemplo. La agenda usa fechas fijas del 26 al 30 de diciembre de 2026. Al recargar la pestaña se restablece la demostración. No hay cuentas, conexiones a negocios, pagos ni servicios externos. Usa solo datos ficticios.

## Abrir en tu computadora

Usa Node.js 24 con npm. Desde la raíz del proyecto, ejecuta los siguientes comandos.

```sh
npm ci
npm run dev
```

Abre la dirección local que muestra Vite. Para comprobar la versión compilada, ejecuta `npm run build` y luego `npm run preview`. Vite escribe los archivos en `dist/`.

## Probar una cita

1. En **Explorar**, selecciona el ZIP 33880 y **A Domicilio**.
2. Escoge las 9:30 a. m. de Carlos Méndez Móvil. Selecciona **Batería** en su perfil.
3. Confirma la cita y pulsa **Ver en Portal Mecánico**.
4. Revisa la solicitud y el horario bloqueado. Acepta la solicitud y regresa a **Explorar** para comprobar que el horario ya no se puede seleccionar.

## Pruebas de interfaz

```sh
npx playwright install chromium
npm test
```

Playwright compila el proyecto y prueba el directorio, mapa, idioma, tema, reserva y bloqueo manual en Chromium en tamaños de móvil y escritorio. Para usar un Chromium local, define la variable de entorno `CHROMIUM_PATH` con la ruta del ejecutable.

## Versión de referencia

Se conservó el componente de Kira en [src/App.tsx](src/App.tsx) sin cambios. El archivo original fue `norvak_auto_interactive_concept_prototype.tsx`. React y Lucide se cargan desde npm. Vite transforma el TSX y Tailwind genera los estilos. La compilación no comprueba tipos de TypeScript.

SHA-256 del componente original

```text
572b9f85400fb7bda25e0ad8bceea3e963efb5c5d4797fdafc4bf2471d72d735
```

## Pendientes de QA antes de usar datos reales

- El cliente ve una confirmación mientras la solicitud sigue pendiente en el portal. Al rechazarla, el horario permanece bloqueado.
- El indicador de disponibilidad depende del estado en línea. Puede marcar una agenda llena como disponible y permitir citas con un mecánico en pausa.
- El perfil preselecciona el primer servicio aunque la búsqueda haya sido por otro.
- El filtro por ZIP compara la sede del mecánico y omite otras zonas de cobertura móvil.
- La agenda no considera la hora actual, la duración del trabajo ni los traslados.

La geolocalización, el contacto inmediato, el registro de proveedores y la agenda compartida quedan para una fase posterior.
