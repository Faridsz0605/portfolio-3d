# Color por etapas y fondo de pipelines

Estado: aprobado por Farid el 2026-12-30 (paleta Petróleo, fondo Presente). Continúa los dos diseños del mismo día y reemplaza sus límites de "solo tokens existentes" y "sin canvas".

## Intención

Dar más cuerpo al sitio: paleta más rica y un fondo desenfocado con una animación que represente pipelines de datos.

## Diseño

Maqueta: `/mnt/project-files/rediseno/color/` (`assets/color.css`, `assets/color.js`), con la paleta `petroleo`.

| Etapa | Token | Oscuro | Claro |
| --- | --- | --- | --- |
| Dato crudo | `--raw` | `#d9896a` | `#9c4426` |
| Procesado | `--refined` | `#4fb0a5` | `#12665d` |
| Listo para usar | `--ready` (también `--signal`) | `#e6bd74` | `#7a5210` |

- El color siempre dice en qué etapa está el dato, nunca adorna. `--muted` pasa a `#cfc8bf` en oscuro y `#45403a` en claro para leerse sobre el fondo.
- **Fondo:** un canvas fijo detrás de todo. Cinco fuentes bajan con la página, se unen en tres procesos y terminan en una salida; el color avanza de etapa con la profundidad. Paquetes más brillantes recorren los tubos. Detrás del texto baja al 36 % en oscuro y al 18 % en claro, lo que pide el contraste; en móvil, igual en todo el ancho.
- **Cuerpo:** iconos, lámina y piezas 3D con relleno de su etapa. Pipelines, servicios, métricas y formulario sobre paneles translúcidos. Botón principal en `--ready`.

## Enfoques considerados

| Enfoque | Resultado |
| --- | --- |
| Medallón (cobre, plata azulada, oro) | Recomendado, no elegido |
| **Petróleo (coral, verde azulado, oro)** | Elegido |
| Vino (rosa vino, durazno, oro) | Descartado |

## Restricciones

- Sin dependencias nuevas ni WebGL. El canvas se dibuja a 1/7 de la resolución y a 30 cuadros por segundo como máximo; se detiene con la pestaña oculta.
- Los paneles son translúcidos sin `backdrop-filter`: el fondo ya está borroso y repetir el filtro sobre algo animado es caro.
- Con movimiento reducido el fondo queda quieto y solo acompaña el scroll. Sin JavaScript queda el color plano.
- Texto normal a 4,5:1 o más en el peor punto del fondo, en ambos temas, en escritorio y móvil.
