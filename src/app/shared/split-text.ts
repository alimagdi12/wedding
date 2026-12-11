/**
 * Splits text into animatable spans.
 * English → one span per character (words kept together so lines wrap well).
 * Arabic  → one span per WORD, never per character: splitting Arabic letters
 *           would break the connected letter shaping.
 */
export function splitForAnimation(el: HTMLElement, mode: 'chars' | 'words'): HTMLElement[] {
  const text = el.textContent ?? '';
  el.textContent = '';
  el.setAttribute('aria-label', text);
  const pieces: HTMLElement[] = [];

  const words = text.split(/(\s+)/);
  for (const word of words) {
    if (!word) continue;
    if (/^\s+$/.test(word)) {
      el.appendChild(document.createTextNode(' '));
      continue;
    }
    const wordEl = document.createElement('span');
    wordEl.className = 'split-word';
    wordEl.style.display = 'inline-block';
    wordEl.style.whiteSpace = 'nowrap';

    if (mode === 'words') {
      wordEl.textContent = word;
      wordEl.setAttribute('aria-hidden', 'true');
      pieces.push(wordEl);
    } else {
      for (const ch of Array.from(word)) {
        const c = document.createElement('span');
        c.className = 'split-char';
        c.style.display = 'inline-block';
        c.textContent = ch;
        c.setAttribute('aria-hidden', 'true');
        wordEl.appendChild(c);
        pieces.push(c);
      }
    }
    el.appendChild(wordEl);
  }
  return pieces;
}
