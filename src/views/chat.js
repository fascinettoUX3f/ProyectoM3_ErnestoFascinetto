import '../styles/chat-avatar.css';
import '../styles/hal-lens.css';
import { createMessage } from '../components/message.js';
import { characters } from '../data/characters.js';
import { sendMessage } from '../services/chatService.js';

let selectedCharacter = characters[0].id;
const chats = new Map(characters.map(({ id, name, greeting }) => [id, {
  name,
  messages: [{ sender: name, text: greeting }],
  conversation: [],
  pending: false,
  feedback: '',
}]));

export function renderChat() {
  const requestedCharacter = new URLSearchParams(window.location.search).get('character');
  if (chats.has(requestedCharacter)) {
    selectedCharacter = requestedCharacter;
  }

  return `
    <div class="chat-tabs" role="tablist" aria-label="Characters">
      ${characters.map(({ id, name }) => `
        <button type="button" role="tab" id="chat-tab-${id}" data-character="${id}"
          aria-controls="character-chat" aria-selected="${id === selectedCharacter}"
          tabindex="${id === selectedCharacter ? 0 : -1}">${name}</button>
      `).join('')}
    </div>
    <section class="chat terminal-panel" id="character-chat" role="tabpanel"
      aria-labelledby="chat-tab-${selectedCharacter}">
      <header class="chat-heading">
        <picture class="chat-portrait">
          <source media="(prefers-reduced-motion: reduce)" srcset="/assets/t800-avatar.png">
          <img class="chat-avatar" src="/assets/t800-avatar.gif" width="64" height="64" alt="">
        </picture>
        <picture class="chat-bob-portrait" hidden>
          <source media="(prefers-reduced-motion: reduce)" srcset="/assets/home-bob1.jpg">
          <img class="chat-avatar" src="/assets/bob1-avatar.gif" width="64" height="64" alt="">
        </picture>
        <div class="chat-hal-portrait hal-lens" hidden>
          <img class="chat-avatar" src="/assets/home-hal9000.webp" width="64" height="64" alt="">
        </div>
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

  const { name, messages, pending, feedback } = chats.get(selectedCharacter);
  outlet.querySelector('#chat-title').textContent = `${name} Chat`;
  outlet.querySelector('.chat-portrait').hidden = selectedCharacter !== 't800';
  outlet.querySelector('.chat-bob-portrait').hidden = selectedCharacter !== 'bob1';
  outlet.querySelector('.chat-hal-portrait').hidden = selectedCharacter !== 'hal9000';

  const list = history.querySelector('ol');
  list.replaceChildren(...messages.map(({ sender, text }) => createMessage(sender, text)));
  history.scrollTop = history.scrollHeight;
  outlet.querySelector('.chat-form button').disabled = pending;
  outlet.querySelector('.chat-status').textContent = feedback;
}

export function mountChat(outlet) {
  const form = outlet.querySelector('.chat-form');
  const input = form.elements.namedItem('message');

  const tabs = [...outlet.querySelectorAll('[role="tab"]')];
  const panel = outlet.querySelector('#character-chat');

  function activateTab(tab) {
    if (tab.dataset.character === selectedCharacter) return;

    selectedCharacter = tab.dataset.character;
    for (const item of tabs) {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tab.id);
    form.reset();
    updateChat(outlet);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (event) => {
      const targets = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(targets, event.key)) return;

      event.preventDefault();
      const nextTab = tabs[targets[event.key]];
      activateTab(nextTab);
      nextTab.focus();
    });
  });

  updateChat(outlet);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    const characterId = selectedCharacter;
    const chat = chats.get(characterId);
    if (!text || chat.pending) return;

    chat.messages.push({ sender: 'You', text });
    chat.pending = true;
    chat.feedback = `Waiting for ${chat.name}…`;
    form.reset();
    updateChat(outlet);
    input.focus();

    try {
      const reply = await sendMessage(text, [...chat.conversation], characterId);
      chat.conversation.push({ role: 'user', text }, { role: 'model', text: reply });
      chat.messages.push({ sender: chat.name, text: reply });
      chat.feedback = '';
    } catch (error) {
      chat.feedback = error instanceof TypeError ? 'Connection lost. Try again.' : error.message;
    } finally {
      chat.pending = false;
      if (selectedCharacter === characterId) updateChat(outlet);
    }
  });
}
