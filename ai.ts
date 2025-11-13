import express from "express";
import fetch from "node-fetch";

const router = express.Router();

router.post("/ai", async (req, res) => {
  try {
    const prompt = req.body.prompt;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error("❌ GEMINI_API_KEY отсутствует в .env");
      return res.status(500).json({ error: "Gemini API key not found" });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
        apiKey,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();

    res.json(data);
  } catch (err) {
    console.error("❌ Ошибка при запросе к Gemini:", err);
    res.status(500).json({ error: "Gemini API request failed" });
  }
});

// 👇 вот эта строка обязательна, чтобы экспортировать роутер!
export default router;
