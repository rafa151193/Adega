# Adega (backend + frontend)

- `backend/`  API Express + MongoDB (arquivos originais, intactos)
- `frontend/` Front-end (campaign-compass-harbor, arquivos originais, intactos)
- `scripts/`  Liga os dois: libera CORS e sobe tudo junto

## Rodar (Node 18+)
```
npm run setup     # so na primeira vez: instala backend e frontend
npm run dev       # API em http://localhost:3000 + front (o Vite mostra a URL)
```
Abra a URL do front, entre/cadastre-se e use. O front ja aponta para a API via `frontend/.env.local`.

## Notas
- `backend/.env` precisa de MONGO_URI e JWT_SECRET (ja esta la). Nao envie esse arquivo ao GitHub (o .gitignore ja bloqueia).
- Para publicar o front: hospede a API em https, coloque a URL em `VITE_API_URL` do front e a origem do front em `CORS_ORIGINS` no `backend/.env`.
