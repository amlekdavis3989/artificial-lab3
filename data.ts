
import { Runbook } from './types';

export const incidentLogs = [
  {
    id: "1044",
    raw: `LOG ENTRY: 2023-10-27
ID: 1044
SYSTEM: PaymentGateway_v2
STATUS: CRITICAL FAILURE. 
Details: The API endpoint returned 500 errors for 45 minutes. 
Customers reported unable to checkout. Restarted the pods and issue resolved.`
  },
  {
    id: "9901",
    raw: `Ticket #9901 | Low Priority
Service: EmailNotifier
User complained about delayed reset password links. 
Logs show a 5-minute queue delay. No immediate action required, just monitoring.`
  },
  {
    id: "4055",
    raw: `INCIDENT REPORT
Ref: 4055
Severity: High
Component: AuthServer
Description: Memory leak detected in the authentication module causing 
slow logins. OOMKilled event triggered at 04:00 UTC.`
  },
  {
    id: "2002",
    raw: `Alert: Database Cluster
ID: 2002
Level: MEDIUM
Latency spiked to 200ms on the Read Replica. 
Re-indexing suggested during maintenance window.`
  },
  {
    id: "5500",
    raw: `ID: 5500. Service: Frontend_React. 
Just a minor glich, css was not loading for IE11 users. 
Marking as Low severity since we don't really support IE anymore.`
  },
  {
    id: "8812",
    raw: `[AUTO-GENERATED]
EventID: 8812
Svc: UserProfileDB
Sev: HIGH
Data corruption detected in table 'users'. 
Rollback initiated immediately. Restored from Snapshot-B.`
  },
  {
    id: "3321",
    raw: `Note from Devops:
We had a hiccup on the SearchEngine (ID: 3321).
It went down for 2 seconds. 
Severity: Low.
Restarted automatically.`
  },
  {
    id: "1111",
    raw: `LOG_DUMP_V4
id: 1111
sev: high
svc: payment-processor
msg: duplicate transaction processing detected. 
financial impact potential. stopped queue consumers.`
  },
  {
    id: "7734",
    raw: `ID: 7734 | SEV: MEDIUM | SVC: InventoryAPI
Stock counts mismatch between cache and DB. 
Manual sync required.`
  },
  {
    id: "6005",
    raw: `Incident 6005
Service: Recommendations-AI
Severity: Low
Model inference taking 2s longer than usual. 
No errors, just slow.`
  }
];

export const runbooks: Runbook[] = [
  {
    doc_id: "runbook_paymentgateway_v2",
    service_name: "PaymentGateway_v2",
    text: `
# PaymentGateway_v2 — Incident Runbook
## Common Symptoms
- Checkout fails with HTTP 5xx.
- Elevated error rate from /checkout and /payments endpoints.
- Increased pod restarts.
## Fast Triage
1. Check API error rate and latency dashboards.
2. Confirm upstream dependencies: AuthServer, UserProfileDB.
## Safe Mitigation Steps
- Roll pods (restart) if error budget is burning.
- Temporarily scale replicas +1 to reduce overload.
- Enable circuit breaker for unstable upstream dependency.
## Root Causes
- Misconfigured env var for payment provider.
- Downstream timeout to payment-processor.
## Escalation
- If financial impact suspected: escalate to SRE_ONCALL and FINOPS.`
  },
  {
    doc_id: "runbook_emailnotifier",
    service_name: "EmailNotifier",
    text: `
# EmailNotifier — Incident Runbook
## Common Symptoms
- Password reset email delays.
- Queue depth spikes; processing lag minutes.
## Fast Triage
1. Check queue depth and consumer lag.
2. Verify SMTP provider status.
## Safe Mitigation Steps
- Scale consumers up by 1–2 temporarily.
- Drain backlog; monitor retry rate.
## Escalation
- If delays exceed 15 minutes: escalate to SRE_ONCALL.`
  },
  {
    doc_id: "runbook_authserver",
    service_name: "AuthServer",
    text: `
# AuthServer — Incident Runbook
## Common Symptoms
- Slow logins; increased p95 latency.
- OOMKilled or memory growth over time.
## Fast Triage
1. Check memory usage trend per pod.
2. Look for recent auth module changes.
## Safe Mitigation Steps
- Roll pods to clear leaked memory (temporary).
- Scale replicas +1 to reduce per-pod load.
## Root Causes
- Memory leak in auth module.
- Excessive token validation retries.
## Escalation
- If OOMKilled repeats within 1 hour: escalate to SRE_ONCALL.`
  },
  {
    doc_id: "runbook_database_cluster",
    service_name: "DatabaseCluster",
    text: `
# Database Cluster — Incident Runbook
## Common Symptoms
- Read replica latency spikes.
- Increased lock contention; slow queries.
## Fast Triage
1. Identify top slow queries.
2. Check replication lag and disk IO.
## Safe Mitigation Steps
- Schedule re-index during maintenance window.
- Add missing index (via migration process).
## Escalation
- Data inconsistency or corruption signs: escalate to DB_ONCALL immediately.`
  },
  {
    doc_id: "runbook_frontend_react",
    service_name: "Frontend_React",
    text: `
# Frontend_React — Incident Runbook
## Common Symptoms
- CSS/JS assets not loading for specific browsers.
- CDN cache inconsistencies.
## Safe Mitigation Steps
- Purge CDN for affected asset paths.
- Roll back last frontend deploy if widespread.
## Escalation
- If affects supported browsers: escalate to SRE_ONCALL.`
  },
  {
    doc_id: "runbook_userprofiledb",
    service_name: "UserProfileDB",
    text: `
# UserProfileDB — Incident Runbook
## Common Symptoms
- Data corruption detected in user tables.
- Restore or rollback initiated.
## Fast Triage
1. Freeze writes (read-only mode) if corruption suspected.
2. Identify corrupted tables and time window.
## Safe Mitigation Steps
- Restore from latest known-good snapshot.
- Run consistency checks after restore.
## Escalation
- Any corruption: escalate to DB_ONCALL and SECURITY_ONCALL.`
  },
  {
    doc_id: "runbook_searchengine",
    service_name: "SearchEngine",
    text: `
# SearchEngine — Incident Runbook
## Common Symptoms
- Short service downtime; auto-restart events.
- Burst of 5xx for search endpoints.
## Fast Triage
1. Check node health and restart reasons.
## Safe Mitigation Steps
- Verify autoscaling rules.
- Increase memory limit slightly if OOM restarts observed.
## Escalation
- Repeated downtime within 30 minutes: escalate to SRE_ONCALL.`
  },
  {
    doc_id: "runbook_payment_processor",
    service_name: "payment-processor",
    text: `
# payment-processor — Incident Runbook
## Common Symptoms
- Duplicate transaction processing alerts.
- Financial impact potential.
## Fast Triage
1. Stop queue consumers to prevent further duplicates.
## Safe Mitigation Steps
- Pause consumers; switch to manual approval mode.
- Reconcile ledger entries; preserve audit logs.
## Escalation
- Any suspected financial impact: escalate to SRE_ONCALL and FINOPS.`
  },
  {
    doc_id: "runbook_inventoryapi",
    service_name: "InventoryAPI",
    text: `
# InventoryAPI — Incident Runbook
## Common Symptoms
- Stock counts mismatch between cache and DB.
- Inconsistent availability shown to users.
## Safe Mitigation Steps
- Run manual sync job (safe mode).
- Temporarily reduce cache TTL.
## Escalation
- If mismatch exceeds threshold: escalate to SRE_ONCALL.`
  },
  {
    doc_id: "runbook_recommendations_ai",
    service_name: "Recommendations-AI",
    text: `
# Recommendations-AI — Incident Runbook
## Common Symptoms
- Model inference latency increases.
- No errors, but degraded user experience.
## Safe Mitigation Steps
- Scale replicas +1 temporarily.
- Roll back model version if regression confirmed.
## Escalation
- If latency doubles for >30 minutes: escalate to SRE_ONCALL.`
  }
];
