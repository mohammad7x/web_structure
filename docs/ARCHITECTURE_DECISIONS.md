# Architecture Decisions (ADR)

This document formalizes the "Why" behind major architectural implementations within the Caroline Storefront.

## URL-Driven State Management (Next.js)
Instead of utilizing heavy client-side state libraries (e.g., Redux, Zustand) for our catalog filters, we adopted **URL-driven state management** using Next.js `searchParams`.
- **Why?** It ensures that filter configurations are highly shareable via copy-pasting URLs. Additionally, it maximizes compatibility with React Server Components, allowing our catalog to be fetched securely and performantly entirely on the server.

## Database Row-Level Locking (`select_for_update`)
During the atomic checkout pipeline, inventory validation queries utilize PostgreSQL's `select_for_update()`.
- **Why?** E-commerce systems are highly susceptible to race conditions (e.g., two users purchasing the last item simultaneously). Row-level locking ensures that the variant row is exclusively locked by the first transaction until completion, mathematically guaranteeing inventory integrity.

## Server-to-Server Payment Verification Loop
Rather than verifying payments entirely on the Next.js client, our architecture funnels the gateway callback through `payment/verify` in Django.
- **Why?** Client-side verification is fundamentally insecure and vulnerable to payload manipulation. A server-to-server loop ensures that the authority code is directly authenticated with the Payment Gateway's servers before an order is officially marked as `PAID` in the database.
