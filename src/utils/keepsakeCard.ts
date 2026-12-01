import { ProposalConfig } from '../types/proposal';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

export function downloadKeepsakeCard(config: ProposalConfig): void {
  const width = 1200;
  const height = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Soft Ivory Cotton Paper Background
  ctx.fillStyle = '#FBF8F7';
  ctx.fillRect(0, 0, width, height);

  // Subtle Inner Frame Border
  ctx.strokeStyle = 'rgba(184, 37, 78, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  ctx.strokeStyle = 'rgba(176, 135, 59, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Top Header Text
  ctx.fillStyle = '#68525A';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  const dateStr = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  ctx.fillText(`OFFICIAL KEEPSAKE  ·  ${dateStr}`, width / 2, 165);

  // Decorative Heart Crest
  ctx.fillStyle = '#B8254E';
  ctx.beginPath();
  const cx = width / 2;
  const cy = 240;
  ctx.moveTo(cx, cy + 20);
  ctx.bezierCurveTo(cx - 32, cy - 8, cx - 32, cy - 32, cx, cy - 12);
  ctx.bezierCurveTo(cx + 32, cy - 32, cx + 32, cy - 8, cx, cy + 20);
  ctx.fill();

  // Main Celebration Title
  ctx.fillStyle = '#23141A';
  ctx.font = 'italic 600 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(config.yesResponseTitle, width / 2, 365);

  // Names Lockup
  ctx.fillStyle = '#B8254E';
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${config.recipientName}  &  ${config.senderName}`, width / 2, 445);

  // Hairline Divider
  ctx.strokeStyle = 'rgba(138, 43, 72, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 180, 505);
  ctx.lineTo(width / 2 + 180, 505);
  ctx.stroke();

  // The Question Asked
  ctx.fillStyle = '#68525A';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THE QUESTION ASKED', width / 2, 585);

  ctx.fillStyle = '#23141A';
  ctx.font = '600 48px "Cormorant Garamond", Georgia, serif';
  const qLines = wrapLines(ctx, `"${config.questionHeadline}"`, 860);
  let y = 655;
  for (const line of qLines) {
    ctx.fillText(line, width / 2, y);
    y += 62;
  }

  // Answer Badge Text (Unboxed editorial style)
  ctx.fillStyle = '#B8254E';
  ctx.font = 'italic 600 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`Answer: ${config.yesLabel}`, width / 2, y + 40);

  // Promise Note Block
  ctx.fillStyle = '#F7EFF2';
  ctx.fillRect(140, y + 100, width - 280, 320);
  ctx.strokeStyle = 'rgba(184, 37, 78, 0.14)';
  ctx.strokeRect(140, y + 100, width - 280, 320);

  ctx.fillStyle = '#23141A';
  ctx.font = '400 28px "Plus Jakarta Sans", sans-serif';
  const noteLines = wrapLines(ctx, config.yesResponseNote, width - 380);
  let noteY = y + 190;
  for (const line of noteLines.slice(0, 5)) {
    ctx.fillText(line, width / 2, noteY);
    noteY += 46;
  }

  // Footer Signature
  ctx.fillStyle = '#68525A';
  ctx.font = 'italic 500 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`Sealed with love by ${config.senderName}`, width / 2, height - 150);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const safeName = config.recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'love';
  link.download = `forever-yours-${safeName}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
