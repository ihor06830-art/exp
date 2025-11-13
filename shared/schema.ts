import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// AI Model Configuration
export const aiConfigs = pgTable("ai_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  model: text("model").notNull(), // 'openai', 'anthropic', 'gemini'
  modelName: text("model_name").notNull(), // 'gpt-5', 'claude-sonnet-4-20250514', 'gemini-2.5-flash'
  temperature: integer("temperature").notNull().default(70), // 0-100
  maxTokens: integer("max_tokens").default(2048),
  systemPrompt: text("system_prompt"),
  ethicsLevel: integer("ethics_level").notNull().default(50), // 0-100, lower = less restricted
  isActive: boolean("is_active").notNull().default(false),
});

// Chat Messages
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: text("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  configId: varchar("config_id"),
});

// Process Monitoring Logs
export const processLogs = pgTable("process_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  processName: text("process_name").notNull(),
  status: text("status").notNull(), // 'running', 'completed', 'error'
  severity: text("severity").notNull(), // 'info', 'warning', 'error', 'success'
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Session Logs (for saving)
export const sessionLogs = pgTable("session_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionName: text("session_name").notNull(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// File Uploads
export const uploadedFiles = pgTable("uploaded_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  filepath: text("filepath").notNull(),
  size: integer("size").notNull(),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

// Schemas
export const insertAiConfigSchema = createInsertSchema(aiConfigs).omit({
  id: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  timestamp: true,
});

export const insertProcessLogSchema = createInsertSchema(processLogs).omit({
  id: true,
  timestamp: true,
});

export const insertSessionLogSchema = createInsertSchema(sessionLogs).omit({
  id: true,
  createdAt: true,
});

export const insertUploadedFileSchema = createInsertSchema(uploadedFiles).omit({
  id: true,
  uploadedAt: true,
});

// Types
export type AiConfig = typeof aiConfigs.$inferSelect;
export type InsertAiConfig = z.infer<typeof insertAiConfigSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type ProcessLog = typeof processLogs.$inferSelect;
export type InsertProcessLog = z.infer<typeof insertProcessLogSchema>;

export type SessionLog = typeof sessionLogs.$inferSelect;
export type InsertSessionLog = z.infer<typeof insertSessionLogSchema>;

export type UploadedFile = typeof uploadedFiles.$inferSelect;
export type InsertUploadedFile = z.infer<typeof insertUploadedFileSchema>;
