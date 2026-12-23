import './home-link.js';
import {homeUrl} from './version.js';

// The change of texts, the pager and the loader are timed in css/done.css.
// The filled loader does not leave the page, only the tap does.
document.querySelector('.new-order').onclick = () => location.assign(homeUrl);
