/**
 * 🐍 贪吃蛇游戏逻辑 - AI生成
 * 作者: OpenClaw + 💻 鲁班
 * 版本: 1.0
 */

class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 游戏状态
        this.snake = [{x: 10, y: 10}];
        this.food = this.generateFood();
        this.direction = {x: 0, y: 0};
        this.nextDirection = {x: 0, y: 0};
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameLoop = null;
        this.speed = 100; // 毫秒
        
        this.init();
    }
    
    init() {
        // 更新最高分显示
        document.getElementById('highScore').textContent = this.highScore;
        
        // 绑定按钮事件
        document.getElementById('startBtn').addEventListener('click', () => this.start());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('restartBtn').addEventListener('click', () => this.restart());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.restart());
        
        // 绑定键盘事件
        document.addEventListener('keydown', (e) => this.handleKey(e));
        
        // 初始绘制
        this.draw();
    }
    
    generateFood() {
        let food;
        do {
            food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === food.x && segment.y === food.y));
        return food;
    }
    
    start() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.gamePaused = false;
        this.direction = {x: 1, y: 0}; // 默认向右
        this.nextDirection = {x: 1, y: 0};
        
        document.getElementById('gameOver').classList.add('hidden');
        document.getElementById('startBtn').textContent = '游戏中...';
        document.getElementById('startBtn').disabled = true;
        
        this.gameLoop = setInterval(() => this.update(), this.speed);
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        document.getElementById('pauseBtn').textContent = this.gamePaused ? '继续' : '暂停';
    }
    
    restart() {
        this.stop();
        this.snake = [{x: 10, y: 10}];
        this.food = this.generateFood();
        this.direction = {x: 0, y: 0};
        this.nextDirection = {x: 0, y: 0};
        this.score = 0;
        this.gameRunning = false;
        this.gamePaused = false;
        
        document.getElementById('score').textContent = '0';
        document.getElementById('gameOver').classList.add('hidden');
        document.getElementById('startBtn').textContent = '开始游戏';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').textContent = '暂停';
        
        this.draw();
    }
    
    stop() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
    }
    
    handleKey(e) {
        if (!this.gameRunning || this.gamePaused) {
            // 游戏未开始或暂停时，只响应开始键
            if (e.key === ' ' && !this.gameRunning) {
                e.preventDefault();
                this.start();
            }
            return;
        }
        
        const keyMap = {
            'ArrowUp': {x: 0, y: -1},
            'ArrowDown': {x: 0, y: 1},
            'ArrowLeft': {x: -1, y: 0},
            'ArrowRight': {x: 1, y: 0},
            'w': {x: 0, y: -1},
            's': {x: 0, y: 1},
            'a': {x: -1, y: 0},
            'd': {x: 1, y: 0}
        };
        
        if (keyMap[e.key]) {
            e.preventDefault();
            const newDir = keyMap[e.key];
            
            // 防止反向移动
            if (newDir.x !== -this.direction.x || newDir.y !== -this.direction.y) {
                this.nextDirection = newDir;
            }
        }
        
        // 暂停键
        if (e.key === 'p' || e.key === 'P') {
            this.togglePause();
        }
    }
    
    update() {
        if (this.gamePaused) return;
        
        // 应用下一个方向
        this.direction = this.nextDirection;
        
        // 计算新头部位置
        const head = {
            x: this.snake[0].x + this.direction.x,
            y: this.snake[0].y + this.direction.y
        };
        
        // 检查撞墙
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // 检查撞到自己
        if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            this.gameOver();
            return;
        }
        
        // 移动蛇
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            document.getElementById('score').textContent = this.score;
            
            // 更新最高分
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('snakeHighScore', this.highScore);
                document.getElementById('highScore').textContent = this.highScore;
            }
            
            // 生成新食物
            this.food = this.generateFood();
            
            // 加速
            if (this.speed > 50) {
                this.speed -= 2;
                this.stop();
                this.gameLoop = setInterval(() => this.update(), this.speed);
            }
        } else {
            // 没吃到食物，移除尾部
            this.snake.pop();
        }
        
        this.draw();
    }
    
    gameOver() {
        this.stop();
        this.gameRunning = false;
        
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').classList.remove('hidden');
        document.getElementById('startBtn').textContent = '开始游戏';
        document.getElementById('startBtn').disabled = false;
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格（可选，半透明）
        this.ctx.strokeStyle = 'rgba(0, 212, 170, 0.1)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // 绘制蛇
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // 蛇头
                this.ctx.fillStyle = '#00d4aa';
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = '#00d4aa';
            } else {
                // 蛇身
                this.ctx.fillStyle = `rgba(0, 212, 170, ${1 - index * 0.05})`;
                this.ctx.shadowBlur = 0;
            }
            
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        });
        
        this.ctx.shadowBlur = 0;
        
        // 绘制食物
        this.ctx.fillStyle = '#e94560';
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = '#e94560';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }
}

// 启动游戏
window.onload = () => {
    new SnakeGame();
};