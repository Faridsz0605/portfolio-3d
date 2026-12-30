# Rediseño visual: lámina y linaje

Estado: aprobado por Farid el 2026-12-30, con dos ajustes ya incluidos: Azure Data Factory va antes de Python, y la respuesta del chat aparece con fade-in.

## Intención

El sitio se ve vacío. Debe verse más fresco y aludir a pipelines, ingeniería de datos e IA, con el mismo estilo y la misma paleta. Público: quien contrata o busca un servicio de datos o IA.

## Objetivos

- Una imagen fuerte en la portada que responda al chat.
- Los pipelines reales de cada proyecto, dibujados.
- Menos espacio muerto en proyectos, stack y servicios.

## Fuera de alcance

- Cambiar textos, métricas, CV, tipografías o colores.
- Logos de marcas, imágenes generadas, WebGL, canvas o dependencias nuevas.
- Los límites del chat y su API. El tono y la temperatura de las respuestas van con el cambio a Bedrock.

## Fracaso aunque funcione

- La lámina compite con el chat o retrasa la respuesta.
- El contenido deja de leerse sin JavaScript o en móvil.
- Movimiento continuo cuando nadie ha preguntado.

## Enfoques considerados

| Enfoque | A favor | En contra |
| --- | --- | --- |
| A. Linaje en todo el sitio | Dibuja trabajo real, crece solo | Portada menos fuerte |
| B. Láminas en portada y proyectos | Mucha presencia | Un dibujo nuevo por proyecto |
| C. Registros en canvas | Mucho movimiento | Explica poco, cuesta más en móvil |
| **Lámina en portada y linaje en el resto (elegido por Farid)** | Imagen fuerte y diagramas que salen del contenido | Dos piezas que deben compartir trazo |

## Diseño

### Portada

- Desde `lg`: titular y chat a la izquierda (cerca de 60 %), lámina a la derecha. Por debajo: lámina después de las preguntas sugeridas.
- Lámina: SVG isométrico con cuatro capas y rótulos (registros, tablas, warehouse, modelo). Rótulos en ambos idiomas, `role="img"` con descripción.
- Estados, derivados de los turnos del chat, sin tocar su lógica:

| Turno | Lámina |
| --- | --- |
| Ninguno | Se arma una vez al cargar y queda quieta |
| `pending` | Puntos suben de registros a modelo |
| `answered` | Los puntos paran y el modelo se enciende en `--signal` |
| Otro (`unknown`, `fallback`, rechazos) | Los puntos paran y el modelo queda apagado |

- Sin URL de chat la lámina se muestra quieta.
- El perfil y los enlaces (CV, trabajo, contacto) pasan a la franja de métricas.

### Pipelines

- Componente único para portada y casos: lista ordenada con un icono por paso, texto real y línea de conexión. Horizontal desde `md`, vertical en móvil.
- Los textos siguen saliendo de `work.projects[].pipeline`. Los iconos se declaran por proyecto, una sola vez para ambos idiomas; una prueba exige un icono por paso.
- El paso donde el dato queda modelado usa `--signal`. Problema y resultado se conservan.

- Ingesta de CRMs: Azure Data Factory va antes de Python, porque es el orquestador que ejecuta el código. El orden cambia en ambos idiomas.

### Respuesta del chat

- La respuesta aparece palabra por palabra, cada una con un fade-in corto, y las fuentes entran al final.
- La API no cambia: entrega la respuesta completa porque los controles la revisan entera. El efecto es solo visual, y el texto completo está en el DOM desde el inicio, así que un lector de pantalla lo lee de una vez y la caja no salta.
- Dura como máximo unos 2,5 s. Solo se anima una respuesta nueva: volver a la portada no repite el efecto.

### Stack y servicios

- Stack: línea vertical que une las ocho capas, con un icono por capa. Se quita la numeración; las herramientas pasan de chips a texto.
- Servicios: un icono por servicio, en la portada y en `/services`.
- Proyectos, stack y servicios dejan la columna izquierda que repetía el nombre de la sección, para ganar ancho.

### Lo que queda igual

Experiencia, certificaciones, blog, contacto, navegación y pie.

## Restricciones

- Iconos y lámina con trazo de 1,3 a 1,6 px y solo tokens existentes, en tema oscuro y claro.
- CSP actual: sin scripts en línea. HTML prerenderizado completo; el dibujo debe ser determinista entre servidor y cliente.
- `prefers-reduced-motion`: sin armado ni puntos; los estados cambian al instante.
- Sin desborde horizontal a 360 px. Contraste AA. Sin saltos de layout.

## Queda a criterio de quien implementa

Nombres y división de componentes, tiempos exactos y ajustes ópticos de los iconos.

## Verificación

Pruebas unitarias (iconos por paso, capa y servicio; estado de la lámina según turnos), `pnpm lint`, `pnpm test`, `pnpm build`, y revisión en navegador en ambos idiomas, ambos temas, 360, 390, 1024 y 1440 px, y con movimiento reducido. El chat se prueba con respuestas simuladas para no gastar la cuota diaria.

Actualizar `docs/design-reference.md` y `docs/decisions.md`: hoy dicen "no decorative imagery" y "text-led hero".
