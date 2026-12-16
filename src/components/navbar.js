export function renderNavbar() {
  return `
    <nav aria-label="Main navigation">
      <a href="/home" data-route>Home</a>
      <a href="/chat" data-route>Chat</a>
      <a href="/about" data-route>About</a>
    </nav>
  `;
}
