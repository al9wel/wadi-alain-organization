# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
## Docker Development Environment

This project uses Docker Compose to provide a consistent development environment for all developers.

### Prerequisites

Make sure the following tools are installed:

- Docker Engine
- Docker Compose (v2 or later)

### 1. Create Shared Docker Network

To enable communication between the Frontend and Backend containers running in separate repositories, create a shared Docker network named `wadialain`:

```bash
docker network create wadialain
```

**Note:** This network must be created only once and shared by both Frontend and Backend containers.

### 2. Build and Start Containers

Build the Docker images and start all services:

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

### 3. Check Running Containers

```bash
docker compose -f docker-compose.dev.yml ps
```

### 4. View Application Logs

View logs from all services:

```bash
docker compose -f docker-compose.dev.yml logs -f
```

View logs for the Laravel application:

```bash
docker compose -f docker-compose.dev.yml logs -f app
```

### 5. Access Laravel Container

Open a shell inside the application container:

```bash
docker compose -f docker-compose.dev.yml exec app sh
```

### 6. Run Laravel Artisan Commands

Run Laravel Artisan commands inside the application container:

```bash
docker compose -f docker-compose.dev.yml exec app php artisan migrate
```

```bash
docker compose -f docker-compose.dev.yml exec app php artisan db:seed
```

Clear Laravel caches:

```bash
docker compose -f docker-compose.dev.yml exec app php artisan optimize:clear
```

### 7. Access Development Services

| Service | URL |
|---|---|
| Frontend Application | http://localhost:5173 |
| Backend API | http://localhost:8080 |
| phpMyAdmin | http://localhost:8081 |

### 8. Stop Containers

Stop and remove containers and the Compose network:

```bash
docker compose -f docker-compose.dev.yml down
```

### 9. Rebuild Containers

Rebuild images after Dockerfile or dependency changes:

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

**Note:** The `down` command does not remove named volumes by default, so database data is preserved.
