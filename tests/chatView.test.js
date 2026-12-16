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
  expect(outlet.querySelector('.chat-form button').disabled).toBe(true);
  submit(outlet, 'Duplicate');
  expect(sendMessage).toHaveBeenCalledExactlyOnceWith('Can you hear me?', [], 't800');

  reply.resolve('Affirmative.');
  await vi.waitFor(() => {
    expect(outlet.querySelector('[role="log"]').textContent).toContain('Affirmative.');
    expect(outlet.querySelector('[role="status"]').textContent).toBe('');
    expect(outlet.querySelector('.chat-form button').disabled).toBe(false);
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
    expect(outlet.querySelector('.chat-form button').disabled).toBe(false);
  });
  submit(outlet, 'My name is Ernesto.');
  await vi.waitFor(() => {
    expect(outlet.querySelector('[role="log"]').textContent).toContain('Acknowledged, Ernesto.');
  });
  submit(outlet, 'What is my name?');
  expect(sendMessage).toHaveBeenLastCalledWith('What is my name?', [
    { role: 'user', text: 'My name is Ernesto.' },
    { role: 'model', text: 'Acknowledged, Ernesto.' },
  ], 't800');
  await vi.waitFor(() => {
    expect(outlet.querySelector('[role="log"]').textContent).toContain('Your name is Ernesto.');
  });
});

it('keeps replies and context with the character that received the message', async () => {
  const bobReply = Promise.withResolvers();
  sendMessage.mockReturnValueOnce(bobReply.promise)
    .mockResolvedValueOnce('HAL here.')
    .mockResolvedValueOnce('Bob again.');
  const outlet = openChat();
  const log = outlet.querySelector('[role="log"]');

  function select(id) {
    outlet.querySelector(`#chat-tab-${id}`).click();
  }

  select('bob1');
  submit(outlet, 'Hi Bob');
  expect(sendMessage).toHaveBeenLastCalledWith('Hi Bob', [], 'bob1');
  select('hal9000');
  expect(outlet.querySelector('.chat-form button').disabled).toBe(false);
  submit(outlet, 'Hi HAL');
  expect(sendMessage).toHaveBeenLastCalledWith('Hi HAL', [], 'hal9000');
  await vi.waitFor(() => expect(log.textContent).toContain('HAL here.'));

  bobReply.resolve('Bob here.');
  await bobReply.promise;
  expect(log.textContent).not.toContain('Bob here.');

  select('bob1');
  expect(log.textContent).toContain('Bob here.');
  expect(log.textContent).not.toContain('HAL here.');
  submit(outlet, 'Follow-up');
  expect(sendMessage).toHaveBeenLastCalledWith('Follow-up', [
    { role: 'user', text: 'Hi Bob' },
    { role: 'model', text: 'Bob here.' },
  ], 'bob1');
  await vi.waitFor(() => expect(log.textContent).toContain('Bob again.'));
});

it('moves focus and activates character tabs with the keyboard', () => {
  const outlet = openChat();
  const first = outlet.querySelector('#chat-tab-t800');
  const last = outlet.querySelector('#chat-tab-hal9000');
  first.focus();

  first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', cancelable: true }));
  expect(document.activeElement).toBe(last);
  expect(last.getAttribute('aria-selected')).toBe('true');
  expect(first.tabIndex).toBe(-1);
  expect(outlet.querySelector('[role="tabpanel"]').getAttribute('aria-labelledby')).toBe(last.id);

  last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', cancelable: true }));
  expect(document.activeElement).toBe(first);
  expect(first.getAttribute('aria-selected')).toBe('true');
});
