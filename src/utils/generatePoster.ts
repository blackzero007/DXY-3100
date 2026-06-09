import type { Fortune } from '../../shared/types';

const levelColors: Record<string, { bg: string; text: string; border: string }> = {
  '上上签': { bg: '#FEF3C7', text: '#92400E', border: '#D97706' },
  '上签': { bg: '#FFE4E6', text: '#9F1239', border: '#F43F5E' },
  '中签': { bg: '#D1FAE5', text: '#065F46', border: '#10B981' },
  '下签': { bg: '#F3F4F6', text: '#374151', border: '#6B7280' },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCloudPattern(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.globalAlpha = 0.03;
  ctx.fillStyle = '#D4AF37';
  
  const cloudSize = 80;
  const rows = Math.ceil(height / (cloudSize * 0.6)) + 1;
  const cols = Math.ceil(width / (cloudSize * 0.8)) + 1;
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cloudSize * 0.8 + (row % 2 === 0 ? 0 : cloudSize * 0.4);
      const y = row * cloudSize * 0.6;
      
      ctx.beginPath();
      ctx.arc(x, y, cloudSize * 0.3, 0, Math.PI * 2);
      ctx.arc(x + cloudSize * 0.25, y - cloudSize * 0.1, cloudSize * 0.25, 0, Math.PI * 2);
      ctx.arc(x + cloudSize * 0.5, y, cloudSize * 0.3, 0, Math.PI * 2);
      ctx.arc(x + cloudSize * 0.25, y + cloudSize * 0.1, cloudSize * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  ctx.restore();
}

function drawDecorativeBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  padding: number
) {
  ctx.save();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  
  drawRoundedRect(ctx, x + padding, y + padding, width - padding * 2, height - padding * 2, 12);
  ctx.stroke();
  
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  drawRoundedRect(ctx, x + padding + 4, y + padding + 4, width - padding * 2 - 8, height - padding * 2 - 8, 10);
  ctx.stroke();
  
  ctx.restore();
}

function drawCornerDecoration(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.3);
  ctx.lineTo(x, y);
  ctx.lineTo(x + size * 0.3, y);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(x + size * 0.15, y + size * 0.4);
  ctx.lineTo(x + size * 0.15, y + size * 0.15);
  ctx.lineTo(x + size * 0.4, y + size * 0.15);
  ctx.stroke();
  
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const characters = text.split('');
  let line = '';
  let currentY = y;
  
  for (let i = 0; i < characters.length; i++) {
    const testLine = line + characters[i];
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY);
      line = characters[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  
  ctx.fillText(line, x, currentY);
  return currentY + lineHeight;
}

export async function generatePoster(fortune: Fortune): Promise<string> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Canvas not supported');
  }
  
  const width = 750;
  const height = 1200;
  canvas.width = width;
  canvas.height = height;
  
  const colors = levelColors[fortune.level] || levelColors['中签'];
  
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, '#FDF5E6');
  bgGradient.addColorStop(0.5, '#FAEBD7');
  bgGradient.addColorStop(1, '#F5DEB3');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);
  
  drawCloudPattern(ctx, width, height);
  
  const paperX = 40;
  const paperY = 40;
  const paperWidth = width - 80;
  const paperHeight = height - 80;
  
  ctx.save();
  ctx.fillStyle = '#FFFDF8';
  drawRoundedRect(ctx, paperX, paperY, paperWidth, paperHeight, 16);
  ctx.fill();
  ctx.restore();
  
  drawDecorativeBorder(ctx, paperX, paperY, paperWidth, paperHeight, 16);
  
  drawCornerDecoration(ctx, paperX + 24, paperY + 24, 40, '#D4AF37');
  drawCornerDecoration(ctx, paperX + paperWidth - 24, paperY + 24, 40, '#D4AF37');
  drawCornerDecoration(ctx, paperX + 24, paperY + paperHeight - 24, 40, '#D4AF37');
  drawCornerDecoration(ctx, paperX + paperWidth - 24, paperY + paperHeight - 24, 40, '#D4AF37');
  
  let currentY = paperY + 80;
  
  ctx.save();
  ctx.font = 'bold 48px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillStyle = '#C41E3A';
  ctx.textAlign = 'center';
  ctx.fillText('每日幸运签', width / 2, currentY);
  ctx.restore();
  
  currentY += 30;
  
  ctx.save();
  ctx.font = '24px "Noto Serif SC", serif';
  ctx.fillStyle = '#6B7280';
  ctx.textAlign = 'center';
  const dateStr = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });
  ctx.fillText(dateStr, width / 2, currentY);
  ctx.restore();
  
  currentY += 60;
  
  const levelWidth = 200;
  const levelHeight = 60;
  const levelX = (width - levelWidth) / 2;
  
  ctx.save();
  ctx.fillStyle = colors.bg;
  drawRoundedRect(ctx, levelX, currentY, levelWidth, levelHeight, 30);
  ctx.fill();
  
  ctx.strokeStyle = colors.border;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, levelX, currentY, levelWidth, levelHeight, 30);
  ctx.stroke();
  
  ctx.font = 'bold 32px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillStyle = colors.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✨ ${fortune.level} ✨`, width / 2, currentY + levelHeight / 2);
  ctx.restore();
  
  currentY += levelHeight + 50;
  
  ctx.save();
  ctx.font = 'bold 44px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillStyle = '#1A1A1A';
  ctx.textAlign = 'center';
  
  const fortuneText = fortune.fortune;
  ctx.fillText(fortuneText, width / 2, currentY);
  ctx.restore();
  
  currentY += 50;
  
  ctx.save();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(paperX + 60, currentY);
  ctx.lineTo(paperX + paperWidth - 60, currentY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  
  currentY += 40;
  
  ctx.save();
  ctx.font = '28px "Noto Serif SC", serif';
  ctx.fillStyle = '#374151';
  ctx.textAlign = 'center';
  
  const goodLabel = '宜';
  ctx.fillStyle = '#059669';
  ctx.font = 'bold 28px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillText(goodLabel, width / 2 - 120, currentY);
  
  ctx.fillStyle = '#374151';
  ctx.font = '24px "Noto Serif SC", serif';
  ctx.fillText(fortune.good, width / 2 + 40, currentY);
  ctx.restore();
  
  currentY += 50;
  
  ctx.save();
  ctx.font = 'bold 28px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillStyle = '#C41E3A';
  ctx.textAlign = 'center';
  ctx.fillText('忌', width / 2 - 120, currentY);
  
  ctx.fillStyle = '#374151';
  ctx.font = '24px "Noto Serif SC", serif';
  ctx.fillText(fortune.bad, width / 2 + 40, currentY);
  ctx.restore();
  
  currentY += 50;
  
  ctx.save();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(paperX + 60, currentY);
  ctx.lineTo(paperX + paperWidth - 60, currentY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  
  currentY += 50;
  
  ctx.save();
  ctx.font = 'italic 28px "Noto Serif SC", serif';
  ctx.fillStyle = '#4B5563';
  ctx.textAlign = 'center';
  
  const poemText = `「${fortune.poem}」`;
  const poemY = wrapText(ctx, poemText, width / 2, currentY, paperWidth - 120, 42);
  ctx.restore();
  
  currentY = poemY + 10;
  
  ctx.save();
  ctx.font = '22px "Noto Serif SC", serif';
  ctx.fillStyle = '#6B7280';
  ctx.textAlign = 'center';
  ctx.fillText(`—— ${fortune.poemAuthor}`, width / 2, currentY);
  ctx.restore();
  
  currentY += 60;
  
  ctx.save();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(paperX + 60, currentY);
  ctx.lineTo(paperX + paperWidth - 60, currentY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  
  currentY += 50;
  
  const luckyBoxWidth = (paperWidth - 160) / 2;
  const luckyBoxHeight = 120;
  const luckyBoxY = currentY;
  
  ctx.save();
  const numGradient = ctx.createLinearGradient(0, luckyBoxY, 0, luckyBoxY + luckyBoxHeight);
  numGradient.addColorStop(0, '#FEF3C7');
  numGradient.addColorStop(1, '#FDE68A');
  ctx.fillStyle = numGradient;
  drawRoundedRect(ctx, paperX + 60, luckyBoxY, luckyBoxWidth, luckyBoxHeight, 12);
  ctx.fill();
  
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, paperX + 60, luckyBoxY, luckyBoxWidth, luckyBoxHeight, 12);
  ctx.stroke();
  
  ctx.font = '22px "Noto Serif SC", serif';
  ctx.fillStyle = '#92400E';
  ctx.textAlign = 'center';
  ctx.fillText('幸运数字', paperX + 60 + luckyBoxWidth / 2, luckyBoxY + 40);
  
  ctx.font = 'bold 48px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillStyle = fortune.luckyColorHex;
  ctx.fillText(String(fortune.luckyNumber), paperX + 60 + luckyBoxWidth / 2, luckyBoxY + 90);
  ctx.restore();
  
  ctx.save();
  const colorGradient = ctx.createLinearGradient(0, luckyBoxY, 0, luckyBoxY + luckyBoxHeight);
  colorGradient.addColorStop(0, '#FDF2F8');
  colorGradient.addColorStop(1, '#FCE7F3');
  ctx.fillStyle = colorGradient;
  drawRoundedRect(ctx, paperX + paperWidth - 60 - luckyBoxWidth, luckyBoxY, luckyBoxWidth, luckyBoxHeight, 12);
  ctx.fill();
  
  ctx.strokeStyle = '#EC4899';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, paperX + paperWidth - 60 - luckyBoxWidth, luckyBoxY, luckyBoxWidth, luckyBoxHeight, 12);
  ctx.stroke();
  
  ctx.font = '22px "Noto Serif SC", serif';
  ctx.fillStyle = '#9D174D';
  ctx.textAlign = 'center';
  ctx.fillText('幸运颜色', paperX + paperWidth - 60 - luckyBoxWidth / 2, luckyBoxY + 40);
  
  const colorCircleX = paperX + paperWidth - 60 - luckyBoxWidth / 2 - 50;
  const colorCircleY = luckyBoxY + 85;
  
  ctx.beginPath();
  ctx.arc(colorCircleX, colorCircleY, 22, 0, Math.PI * 2);
  ctx.fillStyle = fortune.luckyColorHex;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#D1D5DB';
  ctx.lineWidth = 1;
  ctx.stroke();
  
  ctx.font = 'bold 26px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillStyle = '#1A1A1A';
  ctx.textAlign = 'left';
  ctx.fillText(fortune.luckyColor, colorCircleX + 35, colorCircleY + 10);
  ctx.restore();
  
  currentY += luckyBoxHeight + 60;
  
  ctx.save();
  ctx.font = '20px "Ma Shan Zheng", "Noto Serif SC", serif';
  ctx.fillStyle = '#9CA3AF';
  ctx.textAlign = 'center';
  ctx.fillText('心诚则灵 · 每日一签', width / 2, currentY);
  ctx.restore();
  
  currentY += 30;
  
  ctx.save();
  ctx.font = '18px "Noto Serif SC", serif';
  ctx.fillStyle = '#D1D5DB';
  ctx.textAlign = 'center';
  ctx.fillText('扫码或搜索「每日幸运签」获取你的今日运势', width / 2, currentY);
  ctx.restore();
  
  return canvas.toDataURL('image/png', 1.0);
}

export function downloadImage(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function copyShareLink(fortune: Fortune): Promise<boolean> {
  try {
    const shareUrl = window.location.href;
    const shareData = {
      title: `我的今日${fortune.level}`,
      text: `${fortune.fortune} - ${fortune.poem}`,
      url: shareUrl,
    };
    
    if (navigator.share) {
      await navigator.share(shareData);
      return true;
    }
    
    if (navigator.clipboard) {
      const text = `【${fortune.level}】${fortune.fortune}\n「${fortune.poem}」\n—— ${fortune.poemAuthor}\n\n幸运数字：${fortune.luckyNumber}\n幸运颜色：${fortune.luckyColor}\n\n${shareUrl}`;
      await navigator.clipboard.writeText(text);
      return true;
    }
    
    return false;
  } catch {
    return false;
  }
}
