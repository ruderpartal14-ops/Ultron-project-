const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    name: "ULTRON",
    status: "ONLINE",
    message: "ULTRON backend is ready."
  });
});

app.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please send a message."
      });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-12).filter(m =>
          m &&
          ["user", "assistant"].includes(m.role) &&
          typeof m.content === "string"
        )
      : [];

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: "You are ULTRON, a helpful personal AI assistant. Speak naturally in Hindi or English. Remember the conversation context provided. Be honest and helpful."
            },
            ...safeHistory,
            { role: "user", content: message }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: data.error?.message || "AI service error"
      });
    }

    res.json({
      success: true,
      reply: data.choices?.[0]?.message?.content || "No response received."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "ULTRON server error."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`ULTRON running on port ${PORT}`);
});
