export interface TextMeasurement {
  width: number;
  height: number;
}

/** Find the largest whole-pixel size that fits both constraints. The renderer
 * supplies its own measurement, so fitting and actual glyph layout agree. */
export function fitText(
  preferredSize: number,
  minimumSize: number,
  box: TextMeasurement,
  measure: (size: number) => TextMeasurement,
) {
  const fits = (size: number) => {
    const result = measure(size);
    return result.width <= box.width + 0.1 && result.height <= box.height + 0.1;
  };
  let low = Math.ceil(minimumSize);
  let high = Math.max(low, Math.floor(preferredSize));
  if (!fits(low)) return { fontSize: low, fits: false };
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(middle)) low = middle;
    else high = middle - 1;
  }
  return { fontSize: low, fits: true };
}
