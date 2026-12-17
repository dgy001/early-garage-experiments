/**
 * GFI: ZERO Foundation - Atmosphere & Radar
 */

// --- LIMBO ATMOSPHERE ---
const noiseCanvas = document.getElementById('atmosphere-canvas');
const nCtx = noiseCanvas.getContext('2d');
let timeFlow = 1.0;

function resizeNoise() {
    noiseCanvas.width = window.innerWidth;
    noiseCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeNoise);
resizeNoise();

function drawNoise() {
    const w = noiseCanvas.width;
    const h = noiseCanvas.height;
    const imageData = nCtx.createImageData(w, h);
    const data = imageData.data;

    // We only need to randomize a few pixels but for performance we can do it every N frames
    for (let i = 0; i < data.length; i += 4) {
        const val = Math.random() * 255;
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
        data[i + 3] = 40; // Alpha
    }
    nCtx.putImageData(imageData, 0, 0);
}

function noiseLoop() {
    // Dynamic speed based on timeFlow (Superhot mechanic)
    if (Math.random() < 0.3 * timeFlow) {
        drawNoise();
    }
    requestAnimationFrame(noiseLoop);
}
noiseLoop();

// --- RADAR CHART (Mastery Visualization) ---
class RadarChart {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.axes = ['Vocab', 'Grammar', 'Logic', 'Speed', 'Stamina'];
    }

    draw(values) { // values: array of 0-1
        const ctx = this.ctx;
        const size = this.canvas.width;
        const center = size / 2;
        const radius = size * 0.4;

        ctx.clearRect(0, 0, size, size);

        // Background Grid
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
            this._drawPolygon(center, center, radius * (i / 4), 5);
        }

        // Axes
        for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 / 5) * i - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(center, center);
            ctx.lineTo(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius);
            ctx.stroke();

            // Labels
            ctx.font = '10px DotGothic16';
            ctx.fillText(this.axes[i], center + Math.cos(angle) * radius * 1.1 - 15, center + Math.sin(angle) * radius * 1.1);
        }

        // Data Shape
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 / 5) * i - Math.PI / 2;
            const r = values[i] * radius;
            const x = center + Math.cos(angle) * r;
            const y = center + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
    }

    _drawPolygon(x, y, radius, sides) {
        const ctx = this.ctx;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const angle = (Math.PI * 2 / sides) * i - Math.PI / 2;
            ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
        }
        ctx.closePath();
        ctx.stroke();
    }
}

window.GFI_Visuals = {
    RadarChart,
    setTimeFlow: (f) => { timeFlow = f; }
};
