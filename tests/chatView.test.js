// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { sendMessage } from '../src/services/chatService.js';
let mountChat;
let renderChat;

vi.mock('../src/services/chatService.js', () => ({ sendMessage: vi.fn() }));

beforeEach(async () => {
  vi.resetModules();
  ({ mountChat, renderChat } = await import('../src/views/chat.js'));
  sendMessage.mockReset();
  document.body.innerHTML = '<main></main>';
});

afterEach(() => {
  document.body.replaceChildren();
});

function openChat() {
  const outlet = document.querySelector('main');
  outlet.innerHTML = renderChat();
  mountChat(outlet);
  return outlet;
}

function submit(outlet, message) {
  const input = outlet.querySelector('input');
  input.value = message;
  input.form.requestSubmit();
}

it('shows a waiting status, prevents duplicate sends and renders the reply', async () => {
  const reply = Promise.withResolvers();
  sendMessage.mockReturnValue(reply.promise);
  const outlet = openChat();

  submit(outlet, 'Can you hear me?');
  expect(outlet.querySelector('[role="status"]').textContent).toContain('Waiting for T-800');
  expect(outlet.querySelector('button').disabled).toBe(true);
  submit(outlet, 'Duplicate');
  expect(sendMessage).toHaveBeenCalledExactlyOnceWith('Can you hear me?', []);

  reply.resolve('Affirmative.');
  await vi.waitFor(() => {
    expect(outlet.querySelector('[role="log"]').textContent).toContain('Affirmative.');
    expect(outlet.querySelector('[role="status"]').textContent).toBe('');
    expect(outlet.querySelector('button').disabled).toBe(false);
  });
});

it('shows the connection error and enables another send', async () => {
  sendMessage.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  sendMessage.mockResolvedValueOnce('Acknowledged, Ernesto.');
  sendMessage.mockResolvedValueOnce('Your name is Ernesto.');
  const outlet = openChat();

  submit(outlet, 'Hello');
  await vi.waitFor(() => {
    expect(outlet.querySelector('[role="status"]').textContent).toBe('Connection lost. Try again.');
    expect(outlet.querySelector('button').disabled).toBe(false);
  });
  submit(outlet, 'My name is Ernesto.');
  await vi.waitFor(() => {
    expect(outlet.querySelector('[role="log"]').textContent).toContain('Acknowledged, Ernesto.');
  });
  submit(outlet, 'What is my name?');
  expect(sendMessage).toHaveBeenLastCalledWith('What is my name?', [
    { role: 'user', text: 'My name is Ernesto.' },
    { role: 'model', text: 'Acknowledged, Ernesto.' },
  ]);
  await vi.waitFor(() => {
    expect(outlet.querySelector('[role="log"]').textContent).toContain('Your name is Ernesto.');
  });
});
