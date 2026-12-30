// All three entry points reuse the same catalog and basket pages.
const requested = new URLSearchParams(location.search).get('v');
const video = location.pathname.endsWith('/video.html');
export const version = location.pathname === '/v3' || requested === '3' ? 3
  : location.pathname === '/v2' || video || requested === '2' ? 2 : 1;

export const usePromoHeader = version === 2;
// V3 catalog: a light header with a row of banner cards to swipe.
export const useBannerStrip = version === 3;
export const useModalDish = version !== 1;
// V3 product card: stays open after adding and edits the cart line in place.
export const useProductCard = version === 3;
// V3 catalog: the banner row collapses on scroll and a back-to-top button appears.
export const useCollapsingPromo = version === 3;
// V3 catalog: a button in the header hides the column of categories.
export const useNavToggle = version === 3;
// V3 search opens its own keyboard, a kiosk browser may have none.
export const useSearchKeyboard = version === 3;
// MYBOX promo codes are Russian letters and digits.
export const useRussianPromo = version === 3;
export const useHorizontalMenu = version === 2;
export const useModalCart = version === 2;
// V3 offers loyalty points between the cart and the checkout page.
export const useBonusStep = version === 3;
// Only the V3 catalog has the sets and the cards two columns wide.
export const useSets = version === 3;
export const useWideCards = version === 3;

const query = version === 1 ? '' : '?v=' + version;
export const catalogUrl = 'catalog.html' + query;
export const cartUrl = 'cart.html' + query;
export const bonusUrl = 'bonus.html' + query;
// The same phone page opened from the checkout, it asks for a code from SMS.
export const loginUrl = bonusUrl + '&login=1';
export const checkoutUrl = 'checkout.html' + query;
export const paymentUrl = 'payment.html' + query;
export const doneUrl = 'done.html' + query;
export const homeUrl = version === 3 ? '/v3' : version === 2 ? 'video.html' : 'index.html';
export const cartKey = 'mybox.cart.v' + version;
