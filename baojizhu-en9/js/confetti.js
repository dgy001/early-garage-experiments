/**
 * Confetti.js - Monochrome Geometric Explosion
 */
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
canvas.id = 'confetti-canvas';
canvas.style.position = 'fixed';
canvas.style.top = '0';
canvas.style.left = '0';
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.pointerEvents = 'none';
canvas.style.zIndex = '9999';
document.body.appendChild(canvas);

let particles = [];

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

class Particle {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.vx = (Math.random() - 0.5) * 20;
        this.vy = (Math.random() - 0.5) * 20;
        this.size = Math.random() * 15 + 5;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.01;
        this.color = Math.random() > 0.5 ? '#000000' : '#ffffff';
        this.rotation = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.2;
        this.shape = Math.random() > 0.5 ? 'rect' : 'triangle';
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.5; // Gravity
        this.vx *= 0.95; // Friction
        this.vy *= 0.95;
        this.life -= this.decay;
        this.rotation += this.spin;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;

        if (this.shape === 'rect') {
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            if (this.color === '#ffffff') ctx.strokeRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else {
            ctx.beginPath();
            ctx.moveTo(0, -this.size / 2);
            ctx.lineTo(this.size / 2, this.size / 2);
            ctx.lineTo(-this.size / 2, this.size / 2);
            ctx.closePath();
            ctx.fill();
            if (this.color === '#ffffff') ctx.stroke();
        }

        ctx.restore();
    }
}

function bang() {
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }
}

function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Invert colors support
    if (document.body.classList.contains('invert-colors')) {
        // Just let them be, contrast handles itself mostly or we could flip logic
    }

    particles.forEach((p, index) => {
        p.update();
        p.draw();
        if (p.life <= 0) particles.splice(index, 1);
    });

    requestAnimationFrame(loop);
}

loop();

// Expose
window.confetti = { bang };
