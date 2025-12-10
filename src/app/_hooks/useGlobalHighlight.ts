import { useEffect } from 'react';

export const useGlobalHighlight = (searchTerm: string) => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const root = document.getElementById('main-data');
    if (!root) return;

    let timeout: NodeJS.Timeout;

    const applyHighlight = () => {
      removeHighlights(root);
      if (!searchTerm) return;

      const regex = new RegExp(`(${escapeRegExp(searchTerm)})`, 'gi');
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

      const nodesToHighlight: Text[] = [];

      while (walk.nextNode()) {
        const node = walk.currentNode as Text;
        if (node.nodeValue && regex.test(node.nodeValue)) {
          nodesToHighlight.push(node);
        }
      }

      nodesToHighlight.forEach((node) => {
        const value = node.nodeValue!;
        const parent = node.parentNode;
        if (!parent) return;

        const parts = value.split(regex);
        const fragment = document.createDocumentFragment();

        parts.forEach((part) => {
          if (regex.test(part)) {
            const span = document.createElement('span');
            span.className = 'highlight';
            span.textContent = part;
            fragment.appendChild(span);
          } else {
            fragment.appendChild(document.createTextNode(part));
          }
        });

        parent.replaceChild(fragment, node);
      });
    };

    // Debounced version to avoid recursion loops
    const debouncedApply = () => {
      clearTimeout(timeout);
      timeout = setTimeout(applyHighlight, 100);
    };

    // Initial highlight
    applyHighlight();

    const observer = new MutationObserver(debouncedApply);

    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      clearTimeout(timeout);
      observer.disconnect();
      removeHighlights(root);
    };
  }, [searchTerm]);
};

// Utils

const escapeRegExp = (str: string) =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const removeHighlights = (root: HTMLElement) => {
  const highlights = root.querySelectorAll('.highlight');
  highlights.forEach((el) => {
    const parent = el.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(el.textContent || ''), el);
    parent.normalize(); // Merge adjacent text nodes
  });
};
