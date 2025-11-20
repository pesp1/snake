document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const finalScoreElement = document.getElementById('finalScore');
    const gameOverElement = document.getElementById('gameOver');
    const restartBtn = document.getElementById('restartBtn');
    
    // Game variables
    const gridSize = 20;
    const tileCount = canvas.width / gridSize;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    highScoreElement.textContent = highScore;
    
    // Snake
    let snake = [
        {x: 10, y: 10}
    ];
    let velocityX = 0;
    let velocityY = 0;
    
    // Food
    let food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Game loop
    function gameLoop() {
        // Clear canvas
        ctx.fillStyle = '#1F2937';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Move snake
        const head = {x: snake[0].x + velocityX, y: snake[0].y + velocityY};
        snake.unshift(head);
        
        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
            score += 10;
            scoreElement.textContent = score;
            
            // Generate new food
            food = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
        } else {
            snake.pop();
        }
        
        // Check game over conditions
        if (
            head.x < 0 || head.x >= tileCount || 
            head.y < 0 || head.y >= tileCount ||
            snake.slice(1).some(segment => segment.x === head.x && segment.y === head.y)
        ) {
            gameOver();
            return;
        }
        
        // Draw food
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
        
        // Draw snake
        ctx.fillStyle = '#10B981';
        snake.forEach((segment, index) => {
            // Make head slightly different
            const opacity = index === 0 ? 1 : 0.8 - (index * 0.01);
            ctx.globalAlpha = opacity > 0.3 ? opacity : 0.3;
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
            
            // Add eyes to head
            if (index === 0) {
                ctx.fillStyle = 'white';
                // Left eye
                ctx.fillRect(
                    segment.x * gridSize + 4, 
                    segment.y * gridSize + 4, 
                    4, 4
                );
                // Right eye
                ctx.fillRect(
                    segment.x * gridSize + 12, 
                    segment.y * gridSize + 4, 
                    4, 4
                );
                ctx.fillStyle = '#10B981';
            }
        });
        ctx.globalAlpha = 1;
        
        // Continue game loop
        setTimeout(gameLoop, 100);
    }
    
    // Game over function
    function gameOver() {
        gameOverElement.classList.remove('hidden');
        finalScoreElement.textContent = score;
        
        // Update high score if needed
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    }
    
    // Restart game
    function restartGame() {
        gameOverElement.classList.add('hidden');
        snake = [{x: 10, y: 10}];
        velocityX = 0;
        velocityY = 0;
        score = 0;
        scoreElement.textContent = score;
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        gameLoop();
    }
    
    // Event listeners
    document.addEventListener('keydown', (e) => {
        // Prevent reversing direction
        switch(e.key) {
            case 'ArrowUp':
                if (velocityY !== 1) {
                    velocityX = 0;
                    velocityY = -1;
                }
                break;
            case 'ArrowDown':
                if (velocityY !== -1) {
                    velocityX = 0;
                    velocityY = 1;
                }
                break;
            case 'ArrowLeft':
                if (velocityX !== 1) {
                    velocityX = -1;
                    velocityY = 0;
                }
                break;
            case 'ArrowRight':
                if (velocityX !== -1) {
                    velocityX = 1;
                    velocityY = 0;
                }
                break;
        }
    });
    
    // Touch controls for mobile
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, false);
    
    canvas.addEventListener('touchmove', (e) => {
        if (!touchStartX || !touchStartY) return;
        
        const touchEndX = e.touches[0].clientX;
        const touchEndY = e.touches[0].clientY;
        
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;
        
        // Determine swipe direction
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // Horizontal swipe
            if (diffX > 0 && velocityX !== 1) {
                // Left swipe
                velocityX = -1;
                velocityY = 0;
            } else if (diffX < 0 && velocityX !== -1) {
                // Right swipe
                velocityX = 1;
                velocityY = 0;
            }
        } else {
            // Vertical swipe
            if (diffY > 0 && velocityY !== 1) {
                // Up swipe
                velocityX = 0;
                velocityY = -1;
            } else if (diffY < 0 && velocityY !== -1) {
                // Down swipe
                velocityX = 0;
                velocityY = 1;
            }
        }
        
        touchStartX = 0;
        touchStartY = 0;
        e.preventDefault();
    }, false);
    
    restartBtn.addEventListener('click', restartGame);
    
    // Start the game
    gameLoop();
});