const markedFn = jest.fn((markdown: string) => {
  // Simple markdown to HTML mock
  return markdown
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>)/gs, "<ul>$1</ul>")
    .replace(/```(\w+)?\n([\s\S]+?)```/g, "<code>$2</code>")
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
    .replace(/\n\n/g, "</p><p>")
    .replace(/^(.+)$/gm, (match) => {
      if (!match.startsWith("<")) return `<p>${match}</p>`;
      return match;
    });
});

Object.assign(markedFn, {
  setOptions: jest.fn(),
});

export const marked = markedFn;
