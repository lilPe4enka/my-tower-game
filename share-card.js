// share-card.js — генератор карточки рекорда в стиле Neo-Glass Arcade

export async function generateRecordCardBlob({
    score = 0,
    meters = 0,
    compareText = '',
    modeName = 'КЛАССИКА',
    titleName = 'Строитель',
    playerName = 'Игрок',
    skinName = 'Классика',
    skinColors = ['#8B5CF6', '#6366F1', '#06B6D4'],
    isNewRecord = false,
}) {
    const W = 720;
    const H = 900;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 1. Фон Deep Space
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0B0D17');
    bg.addColorStop(0.55, '#151934');
    bg.addColorStop(1, '#090B12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Мягкие световые пятна из цветов скина
    const c1 = skinColors[0] || '#8B5CF6';
    const c2 = skinColors[1] || '#06B6D4';
    const glow1 = ctx.createRadialGradient(140, 180, 20, 140, 180, 320);
    glow1.addColorStop(0, c1 + '55');
    glow1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(580, 720, 20, 580, 720, 340);
    glow2.addColorStop(0, c2 + '48');
    glow2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    // 2. Стеклянная карточка
    const pad = 44;
    ctx.fillStyle = 'rgba(16, 19, 34, 0.78)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 36);
    ctx.fill();
    ctx.stroke();

    // 3. Верхний бренд и бейдж режима
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 28px Rubik, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('БАШНЯ ХАЙПА', 84, 118);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.beginPath();
    ctx.roundRect(W - 270, 84, 186, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#67E8F9';
    ctx.font = '800 18px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(modeName.slice(0, 14), W - 177, 112);

    // 4. Имя и титул игрока
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
    ctx.font = '700 22px Rubik, sans-serif';
    ctx.fillText(playerName, W / 2, 200);

    ctx.fillStyle = '#FDE047';
    ctx.font = '800 24px Rubik, sans-serif';
    ctx.fillText(`«${titleName}»`, W / 2, 236);

    // 5. Мини-башня из цветов скина
    const layers = 5;
    for (let i = 0; i < layers; i++) {
        const bw = 210 - i * 24;
        const bh = 22;
        const bx = W / 2 - bw / 2;
        const by = 376 - i * 26;
        ctx.fillStyle = skinColors[i % skinColors.length] || c1;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 8);
        ctx.fill();
    }

    // 6. Главный счёт
    if (isNewRecord) {
        ctx.fillStyle = '#FBBF24';
        ctx.font = '900 20px Rubik, sans-serif';
        ctx.fillText('НОВЫЙ ЛИЧНЫЙ РЕКОРД', W / 2, 450);
    }

    const scoreGrad = ctx.createLinearGradient(0, 460, 0, 590);
    scoreGrad.addColorStop(0, '#FFFFFF');
    scoreGrad.addColorStop(1, '#C4B5FD');
    ctx.fillStyle = scoreGrad;
    ctx.font = '900 132px Rubik, sans-serif';
    ctx.fillText(String(score), W / 2, 575);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = '800 24px Rubik, sans-serif';
    ctx.fillText('ОЧКОВ', W / 2, 616);

    // 7. Плашка высоты и скина
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(84, 656, W - 168, 112, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px Rubik, sans-serif';
    ctx.fillText(`Высота: ${meters} м · ${compareText}`, W / 2, 704);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.68)';
    ctx.font = '700 20px Rubik, sans-serif';
    ctx.fillText(`Облик: ${skinName}`, W / 2, 742);

    // 8. Нижний призыв
    ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.font = '700 18px Rubik, sans-serif';
    ctx.fillText('Сможешь построить выше? · Башня хайпа', W / 2, 822);

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export async function shareOrDownloadRecordCard(data) {
    const blob = await generateRecordCardBlob(data);
    if (!blob) return false;

    const file = new File([blob], `tower-hype-${data.score}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
            await navigator.share({
                files: [file],
                title: 'Башня хайпа — мой рекорд',
                text: `Мой результат в «Башне хайпа»: ${data.score} очк. (${data.meters} м)!`,
            });
            return true;
        } catch (e) {
            // Пользователь отменил шеринг
            return false;
        }
    }

    // Fallback: скачиваем PNG-открытку
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tower-hype-${data.score}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
}
