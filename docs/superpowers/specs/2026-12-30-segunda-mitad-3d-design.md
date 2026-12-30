# Segunda mitad en 3D y ajustes de UX

Estado: pendiente de aprobación de Farid. Continúa `2026-12-30-rediseno-visual-design.md` y reemplaza su decisión de dejar sobrias experiencia, certificaciones, blog y contacto.

## Intención

En escritorio, desde "Dónde he trabajado" hasta el final el sitio se siente vacío. Farid pide más animación, algo de 3D y una auditoría de UX.

## Auditoría de UX

Medida en el build de la rama, en español, a 1440x900 y 390x844. Carga medida en producción con red y CPU limitadas.

| Hallazgo | Evidencia | Cambio |
| --- | --- | --- |
| La página es muy larga | 11 pantallas en escritorio y 18,6 en móvil; proyectos solo ocupa 5,6 en móvil | Menos relleno entre secciones; en móvil el problema y el resultado de cada proyecto quedan en el caso |
| El chat se pierde al bajar | Solo existe en la portada | Botón fijo "Preguntar" al salir de la portada, oculto en contacto |
| No se sabe en qué sección estás | Ningún enlace del menú marca la sección activa | Sección activa marcada en el menú |
| Stack y certificaciones no están en el menú | Falta en la navegación con chat | Entran si caben sin apretar el menú; si no, solo en el menú desplegable |
| Zonas de clic bajas | 21 enlaces de menos de 24 px de alto en escritorio y 14 en móvil | Mínimo 24 px, y 44 px en el menú |
| Las anclas dejan mucho aire | 80 px de menú más 128 px de relleno sobre cada título | Se corrige con el nuevo relleno |
| La columna izquierda repite el título | Cinco secciones | Se elimina |
| Bien, no se toca | Cero fallos de axe en 5 páginas y ambos temas; LCP de 1,0 s y CLS de 0,002 | |

## Diseño

Referencia aprobada: `/mnt/project-files/rediseno/segunda-mitad/index.html`.

| Sección | Pieza 3D | Reacciona a |
| --- | --- | --- |
| Experiencia | Línea de tiempo con un bloque por trabajo; el largo es la duración | Scroll, cursor, y abrir o tocar un trabajo |
| Stack | Torre de ocho capas en el orden del pipeline | Scroll y lista: la capa activa sale de la torre |
| Certificaciones | Nube de trece nodos agrupados por emisor | Arrastre y lista; gira despacio mientras se ve |
| Blog | Hojas apiladas que se abren | Scroll y cursor |
| Contacto | Paquete de tres piezas: nombre, correo y mensaje | Cada campo válido encaja una pieza; al enviarse, sale |

- En stack, esta torre reemplaza la línea vertical con iconos.
- Las fechas de los bloques salen del contenido, con inicio y fin declarados una vez para ambos idiomas.
- El paquete sale solo cuando el envío fue exitoso; si falla, se queda.

## Enfoques considerados

| Enfoque | A favor | En contra |
| --- | --- | --- |
| **SVG con proyección 3D propia (propuesto)** | Mismo trazo que la lámina, sin dependencias, pocos KB | Solo formas simples |
| Three.js | Luces y materiales reales | Más de 100 KB comprimidos, y rompe el estilo de línea |
| Solo CSS 3D | Muy liviano | Bordes y orden de caras poco fiables |

## Restricciones

- Sin dependencias nuevas, WebGL ni canvas. Mismos tokens.
- Solo se dibuja lo que está en pantalla; nada corre con la pestaña oculta.
- `prefers-reduced-motion`: piezas quietas y completas; los cambios son inmediatos.
- El HTML prerenderizado incluye cada pieza en su estado final. Todo lo que muestra una pieza está también en texto, y lo que se hace en ella se puede hacer desde la lista con teclado.
- Arrastrar la nube no bloquea el scroll vertical en móvil.
- Sin cambios de textos, salvo leyendas breves de las piezas.

## Verificación

Pruebas unitarias de proyección, orden de caras, fechas y estado del formulario; la misma matriz de navegador del diseño anterior; axe en cero, y sin tareas largas al desplazarse con CPU limitada.
