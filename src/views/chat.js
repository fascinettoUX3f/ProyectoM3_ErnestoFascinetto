import '../styles/chat-avatar.css';
import { createMessage } from '../components/message.js';

import { sendMessage } from '../services/chatService.js';

let pending = false;
let feedback = '';
const conversation = [];
const messages = [
  { sender: 'T-800', text: 'Communication channel open.' },
];

export function renderChat() {
  return `
    <section class="chat terminal-panel" aria-labelledby="chat-title">
      <header class="chat-heading">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcset="/assets/t800-avatar.png">
          <img class="chat-avatar" src="/assets/t800-avatar.gif" width="64" height="64" alt="">
        </picture>
        <h1 id="chat-title">T-800 Chat</h1>
      </header>
      <div class="chat-history" role="log" aria-label="Chat history">
        <ol></ol>
      </div>
      <form class="chat-form">
        <label for="chat-message">Message</label>
        <input id="chat-message" name="message" type="text" required maxlength="2000" autocomplete="off">
        <button type="submit">Send</button>
      </form>
      <p class="chat-status" role="status"></p>
    </section>
  `;
}

function updateChat(outlet) {
  const history = outlet.querySelector('.chat-history');
  if (!history) return;

  const list = history.querySelector('ol');
  list.replaceChildren(...messages.map(({ sender, text }) => createMessage(sender, text)));
  history.scrollTop = history.scrollHeight;
  outlet.querySelector('.chat-form button').disabled = pending;
  outlet.querySelector('.chat-status').textContent = feedback;
}

export function mountChat(outlet) {
  const form = outlet.querySelector('.chat-form');
  const input = form.elements.namedItem('message');

  updateChat(outlet);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || pending) return;

    messages.push({ sender: 'You', text });
    pending = true;
    feedback = 'Waiting for T-800…';
    form.reset();
    updateChat(outlet);
    input.focus();

    try {
      const reply = await sendMessage(text, [...conversation]);
      conversation.push({ role: 'user', text }, { role: 'model', text: reply });
      messages.push({ sender: 'T-800', text: reply });
      feedback = '';
    } catch (error) {
      feedback = error instanceof TypeError ? 'Connection lost. Try again.' : error.message;
    } finally {
      pending = false;
      updateChat(outlet);
    }
  });
}
