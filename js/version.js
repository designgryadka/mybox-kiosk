// The video landing page and its child pages share the second flow.
export const isV2 = location.pathname === '/v2' || location.pathname.endsWith('/video.html') ||
  new URLSearchParams(location.search).get('v') === '2';
export const catalogUrl = isV2 ? 'catalog.html?v=2' : 'catalog.html';
export const homeUrl = isV2 ? 'video.html' : 'index.html';
export const cartKey = isV2 ? 'mybox.cart.v2' : 'mybox.cart.v1';
