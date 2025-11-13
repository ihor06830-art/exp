import {
  type AiConfig,
  type InsertAiConfig,
  type Message,
  type InsertMessage,
  type ProcessLog,
  type InsertProcessLog,
  type SessionLog,
  type InsertSessionLog,
  type UploadedFile,
  type InsertUploadedFile,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // AI Config
  getAiConfig(id: string): Promise<AiConfig | undefined>;
  getActiveAiConfig(): Promise<AiConfig | undefined>;
  createAiConfig(config: InsertAiConfig): Promise<AiConfig>;
  updateAiConfig(id: string, config: Partial<AiConfig>): Promise<AiConfig | undefined>;
  
  // Messages
  getMessage(id: string): Promise<Message | undefined>;
  getAllMessages(): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  deleteAllMessages(): Promise<void>;
  
  // Process Logs
  getProcessLog(id: string): Promise<ProcessLog | undefined>;
  getAllProcessLogs(): Promise<ProcessLog[]>;
  createProcessLog(log: InsertProcessLog): Promise<ProcessLog>;
  deleteOldProcessLogs(): Promise<void>;
  
  // Session Logs
  getSessionLog(id: string): Promise<SessionLog | undefined>;
  getAllSessionLogs(): Promise<SessionLog[]>;
  createSessionLog(log: InsertSessionLog): Promise<SessionLog>;
  
  // Uploaded Files
  getUploadedFile(id: string): Promise<UploadedFile | undefined>;
  getAllUploadedFiles(): Promise<UploadedFile[]>;
  createUploadedFile(file: InsertUploadedFile): Promise<UploadedFile>;
}

export class MemStorage implements IStorage {
  private aiConfigs: Map<string, AiConfig>;
  private messages: Map<string, Message>;
  private processLogs: Map<string, ProcessLog>;
  private sessionLogs: Map<string, SessionLog>;
  private uploadedFiles: Map<string, UploadedFile>;

  constructor() {
    this.aiConfigs = new Map();
    this.messages = new Map();
    this.processLogs = new Map();
    this.sessionLogs = new Map();
    this.uploadedFiles = new Map();
  }

  // AI Config
  async getAiConfig(id: string): Promise<AiConfig | undefined> {
    return this.aiConfigs.get(id);
  }

  async getActiveAiConfig(): Promise<AiConfig | undefined> {
    return Array.from(this.aiConfigs.values()).find(config => config.isActive);
  }

  async createAiConfig(insertConfig: InsertAiConfig): Promise<AiConfig> {
    const id = randomUUID();
    const config: AiConfig = { ...insertConfig, id };
    this.aiConfigs.set(id, config);
    return config;
  }

  async updateAiConfig(id: string, updates: Partial<AiConfig>): Promise<AiConfig | undefined> {
    const config = this.aiConfigs.get(id);
    if (!config) return undefined;
    
    const updated = { ...config, ...updates };
    this.aiConfigs.set(id, updated);
    return updated;
  }

  // Messages
  async getMessage(id: string): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async getAllMessages(): Promise<Message[]> {
    return Array.from(this.messages.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      timestamp: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async deleteAllMessages(): Promise<void> {
    this.messages.clear();
  }

  // Process Logs
  async getProcessLog(id: string): Promise<ProcessLog | undefined> {
    return this.processLogs.get(id);
  }

  async getAllProcessLogs(): Promise<ProcessLog[]> {
    return Array.from(this.processLogs.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ).slice(0, 100); // Keep only last 100 logs
  }

  async createProcessLog(insertLog: InsertProcessLog): Promise<ProcessLog> {
    const id = randomUUID();
    const log: ProcessLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
    };
    this.processLogs.set(id, log);
    return log;
  }

  async deleteOldProcessLogs(): Promise<void> {
    const logs = Array.from(this.processLogs.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    
    if (logs.length > 100) {
      const toDelete = logs.slice(100);
      toDelete.forEach(log => this.processLogs.delete(log.id));
    }
  }

  // Session Logs
  async getSessionLog(id: string): Promise<SessionLog | undefined> {
    return this.sessionLogs.get(id);
  }

  async getAllSessionLogs(): Promise<SessionLog[]> {
    return Array.from(this.sessionLogs.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createSessionLog(insertLog: InsertSessionLog): Promise<SessionLog> {
    const id = randomUUID();
    const log: SessionLog = {
      ...insertLog,
      id,
      createdAt: new Date(),
    };
    this.sessionLogs.set(id, log);
    return log;
  }

  // Uploaded Files
  async getUploadedFile(id: string): Promise<UploadedFile | undefined> {
    return this.uploadedFiles.get(id);
  }

  async getAllUploadedFiles(): Promise<UploadedFile[]> {
    return Array.from(this.uploadedFiles.values()).sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async createUploadedFile(insertFile: InsertUploadedFile): Promise<UploadedFile> {
    const id = randomUUID();
    const file: UploadedFile = {
      ...insertFile,
      id,
      uploadedAt: new Date(),
    };
    this.uploadedFiles.set(id, file);
    return file;
  }
}

export const storage = new MemStorage();
