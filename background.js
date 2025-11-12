// Animated 3D Background with Rotating Cubes
(function() {
    const canvas = document.createElement('canvas');
    const container = document.getElementById('animatedBackground');
    if (!container) return;
    
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Cube class
    class Cube {
        constructor() {
            this.size = Math.random() * 60 + 30;
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.z = Math.random() * 1000 - 500;
            this.rotationX = Math.random() * Math.PI * 2;
            this.rotationY = Math.random() * Math.PI * 2;
            this.rotationZ = Math.random() * Math.PI * 2;
            this.rotationSpeedX = (Math.random() - 0.5) * 0.005; // Much slower rotation
            this.rotationSpeedY = (Math.random() - 0.5) * 0.005;
            this.rotationSpeedZ = (Math.random() - 0.5) * 0.005;
            this.speedZ = Math.random() * 0.8 + 0.3; // Slower movement
            // No hue needed for monochrome, but keep for potential future use
            this.hue = 0;
        }
        
        update() {
            this.rotationX += this.rotationSpeedX;
            this.rotationY += this.rotationSpeedY;
            this.rotationZ += this.rotationSpeedZ;
            this.z += this.speedZ;
            
            if (this.z > 500) {
                this.z = -500;
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
            }
        }
        
        draw() {
            const scale = 200 / (200 + this.z);
            const x2d = this.x;
            const y2d = this.y;
            const size2d = this.size * scale;
            
            if (scale <= 0) return;
            
            ctx.save();
            ctx.translate(x2d, y2d);
            ctx.rotate(this.rotationZ);
            ctx.scale(scale, scale);
            
            // Draw cube as wireframe/outline only - tech style, monochrome
            const alpha = Math.max(0.5, Math.min(0.8, scale * 1.2)); // More visible for tech aesthetic
            const lightness = 75; // Light gray/white for tech look
            ctx.strokeStyle = `hsla(0, 0%, ${lightness}%, ${alpha})`; // Monochrome - gray/white
            ctx.lineWidth = Math.max(1.5, 2.5 / scale);
            ctx.fillStyle = 'transparent'; // No fill
            
            // Draw cube wireframe (3D perspective outline) - solid lines for tech look
            const s = size2d / 2;
            
            // Front face outline (square)
            ctx.beginPath();
            ctx.moveTo(-s, -s);
            ctx.lineTo(s, -s);
            ctx.lineTo(s, s);
            ctx.lineTo(-s, s);
            ctx.closePath();
            ctx.stroke();
            
            // Back face outline (smaller, offset)
            const backOffset = s * 0.3;
            ctx.beginPath();
            ctx.moveTo(-s + backOffset, -s - backOffset);
            ctx.lineTo(s + backOffset, -s - backOffset);
            ctx.lineTo(s + backOffset, s - backOffset);
            ctx.lineTo(-s + backOffset, s - backOffset);
            ctx.closePath();
            ctx.stroke();
            
            // Connect front to back (perspective lines)
            ctx.beginPath();
            ctx.moveTo(-s, -s);
            ctx.lineTo(-s + backOffset, -s - backOffset);
            ctx.moveTo(s, -s);
            ctx.lineTo(s + backOffset, -s - backOffset);
            ctx.moveTo(s, s);
            ctx.lineTo(s + backOffset, s - backOffset);
            ctx.moveTo(-s, s);
            ctx.lineTo(-s + backOffset, s - backOffset);
            ctx.stroke();
            
            ctx.restore();
        }
    }
    
    // Particle system
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.5 + 0.8; // Smaller particles
            this.speedX = (Math.random() - 0.5) * 0.2; // Slower movement
            this.speedY = (Math.random() - 0.5) * 0.2;
            this.opacity = Math.random() * 0.3 + 0.2; // More visible particles
            this.hue = 0; // Monochrome
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        
        draw() {
            // Monochrome particles - tech style
            ctx.fillStyle = `hsla(0, 0%, 70%, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            // Add small glow effect
            ctx.shadowBlur = 3;
            ctx.shadowColor = `rgba(255, 255, 255, ${this.opacity * 0.5})`;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
    
    // Create cubes and particles - tech aesthetic
    const cubes = [];
    const particles = [];
    const numCubes = 8; // More cubes for tech look
    const numParticles = 40; // More particles
    
    for (let i = 0; i < numCubes; i++) {
        cubes.push(new Cube());
    }
    
    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }
    
    // Draw tech grid background
    function drawGrid() {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 0.5;
        const gridSize = 60;
        
        // Vertical lines
        for (let x = 0; x < canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y < canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
        
        // Add some diagonal accent lines for tech feel
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 0.5;
        const diagonalSpacing = 120;
        for (let i = -canvas.height; i < canvas.width + canvas.height; i += diagonalSpacing) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i + canvas.height, canvas.height);
            ctx.stroke();
        }
    }
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw subtle grid
        drawGrid();
        
        // Update and draw cubes
        cubes.forEach(cube => {
            cube.update();
            cube.draw();
        });
        
        // Update and draw particles
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    // Start animation
    animate();
})();

