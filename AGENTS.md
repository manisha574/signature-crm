<!-- BEGIN:nextjs-agent-rules -->

# Engineering Principles --- Keep It Simple

These rules apply to all implementation work in this repository.

## 1. Simplest working solution first

-   Implement the simplest solution that correctly satisfies the
    requirement.
-   Prefer straightforward, readable code over clever or overly generic
    designs.
-   Do not solve hypothetical future problems without a concrete
    requirement.
-   Make the smallest safe change that completes the task.

## 2. Avoid overengineering

Do not introduce these without a clear, documented need: - Microservices
or distributed services. - Kafka, message brokers, or event-driven
infrastructure. - Redis or additional caching layers. - CQRS, event
sourcing, or elaborate domain frameworks. - Generic plugin/extension
systems. - Unnecessary abstraction layers, factories, registries, or
dependency-injection frameworks. - Multiple databases or duplicated
sources of truth. - Background workers, schedulers, or queues for work
that can be handled reliably in the existing application.

Before adding infrastructure, explain the concrete problem it solves and
why the current stack cannot solve it adequately.

## 3. Reuse existing project patterns

-   Inspect the repository before creating a new pattern.
-   Reuse established route, validation, service, database,
    error-handling, and testing conventions.
-   Do not create a second way to do something the project already
    handles well.
-   Avoid duplicate utilities and business logic.

## 4. Keep code focused

-   Prefer small functions with clear responsibilities.
-   Keep business rules explicit and easy to locate.
-   Avoid deeply nested conditionals and unnecessary indirection.
-   Do not create a generic abstraction for a single use case unless it
    materially improves clarity or safety.

## 5. Database and schema discipline

-   Supabase PostgreSQL and committed SQL migrations are the schema
    source of truth.
-   Make schema changes through migrations; do not rely on manual
    dashboard edits.
-   Use constraints, indexes, and transactions where they provide real
    integrity or performance benefits.
-   Do not add an ORM or query framework unless explicitly approved.
-   Avoid duplicate or derivable data without a clear reason.
-   Review destructive migration operations carefully.

## 6. Dependencies

-   Prefer built-in platform features and existing dependencies.
-   Add a package only when it provides meaningful value that cannot
    reasonably be achieved with the current stack.
-   Avoid large libraries for small tasks.
-   Explain new dependencies in the implementation summary.

## 7. Security is mandatory; complexity is not

-   Enforce authentication, authorization, ownership, and validation on
    the server.
-   Apply RLS where appropriate.
-   Never trust client-supplied roles, status, creator, sponsor,
    ownership, or attribution.
-   Never expose secrets or service-role credentials to the browser.
-   Keep security controls proportionate, explicit, and testable.
-   Do not weaken security to make implementation easier.

## 8. Small, verifiable increments

-   Inspect before editing.
-   Make focused changes.
-   Run relevant tests and checks after each meaningful change.
-   Do not perform broad rewrites when a targeted fix is sufficient.
-   Report what was actually tested; never claim unverified success.

## 9. Tests should prove behavior

-   Add tests for important business rules, authorization boundaries,
    and regressions.
-   Prefer meaningful assertions over tests that only check for no
    crash.
-   Do not build a large testing framework for a small feature.
-   Use testing tools already established in the repository.

## 10. Respect task boundaries

-   If asked to work on backend, do not modify frontend UI.
-   Do not implement future phases unless explicitly requested.
-   Do not add speculative features.
-   Do not silently change business policy or existing API contracts.
-   If ambiguity affects data, permissions, money, or account lifecycle,
    record it and ask for confirmation rather than guessing.

## 11. Definition of good implementation

A good implementation is correct, secure, understandable, testable,
maintainable, consistent with the existing architecture, and no more
complex than the requirement demands.

The goal is not the most sophisticated system. It is the smallest
reliable system that meets actual business requirements.


<!-- END:nextjs-agent-rules -->
