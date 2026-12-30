---
title: "Lo que aprendí construyendo mi propio portfolio"
description: "Convertí sayagos.tech en un proyecto de ingeniería: bilingüe, con agente de IA sobre mi trabajo e infraestructura en AWS definida como código."
date: "2026-12-30"
tags: ["AWS", "AI"]
published: true
services: ["ai-agents"]
lang: es
translationOf: what-i-learned-building-my-own-portfolio
---

Un portfolio estático muestra una lista de proyectos. Yo quería que el mío, sayagos.tech, también demostrara cómo trabajo. Así que lo convertí en un proyecto de ingeniería completo: sitio en español e inglés, un agente de IA que responde sobre mi trabajo y toda la infraestructura en AWS definida como código.

## Publicar tiene que ser seguro

Lo primero que decidí fue que nada llegara a producción sin pasar por un proceso. Cada push a main ejecuta lint, tests y build antes de desplegar. GitHub no guarda llaves de AWS: el despliegue se hace sin exponer credenciales en el repositorio.

Esa parte parece obvia hasta que la aplicas a un proyecto personal. Un portfolio suele ser el sitio donde uno se relaja con las prácticas, y justamente ahí es donde conviene demostrar lo contrario. Nada se publica sin que yo apruebe el merge.

## El stack del sitio

El sitio está construido con React, Vite y Tailwind. Cada URL se prerenderiza a HTML, de modo que las páginas llegan al navegador ya renderizadas. El hosting corre sobre AWS Amplify Hosting y el dominio se gestiona con Route 53.

No hay nada exótico en esa elección. La gracia está en que el sitio bilingüe y el agente comparten la misma infraestructura definida como código, así que puedo reproducir el entorno completo sin tocar la consola.

## El agente no es solo una llamada a una API

La parte que más me enseñó fue el agente. Con modelos gratuitos no basta con llamar a una API y mostrar lo que devuelve. El agente responde solo con hechos aprobados, cita las páginas de donde salen las respuestas, tiene límites diarios y revisa la respuesta antes de mostrarla. Si un proveedor falla, usa otro.

Eso implica varias piezas. La infraestructura del agente está definida con AWS CDK y se compone de API Gateway, Lambda, DynamoDB y S3. Los modelos son Cloudflare Workers AI, con OpenRouter como respaldo.

Los límites diarios y la revisión previa no son adornos. Un agente que responde sobre mi trabajo tiene que ser honesto sobre lo que sabe y sobre de dónde lo sabe. Si no puede citar una página, no debería afirmar nada. Y si el proveedor principal se cae, el respaldo evita que el agente simplemente deje de funcionar.

## Errores que solo se ven en ciertos caminos

También encontré errores que no aparecen en el camino feliz. Las notas del blog desaparecían al cambiar de idioma. La causa: la animación de entrada observaba los elementos una sola vez, así que al cambiar de idioma los elementos nuevos nunca se animaban ni se mostraban.

Lo reproduje en el navegador, escribí un test y lo corregí. Ese orden importa. Sin reproducirlo primero, habría estado adivinando; sin el test, el mismo error habría vuelto en el siguiente cambio.

## Lo que me llevo

El portfolio dejó de ser una vitrina y pasó a ser una excusa para practicar lo que hago a diario: infraestructura como código, despliegues con verificaciones, un agente con límites y trazabilidad, y pruebas para los errores que solo aparecen en caminos concretos.

Si estás pensando en rehacer el tuyo, mi sugerencia es elegir un problema real y resolverlo de punta a punta. En mi caso fue que el sitio no solo listara proyectos, sino que mostrara cómo los construyo.
