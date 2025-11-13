import express from "express";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();
const router = express.Router();

// ✅ Загружаем ключ из .env
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY не найден. Добавь его в .env");
}

// ⚙️ Создаём клиент Gemini
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY!);

// 💬 Маршрут для сообщений от пользователя
router.post("/messages", async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: "Нет текста запроса" });
    }

    // ⚡ Вызываем модель Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(content);
    const text = result.response.text();

    res.json({
      role: "assistant",
      content: text,
    });
  } catch (error: any) {
    console.error("❌ Ошибка при работе с Gemini:", error);
    res.status(500).json({
      message: "Ошибка AI: " + (er
