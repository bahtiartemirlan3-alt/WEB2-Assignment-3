@echo off
cd server
if not exist .env (
  copy .env.example .env
  echo Created server\.env from .env.example. Edit DATABASE_URL if your postgres password differs.
)
npm install
echo.
echo Setup finished! To start the server, run: cd server ^&^& npm run dev
pause
