/**
 * The gradient of <CurtainWindow> as a picture one pixel tall, to be stretched
 * over the screen. The browser turns those few pixels; a CSS gradient would be
 * painted first at full size, and that is over 50 MB on a phone.
 */
const WIDTH = 128;

/** `--tertiary`, `--primary` and `--fifth` of `globals.css`, where they go in the
 *  side of the square (see `.light`). */
const STOPS: { at: number; rgb: [number, number, number] }[] = [
  { at: 0.1132, rgb: [0x17, 0xf1, 0xd1] },
  { at: 0.4072, rgb: [0x00, 0xb1, 0xd7] },
  { at: 0.8868, rgb: [0x00, 0x99, 0xd6] },
];

const colorAt = (position: number): number[] => {
  const at = Math.min(STOPS[2].at, Math.max(STOPS[0].at, position));
  const from = at < STOPS[1].at ? 0 : 1;
  const [start, end] = [STOPS[from], STOPS[from + 1]];
  const progress = (at - start.at) / (end.at - start.at);
  return start.rgb.map((value, channel) =>
    Math.round(value + (end.rgb[channel] - value) * progress),
  );
};

/** 24-bit BMP: the only format simple enough to write by hand. */
const toBitmap = (pixels: number[][]): string => {
  const header = 54;
  const row = Math.ceil((pixels.length * 3) / 4) * 4;
  const bytes = new Uint8Array(header + row);
  const view = new DataView(bytes.buffer);
  view.setUint16(0, 0x424d); // "BM"
  view.setUint32(2, bytes.length, true);
  view.setUint32(10, header, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, pixels.length, true);
  view.setInt32(22, 1, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  pixels.forEach(([red, green, blue], index) => bytes.set([blue, green, red], header + index * 3));
  return `data:image/bmp;base64,${btoa(String.fromCharCode(...bytes))}`;
};

const LIGHT_PICTURE = toBitmap(
  Array.from({ length: WIDTH }, (_, index) => colorAt((index + 0.5) / WIDTH)),
);

export { LIGHT_PICTURE };
