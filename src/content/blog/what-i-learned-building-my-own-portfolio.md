---
title: "What I learned building my own portfolio"
description: "I turned sayagos.tech into an engineering project: bilingual, with an AI agent about my work and AWS infrastructure defined as code."
date: "2026-12-30"
tags: ["AWS", "AI"]
published: true
services: ["ai-agents"]
lang: en
translationOf: lo-que-aprendi-construyendo-mi-propio-portfolio
---

A static portfolio shows a list of projects. I wanted mine, sayagos.tech, to also demonstrate how I work. So I turned it into a full engineering project: a site in Spanish and English, an AI agent that answers about my work, and all the AWS infrastructure defined as code.

## Publishing has to be safe

The first thing I decided was that nothing would reach production without going through a process. Every push to main runs lint, tests, and build before deploying. GitHub does not store AWS keys: deployment happens without exposing credentials in the repository.

That part seems obvious until you apply it to a personal project. A portfolio is usually the site where you relax with practices, and that is exactly where it is worth demonstrating the opposite. Nothing is published without my approval of the merge.

## The site stack

The site is built with React, Vite, and Tailwind. Each URL is prerendered to HTML, so pages reach the browser already rendered. Hosting runs on AWS Amplify Hosting and the domain is managed with Route 53.

There is nothing exotic in that choice. The point is that the bilingual site and the agent share the same infrastructure defined as code, so I can reproduce the full environment without touching the console.

## The agent is not just an API call

The part that taught me the most was the agent. With free models, calling an API and showing what it returns is not enough. The agent answers only with approved facts, cites the pages where the answers come from, has daily limits, and reviews the response before showing it. If one provider fails, it uses another.

That involves several pieces. The agent infrastructure is defined with AWS CDK and consists of API Gateway, Lambda, DynamoDB, and S3. The models are Cloudflare Workers AI, with OpenRouter as a fallback.

Daily limits and prior review are not decorations. An agent that answers about my work has to be honest about what it knows and where it knows it from. If it cannot cite a page, it should not claim anything. And if the primary provider goes down, the fallback prevents the agent from simply stopping working.

## Errors that only show up on certain paths

I also found errors that do not appear on the happy path. Blog posts disappeared when switching languages. The cause: the entrance animation observed elements only once, so when switching languages the new elements were never animated or shown.

I reproduced it in the browser, wrote a test, and fixed it. That order matters. Without reproducing it first, I would have been guessing; without the test, the same error would have come back in the next change.

## What I take away

The portfolio stopped being a showcase and became an excuse to practice what I do daily: infrastructure as code, deployments with checks, an agent with limits and traceability, and tests for errors that only appear on specific paths.

If you are thinking about redoing yours, my suggestion is to choose a real problem and solve it end to end. In my case, it was that the site not only listed projects but showed how I build them.
