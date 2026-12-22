# Authorized railway data integration

## Current behavior

RailGram already exposes:

- `GET /api/trains/live?train_number=...`
- `GET /api/pnr/<10-digit-pnr>`

The routes currently use local providers. Train status is scheduled reference data and PNR responses are labelled demo or unavailable. They do not query NTES or IRCTC.

## Access required before implementation

Train running data and PNR enquiry are separate integrations. Before enabling either one, the project operator needs written provider approval and the provider's current API contract, including authentication, endpoint paths, request and response schemas, rate limits, error behavior, and permitted data retention.

For train running status, obtain access from CRIS/NTES or an authorized railway data provider. The official NTES passenger portal is at https://enquiry.indianrail.gov.in/ntes/.

For PNR enquiry, use an IRCTC-approved PNR service. IRCTC's B2C PSP policy describes a formal registration and approval process; the general policy is published at https://contents.irctc.co.in/en/B2C_PSP_Policy_other_than_Startup_MSME.pdf. Eligibility and commercial terms should be checked by the organization that operates RailGram. No credentials or agreement should be assumed from access to the public NTES/IRCTC websites.

## Implementation checklist

1. Review the approved provider documentation and confirm the service is authorized for RailGram.
2. Implement separate adapters for `TrainStatusProvider` and `PNRProvider`; do not infer both services from one generic API key.
3. Keep credentials in Vercel server-side environment variables. Never place them in frontend JavaScript, HTML, screenshots, or source control.
4. Normalize provider responses into RailGram's existing status fields and preserve the source's data timestamp and trust level.
5. Return a clearly labelled unavailable response on authentication, timeout, rate-limit, or upstream errors. Never fall back to invented live data.
6. Avoid logging or persisting submitted PNR numbers and passenger details. Add a short cache only if the provider terms permit it.
7. Confirm the provider status page reports live only after the approved adapter is active and an upstream response succeeds.

## Current limitation

The repository does not contain an approved provider contract or credentials, so a real adapter cannot be safely implemented or exercised yet. Do not paste API secrets or real passenger PNRs into chat or GitHub.
