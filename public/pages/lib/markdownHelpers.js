//  (bold *x* / italic _x_, valid only at a whitespace/string boundary)

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderInlineMarkdown(raw) {
  let html = escapeHtml(raw);
  // bold: *text* — preceded by start/whitespace, followed by whitespace/end
  html = html.replace(
    /(^|\s)\*(\S(?:.*?\S)?)\*(?=\s|$)/g,
    "$1<strong>$2</strong>"
  );
  // italic: _text_
  html = html.replace(/(^|\s)_(\S(?:.*?\S)?)_(?=\s|$)/g, "$1<em>$2</em>");
  return html;
}

function stripMarkdown(raw) {
  let text = raw.replace(/(^|\s)\*(\S(?:.*?\S)?)\*(?=\s|$)/g, "$1$2");
  text = text.replace(/(^|\s)_(\S(?:.*?\S)?)_(?=\s|$)/g, "$1$2");
  return text;
}

export { stripMarkdown, renderInlineMarkdown };
