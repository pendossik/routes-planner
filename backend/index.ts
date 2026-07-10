import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Пока ключ лежит тут, позже спрячем его в .env
const API_KEY = process.env.API_KEY;

app.post('/api/route', async (req: Request, res: Response) => {
  try {
    const { start, finish } = req.body;

    if (!start || !finish) {
      return res.status(400).json({ error: 'Не переданы координаты' });
    }

    const response = await fetch(`https://routing.api.2gis.com/public_transport/2.0?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale: "ru",
        enable_schedule: true,
        source: { point: { lat: start[1], lon: start[0] } },
        target: { point: { lat: finish[1], lon: finish[0] } },
        transport: ["bus", "tram", "trolleybus", "shuttle_bus", "pedestrian"],
        max_result_count: 3
      })
    });

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error('Ошибка сервера:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера при запросе к 2GIS' });
  }
});

app.listen(PORT, () => {
  console.log(`TS-бэкенд запущен на http://localhost:${PORT}`);
});