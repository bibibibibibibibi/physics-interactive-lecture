// Reconstruct an internal guide link only. Never follow a URL supplied by a visitor.
const incoming = new URLSearchParams(location.search);
const lesson = incoming.get('study');
if (lesson && /^[a-z0-9_.-]+$/i.test(lesson)) {
  const query = new URLSearchParams({lesson});
  for (const key of ['class','week','meeting','preview']) {
    if (incoming.has(key)) query.set(key,incoming.get(key));
  }
  for (const button of document.querySelectorAll('a.lab-return-link[href="/labs/index.html"]')) {
    button.href = '/learn/study.html?' + query + '#lab';
    button.textContent = '返回导学';
  }
}
