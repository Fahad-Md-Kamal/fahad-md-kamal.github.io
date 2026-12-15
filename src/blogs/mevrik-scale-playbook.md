---
title: Scaling Mevrik’s Customer Engagement Platform to 3K+ Daily Concurrent Users
date: 2026-02-10
excerpt: How we kept 99.9% availability for a multi-tenant omnichannel platform with Django, FastAPI, Celery, and a hosted push service.
tags: [mevrik, scalability, architecture, celery, django, fastapi, multi-tenancy]
---

## Context
At **Mevrik DCX** I worked on the backend of an omnichannel customer engagement platform: digital customer care, asynchronous processing, and real-time interaction across many tenants. The platform served **3,000+ concurrent users daily** at **99.9% system availability**.

The backend had to support real-time features, background workflows, and tenant onboarding without becoming fragile as usage grew.

## Architecture at a Glance
- **Services:** Dockerized Django/DRF services, with FastAPI where a lightweight service API was a better fit (for example, SaaS onboarding workflows).
- **Async work:** **Celery** with **Redis** as the broker, **Celery Beat** for scheduling, and **Flower** for monitoring.
- **Real-time delivery:** a third-party, HTTP-based hosted push service, rather than WebSockets run in-house.
- **Data:** PostgreSQL as the main database, plus MySQL for a legacy email schema.
- **Access model:** JWT-based multi-tenant auth across **Apps → Channels → Workgroups → Users**.

## Key Decisions (and Why)
1) **A hosted push service instead of WebSockets.** Real-time delivery is important, but running and scaling long-lived socket connections is a job in itself. Delegating it kept the backend simple and let us focus on the product logic.
2) **Celery for anything that doesn’t belong on the request path.** Background jobs and scheduled tasks run in workers, so API responses stay quick, and Flower gives visibility into what the workers are doing.
3) **FastAPI for small, focused services.** Django/DRF handled the main platform; FastAPI covered lightweight service APIs such as onboarding workflows.
4) **A clear tenant hierarchy in the auth layer.** Encoding Apps → Channels → Workgroups → Users in JWT-based auth made permissions predictable across tenants.
5) **Docker for the services**, so environments stay consistent from development to deployment.

## Results
- **Concurrency:** serving 3,000+ concurrent users daily.
- **Availability:** 99.9% system availability.
- **Automation:** FastAPI-based onboarding workflows for new SaaS tenants.
- **Real-time:** reliable delivery through the hosted push service.

## Lessons Learned
- Don’t build infrastructure you can rent when it isn’t your differentiator; the push service saved real operational effort.
- Moving slow work into queues is the cheapest way to keep APIs responsive under load.
- Monitoring for background workers (Flower, in our case) matters as much as monitoring for the API.
- Model multi-tenancy in the auth layer early; retrofitting it is much harder.

## Tech Stack Snapshot
`Django · DRF · FastAPI · Celery · Redis · PostgreSQL · MySQL · Docker · JWT`

Thanks for reading. If you’re working on a multi-tenant real-time platform, I’m happy to compare notes.
