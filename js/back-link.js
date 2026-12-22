// Reuses the previous history entry when it is the page the url points to.
export function goBack(url) {
  const target = new URL(url, location).href;
  if (document.referrer === target) history.back();
  else location.assign(target);
}

export function bindBack(link, url) {
  link.href = url;
  link.onclick = event => {
    event.preventDefault();
    goBack(url);
  };
}
