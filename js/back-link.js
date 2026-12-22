// Reuses the previous history entry when it is the page the link points to.
export function bindBack(link, url) {
  link.href = url;
  link.onclick = event => {
    if (document.referrer !== link.href) return;
    event.preventDefault();
    history.back();
  };
}
