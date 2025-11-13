import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { aiService } from "./ai-service";
import {
  insertMessageSchema,
  insertProcessLogSchema,
  insertAiConfigSchema,
  insertSessionLogSchema,
} from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Setup multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
});

// WebSocket clients tracking
const wsClients = new Set<WebSocket>();

// Broadcast function for WebSocket messages
function broadcastMessage(type: string, data: any) {
  const message = JSON.stringify({ type, data });
  wsClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Messages endpoints
  app.get("/api/messages", async (_req: Request, res: Response) => {
    try {
      const messages = await storage.getAllMessages();
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/messages", async (req: Request, res: Response) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(validatedData);

      // If it's a user message, process it with AI
      if (message.role === 'user') {
        // Log process start
        await storage.createProcessLog({
          processName: 'AI-обработка',
          status: 'running',
          severity: 'info',
          message: `Обработка запроса: ${message.content.substring(0, 50)}...`,
        });

        // Get active AI config or use default
        let config = await storage.getActiveAiConfig();
        if (!config) {
          config = await storage.createAiConfig({
            model: 'gemini',
            modelName: 'gemini-2.5-flash',
            temperature: 70,
            maxTokens: 2048,
            systemPrompt: 'Вы - экспертный AI-ассистент по программе OWASP ZAP. Помогайте пользователю с анализом безопасности, сканированием уязвимостей и автоматизацией тестирования.',
            ethicsLevel: 50,
            isActive: true,
          });
        }

        // Get recent message history
        const allMessages = await storage.getAllMessages();
        const recentMessages = allMessages.slice(-10); // Last 10 messages

        try {
          // Check if the model is available
          if (!aiService.isModelAvailable(config.model)) {
            const keyNames = {
              openai: 'OPENAI_API_KEY',
              anthropic: 'ANTHROPIC_API_KEY',
              gemini: 'GEMINI_API_KEY'
            };
            const keyName = keyNames[config.model as keyof typeof keyNames];
            
            throw new Error(
              `❌ AI модель ${config.model} недоступна.\n\n` +
              `Чтобы использовать эту модель:\n` +
              `1. Откройте панель Secrets (🔒 слева в меню Replit)\n` +
              `2. Добавьте новый секрет: ${keyName}\n` +
              `3. Перезапустите приложение\n\n` +
              `Получить ключ:\n` +
              `• Gemini: https://aistudio.google.com/apikey (бесплатно)\n` +
              `• OpenAI: https://platform.openai.com/api-keys\n` +
              `• Anthropic: https://console.anthropic.com/settings/keys`
            );
          }

          const response = await aiService.chat(
            recentMessages.map(m => ({ role: m.role, content: m.content })),
            config
          );

          // Save AI response
          const aiMessage = await storage.createMessage({
            role: 'assistant',
            content: response.content,
            configId: config.id,
          });

          // Log success
          await storage.createProcessLog({
            processName: 'AI-обработка',
            status: 'completed',
            severity: 'success',
            message: `✅ Ответ получен от ${response.model}`,
          });

          // Broadcast new messages via WebSocket
          broadcastMessage('new_message', aiMessage);

          res.json(message);
        } catch (error: any) {
          // Log error
          await storage.createProcessLog({
            processName: 'AI-обработка',
            status: 'error',
            severity: 'error',
            message: `❌ ${error.message.split('\n')[0]}`,
          });

          // Send error message as AI response with instructions
          const errorMessage = await storage.createMessage({
            role: 'assistant',
            content: error.message,
            configId: config.id,
          });

          // Broadcast error message
          broadcastMessage('new_message', errorMessage);

          res.json(message);
        }
      } else {
        res.json(message);
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/messages", async (_req: Request, res: Response) => {
    try {
      await storage.deleteAllMessages();
      await storage.createProcessLog({
        processName: 'Система',
        status: 'completed',
        severity: 'info',
        message: 'История сообщений очищена',
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Process logs endpoints
  app.get("/api/process-logs", async (_req: Request, res: Response) => {
    try {
      const logs = await storage.getAllProcessLogs();
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/process-logs", async (req: Request, res: Response) => {
    try {
      const validatedData = insertProcessLogSchema.parse(req.body);
      const log = await storage.createProcessLog(validatedData);
      broadcastMessage('new_log', log);
      res.json(log);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // AI Config endpoints
  app.get("/api/ai-config", async (_req: Request, res: Response) => {
    try {
      const config = await storage.getActiveAiConfig();
      res.json(config);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai-config", async (req: Request, res: Response) => {
    try {
      const validatedData = insertAiConfigSchema.parse(req.body);
      const config = await storage.createAiConfig(validatedData);
      await storage.createProcessLog({
        processName: 'Конфигурация',
        status: 'completed',
        severity: 'info',
        message: `Настройки AI модели ${config.model} обновлены`,
      });
      res.json(config);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // File upload endpoint
  app.post("/api/upload", upload.array('files', 10), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const uploadedFiles = [];
      for (const file of files) {
        const uploadedFile = await storage.createUploadedFile({
          filename: file.originalname,
          filepath: file.path,
          size: file.size,
        });
        uploadedFiles.push(uploadedFile);
      }

      await storage.createProcessLog({
        processName: 'Загрузка файлов',
        status: 'completed',
        severity: 'success',
        message: `Загружено файлов: ${files.length}`,
      });

      broadcastMessage('new_log', { type: 'file_upload', count: files.length });

      res.json(uploadedFiles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Session logs endpoint
  app.post("/api/save-session", async (req: Request, res: Response) => {
    try {
      const { sessionName } = req.body;
      const messages = await storage.getAllMessages();
      const logs = await storage.getAllProcessLogs();

      const sessionLog = await storage.createSessionLog({
        sessionName: sessionName || `Сессия ${new Date().toLocaleString('ru-RU')}`,
        data: {
          messages,
          logs,
          timestamp: new Date().toISOString(),
        },
      });

      await storage.createProcessLog({
        processName: 'Сохранение',
        status: 'completed',
        severity: 'success',
        message: `Сессия "${sessionLog.sessionName}" сохранена`,
      });

      res.json(sessionLog);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/sessions", async (_req: Request, res: Response) => {
    try {
      const sessions = await storage.getAllSessionLogs();
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // WebSocket setup for real-time updates
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    wsClients.add(ws);
    console.log('WebSocket клиент подключен. Всего клиентов:', wsClients.size);

    // Send initial connection log
    storage.createProcessLog({
      processName: 'WebSocket',
      status: 'completed',
      severity: 'info',
      message: 'Клиент подключен к real-time обновлениям',
    });

    ws.on('close', () => {
      wsClients.delete(ws);
      console.log('WebSocket клиент отключен. Осталось клиентов:', wsClients.size);
    });

    ws.on('error', (error) => {
      console.error('WebSocket ошибка:', error);
      wsClients.delete(ws);
    });
  });

  // Add initial system log
  await storage.createProcessLog({
    processName: 'Система',
    status: 'completed',
    severity: 'success',
    message: 'AI-ассистент ZAP инициализирован',
  });

  return httpServer;
}
