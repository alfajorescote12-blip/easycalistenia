import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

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

// Modelos de IA, en orden de preferencia. Se pueden cambiar en .env:
//   GEMINI_MODEL="..."              (principal)
//   GEMINI_FALLBACK_MODELS="a,b,c"  (respaldos, separados por coma)
// Si un modelo no existe para la clave, está saturado o sin cuota, se prueba el siguiente.
const MODEL_CHAIN = [
  process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
  ...(process.env.GEMINI_FALLBACK_MODELS || 'gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.8-flash')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean),
].filter((m, i, all) => all.indexOf(m) === i);

const RETRYABLE =
  /not.?found|404|not supported|unknown model|503|UNAVAILABLE|high demand|overloaded|429|RESOURCE_EXHAUSTED|timed? ?out|deadline/i;

const PER_MODEL_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 30000;

async function generateWithFallback(
  ai: GoogleGenAI,
  request: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>,
) {
  let lastError: unknown;
  for (const model of MODEL_CHAIN) {
    try {
      return await Promise.race([
        ai.models.generateContent({ ...request, model }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`timeout: ${model} tardó más de ${PER_MODEL_TIMEOUT_MS / 1000}s`)), PER_MODEL_TIMEOUT_MS),
        ),
      ]);
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      if (!RETRYABLE.test(msg)) throw error;
      console.warn(`Modelo ${model} no disponible (${msg.slice(0, 80)}); probando el siguiente.`);
    }
  }
  throw new Error(
    'La IA de Google está saturada en este momento. Intenta de nuevo en unos minutos.' +
      (lastError instanceof Error ? ` (${lastError.message.slice(0, 120)})` : ''),
  );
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
