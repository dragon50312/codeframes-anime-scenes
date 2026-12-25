export type PixelDocument = {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
};

export function createDocument(width: number, height: number, fill = [0, 0, 0, 0]): PixelDocument {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    pixels.set(fill, i * 4);
  }
  return { width, height, pixels };
}

export function setPixel(doc: PixelDocument, x: number, y: number, color: [number, number, number, number]) {
  if (x < 0 || y < 0 || x >= doc.width || y >= doc.height) return;
  doc.pixels.set(color, (y * doc.width + x) * 4);
}

export function floodFill(doc: PixelDocument, startX: number, startY: number, color: [number, number, number, number]) {
  if (startX < 0 || startY < 0 || startX >= doc.width || startY >= doc.height) return;
  const index = (startY * doc.width + startX) * 4;
  const target = Array.from(doc.pixels.slice(index, index + 4));
  if (target.every((v, i) => v === color[i])) return;
  const stack: [number, number][] = [[startX, startY]];
  const seen = new Uint8Array(doc.width * doc.height);
  while (stack.length) {
    const [x, y] = stack.pop()!;
    if (x < 0 || y < 0 || x >= doc.width || y >= doc.height) continue;
    const pos = y * doc.width + x;
    if (seen[pos]) continue;
    seen[pos] = 1;
    const p = pos * 4;
    if (target.some((v, i) => doc.pixels[p + i] !== v)) continue;
    doc.pixels.set(color, p);
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

export function rgbaFromHex(hex: string): [number, number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    255
  ];
}
