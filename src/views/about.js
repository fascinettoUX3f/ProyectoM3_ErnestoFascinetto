import '../styles/about.css';
import { characters } from '../data/characters.js';

export function renderAbout() {
  return `
    <section class="about terminal-panel terminal-page" aria-labelledby="about-title">
      <h1 id="about-title">About Cyberdyne Interface</h1>
      <p>Cyberdyne Interface is a retrofuturistic terminal for conversations with three fictional intelligences. This project was built for Module 3 of the Henry Fullstack Master.</p>

      <h2>Who you can talk to</h2>
      <dl>
        ${characters.map(({ name, description }) => `
          <div>
            <dt>${name}</dt>
            <dd>${description}</dd>
          </div>
        `).join('')}
      </dl>

      <h2>How the AI chat works</h2>
      <p>When you send a message, a Vercel Function passes it to Google Gemini along with the selected character’s instructions and earlier exchanges. Gemini generates the reply, so its wording can vary from one conversation to the next.</p>
      <p>Each character has a separate chat history while the page is open. You can switch characters or explore the site and return to the same conversation. Reloading the page starts fresh.</p>

      <a class="terminal-action" href="/chat" data-route>Open Chat</a>
    </section>
  `;
}
