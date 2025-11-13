// server/index.ts
import dotenv from "dotenv";
import express3 from "express";

// server/routes.ts
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  aiConfigs;
  messages;
  processLogs;
  sessionLogs;
  uploadedFiles;
  constructor() {
    this.aiConfigs = /* @__PURE__ */ new Map();
    this.messages = /* @__PURE__ */ new Map();
    this.processLogs = /* @__PURE__ */ new Map();
    this.sessionLogs = /* @__PURE__ */ new Map();
    this.uploadedFiles = /* @__PURE__ */ new Map();
  }
  // AI Config
  async getAiConfig(id) {
    return this.aiConfigs.get(id);
  }
  async getActiveAiConfig() {
    return Array.from(this.aiConfigs.values()).find((config) => config.isActive);
  }
  async createAiConfig(insertConfig) {
    const id = randomUUID();
    const config = { ...insertConfig, id };
    this.aiConfigs.set(id, config);
    return config;
  }
  async updateAiConfig(id, updates) {
    const config = this.aiConfigs.get(id);
    if (!config) return void 0;
    const updated = { ...config, ...updates };
    this.aiConfigs.set(id, updated);
    return updated;
  }
  // Messages
  async getMessage(id) {
    return this.messages.get(id);
  }
  async getAllMessages() {
    return Array.from(this.messages.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }
  async createMessage(insertMessage) {
    const id = randomUUID();
    const message = {
      ...insertMessage,
      id,
      timestamp: /* @__PURE__ */ new Date()
    };
    this.messages.set(id, message);
    return message;
  }
  async deleteAllMessages() {
    this.messages.clear();
  }
  // Process Logs
  async getProcessLog(id) {
    return this.processLogs.get(id);
  }
  async getAllProcessLogs() {
    return Array.from(this.processLogs.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ).slice(0, 100);
  }
  async createProcessLog(insertLog) {
    const id = randomUUID();
    const log2 = {
      ...insertLog,
      id,
      timestamp: /* @__PURE__ */ new Date()
    };
    this.processLogs.set(id, log2);
    return log2;
  }
  async deleteOldProcessLogs() {
    const logs = Array.from(this.processLogs.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    if (logs.length > 100) {
      const toDelete = logs.slice(100);
      toDelete.forEach((log2) => this.processLogs.delete(log2.id));
    }
  }
  // Session Logs
  async getSessionLog(id) {
    return this.sessionLogs.get(id);
  }
  async getAllSessionLogs() {
    return Array.from(this.sessionLogs.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  async createSessionLog(insertLog) {
    const id = randomUUID();
    const log2 = {
      ...insertLog,
      id,
      createdAt: /* @__PURE__ */ new Date()
    };
    this.sessionLogs.set(id, log2);
    return log2;
  }
  // Uploaded Files
  async getUploadedFile(id) {
    return this.uploadedFiles.get(id);
  }
  async getAllUploadedFiles() {
    return Array.from(this.uploadedFiles.values()).sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }
  async createUploadedFile(insertFile) {
    const id = randomUUID();
    const file = {
      ...insertFile,
      id,
      uploadedAt: /* @__PURE__ */ new Date()
    };
    this.uploadedFiles.set(id, file);
    return file;
  }
};
var storage = new MemStorage();

// server/ai-service.ts
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";
var AIService = class {
  openai = null;
  anthropic = null;
  gemini = null;
  constructor() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    }
    if (process.env.GEMINI_API_KEY) {
      this.gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }
  async chat(messages2, config) {
    const systemPrompt = config.systemPrompt || "\u0412\u044B - \u043F\u043E\u043B\u0435\u0437\u043D\u044B\u0439 AI-\u0430\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442.";
    switch (config.model) {
      case "openai":
        return await this.chatOpenAI(messages2, config, systemPrompt);
      case "anthropic":
        return await this.chatAnthropic(messages2, config, systemPrompt);
      case "gemini":
        return await this.chatGemini(messages2, config, systemPrompt);
      default:
        throw new Error(`\u041D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u0430\u044F \u043C\u043E\u0434\u0435\u043B\u044C: ${config.model}`);
    }
  }
  async chatOpenAI(messages2, config, systemPrompt) {
    if (!this.openai) {
      throw new Error("OpenAI API \u043A\u043B\u044E\u0447 \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D");
    }
    const formattedMessages = [
      { role: "system", content: systemPrompt },
      ...messages2.map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.content
      }))
    ];
    const response = await this.openai.chat.completions.create({
      model: config.modelName || "gpt-5",
      messages: formattedMessages,
      max_completion_tokens: config.maxTokens || 2048
    });
    return {
      content: response.choices[0].message.content || "",
      model: "OpenAI GPT-5"
    };
  }
  async chatAnthropic(messages2, config, systemPrompt) {
    if (!this.anthropic) {
      throw new Error("Anthropic API \u043A\u043B\u044E\u0447 \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D");
    }
    const formattedMessages = messages2.map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.content
    }));
    const response = await this.anthropic.messages.create({
      model: config.modelName || "claude-sonnet-4-20250514",
      system: systemPrompt,
      max_tokens: config.maxTokens || 2048,
      messages: formattedMessages
    });
    const content = response.content[0];
    return {
      content: content.type === "text" ? content.text : "",
      model: "Anthropic Claude Sonnet 4"
    };
  }
  async chatGemini(messages2, config, systemPrompt) {
    if (!this.gemini) {
      throw new Error("Gemini API \u043A\u043B\u044E\u0447 \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D");
    }
    const conversationHistory = messages2.map(
      (m) => `${m.role === "user" ? "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C" : "\u0410\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442"}: ${m.content}`
    ).join("\n\n");
    const fullPrompt = `${systemPrompt}

${conversationHistory}

\u0410\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442:`;
    const response = await this.gemini.models.generateContent({
      model: config.modelName || "gemini-2.5-flash",
      contents: fullPrompt
    });
    return {
      content: response.text || "",
      model: "Google Gemini 2.5 Flash"
    };
  }
  isModelAvailable(model) {
    switch (model) {
      case "openai":
        return this.openai !== null;
      case "anthropic":
        return this.anthropic !== null;
      case "gemini":
        return this.gemini !== null;
      default:
        return false;
    }
  }
  getAvailableModels() {
    const available = [];
    if (this.openai) available.push("openai");
    if (this.anthropic) available.push("anthropic");
    if (this.gemini) available.push("gemini");
    return available;
  }
};
var aiService = new AIService();

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var aiConfigs = pgTable("ai_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  model: text("model").notNull(),
  // 'openai', 'anthropic', 'gemini'
  modelName: text("model_name").notNull(),
  // 'gpt-5', 'claude-sonnet-4-20250514', 'gemini-2.5-flash'
  temperature: integer("temperature").notNull().default(70),
  // 0-100
  maxTokens: integer("max_tokens").default(2048),
  systemPrompt: text("system_prompt"),
  ethicsLevel: integer("ethics_level").notNull().default(50),
  // 0-100, lower = less restricted
  isActive: boolean("is_active").notNull().default(false)
});
var messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: text("role").notNull(),
  // 'user' or 'assistant'
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  configId: varchar("config_id")
});
var processLogs = pgTable("process_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  processName: text("process_name").notNull(),
  status: text("status").notNull(),
  // 'running', 'completed', 'error'
  severity: text("severity").notNull(),
  // 'info', 'warning', 'error', 'success'
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow()
});
var sessionLogs = pgTable("session_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionName: text("session_name").notNull(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var uploadedFiles = pgTable("uploaded_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  filepath: text("filepath").notNull(),
  size: integer("size").notNull(),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow()
});
var insertAiConfigSchema = createInsertSchema(aiConfigs).omit({
  id: true
});
var insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  timestamp: true
});
var insertProcessLogSchema = createInsertSchema(processLogs).omit({
  id: true,
  timestamp: true
});
var insertSessionLogSchema = createInsertSchema(sessionLogs).omit({
  id: true,
  createdAt: true
});
var insertUploadedFileSchema = createInsertSchema(uploadedFiles).omit({
  id: true,
  uploadedAt: true
});

// server/routes.ts
import multer from "multer";
import path from "path";
import fs from "fs";
var uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
var upload = multer({
  dest: uploadDir,
  limits: { fileSize: 50 * 1024 * 1024 }
  // 50MB limit
});
var wsClients = /* @__PURE__ */ new Set();
function broadcastMessage(type, data) {
  const message = JSON.stringify({ type, data });
  wsClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}
async function registerRoutes(app2) {
  app2.get("/api/messages", async (_req, res) => {
    try {
      const messages2 = await storage.getAllMessages();
      res.json(messages2);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/messages", async (req, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(validatedData);
      if (message.role === "user") {
        await storage.createProcessLog({
          processName: "AI-\u043E\u0431\u0440\u0430\u0431\u043E\u0442\u043A\u0430",
          status: "running",
          severity: "info",
          message: `\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u043A\u0430 \u0437\u0430\u043F\u0440\u043E\u0441\u0430: ${message.content.substring(0, 50)}...`
        });
        let config = await storage.getActiveAiConfig();
        if (!config) {
          config = await storage.createAiConfig({
            model: "gemini",
            modelName: "gemini-2.5-flash",
            temperature: 70,
            maxTokens: 2048,
            systemPrompt: "\u0412\u044B - \u044D\u043A\u0441\u043F\u0435\u0440\u0442\u043D\u044B\u0439 AI-\u0430\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442 \u043F\u043E \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u0435 OWASP ZAP. \u041F\u043E\u043C\u043E\u0433\u0430\u0439\u0442\u0435 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044E \u0441 \u0430\u043D\u0430\u043B\u0438\u0437\u043E\u043C \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438, \u0441\u043A\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435\u043C \u0443\u044F\u0437\u0432\u0438\u043C\u043E\u0441\u0442\u0435\u0439 \u0438 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0437\u0430\u0446\u0438\u0435\u0439 \u0442\u0435\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F.",
            ethicsLevel: 50,
            isActive: true
          });
        }
        const allMessages = await storage.getAllMessages();
        const recentMessages = allMessages.slice(-10);
        try {
          if (!aiService.isModelAvailable(config.model)) {
            const keyNames = {
              openai: "OPENAI_API_KEY",
              anthropic: "ANTHROPIC_API_KEY",
              gemini: "GEMINI_API_KEY"
            };
            const keyName = keyNames[config.model];
            throw new Error(
              `\u274C AI \u043C\u043E\u0434\u0435\u043B\u044C ${config.model} \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430.

\u0427\u0442\u043E\u0431\u044B \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u044D\u0442\u0443 \u043C\u043E\u0434\u0435\u043B\u044C:
1. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043F\u0430\u043D\u0435\u043B\u044C Secrets (\u{1F512} \u0441\u043B\u0435\u0432\u0430 \u0432 \u043C\u0435\u043D\u044E Replit)
2. \u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u0441\u0435\u043A\u0440\u0435\u0442: ${keyName}
3. \u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435

\u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u043A\u043B\u044E\u0447:
\u2022 Gemini: https://aistudio.google.com/apikey (\u0431\u0435\u0441\u043F\u043B\u0430\u0442\u043D\u043E)
\u2022 OpenAI: https://platform.openai.com/api-keys
\u2022 Anthropic: https://console.anthropic.com/settings/keys`
            );
          }
          const response = await aiService.chat(
            recentMessages.map((m) => ({ role: m.role, content: m.content })),
            config
          );
          const aiMessage = await storage.createMessage({
            role: "assistant",
            content: response.content,
            configId: config.id
          });
          await storage.createProcessLog({
            processName: "AI-\u043E\u0431\u0440\u0430\u0431\u043E\u0442\u043A\u0430",
            status: "completed",
            severity: "success",
            message: `\u2705 \u041E\u0442\u0432\u0435\u0442 \u043F\u043E\u043B\u0443\u0447\u0435\u043D \u043E\u0442 ${response.model}`
          });
          broadcastMessage("new_message", aiMessage);
          res.json(message);
        } catch (error) {
          await storage.createProcessLog({
            processName: "AI-\u043E\u0431\u0440\u0430\u0431\u043E\u0442\u043A\u0430",
            status: "error",
            severity: "error",
            message: `\u274C ${error.message.split("\n")[0]}`
          });
          const errorMessage = await storage.createMessage({
            role: "assistant",
            content: error.message,
            configId: config.id
          });
          broadcastMessage("new_message", errorMessage);
          res.json(message);
        }
      } else {
        res.json(message);
      }
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.delete("/api/messages", async (_req, res) => {
    try {
      await storage.deleteAllMessages();
      await storage.createProcessLog({
        processName: "\u0421\u0438\u0441\u0442\u0435\u043C\u0430",
        status: "completed",
        severity: "info",
        message: "\u0418\u0441\u0442\u043E\u0440\u0438\u044F \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 \u043E\u0447\u0438\u0449\u0435\u043D\u0430"
      });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/process-logs", async (_req, res) => {
    try {
      const logs = await storage.getAllProcessLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/process-logs", async (req, res) => {
    try {
      const validatedData = insertProcessLogSchema.parse(req.body);
      const log2 = await storage.createProcessLog(validatedData);
      broadcastMessage("new_log", log2);
      res.json(log2);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.get("/api/ai-config", async (_req, res) => {
    try {
      const config = await storage.getActiveAiConfig();
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/ai-config", async (req, res) => {
    try {
      const validatedData = insertAiConfigSchema.parse(req.body);
      const config = await storage.createAiConfig(validatedData);
      await storage.createProcessLog({
        processName: "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F",
        status: "completed",
        severity: "info",
        message: `\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 AI \u043C\u043E\u0434\u0435\u043B\u0438 ${config.model} \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u044B`
      });
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
  app2.post("/api/upload", upload.array("files", 10), async (req, res) => {
    try {
      const files = req.files;
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }
      const uploadedFiles2 = [];
      for (const file of files) {
        const uploadedFile = await storage.createUploadedFile({
          filename: file.originalname,
          filepath: file.path,
          size: file.size
        });
        uploadedFiles2.push(uploadedFile);
      }
      await storage.createProcessLog({
        processName: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0444\u0430\u0439\u043B\u043E\u0432",
        status: "completed",
        severity: "success",
        message: `\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E \u0444\u0430\u0439\u043B\u043E\u0432: ${files.length}`
      });
      broadcastMessage("new_log", { type: "file_upload", count: files.length });
      res.json(uploadedFiles2);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/save-session", async (req, res) => {
    try {
      const { sessionName } = req.body;
      const messages2 = await storage.getAllMessages();
      const logs = await storage.getAllProcessLogs();
      const sessionLog = await storage.createSessionLog({
        sessionName: sessionName || `\u0421\u0435\u0441\u0441\u0438\u044F ${(/* @__PURE__ */ new Date()).toLocaleString("ru-RU")}`,
        data: {
          messages: messages2,
          logs,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        }
      });
      await storage.createProcessLog({
        processName: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435",
        status: "completed",
        severity: "success",
        message: `\u0421\u0435\u0441\u0441\u0438\u044F "${sessionLog.sessionName}" \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0430`
      });
      res.json(sessionLog);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app2.get("/api/sessions", async (_req, res) => {
    try {
      const sessions = await storage.getAllSessionLogs();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  const httpServer = createServer(app2);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  wss.on("connection", (ws) => {
    wsClients.add(ws);
    console.log("WebSocket \u043A\u043B\u0438\u0435\u043D\u0442 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D. \u0412\u0441\u0435\u0433\u043E \u043A\u043B\u0438\u0435\u043D\u0442\u043E\u0432:", wsClients.size);
    storage.createProcessLog({
      processName: "WebSocket",
      status: "completed",
      severity: "info",
      message: "\u041A\u043B\u0438\u0435\u043D\u0442 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D \u043A real-time \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F\u043C"
    });
    ws.on("close", () => {
      wsClients.delete(ws);
      console.log("WebSocket \u043A\u043B\u0438\u0435\u043D\u0442 \u043E\u0442\u043A\u043B\u044E\u0447\u0435\u043D. \u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C \u043A\u043B\u0438\u0435\u043D\u0442\u043E\u0432:", wsClients.size);
    });
    ws.on("error", (error) => {
      console.error("WebSocket \u043E\u0448\u0438\u0431\u043A\u0430:", error);
      wsClients.delete(ws);
    });
  });
  await storage.createProcessLog({
    processName: "\u0421\u0438\u0441\u0442\u0435\u043C\u0430",
    status: "completed",
    severity: "success",
    message: "AI-\u0430\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442 ZAP \u0438\u043D\u0438\u0446\u0438\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D"
  });
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs2 from "fs";
import path3 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path2 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path2.resolve(import.meta.dirname, "client", "src"),
      "@shared": path2.resolve(import.meta.dirname, "shared"),
      "@assets": path2.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path2.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path2.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path3.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs2.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path3.resolve(import.meta.dirname, "public");
  if (!fs2.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}

// server/ai.ts
import express2 from "express";
import fetch from "node-fetch";
var router = express2.Router();
router.post("/ai", async (req, res) => {
  try {
    const prompt = req.body.prompt;
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("\u274C GEMINI_API_KEY \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0432 .env");
      return res.status(500).json({ error: "Gemini API key not found" });
    }
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("\u274C \u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u0440\u0438 \u0437\u0430\u043F\u0440\u043E\u0441\u0435 \u043A Gemini:", err);
    res.status(500).json({ error: "Gemini API request failed" });
  }
});
var ai_default = router;

// server/index.ts
dotenv.config();
var app = express3();
console.log("\u2705 Loaded GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "yes" : "no");
app.use(
  express3.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    }
  })
);
app.use(express3.urlencoded({ extended: false }));
app.use("/api", ai_default);
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  const host = process.env.HOST || "localhost";
  server.listen({ port, host }, () => {
    log(`\u2705 Server running on http://${host}:${port}`);
  });
})();
