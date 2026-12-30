export interface PostcardRenderOptions {
  imageSrc: string;
  headline: string;
  noteText: string;
  stamps: string[];
}

const POSTCARD_WIDTH = 1200;
const POSTCARD_HEIGHT = 800;
const OUTER_FRAME_INSET = 26;
const PHOTO_X = 56;
const PHOTO_Y = 56;
const PHOTO_WIDTH = 1088;
const PHOTO_HEIGHT = 510;
const TEXT_LEFT = 58;
const HEADLINE_Y = 622;
const NOTE_LINE_1_Y = 672;
const NOTE_LINE_2_Y = 708;
const NOTE_LINE_LIMIT = 40;
const NOTE_MAX_LENGTH = 80;
const MAX_STAMPS = 4;
const STAMP_BASE_X = 860;
const STAMP_COL_GAP = 145;
const STAMP_BASE_Y = 636;
const STAMP_ROW_GAP = 76;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve) => {
    const image = new Image();

    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(image);
    image.src = src;
  });
}

function drawFramedPhoto(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(PHOTO_X, PHOTO_Y, PHOTO_WIDTH, PHOTO_HEIGHT);
  ctx.clip();
  const aspect = img.width / Math.max(1, img.height);
  const drawWidth = PHOTO_WIDTH;
  const drawHeight = drawWidth / aspect;
  const offsetY = PHOTO_Y - Math.max(0, (drawHeight - PHOTO_HEIGHT) / 2);

  ctx.drawImage(img, PHOTO_X, offsetY, drawWidth, drawHeight);
  ctx.restore();

  ctx.strokeStyle = '#1E1C1A';
  ctx.lineWidth = 4;
  ctx.strokeRect(PHOTO_X, PHOTO_Y, PHOTO_WIDTH, PHOTO_HEIGHT);
}

function drawPostcardStamps(ctx: CanvasRenderingContext2D, stamps: string[]) {
  stamps.slice(0, MAX_STAMPS).forEach((label, index) => {
    const cx = STAMP_BASE_X + (index % 2) * STAMP_COL_GAP;
    const cy = STAMP_BASE_Y + Math.floor(index / 2) * STAMP_ROW_GAP;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(index % 2 === 0 ? -0.08 : 0.07);
    ctx.strokeStyle = '#B85D43';
    ctx.lineWidth = 3;
    ctx.strokeRect(-60, -24, 120, 48);
    ctx.fillStyle = '#B85D43';
    ctx.font = 'bold 18px "LXGW WenKai TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, 7);
    ctx.restore();
  });
}

export async function renderPostcardToDataUrl(
  options: PostcardRenderOptions,
): Promise<string | null> {
  const canvas = document.createElement('canvas');

  canvas.width = POSTCARD_WIDTH;
  canvas.height = POSTCARD_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return null;
  }

  ctx.fillStyle = '#F7F2E6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#1E1C1A';
  ctx.lineWidth = 6;
  ctx.strokeRect(
    OUTER_FRAME_INSET,
    OUTER_FRAME_INSET,
    canvas.width - OUTER_FRAME_INSET * 2,
    canvas.height - OUTER_FRAME_INSET * 2,
  );

  const img = await loadImage(options.imageSrc);

  drawFramedPhoto(ctx, img);

  ctx.fillStyle = '#1E1C1A';
  ctx.font = 'bold 30px "LXGW WenKai TC", "PingFang TC", serif';
  ctx.fillText(options.headline, TEXT_LEFT, HEADLINE_Y);

  ctx.fillStyle = '#4A433C';
  ctx.font = '24px "LXGW WenKai TC", "PingFang TC", serif';
  ctx.fillText(options.noteText.slice(0, NOTE_LINE_LIMIT), TEXT_LEFT, NOTE_LINE_1_Y);
  if (options.noteText.length > NOTE_LINE_LIMIT) {
    ctx.fillText(
      options.noteText.slice(NOTE_LINE_LIMIT, NOTE_MAX_LENGTH),
      TEXT_LEFT,
      NOTE_LINE_2_Y,
    );
  }

  drawPostcardStamps(ctx, options.stamps);

  return canvas.toDataURL('image/png');
}
