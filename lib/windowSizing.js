function range(min, max) {
  const array = [];
  for (let i = min; i <= max; i++) {
    array.push(i);
  }

  return array;
}

function windowSizing(
  currentPage,
  minPage,
  maxPage,
  windowSize = 5,
  countLeft,
  countRight
) {
  let start = Math.max(currentPage - countLeft, minPage);
  let end = Math.min(currentPage + countRight, maxPage);

  const canBeExtended = maxPage >= windowSize;

  if (!canBeExtended) {
    return range(minPage, maxPage);
  }

  const pad = windowSize - (end - start + 1);

  if (start === minPage) {
    end = Math.min(end + pad, maxPage);
  }

  if (end === maxPage) {
    start = Math.max(start - pad, minPage);
  }

  return range(start, end);
}

export { windowSizing };
