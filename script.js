// إدارة الشاشة الرئيسية والنافذة الانبثاقية
function startApp() {
    document.getElementById('landingScreen').classList.add('hidden');
}

function openAboutModal() {
    document.getElementById('aboutModal').classList.add('active');
}

function closeAboutModal(event) {
    if (event.target.id === 'aboutModal') {
        document.getElementById('aboutModal').classList.remove('active');
    }
}

function closeAboutModalForce() {
    document.getElementById('aboutModal').classList.remove('active');
}

// إدارة ورقة العمل والملصقات
const fileInput = document.getElementById('fileInput');
const a4Sheet = document.getElementById('a4Sheet');
let stickersData = [];
let activeElement = null;

fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => addStickerToSheet(img);
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
    fileInput.value = '';
});

function generateStickerCanvas(img, borderSize, borderColor) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const padding = borderSize + 15;

    canvas.width = img.width + (padding * 2);
    canvas.height = img.height + (padding * 2);

    if (borderSize > 0) {
        ctx.save();
        const dCanvas = document.createElement('canvas');
        dCanvas.width = canvas.width;
        dCanvas.height = canvas.height;
        const dCtx = dCanvas.getContext('2d');

        const steps = 36;
        for (let r = 1; r <= borderSize; r += 2) {
            for (let i = 0; i < steps; i++) {
                const angle = (i * 2 * Math.PI) / steps;
                const x = padding + Math.cos(angle) * r;
                const y = padding + Math.sin(angle) * r;
                dCtx.drawImage(img, x, y);
            }
        }

        dCtx.globalCompositeOperation = 'source-in';
        dCtx.fillStyle = borderColor;
        dCtx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;

        ctx.drawImage(dCanvas, 0, 0);
        ctx.restore();
    }

    ctx.drawImage(img, padding, padding);
    return canvas;
}

function addStickerToSheet(rawImg) {
    const borderSize = parseInt(document.getElementById('borderSize').value);
    const borderColor = document.getElementById('borderColor').value;

    const stickerCanvas = generateStickerCanvas(rawImg, borderSize, borderColor);
    
    const wrapper = document.createElement('div');
    wrapper.className = 'sticker-item';
    
    const defaultWidth = 140;
    const aspectRatio = stickerCanvas.height / stickerCanvas.width;
    wrapper.style.width = defaultWidth + 'px';
    wrapper.style.height = (defaultWidth * aspectRatio) + 'px';
    
    const offset = (stickersData.length * 20) % 200;
    wrapper.style.top = (40 + offset) + 'px';
    wrapper.style.left = (40 + offset) + 'px';

    const imgEl = document.createElement('img');
    imgEl.src = stickerCanvas.toDataURL();

    const handle = document.createElement('div');
    handle.className = 'resize-handle';

    wrapper.appendChild(imgEl);
    wrapper.appendChild(handle);
    a4Sheet.appendChild(wrapper);

    const stickerObj = { wrapper, rawImg, imgEl, aspectRatio };
    stickersData.push(stickerObj);

    setupTransformations(wrapper, handle, stickerObj);
}

function updateAllStickers() {
    const borderSize = parseInt(document.getElementById('borderSize').value);
    const borderColor = document.getElementById('borderColor').value;

    stickersData.forEach(item => {
        const newCanvas = generateStickerCanvas(item.rawImg, borderSize, borderColor);
        item.imgEl.src = newCanvas.toDataURL();
    });
}

function setupTransformations(el, handle, stickerObj) {
    let isDragging = false;
    let isResizing = false;
    let startX, startY, startWidth, startLeft, startTop;

    const minWidth = 30;
    const maxWidth = 550;

    el.addEventListener('mousedown', (e) => {
        if (e.target === handle) return;
        isDragging = true;
        selectSticker(el);

        startX = e.clientX;
        startY = e.clientY;
        startLeft = el.offsetLeft;
        startTop = el.offsetTop;
    });

    handle.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        isResizing = true;
        selectSticker(el);

        startX = e.clientX;
        startWidth = el.offsetWidth;
    });

    el.addEventListener('wheel', (e) => {
        e.preventDefault();
        selectSticker(el);
        
        const delta = e.deltaY < 0 ? 10 : -10;
        const currentWidth = el.offsetWidth;
        const newWidth = Math.min(maxWidth, Math.max(minWidth, currentWidth + delta));

        el.style.width = newWidth + 'px';
        el.style.height = (newWidth * stickerObj.aspectRatio) + 'px';
    });

    window.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            el.style.left = `${startLeft + dx}px`;
            el.style.top = `${startTop + dy}px`;
        } else if (isResizing) {
            const dx = startX - e.clientX;
            const newWidth = Math.min(maxWidth, Math.max(minWidth, startWidth + dx));
            el.style.width = newWidth + 'px';
            el.style.height = (newWidth * stickerObj.aspectRatio) + 'px';
        }
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
        isResizing = false;
    });
}

function selectSticker(el) {
    if (activeElement) activeElement.classList.remove('selected');
    activeElement = el;
    el.classList.add('selected');
}

window.addEventListener('keydown', (e) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && activeElement) {
        stickersData = stickersData.filter(item => item.wrapper !== activeElement);
        activeElement.remove();
        activeElement = null;
    }
});

function printSheet() {
    if (activeElement) activeElement.classList.remove('selected');
    window.print();
}