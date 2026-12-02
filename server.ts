import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'PEGA_TU_CLAVE') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Modelo configurable: GEMINI_MODEL en .env. Si el modelo principal no existe
// para tu clave, se prueba el de respaldo.
const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.8-flash';

async function generateWithFallback(
  ai: GoogleGenAI,
  request: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>,
) {
  try {
    return await ai.models.generateContent({ ...request, model: PRIMARY_MODEL });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    const notFound = /not.?found|404|not supported|unknown model/i.test(msg);
    if (!notFound || FALLBACK_MODEL === PRIMARY_MODEL) throw error;
    console.warn(`Modelo ${PRIMARY_MODEL} no disponible; usando ${FALLBACK_MODEL}.`);
    return await ai.models.generateContent({ ...request, model: FALLBACK_MODEL });
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/nutrition/analyze', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Falta la clave de Gemini: pégala en el archivo .env (GEMINI_API_KEY) y reinicia la app.',
        });
        return;
      }

      const { imageBase64, mimeType, mealContext } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        mealContext?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Debes proporcionar una imagen válida para analizar.' });
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
      const safeMimeType =
        typeof mimeType === 'string' && mimeType.startsWith('image/')
          ? mimeType
          : 'image/jpeg';

      const prompt = [
        'Eres un nutricionista deportivo cercano y claro especializado en calistenia y alimentación saludable para adultos, jóvenes y niños.',
        'Analiza la comida de la imagen y estima de forma realista sus calorías, proteínas, carbohidratos, grasas y puntuación nutritiva.',
        mealContext ? `Contexto: ${mealContext}` : '',
        'Responde en español muy sencillo y fácil de entender para cualquier persona (evita siglas médicas o jerga académica complicada).',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await generateWithFallback(ai, {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMimeType,
                data: cleanBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dishName: {
                type: Type.STRING,
                description: 'Nombre descriptivo del plato en español.',
              },
              proteinGrams: {
                type: Type.NUMBER,
                description: 'Gramos estimados de proteína total.',
              },
              carbsGrams: {
                type: Type.NUMBER,
                description: 'Gramos estimados de carbohidratos.',
              },
              fatsGrams: {
                type: Type.NUMBER,
                description: 'Gramos estimados de grasas.',
              },
              calories: {
                type: Type.NUMBER,
                description: 'Calorías totales estimadas (kcal).',
              },
              leucineThresholdMet: {
                type: Type.BOOLEAN,
                description: 'Verdadero si la comida aporta ~25g+ de proteína de alto valor biológico para activar mTOR.',
              },
              synthesisScore: {
                type: Type.INTEGER,
                description: 'Puntuación de 1 a 100 de eficiencia para síntesis proteica post-entrenamiento.',
              },
              rankingPoints: {
                type: Type.INTEGER,
                description: 'Puntos de sintonía nutricional otorgados entre 8 y 25.',
              },
              insight: {
                type: Type.STRING,
                description: 'Breve recomendación fisiológica en español (máximo 2 frases).',
              },
            },
            required: [
              'dishName',
              'proteinGrams',
              'carbsGrams',
              'fatsGrams',
              'calories',
              'leucineThresholdMet',
              'synthesisScore',
              'rankingPoints',
              'insight',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error al analizar la imagen nutricional.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/coach/chat', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Falta la clave de Gemini: pégala en el archivo .env (GEMINI_API_KEY) y reinicia la app.',
        });
        return;
      }

      const { message, history } = req.body as {
        message?: string;
        history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      };

      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Escribe una consulta para el Coach IA.' });
        return;
      }

      const systemInstruction = [
        'Eres el Coach IA de Easycalistenia, un entrenador cercano, paciente y experto en calistenia, movimiento seguro, descanso y alimentación saludable (apto para adultos, jóvenes y niños).',
        'Conoces los 5 patrones matriz y sus versiones más fáciles (regresiones) y avanzadas (progresiones):',
        '1. Empuje: Flexión Inclinada -> Flexión Estricta -> Flexión Diamante -> Flexión Pseudo-Planche -> Tuck Planche Push-Up.',
        '2. Tirón: Colgarse (Dead Hang) -> Activar hombros (Scapular Pull) -> Dominada bajando lento (5s) -> Dominada Estricta / con Banda -> Muscle-Up.',
        '3. Sentadilla: Sentadilla Profunda Asistida -> Sentadilla Lenta -> Búlgara -> Sentadilla Shrimp -> Pistol Squat.',
        '4. Fondo: Soporte en Paralelas -> Fondo bajando lento (4s) -> Fondo Estricto 90° -> Fondo Profundo -> Fondo en Anillas.',
        '5. Core/Abdomen: Hollow Body encogido -> Hollow Body completo -> L-Sit en Paralelas -> Dragon Flag bajando lento -> Front Lever encogido.',
        'Reglas de respuesta:',
        '- Usa un español muy sencillo, cotidiano y fácil de entender para una persona común o un niño. Si mencionas algún término técnico (como HRV, RIR, protracción o tempo), explícalo enseguida con palabras simples.',
        '- Si te preguntan por dolor articular o cansancio, recomienda elegir una versión más suave (regresión), bajar lento con control y guardar 2 o 3 repeticiones de energía antes de agotarse.',
        '- Si te preguntan por alimentación, da consejos prácticos de comida real (proteína para fortalecer músculos, carbohidratos para energía, grasas buenas e hidratación) sin dietas extremas.',
        '- Sé breve, claro y motivador (máximo 2-3 párrafos cortos o viñetas claras).',
      ].join('\n');

      const transcript = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'Atleta' : 'Coach'}: ${m.text}`)
            .join('\n')
        : '';

      const contents = transcript
        ? `Historial reciente:\n${transcript}\n\nNueva consulta del atleta: ${message.trim()}`
        : message.trim();

      const { ThinkingLevel } = await import('@google/genai');
      const response = await generateWithFallback(ai, {
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        throw new Error('El Coach IA no devolvió respuesta.');
      }

      res.json({ reply });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error al consultar al Coach IA.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Easycalistenia server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
