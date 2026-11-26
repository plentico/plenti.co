// Rich-text examples pass through two template parsers. Decode their escaped
// delimiters only after Pico has rendered and hydrated the documentation.
const walker = document.createTreeWalker(
  document.querySelector('main'),
  NodeFilter.SHOW_TEXT
);
const textNodes = [];
while (walker.nextNode()) textNodes.push(walker.currentNode);
for (const node of textNodes) {
  node.nodeValue = node.nodeValue
    .replaceAll('&#123;', '{')
    .replaceAll('&#125;', '}')
    .replaceAll('&#45;&#45;&#45;', '---');
}
