# Agentic Chaos Monkey

Agentic Chaos Monkey is a closed-loop resilience-testing platform. It safely
injects failures, gathers operational evidence, recommends and governs a
recovery action, then verifies that the application has actually recovered.

## Repository layout

```text
app/       Sample application deliberately used as the chaos target.
backend/   Control-plane API, incident workflow, policies, and agent tools.
frontend/  Operator dashboard for experiments, approvals, and timelines.
k8s/       Kubernetes manifests and local-cluster configuration.
docs/      Architecture notes, runbooks, and demo instructions.
```

## First demo scenario

1. Deploy a healthy application version (`v1`) to the local Kubernetes cluster.
2. Inject a faulty version (`v2`) with an invalid configuration.
3. Collect Kubernetes, log, and metric evidence into an incident.
4. Require approval to roll back the deployment.
5. Verify pods and the health endpoint recover after the rollback.

## Development status

The sample application is available in `app/`. From that directory, install
its development dependencies and start it with:

```bash
python3 -m pip install -e '.[dev]'
python3 -m uvicorn main:app --reload
```

It serves `/`, `/health`, and `/metrics` on `http://127.0.0.1:8000`.

## Dashboard

The operator dashboard lives in `frontend/`. Start it locally with:

```bash
cd frontend
npm install
npm run dev
```

It currently uses demo data to show the intended incident, approval, and
recovery workflow. It will be connected to the control-plane API in a later
task.
