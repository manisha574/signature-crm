# Phase 2A Permission Matrix

| Capability | Super Admin | Admin | In-Office Associate | Associate | Customer | Investor |
|---|---|---|---|---|---|---|
| Financial configuration | ALLOWED | PENDING_BUSINESS_APPROVAL | DENIED | DENIED | DENIED | DENIED |
| Global financial visibility | ALLOWED | PENDING_BUSINESS_APPROVAL | DENIED | DENIED | DENIED | DENIED |
| Own commission visibility | ALLOWED | PENDING_BUSINESS_APPROVAL | PENDING_BUSINESS_APPROVAL | OWN_RECORDS_ONLY | DENIED | DENIED |
| Record/verify customer payments | ALLOWED | PENDING_BUSINESS_APPROVAL | DENIED | DENIED | DENIED | DENIED |
| Approve own payout | DENIED | DENIED | DENIED | DENIED | DENIED | DENIED |
| Audit financial events | ALLOWED | PENDING_BUSINESS_APPROVAL | DENIED | DENIED | DENIED | DENIED |

PA cannot collect or verify payments. Associate rank alone does not grant downline financial visibility. New tables have no authenticated-user write grants; trusted server code must derive actor identity and enforce this matrix.
