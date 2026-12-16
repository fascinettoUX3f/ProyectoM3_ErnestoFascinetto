import '../styles/home.css';
import { characters } from '../data/characters.js';

export function renderHome() {
  return `
    <section class="home terminal-panel terminal-page" aria-labelledby="home-title">
      <h1 id="home-title">Cyberdyne Interface</h1>
      <p>A communication terminal for three fictional AI characters. Choose one to start a conversation.</p>
      <ul class="character-cards" aria-label="Available AI characters">
        ${characters.map(({ id, name, description, homePortrait }) => `
          <li>
            <article class="character-card">
              <div class="character-card-portrait" data-character="${id}">
                <img src="${homePortrait}" alt="">
              </div>
              <div class="character-card-body">
                <h2>${name}</h2>
                <p>${description}</p>
                <a class="terminal-action" href="/chat?character=${id}" data-route>Chat with ${name}</a>
              </div>
            </article>
          </li>
        `).join('')}
      </ul>
    </section>
  `;
}
