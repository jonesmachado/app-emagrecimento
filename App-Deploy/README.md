# FleetTrack SaaS

Sistema completo de rastreamento veicular com React, Vite, Leaflet, Node.js, Express, JWT, PostgreSQL e integração Traccar.

## Recursos

- Login com JWT
- Multiempresa: usuários de cliente veem apenas veículos da própria empresa
- Admin SaaS para criar clientes
- Gestão de usuários por empresa
- Dashboard responsivo com mapa Leaflet
- Ícones personalizados de veículo:
  - Verde: ligado
  - Vermelho: desligado
  - Amarelo: parado
- Integração Traccar REST:
  - `GET /api/devices`
  - `GET /api/positions`
  - `POST /api/commands/send`
- Ponte WebSocket com `/api/socket`
- Histórico de rotas e replay
- Controle remoto com confirmação, loading, sucesso e erro

## Como rodar

1. Instale as dependências:

```bash
npm install
```

2. Crie o arquivo `.env` a partir de `.env.example` e ajuste o PostgreSQL e o Traccar:

```bash
cp .env.example .env
```

3. Crie o banco PostgreSQL indicado em `DATABASE_URL`.

4. Rode a migração e o seed:

```bash
npm run db:migrate
npm run db:seed
```

5. Inicie frontend e backend juntos:

```bash
npm start
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:4000`

## Acessos de teste

- Admin SaaS: `admin@fleettrack.local` / `admin123`
- Gestor cliente: `gestor@fleettrack.local` / `gestor123`

## Configuração Traccar

Defina no `.env`:

```env
TRACCAR_URL=http://localhost:8082
TRACCAR_USER=admin
TRACCAR_PASSWORD=admin
```

Cadastre no painel admin os veículos com o mesmo `traccarDeviceId` do Traccar. O backend filtra as posições do Traccar pelos veículos vinculados à empresa do usuário.

## Estrutura

```text
server/
  index.js              API Express e WebSocket
  db.js                 Pool PostgreSQL
  migrate.js            Migração SQL
  seed.js               Seed inicial
  routes/               Rotas de auth, admin, empresa e frota
  services/traccar.js   Cliente REST/WebSocket Traccar
src/
  App.jsx               Layout principal
  components/           Dashboard, mapa, listas, admin e usuários
  context/              Autenticação
  services/api.js       Cliente HTTP e socket URL
database/
  schema.sql
  seed.sql
```
