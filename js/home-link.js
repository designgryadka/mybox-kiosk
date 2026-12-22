import {homeUrl} from './version.js';

for (const link of document.querySelectorAll('.home-link')) link.href = homeUrl;
