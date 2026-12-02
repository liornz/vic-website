import sharp from 'sharp';

export type EdgeColors = { top: string; right: string; bottom: string; left: string };

const N = 48;
const BAND = 2;

/** Average colour of each image edge, used to fill the letterbox bars around it. */
export async function getEdgeColors(file: Buffer): Promise<EdgeColors> {
  const { data } = await sharp(file).removeAlpha().resize(N, N, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const avg = (pick: (x: number, y: number) => boolean) => {
    let r = 0, g = 0, b = 0, n = 0;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        if (!pick(x, y)) continue;
        const o = (y * N + x) * 3;
        r += data[o]; g += data[o + 1]; b += data[o + 2]; n++;
      }
    return `rgb(${Math.round(r / n)} ${Math.round(g / n)} ${Math.round(b / n)})`;
  };
  return {
    top: avg((_, y) => y < BAND),
    bottom: avg((_, y) => y >= N - BAND),
    left: avg((x) => x < BAND),
    right: avg((x) => x >= N - BAND),
  };
}
