import { GoogleGenAI } from '@google/genai';

export default async function handler(req, res) {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { code } = req.body || {};
    if (!code) {
        return res.status(400).json({ error: 'Code is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ 
            error: 'GEMINI_API_KEY environment variable is not configured in Vercel Project Settings.' 
        });
    }

    try {
        const geminiai = new GoogleGenAI({ apiKey });
        const prompt = `Think that I am a Beginner and explain the following code in Simple Steps :${code}`;
        
        const response = await geminiai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        let explanation = response.text || "No explanation generated.";
        explanation = explanation
            .replace(/###/g, "")
            .replace(/\*\*/g, "")
            .replace(/```/g, "");

        return res.status(200).json({ explanation });
    } catch (error) {
        console.error("Gemini API Error:", error);
        return res.status(500).json({ 
            error: "Failed to generate explanation: " + error.message 
        });
    }
}
