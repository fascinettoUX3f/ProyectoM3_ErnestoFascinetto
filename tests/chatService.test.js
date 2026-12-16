import { afterEach, expect, it, vi } from 'vitest';
import { sendMessage } from '../src/services/chatService.js';

afterEach(() => vi.unstubAllGlobals());

it('posts the message and returns the reply', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ reply: 'Affirmative.' }));
  vi.stubGlobal('fetch', fetchMock);

  const history = [
    { role: 'user', text: 'My name is Ernesto.' },
    { role: 'model', text: 'Acknowledged, Ernesto.' },
  ];
  await expect(sendMessage('Can you hear me?', history, 'bob1')).resolves.toBe('Affirmative.');
  expect(fetchMock).toHaveBeenCalledWith('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Can you hear me?', history, characterId: 'bob1' }),
  });
});

it('reports the API error', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
    Response.json({ error: 'The channel is busy.' }, { status: 429 }),
  ));

  await expect(sendMessage('Hello')).rejects.toThrow('The channel is busy.');
});

it('reports a fallback error when the response is not JSON', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html></html>')));

  await expect(sendMessage('Hello')).rejects.toThrow('The communication channel is unavailable.');
});
