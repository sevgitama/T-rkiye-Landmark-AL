import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.post('/api/generate', async (req, res) => {
    try {
      const { location } = req.body;
      if (!location) {
        return res.status(400).json({ error: 'Location is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured. Please add it to your environment variables.' });
      }

      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Step 1: Identify the most famous landmark
      const textResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Identify the single most famous historical monument, tourist attraction, or natural park in "${location}", Turkey. Reply with ONLY the name of the place, nothing else. If the user provided a specific place instead of a city, just refine its name. Example for Bursa: Uludağ. Example for Selçuk: Meryem Ana Kilisesi.`,
      });
      const landmarkName = textResponse.text?.trim() || location;

      // Step 2: Generate an image of that landmark
      const imageResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: `A beautiful, high-quality photograph of ${landmarkName} located in ${location}, Turkey. Realistic, 8k resolution, highly detailed, professional photography, perfect lighting, scenic view.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
          }
        }
      });

      let base64Image = null;
      if (imageResponse.candidates?.[0]?.content?.parts) {
        for (const part of imageResponse.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = part.inlineData.data;
            break;
          }
        }
      }

      if (!base64Image) {
         return res.status(500).json({ error: 'Failed to generate image' });
      }

      res.json({
        landmark: landmarkName,
        image: `data:image/jpeg;base64,${base64Image}`
      });
    } catch (error: any) {
      console.error('Error generating image:', error);
      res.status(500).json({ error: error.message || 'An error occurred while generating the image' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
