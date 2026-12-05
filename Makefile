setup: prepare install build db-migrate

install:
	npm install

db-migrate:
	node server/db/migrate.js

db-generate:
	npx drizzle-kit generate

build:
	npm run build

prepare:
	cp -n .env.example .env || true

# El backend y la recompilación de estilos corren en paralelo con salida etiquetada; si uno falla, se detienen los dos
start:
	npx concurrently -k -n backend,frontend "make start-backend" "make start-frontend"

start-backend:
	npm start -- --watch --verbose-watch --ignore-watch='node_modules .git .pglite'

start-frontend:
	npx vite build --watch

lint:
	npx oxlint --deny-warnings && npx oxfmt --check

test:
	npm test -s
