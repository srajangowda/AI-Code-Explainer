import express from "express";
import "dotenv/config";
import { GoogleGenAI } from '@google/genai';
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Serve index.html on root GET
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// AI Explanation endpoint (for local dev)
app.post("/explain", async (req, res) => {
    const { code } = req.body;
    if (!code) {
        return res.status(400).json({ error: "Code is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
    }

    const prompt = `Think that I am a Beginner and explain the following code in Simple Steps :${code}`;

    try {
        const geminiai = new GoogleGenAI({ apiKey });
        const response = await geminiai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        let explanation = response.text || "No explanation generated.";
        explanation = explanation
            .replace(/###/g, "")
            .replace(/\*\*/g, "")
            .replace(/```/g, "");

        res.json({ explanation });
    } catch (error) {
        console.error("Gemini API Error:", error);
        res.status(500).json({ error: "Failed to generate explanation: " + error.message });
    }
});

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

export default app;