import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client to avoid startup crashes if key is initially omitted
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured or holds placeholder value.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// 1. API Endpoint: Professional AI Description and Pricing Rationale Generator
app.post("/api/ai/suggest", async (req, res) => {
  try {
    const { type, location, bedrooms, bathrooms, area, customAttributes } = req.body;

    if (!type || !location) {
      res.status(400).json({ error: "Property type and location are required inputs." });
      return;
    }

    const ai = getGeminiClient();

    const textPrompt = `You are an elite, world-class luxury real estate copywriter and appraiser.
Draft an evocative listing description for this property:
- **Type**: ${type}
- **Location**: ${location}
- **Bedrooms**: ${bedrooms || "Not specified"}
- **Bathrooms**: ${bathrooms || "Not specified"}
- **Size**: ${area ? `${area} sq ft` : "Not specified"}
- **Client Highlights**: ${customAttributes || "None"}

Please perform the following instructions:
1. Compose a sophisticated, ultra-polished, 3-paragraph marketing description using upscale vocabulary like "sculptural", "artisanal", "bespoke", "pockets of light" that targets high-net-worth buyers.
2. Formulate an elegant, high-impact headline (e.g., 'The Obsidian Pavilion' or 'Sunset Solarium').
3. Estimate a reasonable market price (for buying in USD) or rental rate (if it states renting) based on luxury real estate conditions in ${location}. Ensure it is realistic yet reflects peak premium aesthetics.
4. Draft a brief 2-sentence market appraisal rationale supporting this price tag.

Return the result as a raw JSON object matching the defined schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: textPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: {
              type: Type.STRING,
              description: "A highly creative, premium headline or name for the property listing."
            },
            description: {
              type: Type.STRING,
              description: "A rich, evocative 3-paragraph property description emphasizing luxury architecture, materials, and luxury lifestyle."
            },
            suggestedPrice: {
              type: Type.INTEGER,
              description: "A justified luxury valuation in USD. e.g., 4250000 (buy) or 15000 (rent per month)."
            },
            rationale: {
              type: Type.STRING,
              description: "A short, two-sentence market justification for this recommended pricing point in this location."
            }
          },
          required: ["headline", "description", "suggestedPrice", "rationale"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No response returned from the Gemini AI model.");
    }

    const results = JSON.parse(jsonText.trim());
    res.json(results);
  } catch (error: any) {
    console.error("Gemini AI Integration Helper Error:", error);
    res.status(500).json({
      error: error.message || "An unexpected error occurred while communicating with the AI service.",
      isPlaceholder: true
    });
  }
});

// 2. Vite Integration for Dev/Production
async function mountViteMiddleware() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware registered for development mode.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving static production build from /dist directory.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Real Estate Agency Web Server active at http://0.0.0.0:${PORT}`);
  });
}

mountViteMiddleware().catch(err => {
  console.error("Failed to initialize server middleware:", err);
});
