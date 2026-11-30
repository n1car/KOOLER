# E2E frontend — F3

Las pruebas usan Playwright/Chromium contra la interfaz y el backend local reales.
El backend debe tener PostgreSQL disponible y las cuentas seed de desarrollo
(`organizador@icesi.edu.co` y `estudiante@icesi.edu.co`, contraseña `Password123!`).
Las pruebas crean actividades F3 únicas e inscriben al estudiante; estos registros
persisten en la base local. Para limpiarlos, reinicia la base de pruebas local.

```bash
# Terminal 1: PostgreSQL y backend (backend/.env debe definir JWT_SECRET)
cd backend
# Docker Compose también requiere JWT_SECRET durante la interpolación.
# PowerShell:
$env:JWT_SECRET = "local-e2e-secret-change-me"
docker compose up -d postgres
npm run start:dev

# Terminal 2
cd frontend
npx playwright install chromium
npm run test:e2e
```

En bash, define la variable antes de Compose con
`export JWT_SECRET=local-e2e-secret-change-me`.

`NEXT_PUBLIC_API_URL` permite cambiar la URL API; `E2E_BASE_URL` puede apuntar a
un frontend ya levantado. Credenciales no estándar se configuran con
`E2E_ORGANIZER_EMAIL`, `E2E_STUDENT_EMAIL` y `E2E_PASSWORD`.
Los reportes HTML quedan en `playwright-report/`; capturas y trazas se guardan
en `test-results/` cuando una prueba falla.
