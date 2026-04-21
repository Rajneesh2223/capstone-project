# Local Capstone DevOps Project

This project is a full DevOps implementation of a simple frontend + backend application with:
- Containerization using Docker
- CI/CD automation using Jenkins
- Kubernetes deployment manifests
- Ansible automation for ConfigMap setup
- Runtime hardening with probes and resource limits

## Project Overview

The application has two services:
- Frontend: Static HTML served by Nginx
- Backend: Node.js + Express API

The frontend calls `/api`, and Nginx reverse-proxies that route to the backend Kubernetes service (`backend-service:3001`).

## Repository Structure

```text
local-capstone-project/
├── ansible/
│   ├── create-configmap.yml
│   └── inventory.yml
├── backend/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── test/run-tests.js
├── frontend/
│   ├── Dockerfile
│   ├── index.html
│   └── nginx.conf
├── kubernetes/
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── configmap.yaml
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
├── Jenkinsfile
└── .gitignore
```

## What Was Implemented

### 1. Backend reliability and testability
- Added `express` dependency in backend package config.
- Refactored backend into:
  - `app.js` for routes and app initialization
  - `server.js` for startup
- Added health endpoint:
  - `GET /healthz`
- Added CI-friendly checks:
  - `npm run lint` (`node --check`)
  - `npm test` (smoke test script at `backend/test/run-tests.js`)

### 2. Frontend-to-backend integration fix
- Added custom Nginx config in `frontend/nginx.conf`:
  - Proxies `/api` to `http://backend-service:3001`
- Updated frontend Docker image build to copy this config.

### 3. CI/CD pipeline hardening (Jenkins)
- Pipeline stages include:
  1. Install backend dependencies with `npm ci`
  2. Run quality gates (`lint`, `test`)
  3. Build and push backend image
  4. Build and push frontend image
  5. Deploy manifests and update Kubernetes deployments
- Docker image tagging improved:
  - Pushes versioned tags: `${BUILD_NUMBER}`
  - Also pushes `latest`
- Safer deployment rollout:
  - Uses `kubectl set image` with build-number tags
  - Waits for rollout completion using `kubectl rollout status`

### 4. Kubernetes production basics
- Added readiness and liveness probes:
  - Backend probe path: `/healthz`
  - Frontend probe path: `/`
- Added resource requests and limits for both deployments.

### 5. Config management via Ansible + ConfigMap
- `ansible/create-configmap.yml` applies Kubernetes ConfigMap manifest.
- Removed hardcoded kubeconfig overrides so Jenkins environment variables are respected.

## CI/CD Flow

1. Jenkins triggers pipeline.
2. Backend dependencies are installed with `npm ci`.
3. Lint and tests run; pipeline fails immediately on errors.
4. Backend and frontend Docker images are built and pushed to Docker Hub.
5. Kubernetes manifests are applied.
6. Deployments are updated to the exact build tag.
7. Jenkins waits until rollout is healthy.

## Kubernetes Components

- Deployments:
  - `backend-deployment`
  - `frontend-deployment`
- Services:
  - `backend-service` (ClusterIP)
  - `frontend-service` (NodePort: `30007`)
- Config:
  - `backend-config` ConfigMap with `BACKEND_MESSAGE`

## Run Locally (Backend Only)

```bash
cd backend
npm ci
npm run lint
npm test
npm start
```

Backend API:
- `http://localhost:3001/api`
- `http://localhost:3001/healthz`

## Deploy to Kubernetes (Manual)

```bash
kubectl apply -f kubernetes/
kubectl set image deployment/backend-deployment backend=<dockerhub-user>/backend-app:<tag>
kubectl set image deployment/frontend-deployment frontend=<dockerhub-user>/frontend-app:<tag>
kubectl rollout status deployment/backend-deployment --timeout=120s
kubectl rollout status deployment/frontend-deployment --timeout=120s
```

Access frontend through NodePort:
- `http://<node-ip>:30007`

## Key DevOps Outcomes

- CI quality gates are enforced before image build/deploy.
- Deployments use immutable build tags for traceability and rollback safety.
- Kubernetes workloads have health checks and resource constraints.
- Frontend/backend communication is stable in cluster networking.
- Configuration is managed cleanly through ConfigMap + Ansible automation.

## Future Improvements

- Add Terraform for infrastructure provisioning.
- Add monitoring (Prometheus + Grafana).
- Add centralized logging (Loki/ELK).
- Add secrets management (Kubernetes Secrets or external secret manager).
- Add automated rollback on failed rollout.
