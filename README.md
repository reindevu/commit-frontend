# Commit Branch Suggester

Фронтенд: `Vite + React + Tailwind`  
Бэкенд: `FastAPI + OpenAI`

## Запуск

1) Установить зависимости:

```bash
npm i
```

2) Запустить фронт:

```bash
npm run dev
```

## Backend

См. подробности в `/backend/README.md`.

Быстрый старт:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
export $(grep -v '^#' .env | xargs)
uvicorn main:app --reload --port 8000
```

## Версии

- React: `^19.2.4`
- Tailwind CSS: `^4.0.0` (через PostCSS-плагин `@tailwindcss/postcss`)

## API

- `POST /api/suggest`
- body: `{ "text": "..." }`
- response:

```json
[
  { "branch": "feat/...", "commit": "..." }
]
```

Ограничение: `3 запроса / 10 минут / IP`.  
Если бэкенд на другом домене/порту, можно задать `VITE_API_URL`.
