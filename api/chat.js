const model = 'gemini-3.1-flash-lite';

module.exports = async function chat(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Use POST to send a message.' });
  }

  const message = request.body?.message;
  if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
    return response.status(400).json({ error: 'Enter a message of 1 to 2000 characters.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return response.status(503).json({ error: 'The communication channel is unavailable.' });
  }

  try {
    const result = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: 'Roleplay as a fictional T-800 communication terminal. Reply concisely in English with a calm, direct tone.' }],
          },
          contents: [{ role: 'user', parts: [{ text: message.trim() }] }],
          generationConfig: { maxOutputTokens: 300 },
        }),
      },
    );

    if (result.status === 429) {
      return response.status(429).json({ error: 'The channel is busy. Try again shortly.' });
    }
    if (!result.ok) {
      console.error('Gemini request failed', result.status);
      return response.status(502).json({ error: 'The T-800 did not respond. Try again.' });
    }

    const data = await result.json();
    const reply = data.candidates?.[0]?.content?.parts
      ?.filter(part => !part.thought && typeof part.text === 'string')
      .map(part => part.text)
      .join('')
      .trim();

    if (!reply) {
      return response.status(502).json({ error: 'The T-800 returned an empty reply. Try another message.' });
    }
    return response.status(200).json({ reply });
  } catch {
    return response.status(502).json({ error: 'The communication channel timed out or disconnected. Try again.' });
  }
};
