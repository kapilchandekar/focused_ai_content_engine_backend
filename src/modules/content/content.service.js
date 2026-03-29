const OpenAI = require('openai');
const { openai, gemini, provider } = require('../../config/env');
const Content = require('./content.model');
const Trend = require('../trend/trend.model');
const logger = require('../../config/logger');

const openaiClient = new OpenAI({ apiKey: openai.apiKey });

const platformPrompt = (platform) => {
  if (platform === 'linkedin') {
    return 'Write a LinkedIn post with a strong hook, concise sections, and a practical takeaway. Keep it human and specific. Avoid emojis and hashtags.';
  }
  if (platform === 'twitter') {
    return 'Write a concise X (Twitter) post with a strong hook and a clear insight. Keep it under the specified max length. Avoid hashtags unless critical.';
  }
  return 'Write a concise social post.';
};

const buildPrompt = ({ title, summary, url, platform, tone = 'developer-friendly', maxLength = 280 }) => {
  const platformGuide = platformPrompt(platform);
  const sys = `You are an expert developer-writer. Tone: ${tone}. Audience: software engineers.`;
  const user = `Trend:\nTitle: ${title}\nSummary: ${summary || ''}\nSource: ${url || ''}\n\nTask:\n${platformGuide}\nMax length: ${maxLength} characters if applicable.\nReturn only the post text.`;
  return { sys, user };
};

const generateWithOpenAI = async ({ trend, platform, tone, maxLength }) => {
  const { sys, user } = buildPrompt({
    title: trend.title,
    summary: trend.summary,
    url: trend.url,
    platform,
    tone,
    maxLength,
  });
  const resp = await openaiClient.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: user },
    ],
    temperature: 0.7,
  });
  return { text: resp.choices[0].message.content.trim(), model: 'gpt-4o-mini' };
};

const generateWithGemini = async ({ trend, platform, tone, maxLength }) => {
  const { user } = buildPrompt({
    title: trend.title,
    summary: trend.summary,
    url: trend.url,
    platform,
    tone,
    maxLength,
  });
  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const client = new GoogleGenerativeAI(gemini.apiKey);
  const candidates = gemini.model
    ? [gemini.model]
    : [
        'gemini-1.5-flash',
        'gemini-1.5-flash-001',
        'gemini-1.5-flash-latest',
        'gemini-pro',
        'gemini-1.0-pro',
        'gemini-1.0-pro-latest',
        'gemini-1.5-pro',
        'gemini-1.5-pro-latest',
      ];
  let lastErr;
  for (const mid of candidates) {
    try {
      logger.info(`Gemini: trying model ${mid}`);
      const model = client.getGenerativeModel({ model: mid });
      const result = await model.generateContent(user);
      return { text: result.response.text().trim(), model: mid };
    } catch (e) {
      lastErr = e;
      const msg = String(e?.message || e);
      const is404 = /not found|404/i.test(msg);
      if (!is404) {
        throw e;
      }
      logger.warn(`Gemini model ${mid} not available: ${msg}`);
    }
  }
  throw lastErr;
};

const fallbackGenerate = ({ trend, platform }) => {
  if (platform === 'linkedin') {
    return `${trend.title}\n\nKey insight: ${trend.summary ? trend.summary.slice(0, 180) : 'N/A'}\n\nWhat this means for developers: ${trend.category}.`;
  }
  return `${trend.title} — ${trend.category}`;
};

const generateContentForTrend = async ({ trendId, platforms = ['linkedin', 'twitter'], tone, maxLength, dryRun = false }) => {
  const trend = await Trend.findById(trendId);
  if (!trend) {
    throw new Error('Trend not found');
  }

  const created = [];
  for (const platform of platforms) {
    let body;
    let modelUsed;
    try {
      if (dryRun) {
        body = fallbackGenerate({ trend, platform });
      } else if ((provider === 'openai' || !provider) && openai.apiKey) {
        const res = await generateWithOpenAI({ trend, platform, tone, maxLength });
        body = res.text;
        modelUsed = res.model;
      } else if (provider === 'gemini' && gemini.apiKey) {
        const res = await generateWithGemini({ trend, platform, tone, maxLength });
        body = res.text;
        modelUsed = res.model;
      } else {
        const err = new Error('AI provider misconfiguration');
        err.statusCode = 401;
        throw err;
      }
    } catch (e) {
      const is401 =
        e?.statusCode === 401 ||
        e?.response?.status === 401 ||
        /Incorrect API key/i.test(String(e?.message)) ||
        /permission|unauthorized|invalid api key/i.test(String(e?.message));
      if (is401) {
        const err = new Error('AI authentication failed');
        err.statusCode = 401;
        throw err;
      }
      logger.error(`AI generation error: ${e.message}`);
      body = fallbackGenerate({ trend, platform });
    }

    const doc = await Content.create({
      title: trend.title,
      body,
      platform,
      status: dryRun ? 'draft' : 'generated',
      trendId: trend._id,
      aiMetadata: dryRun
        ? {}
        : {
            model: modelUsed || (provider === 'gemini' ? (gemini.model || 'gemini-1.5-flash') : 'gpt-4o-mini'),
          },
    });
    created.push(doc);
  }
  return created;
};

const listContent = async (filter = {}, { page = 1, limit = 10 } = {}) => {
  const items = await Content.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  return items;
};

module.exports = {
  generateContentForTrend,
  listContent,
};
