const OpenAI = require('openai');
const { provider, openai, gemini } = require('../config/env');

const run = async () => {
  const out = { provider, ok: false, detail: null };
  try {
    if ((provider === 'openai' || !provider) && openai.apiKey) {
      const client = new OpenAI({ apiKey: openai.apiKey });
      try {
        const models = await client.models.list();
        out.ok = true;
        out.detail = { sampleModel: models.data?.[0]?.id || null };
      } catch (e) {
        const code = e?.status || e?.response?.status;
        if (code === 401 || code === 403) {
          out.detail = { error: 'auth_error', message: String(e.message || e) };
        } else {
          out.detail = { error: 'api_error', message: String(e.message || e) };
        }
      }
    } else if (provider === 'gemini' && gemini.apiKey) {
      try {
        const { GoogleGenerativeAI } = await import('@google/generative-ai');
        const client = new GoogleGenerativeAI(gemini.apiKey);
        const modelId = gemini.model || 'gemini-pro';
        const model = client.getGenerativeModel({ model: modelId });
        const resp = await model.generateContent('ping');
        if (resp?.response?.text()) {
          out.ok = true;
          out.detail = { model: modelId };
        } else {
          out.detail = { error: 'api_error', message: 'No text returned' };
        }
      } catch (e) {
        const msg = String(e?.message || e);
        if (/unauthorized|invalid api key|permission|401|403/i.test(msg)) {
          out.detail = { error: 'auth_error', message: msg };
        } else if (/404|not found/i.test(msg)) {
          out.detail = { error: 'model_unavailable', message: msg };
        } else {
          out.detail = { error: 'api_error', message: msg };
        }
      }
    } else {
      out.detail = { error: 'config_error', message: 'No valid AI provider configured' };
    }
  } catch (e) {
    out.detail = { error: 'unexpected', message: String(e?.message || e) };
  }
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.ok ? 0 : 1);
};

run();
