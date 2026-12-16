import { renderHome } from './views/home.js';
import { mountChat, renderChat } from './views/chat.js';
import { renderAbout } from './views/about.js';
import { renderNotFound } from './views/notFound.js';

const routes = new Map([
  ['/home', { title: 'Home', render: renderHome }],
  ['/chat', { title: 'Chat', render: renderChat, mount: mountChat }],
  ['/about', { title: 'About', render: renderAbout }],
]);

const notFound = { title: 'Page not found', render: renderNotFound };

export function startRouter(outlet) {
  function renderRoute({ focus = false } = {}) {
    const path = window.location.pathname.replace(/\/+$/, '') || '/home';
    const route = routes.get(path) ?? notFound;

    document.title = `${route.title} | Cyberdyne Interface`;
    outlet.innerHTML = route.render();
    route.mount?.(outlet);

    for (const link of document.querySelectorAll('nav a[data-route]')) {
      if (link.pathname === path) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }

    if (focus) {
      outlet.focus();
    }
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-route]');

    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    if (link.href !== window.location.href) {
      window.history.pushState(null, '', link.href);
      renderRoute({ focus: true });
    }
  });

  window.addEventListener('popstate', () => renderRoute({ focus: true }));
  renderRoute();
}
