# SK Developers website — guarded staging on the Callify VPS

## Scope and safety boundaries

This repository currently contains a Vite + React + Express website, not Next.js.
The intended Callify host from earlier infrastructure records is ns1.skdevelopers.info.
Confirm the hostname from the real SSH session before any deployment.

These scripts never alter Callify, GECIM, SKOS, other containers, Virtualmin,
Apache/Nginx, SSL, DNS, email or firewalls. The staging service binds only
to 127.0.0.1:3081, with production traffic unaffected.

The staging script refuses:
- unexpected hostnames;
- a dirty repository or incorrect verified commit SHA;
- an occupied port 3081 unless occupied by this named staging container;
- less than 2 GiB available memory or 3 GiB free disk space.

## Prerequisites

- Authorized SSH access to the verified Callify host.
- A deploy account with Docker/Compose access, without new broad root privileges.
- An independent checkout under /opt/skdevelopers-site.
- Green CI on the exact release SHA and adequate resource headroom.

## Read-only preflight

From the website repository on the actual server:

    bash infra/callify/preflight.sh

Override the expected hostname only after verifying the actual machine:

    SK_CALLIFY_HOST=ACTUAL_VERIFIED_HOST bash infra/callify/preflight.sh

Inspect the recorded hostname, container names, live ports and resource usage.

## Launch private staging only

Select the precise main commit SHA whose CI run has succeeded:

    git fetch origin main
    git checkout --detach <CI_VERIFIED_FULL_COMMIT_SHA>
    RELEASE_SHA=<CI_VERIFIED_FULL_COMMIT_SHA> bash infra/callify/deploy-staging.sh

Verify locally on the target server:

    curl -fsS http://127.0.0.1:3081/api/health
    curl -fsSI http://127.0.0.1:3081/
    docker ps --filter name=skdevelopers_staging

Do not issue broad Docker prune, down, rm or restart operations on the shared host.

## Separate production-release gate

1. Validate visual QA, assets, sitemap, links, accessibility and the full contact path.
2. IMPORTANT: current Express consultation records are held only in RAM and are lost on restart.
   Implement and verify durable notification/storage before presenting the form as reliable.
   The process-local forwarded-IP rate limiter also needs trusted-proxy hardening.
3. Back up the existing Virtualmin virtual server and record its working Apache/Nginx
   reverse-proxy, SSL and document-root settings, with a tested restore procedure.
4. Launch the existing dedicated production Compose service on 127.0.0.1:3080,
   health-check it and verify no impact to other workloads.
5. Change only the skdevelopers.info web virtual host to proxy to port 3080.
   Do not modify Callify routing, mail, DNS, host firewall or unrelated websites.
6. Validate public HTTPS, all landing pages, images, contact delivery and SEO metadata.
7. Restore the specifically backed-up virtual-host configuration immediately on failed acceptance.

## Access and release identity

Do not commit SSH private keys, passwords or server secrets.
Use a least-privilege deploy identity and a protected GitHub environment for future
automatic staging releases.

Status when authored: repository-side scripts only. No SSH connection or actual VPS
operations were available to this assistant session.
