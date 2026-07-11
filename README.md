# Инструкция по запуску

## 1. Клонировать репозиторий
   ```git clone git@github.com:pendossik/routes-planner.git```
## 2. Получить [ключ API 2GIS](https://platform.2gis.ru/)

## 3. Запустить бэкенд
   ```
   cd backend
   npm install
   npm install -D tsx
   npm install dotenv
```
Создать .env файл и добавить `API_KEY=ВАШ КЛЮЧ`
```
npm run dev
```
   
## 4. Запустить фронтенд (в другом терминале)
```
cd frontend
npm install
```
Создать .env файл и добавить `VITE_MAPGL_KEY=ВАШ КЛЮЧ`
```
npm run dev
Открыть http://localhost:5173
```
