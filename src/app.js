import { renderNavbar } from './components/navbar.js';
import { startRouter } from './router.js';

document.querySelector('#site-header').innerHTML = renderNavbar();
startRouter(document.querySelector('#app'));
