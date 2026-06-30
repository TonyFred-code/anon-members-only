//  (bold *x* / italic _x_, valid only at a whitespace/string boundary)

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderInlineMarkdown(raw) {
  let html = escapeHtml(raw);
  // bold: *text* — boundary can be whitespace, start/end, OR an asterisk
  html = html.replace(
    /(^|[\s_])\*(\S(?:.*?\S)?)\*(?=[\s_]|$)/g,
    "$1<strong>$2</strong>"
  );
  // italic: _text_ — boundary can be whitespace, start/end, OR an underscore
  html = html.replace(/(^|[\s*])_(\S(?:.*?\S)?)_(?=[\s*]|$)/g, "$1<em>$2</em>");

  // turn new line characters into line break element
  html = html.replace(/\n/g, "<br>");
  return html;
}

function stripMarkdown(raw) {
  let text = raw.replace(/(^|\s)\*(\S(?:.*?\S)?)\*(?=\s|$)/g, "$1$2");
  text = text.replace(/(^|\s)_(\S(?:.*?\S)?)_(?=\s|$)/g, "$1$2");
  return text;
}

export { stripMarkdown, renderInlineMarkdown };
