// Canvas setup
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Animation state
let animationId;
let isPaused = false;

// Ball class
class Ball {
    constructor(x, y, radius, color, dx, dy) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.dx = dx;
        this.dy = dy;
        this.originalX = x;
        this.originalY = y;
        this.originalDx = dx;
        this.originalDy = dy;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
        
        // Add a subtle glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    update() {
        // Bounce off walls
        if (this.x + this.radius > canvas.width || this.x - this.radius < 0) {
            this.dx = -this.dx;
        }
        if (this.y + this.radius > canvas.height || this.y - this.radius < 0) {
            this.dy = -this.dy;
        }

        // Keep ball within bounds
        if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
        }
        if (this.x - this.radius < 0) {
            this.x = this.radius;
        }
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
        }
        if (this.y - this.radius < 0) {
            this.y = this.radius;
        }

        // Update position
        this.x += this.dx;
        this.y += this.dy;
    }

    // Check collision with another ball
    checkCollision(otherBall) {
        const dx = this.x - otherBall.x;
        const dy = this.y - otherBall.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.radius + otherBall.radius) {
            // Collision detected - resolve it
            this.resolveCollision(otherBall);
        }
    }

    // Resolve collision between two balls
    resolveCollision(otherBall) {
        const dx = this.x - otherBall.x;
        const dy = this.y - otherBall.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance === 0) return; // Avoid division by zero
        
        // Normalize the collision vector
        const nx = dx / distance;
        const ny = dy / distance;
        
        // Relative velocity
        const relativeVelocityX = this.dx - otherBall.dx;
        const relativeVelocityY = this.dy - otherBall.dy;
        
        // Calculate relative velocity in terms of the normal direction
        const speed = relativeVelocityX * nx + relativeVelocityY * ny;
        
        // Don't resolve if balls are moving apart
        if (speed > 0) return;
        
        // Calculate impulse
        const impulse = 2 * speed / (this.radius + otherBall.radius);
        
        // Change velocities
        this.dx -= impulse * nx;
        this.dy -= impulse * ny;
        otherBall.dx += impulse * nx;
        otherBall.dy += impulse * ny;
        
        // Move balls apart to prevent sticking
        const overlap = (this.radius + otherBall.radius - distance) / 2;
        this.x += overlap * nx;
        this.y += overlap * ny;
        otherBall.x -= overlap * nx;
        otherBall.y -= overlap * ny;
    }

    reset() {
        this.x = this.originalX;
        this.y = this.originalY;
        this.dx = this.originalDx;
        this.dy = this.originalDy;
    }
}

// Create balls with the specified colors
const balls = [
    new Ball(100, 100, 20, '#ff0000', 3, 2),    // Red
    new Ball(200, 150, 25, '#0000ff', -2, 3),   // Blue
    new Ball(300, 200, 22, '#00ff00', 2, -2),   // Green
    new Ball(400, 250, 28, '#ffa500', -3, 1),   // Orange
    new Ball(500, 300, 24, '#ffffff', 1, -3),   // White
    new Ball(150, 300, 18, '#00ff00', -1, 4),   // Green ball 2
    new Ball(350, 100, 21, '#00ff00', 4, -1),   // Green ball 3
    new Ball(450, 400, 19, '#00ff00', -2, -3),  // Green ball 4
    new Ball(250, 450, 23, '#00ff00', 3, -2)    // Green ball 5
];

// Animation loop
function animate() {
    if (isPaused) return;
    
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Update ball positions
    balls.forEach(ball => {
        ball.update();
    });
    
    // Check for collisions between all balls
    for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
            balls[i].checkCollision(balls[j]);
        }
    }
    
    // Draw all balls
    balls.forEach(ball => {
        ball.draw();
    });
    
    // Continue animation
    animationId = requestAnimationFrame(animate);
}

// Control functions
function toggleAnimation() {
    if (isPaused) {
        isPaused = false;
        animate();
    } else {
        isPaused = true;
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
    }
}

function resetBalls() {
    balls.forEach(ball => ball.reset());
}

// Start animation
animate();

// Add some interactivity - click to add a new ball
canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Random color from the existing palette
    const colors = ['#ff0000', '#0000ff', '#00ff00', '#ffa500', '#ffffff'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    // Random size and velocity
    const radius = Math.random() * 20 + 15;
    const dx = (Math.random() - 0.5) * 6;
    const dy = (Math.random() - 0.5) * 6;
    
    const newBall = new Ball(x, y, radius, randomColor, dx, dy);
    balls.push(newBall);
});

// Handle window resize
window.addEventListener('resize', () => {
    // You can add resize logic here if needed
});
