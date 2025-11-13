// Загружаем .env переменные
import dotenv from "dotenv";
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

// Подключаем AI-маршрут
import aiRouter from "./ai.js"; // если используешь tsx/ts-node, можно "./ai.ts"

const app = express();

// Проверка API-ключа
console.log("✅ Loaded GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "yes" : "no");

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Настройка парсинга тела запроса
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: false }));

// Подключаем AI API
app.use("/api", aiRouter);

// Логирование API-запросов
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  // Глобальный обработчик ошибок
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // В dev-режиме подключаем Vite для hot reload
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Настройка порта и хоста
  const port = parseInt(process.env.PORT || "5000", 10);
  const host = process.env.HOST || "localhost";

  // Запуск сервера
  server.listen({ port, host }, () => {
    log(`✅ Server running on http://${host}:${port}`);
  });
})();
