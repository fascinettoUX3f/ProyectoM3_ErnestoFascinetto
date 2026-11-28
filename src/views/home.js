export function renderHome() {
  return `
    <section class="terminal-panel terminal-page" aria-labelledby="home-title">
      <h1 id="home-title">Cyberdyne Interface</h1>
      <p>T-800 communication terminal.</p>
      <a class="terminal-action" href="/chat" data-route>Open Chat</a>
    </section>
  `;
}
