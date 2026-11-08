/**
 * Liréa Luxury Quote Card Generator
 * Generates bespoke high-resolution 1080x1350 luxury quote cards on HTML5 Canvas.
 * Ready for one-tap native mobile sharing, image clipboard copying, or PNG download.
 */

export class LireaQuoteCardGenerator {
  constructor() {
    this.canvas = null;
  }

  async generateCard({ quote, bookTitle, author, theme = 'obsidian' }) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    const isNight = theme === 'obsidian' || theme === 'night';
    const bgColor = isNight ? '#0b0f14' : '#faf7f2';
    const textColor = isNight ? '#e5e7eb' : '#1f2937';
    const goldColor = '#c8963e';
    const subTextColor = isNight ? '#9ca3af' : '#6b7280';

    // 1. Background fill
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle luxury gradient vignette
    const grad = ctx.createRadialGradient(540, 675, 200, 540, 675, 750);
    grad.addColorStop(0, isNight ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.01)');
    grad.addColorStop(1, isNight ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.05)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // 2. Luxury Double Border
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(50, 50, 980, 1250);

    ctx.strokeStyle = isNight ? 'rgba(200, 150, 62, 0.3)' : 'rgba(200, 150, 62, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(62, 62, 956, 1226);

    // Corner Accents (Decorative luxury corners)
    const corners = [
      [50, 50], [1030, 50], [50, 1300], [1030, 1300]
    ];
    corners.forEach(([cx, cy]) => {
      ctx.fillStyle = goldColor;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Header: Liréa Brand Seal & Label
    ctx.textAlign = 'center';
    ctx.fillStyle = goldColor;
    ctx.font = '600 24px "Cinzel", "Times New Roman", Georgia, serif';
    ctx.letterSpacing = '6px';
    ctx.fillText('L I R É A   B O O K S', 540, 130);

    ctx.fillStyle = subTextColor;
    ctx.font = '400 18px "Inter", -apple-system, sans-serif';
    ctx.letterSpacing = '3px';
    ctx.fillText('THE DIGITAL SANCTUARY', 540, 165);

    // Gold divider
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(420, 195);
    ctx.lineTo(660, 195);
    ctx.stroke();

    // 4. Large Quotation Mark Glyph
    ctx.fillStyle = isNight ? 'rgba(200, 150, 62, 0.25)' : 'rgba(200, 150, 62, 0.3)';
    ctx.font = 'italic 160px "Georgia", serif';
    ctx.fillText('“', 540, 360);

    // 5. Wrap Quote Text
    const cleanQuote = (quote || 'The soul becomes dyed with the color of its thoughts.').trim();
    ctx.fillStyle = textColor;
    ctx.font = 'italic 46px "Literata", "Merriweather", "Georgia", serif';
    ctx.letterSpacing = '0.5px';

    const words = cleanQuote.split(' ');
    let line = '';
    const lines = [];
    const maxWidth = 800;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push(line.trim());
        line = words[n] + ' ';
      } else {
        line = testLine;
      }
    }
    lines.push(line.trim());

    // Center quote block vertically
    const lineHeight = 68;
    const totalTextHeight = lines.length * lineHeight;
    let startY = 440 + Math.max(0, (400 - totalTextHeight) / 2);

    lines.forEach((l) => {
      ctx.fillText(l, 540, startY);
      startY += lineHeight;
    });

    // 6. Book & Author Attribution
    const footerY = Math.max(startY + 80, 1020);

    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(460, footerY);
    ctx.lineTo(620, footerY);
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = 'bold 32px "Cinzel", "Times New Roman", Georgia, serif';
    ctx.letterSpacing = '2px';
    ctx.fillText((bookTitle || 'Masterwork Edition').toUpperCase(), 540, footerY + 55);

    ctx.fillStyle = goldColor;
    ctx.font = 'italic 26px "Literata", "Georgia", serif';
    ctx.letterSpacing = '1px';
    ctx.fillText('— ' + (author || 'Shivam Thapliyal'), 540, footerY + 100);

    // 7. Footer Watermark & Domain
    ctx.fillStyle = subTextColor;
    ctx.font = '500 18px "Inter", -apple-system, sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('lireabooks.me', 540, 1240);

    this.canvas = canvas;
    return canvas;
  }

  async shareOrDownload({ quote, bookTitle, author, theme }) {
    const canvas = await this.generateCard({ quote, bookTitle, author, theme });
    
    return new Promise((resolve) => {
      canvas.toBlob(async (blob) => {
        if (!blob) return resolve(false);

        const filename = `lirea-quote-${Date.now()}.png`;
        const file = new File([blob], filename, { type: 'image/png' });

        // Try native Web Share API first
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: `${bookTitle} — Quote on Liréa Books`,
              text: `"${quote}" — ${author} (lireabooks.me)`,
              files: [file]
            });
            return resolve(true);
          } catch (err) {
            if (err.name === 'AbortError') return resolve(false);
          }
        }

        // Fallback: Trigger direct PNG download
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        resolve(true);
      }, 'image/png', 0.95);
    });
  }
}

export const quoteCardGenerator = new LireaQuoteCardGenerator();
if (typeof window !== 'undefined') {
  window.__lireaQuoteCardGenerator = quoteCardGenerator;
}
