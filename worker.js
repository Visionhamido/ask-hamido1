const SOURCE = 'https://github.com/Visionhamido/ask-hamido1/releases/download/v1.0.0/syria.pmtiles';

const ALLOWED_ORIGINS = [
  'https://ask-hamido1.visionhamido.workers.dev',
  'https://visionhamido.github.io',
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = ALLOWED_ORIGINS.includes(origin);

    const cors = {
      'Access-Control-Allow-Origin': allowed ? origin : ALLOWED_ORIGINS[0],
      'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Range, If-Match, If-None-Match, If-Modified-Since',
      'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges, ETag',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname === '/ai-chat') {
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      if (!env.GEMINI_API_KEY) {
        return new Response(JSON.stringify({ error: 'GEMINI_API_KEY غير مضاف في إعدادات الـ Worker.' }), {
          status: 500,
          headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      try {
        const body = await request.json();
        const {
          prompt = '',
          history = [],
          imageBase64 = null,
          mimeType = 'image/jpeg',
          systemInstruction = 'أنت مساعد ذكاء اصطناعي ذكي وودود ضمن منصة «اسأل حاميدو». أجب بوضوح ودقة وباللغة العربية، ونسّق إجاباتك بنقاط أو خطوات منظمة عند الحاجة.'
        } = body || {};

        if (!String(prompt).trim() && !imageBase64) {
          return new Response(JSON.stringify({ error: 'اكتب سؤالك أو أرفق صورة.' }), {
            status: 400,
            headers: { ...cors, 'Content-Type': 'application/json' },
          });
        }

        const contents = [];
        if (Array.isArray(history)) {
          for (const turn of history.slice(-10)) {
            if (!turn || !turn.text) continue;
            contents.push({
              role: turn.role === 'model' ? 'model' : 'user',
              parts: [{ text: String(turn.text).slice(0, 4000) }],
            });
          }
        }

        const currentParts = [];
        if (String(prompt).trim()) currentParts.push({ text: String(prompt).trim() });
        if (imageBase64) {
          currentParts.push({ inline_data: { mime_type: mimeType, data: imageBase64 } });
        }
        contents.push({ role: 'user', parts: currentParts });

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
        const geminiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: {
              temperature: 0.5,
            },
          }),
        });

        const geminiData = await geminiRes.json();
        if (!geminiRes.ok) {
          const msg = geminiData?.error?.message || `Gemini HTTP ${geminiRes.status}`;
          return new Response(JSON.stringify({ error: msg }), {
            status: 502,
            headers: { ...cors, 'Content-Type': 'application/json' },
          });
        }

        const reply = geminiData?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || 'لم يرد النموذج بنص.';

        return new Response(JSON.stringify({ reply }), {
          status: 200,
          headers: { ...cors, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || 'خطأ أثناء الاتصال بالمساعد الذكي' }), {
          status: 500,
          headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: cors });
    }

    const upstreamHeaders = new Headers();
    const range = request.headers.get('Range');
    if (range) upstreamHeaders.set('Range', range);

    const upstream = await fetch(SOURCE, { headers: upstreamHeaders, redirect: 'follow' });

    const headers = new Headers(upstream.headers);
    for (const [k, v] of Object.entries(cors)) headers.set(k, v);
    headers.set('Cache-Control', 'public, max-age=86400');

    return new Response(request.method === 'HEAD' ? null : upstream.body, {
      status: upstream.status,
      headers,
    });
  },
};
