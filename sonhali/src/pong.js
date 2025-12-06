class Vec
{
    constructor(x = 0, y = 0)
    {
        this.x = x;
        this.y = y;
    }
    get len()
    {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    set len(value) {
        const f = value / this.len;
        this.x *= f;
        this.y *= f;
    }
}

class Rect
{
    constructor(x = 0, y = 0)
    {
        this.pos = new Vec(0, 0);
        this.size = new Vec(x, y);
    }
    get left()
    {
        return this.pos.x - this.size.x / 2;
    }
    get right()
    {
        return this.pos.x + this.size.x / 2;
    }
    get top()
    {
        return this.pos.y - this.size.y / 2;
    }
    get bottom()
    {
        return this.pos.y + this.size.y / 2;
    }
}

class Ball extends Rect
{
    constructor()
    {
        super(10, 10);
        this.vel = new Vec;
    }
}

class Player extends Rect
{
    constructor()
    {
        super(20, 100);
        this.vel = new Vec;
        this.score = 0;

        this._lastPos = new Vec;
    }
    update(dt)
    {
        this.vel.y = (this.pos.y - this._lastPos.y) / dt;
        this._lastPos.y = this.pos.y;
    }
}

class Pong
{
    constructor(canvas)
    {
        this._canvas = canvas;
        this._context = canvas.getContext('2d');

        this.initialSpeed = 250;

        this.ball = new Ball;

        this.players = [
            new Player,
            new Player,
        ];

        this.players[0].pos.x = 40;
        this.players[1].pos.x = this._canvas.width - 40;
        this.players.forEach(p => p.pos.y = this._canvas.height / 2);

        let lastTime = null;
        this._frameCallback = (millis) => {
            if (lastTime !== null) {
                const diff = millis - lastTime;
                this.update(diff / 1000);
            }
            lastTime = millis;
            requestAnimationFrame(this._frameCallback);
        };

        this.CHAR_PIXEL = 10;
        this.CHARS = [
            '111101101101111',
            '010010010010010',
            '111001111100111',
            '111001111001111',
            '101101111001001',
            '111100111001111',
            '111100111101111',
            '111001001001001',
            '111101111101111',
            '111101111001111',
        ].map(str => {
            const canvas = document.createElement('canvas');
            const s = this.CHAR_PIXEL;
            canvas.height = s * 5;
            canvas.width = s * 3;
            const context = canvas.getContext('2d');
            context.fillStyle = '#fff';
            str.split('').forEach((fill, i) => {
                if (fill === '1') {
                    context.fillRect((i % 3) * s, (i / 3 | 0) * s, s, s);
                }
            });
            return canvas;
        });

        this.reset();
    }
    clear()
    {
        // Koyu mavi/mor gradyan arka plan
        const gradient = this._context.createLinearGradient(0, 0, 0, this._canvas.height);
        gradient.addColorStop(0, '#1a1a2e'); // Koyu mavi
        gradient.addColorStop(0.5, '#16213e'); // Orta mavi
        gradient.addColorStop(1, '#0f3460'); // Koyu mor-mavi
        this._context.fillStyle = gradient;
        this._context.fillRect(0, 0, this._canvas.width, this._canvas.height);
    }
    collide(player, ball)
    {
        if (player.left < ball.right && player.right > ball.left &&
            player.top < ball.bottom && player.bottom > ball.top) {
            ball.vel.x = -ball.vel.x * 1.05;
            const len = ball.vel.len;
            ball.vel.y += player.vel.y * .2;
            ball.vel.len = len;
        }
    }
    draw()
    {
        this.clear();

        this.drawRect(this.ball);
        this.players.forEach((player, index) => this.drawRect(player, index));

        this.drawScore();
    }
    drawRect(rect, playerIndex = -1)
    {
        if (playerIndex === 0) {
            // Sol paddle - Mavi
            this._context.fillStyle = '#4a90e2';
        } else if (playerIndex === 1) {
            // Sağ paddle - Kırmızı
            this._context.fillStyle = '#e24a4a';
        } else {
            // Top - Parlak sarı/turuncu
            const gradient = this._context.createRadialGradient(
                rect.pos.x, rect.pos.y, 0,
                rect.pos.x, rect.pos.y, rect.size.x / 2
            );
            gradient.addColorStop(0, '#ffd700'); // Altın sarı
            gradient.addColorStop(1, '#ff8c00'); // Koyu turuncu
            this._context.fillStyle = gradient;
        }
        this._context.fillRect(rect.left, rect.top, rect.size.x, rect.size.y);
    }
    drawScore()
    {
        const align = this._canvas.width / 3;
        const cw = this.CHAR_PIXEL * 4;
        
        // Kazananı belirle
        const winner = this.players[0].score > this.players[1].score ? 0 :
                      this.players[1].score > this.players[0].score ? 1 : -1;
        
        this.players.forEach((player, index) => {
            const chars = player.score.toString().split('');
            const offset = align * (index + 1) - (cw * chars.length / 2) + this.CHAR_PIXEL / 2;
            
            // Renkli skor metni
            let scoreColor;
            if (winner === index) {
                // Kazanan - Parlak yeşil
                scoreColor = '#00ff88';
            } else if (winner === -1) {
                // Berabere - Beyaz
                scoreColor = '#ffffff';
            } else {
                // Kaybeden - Gri
                scoreColor = '#888888';
            }
            
            // Her karakter için renkli canvas oluştur
            chars.forEach((char, pos) => {
                const originalChar = this.CHARS[char|0];
                if (!originalChar) return;
                
                // Yeni canvas oluştur ve renkli versiyonu çiz
                const charCanvas = document.createElement('canvas');
                charCanvas.width = originalChar.width;
                charCanvas.height = originalChar.height;
                const charContext = charCanvas.getContext('2d');
                
                // Orijinal canvas'ı çiz
                charContext.drawImage(originalChar, 0, 0);
                
                // Renkli versiyon oluştur (composite operation kullan)
                charContext.globalCompositeOperation = 'source-atop';
                charContext.fillStyle = scoreColor;
                charContext.fillRect(0, 0, charCanvas.width, charCanvas.height);
                
                this._context.drawImage(charCanvas, offset + pos * cw, 20);
            });
        });
    }
    play()
    {
        const b = this.ball;
        if (b.vel.x === 0 && b.vel.y === 0) {
            b.vel.x = 200 * (Math.random() > .5 ? 1 : -1);
            b.vel.y = 200 * (Math.random() * 2 - 1);
            b.vel.len = this.initialSpeed;
        }
    }
    reset()
    {
        const b = this.ball;
        b.vel.x = 0;
        b.vel.y = 0;
        b.pos.x = this._canvas.width / 2;
        b.pos.y = this._canvas.height / 2;
    }
    start()
    {
        requestAnimationFrame(this._frameCallback);
    }
    update(dt)
    {
        const cvs = this._canvas;
        const ball = this.ball;
        ball.pos.x += ball.vel.x * dt;
        ball.pos.y += ball.vel.y * dt;

        if (ball.right < 0 || ball.left > cvs.width) {
            ++this.players[ball.vel.x < 0 | 0].score;
            this.reset();
        }

        if (ball.vel.y < 0 && ball.top < 0 ||
            ball.vel.y > 0 && ball.bottom > cvs.height) {
            ball.vel.y = -ball.vel.y;
        }

        this.players[1].pos.y = ball.pos.y;

        this.players.forEach(player => {
            player.update(dt);
            this.collide(player, ball);
        });

        this.draw();
    }
}

const canvas = document.querySelector('#pong');
const pong = new Pong(canvas);

canvas.addEventListener('click', () => pong.play());

canvas.addEventListener('mousemove', event => {
    const scale = event.offsetY / event.target.getBoundingClientRect().height;
    pong.players[0].pos.y = canvas.height * scale;
});

pong.start();

