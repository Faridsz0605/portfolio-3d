---
title: "Notas de campo MLOps: empieza pequeño, sé confiable"
description: "Una primera nota práctica sobre cómo construir flujos de machine learning confiables sin sobrediseñar el sistema desde el primer día."
date: "2026-05-01"
tags: ["MLOps", "Python", "Infraestructura"]
published: true
services: ["etl-elt"]
lang: es
translationOf: mlops-field-notes
---

# Notas de campo MLOps: empieza pequeño, sé confiable

El mayor error en los primeros pasos de MLOps es fingir que necesitas infraestructura de escala empresarial antes de tener problemas de escala empresarial.

No necesitas una plataforma enorme para empezar. Necesitas un flujo de trabajo aburrido, observable y repetible.

## La base que importa

Un flujo de ML confiable para un equipo pequeño debería responder cuatro preguntas:

- ¿De dónde vinieron los datos?
- ¿Qué código produjo el modelo?
- ¿Qué parámetros cambiaron?
- ¿Se puede reproducir la misma ejecución mañana?

Si estas preguntas son difíciles de responder, agregar Kubernetes, feature stores o capas de orquestación no salvará el proyecto. Solo le da al caos más lugares donde esconderse.

## Empieza con disciplina

La mejor primera versión suele ser simple:

1. Versiona tu código fuente.
2. Guarda la configuración fuera del script de entrenamiento.
3. Registra métricas y artefactos.
4. Mantén los datasets y las salidas del modelo trazables.
5. Documenta cada supuesto mientras sigue fresco.

Ese último punto es donde Obsidian brilla. Las notas pasan a ser parte del sistema de ingeniería y no un añadido tardío.

## Qué viene después

Cuando el flujo es comprensible, la automatización es mucho más fácil. Los chequeos de CI, el entrenamiento programado, la validación de modelos y las compuertas de despliegue deben crecer sobre una base estable, no por pánico.

Los sistemas pequeños pueden ser sistemas serios. Solo necesitan criterio, contención y consistencia.
