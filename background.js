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
            this.rotationSpeedX = (Math.random() - 0.5) * 0.02;
            this.rotationSpeedY = (Math.random() - 0.5) * 0.02;
            this.rotationSpeedZ = (Math.random() - 0.5) * 0.02;
            this.speedZ = Math.random() * 2 + 0.5;
            this.hue = Math.random() * 80 + 180; // Wider range: cyan to purple for better visibility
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
            
            // Draw cube faces with gradient - more visible and snappy
            const gradient = ctx.createLinearGradient(-size2d/2, -size2d/2, size2d/2, size2d/2);
            const alpha = Math.max(0.4, Math.min(0.9, scale * 1.2));
            gradient.addColorStop(0, `hsla(${this.hue}, 85%, 65%, ${alpha})`);
            gradient.addColorStop(0.5, `hsla(${this.hue + 20}, 90%, 60%, ${alpha * 0.9})`);
            gradient.addColorStop(1, `hsla(${this.hue + 40}, 85%, 55%, ${alpha * 0.7})`);
            
            ctx.fillStyle = gradient;
            ctx.strokeStyle = `hsla(${this.hue}, 100%, 75%, ${Math.min(1, alpha * 1.2)})`;
            ctx.lineWidth = Math.max(2, 3 / scale);
            
            // Draw cube (simplified 2D representation)
            const s = size2d / 2;
            ctx.beginPath();
            // Front face
            ctx.moveTo(-s, -s);
            ctx.lineTo(s, -s);
            ctx.lineTo(s, s);
            ctx.lineTo(-s, s);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            // Top face (perspective)
            ctx.beginPath();
            ctx.moveTo(-s, -s);
            ctx.lineTo(0, -s * 1.5);
            ctx.lineTo(s, -s);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            // Right face (perspective)
            ctx.beginPath();
            ctx.moveTo(s, -s);
            ctx.lineTo(s * 1.5, 0);
            ctx.lineTo(s, s);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            ctx.restore();
        }
    }
    
    // Particle system
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.6 + 0.4; // More visible particles
            this.hue = Math.random() * 80 + 180; // Wider color range
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        
        draw() {
            ctx.fillStyle = `hsla(${this.hue}, 70%, 70%, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Create cubes and particles
    const cubes = [];
    const particles = [];
    const numCubes = 8;
    const numParticles = 50;
    
    for (let i = 0; i < numCubes; i++) {
        cubes.push(new Cube());
    }
    
    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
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

