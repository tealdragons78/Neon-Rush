// Game Configuration
const CONFIG = {
    width: 1200,
    height: 600,
    gravity: 0.8,
    jumpForce: -16,
    baseSpeed: 7,
    playerSize: 30,
    autoJumpInterval: 150, // milliseconds between auto-jumps when holding
    horizontalJumpBoost: 2 // horizontal momentum on jump
};



// Player Modes
const MODES = {
    CUBE: 'cube',
    UFO: 'ufo',
    SHIP: 'ship',
    WAVE: 'wave',
    BALL: 'ball'
};

// Particle System
class Particle {
    constructor(x, y, color, vx, vy) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = vx;
        this.vy = vy;
        this.life = 1;
        this.size = Math.random() * 4 + 2;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 0.03; // Faster decay = fewer particles
        this.vy += 0.3;
    }
    
    draw(ctx) {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.globalAlpha = 1;
    }
}

// Player Class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.playerSize;
        this.height = CONFIG.playerSize;
        this.velocityY = 0;
        this.velocityX = 0;
        this.mode = MODES.CUBE;
        this.isGrounded = false;
        this.rotation = 0;
        this.gravityFlipped = false;
        this.trail = [];
        this.color = '#00ffff';
    }
    
    jump() {
        if (this.mode === MODES.CUBE && this.isGrounded) {
            this.velocityY = CONFIG.jumpForce * (this.gravityFlipped ? -1 : 1);
            this.velocityX = CONFIG.horizontalJumpBoost; // Add horizontal momentum
            this.isGrounded = false;
            game.playSound('jump');
        } else if (this.mode === MODES.UFO) {
            // Smoother UFO control with gradual acceleration
            this.velocityY = -6 * (this.gravityFlipped ? -1 : 1);
            this.velocityX = CONFIG.horizontalJumpBoost * 0.5;
            game.playSound('jump');
        } else if (this.mode === MODES.SHIP) {
            this.velocityY = -7 * (this.gravityFlipped ? -1 : 1);
            this.velocityX = CONFIG.horizontalJumpBoost * 0.7;
        } else if (this.mode === MODES.WAVE) {
            this.velocityY = -11 * (this.gravityFlipped ? -1 : 1);
            this.velocityX = CONFIG.horizontalJumpBoost * 0.6;
        } else if (this.mode === MODES.BALL && this.isGrounded) {
            this.velocityY = CONFIG.jumpForce * (this.gravityFlipped ? -1 : 1);
            this.velocityX = CONFIG.horizontalJumpBoost * 1.2;
            this.isGrounded = false;
            this.gravityFlipped = !this.gravityFlipped;
            game.playSound('jump');
        }
    }
    
    update() {
        const gravity = CONFIG.gravity * (this.gravityFlipped ? -1 : 1);
        
        if (this.mode === MODES.SHIP) {
            this.velocityY += gravity * 0.5;
        } else if (this.mode === MODES.WAVE) {
            // Wave mode has no gravity
        } else if (this.mode === MODES.UFO) {
            // UFO has lighter gravity for smoother control
            this.velocityY += gravity * 0.4;
            // Cap UFO velocity for smoother movement
            const maxVelocity = 8;
            if (this.velocityY > maxVelocity) this.velocityY = maxVelocity;
            if (this.velocityY < -maxVelocity) this.velocityY = -maxVelocity;
        } else {
            this.velocityY += gravity;
        }
        
        // Apply horizontal velocity with friction
        this.x += this.velocityX;
        this.velocityX *= 0.92; // Friction
        
        this.y += this.velocityY;
        
        // Ground collision
        const groundY = this.gravityFlipped ? 0 : CONFIG.height - this.height;
        if ((this.gravityFlipped && this.y <= groundY) || (!this.gravityFlipped && this.y >= groundY)) {
            this.y = groundY;
            this.velocityY = 0;
            this.isGrounded = true;
        } else {
            this.isGrounded = false;
        }
        
        // Keep player in bounds horizontally
        if (this.x < 50) this.x = 50;
        if (this.x > 200) this.x = 200;
        
        // Rotation for cube and ball
        if (this.mode === MODES.CUBE || this.mode === MODES.BALL) {
            this.rotation += 0.12;
        }
        
        // Add trail (reduced for performance)
        if (Math.random() < 0.5) { // Only add trail 50% of the time
            this.trail.push({x: this.x, y: this.y, alpha: 1});
        }
        if (this.trail.length > 8) this.trail.shift(); // Reduced from 15 to 8
        this.trail.forEach(t => t.alpha -= 0.12); // Faster fade
    }
    
    draw(ctx) {
        // Draw trail (optimized - no glow on trail)
        this.trail.forEach((t, i) => {
            ctx.globalAlpha = t.alpha * 0.5;
            ctx.fillStyle = this.color;
            const size = this.width * (0.3 + t.alpha * 0.3);
            ctx.fillRect(t.x + (this.width - size) / 2, t.y + (this.height - size) / 2, size, size);
        });
        ctx.globalAlpha = 1;
        
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        
        if (this.mode === MODES.CUBE || this.mode === MODES.BALL) {
            ctx.rotate(this.rotation);
        }
        
        // Reduced glow for performance
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        // Draw based on mode with enhanced visuals
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        switch(this.mode) {
            case MODES.CUBE:
                // Inner glow
                ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
                ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
                // Inner detail
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 2;
                ctx.strokeRect(-this.width/3, -this.height/3, this.width*0.66, this.height*0.66);
                break;
            case MODES.UFO:
                // UFO dome
                ctx.beginPath();
                ctx.ellipse(0, -5, this.width/2, this.height/3, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                // UFO base
                ctx.beginPath();
                ctx.ellipse(0, 5, this.width/1.5, this.height/4, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                // Light beam
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.moveTo(-10, 10);
                ctx.lineTo(-15, 30);
                ctx.lineTo(15, 30);
                ctx.lineTo(10, 10);
                ctx.closePath();
                ctx.fill();
                ctx.globalAlpha = 1;
                break;
            case MODES.SHIP:
                // Ship body
                ctx.beginPath();
                ctx.moveTo(this.width/2, 0);
                ctx.lineTo(-this.width/2, this.height/2);
                ctx.lineTo(-this.width/3, 0);
                ctx.lineTo(-this.width/2, -this.height/2);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                // Thruster flame
                ctx.globalAlpha = 0.7;
                ctx.fillStyle = '#ff6600';
                ctx.beginPath();
                ctx.moveTo(-this.width/2, -this.height/4);
                ctx.lineTo(-this.width/2 - 15, 0);
                ctx.lineTo(-this.width/2, this.height/4);
                ctx.closePath();
                ctx.fill();
                ctx.globalAlpha = 1;
                break;
            case MODES.WAVE:
                // Wave with sine pattern
                ctx.beginPath();
                for(let i = 0; i <= 20; i++) {
                    const angle = (i / 20) * Math.PI * 2;
                    const r = this.width / 2 + Math.sin(angle * 3) * 5;
                    const x = Math.cos(angle) * r;
                    const y = Math.sin(angle) * r;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            case MODES.BALL:
                // Ball with inner circle
                ctx.beginPath();
                ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, 0, this.width/3, 0, Math.PI * 2);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.stroke();
                break;
        }
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// Obstacle Class
class Obstacle {
    constructor(x, y, width, height, type = 'spike') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.color = '#ff0066';
    }
    
    update(speed) {
        this.x -= speed;
    }
    
    draw(ctx) {
        // Reduced glow for performance
        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;
        
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        if (this.type === 'spike') {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + this.height);
            ctx.lineTo(this.x + this.width / 2, this.y);
            ctx.lineTo(this.x + this.width, this.y + this.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            // Inner detail
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(this.x + this.width * 0.3, this.y + this.height * 0.6);
            ctx.lineTo(this.x + this.width / 2, this.y + this.height * 0.2);
            ctx.lineTo(this.x + this.width * 0.7, this.y + this.height * 0.6);
            ctx.stroke();
        } else if (this.type === 'block') {
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.strokeRect(this.x, this.y, this.width, this.height);
            
            // Inner glow
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x + 5, this.y + 5, this.width - 10, this.height - 10);
        } else if (this.type === 'ceiling-spike') {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + this.width / 2, this.y + this.height);
            ctx.lineTo(this.x + this.width, this.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            // Inner detail
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(this.x + this.width * 0.3, this.y + this.height * 0.4);
            ctx.lineTo(this.x + this.width / 2, this.y + this.height * 0.8);
            ctx.lineTo(this.x + this.width * 0.7, this.y + this.height * 0.4);
            ctx.stroke();
        }
        
        ctx.shadowBlur = 0;
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// Portal Class
class Portal {
    constructor(x, type) {
        this.x = x;
        this.y = 0;
        this.width = 40;
        this.height = CONFIG.height;
        this.type = type; // 'mode' or 'gravity'
        this.mode = null;
        this.color = type === 'gravity' ? '#ffff00' : '#00ff00';
    }
    
    update(speed) {
        this.x -= speed;
    }
    
    draw(ctx) {
        // Animated portal effect
        const time = Date.now() * 0.003;
        
        // Portal glow
        ctx.shadowBlur = 30;
        ctx.shadowColor = this.color;
        
        // Draw portal with gradient
        const gradient = ctx.createLinearGradient(this.x, 0, this.x + this.width, 0);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(0.5, this.color.replace(')', ', 0.4)').replace('rgb', 'rgba'));
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Animated border
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 10]);
        ctx.lineDashOffset = -time * 20;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        ctx.setLineDash([]);
        
        // Draw icon with glow
        ctx.shadowBlur = 20;
        ctx.fillStyle = this.color;
        ctx.font = 'bold 32px Orbitron';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const icon = this.type === 'gravity' ? '↕' : this.mode?.toUpperCase()[0] || 'M';
        ctx.fillText(icon, this.x + this.width/2, CONFIG.height/2);
        
        // Particles around portal
        for (let i = 0; i < 3; i++) {
            const particleY = CONFIG.height * (0.3 + i * 0.2) + Math.sin(time * 2 + i) * 20;
            ctx.globalAlpha = 0.6;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, particleY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// Collectible Class
class Collectible {
    constructor(x, y, type = 'coin') {
        this.x = x;
        this.y = y;
        this.size = 20;
        this.type = type;
        this.collected = false;
        this.rotation = 0;
    }
    
    update(speed) {
        this.x -= speed;
        this.rotation += 0.1;
    }
    
    draw(ctx) {
        if (this.collected) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        if (this.type === 'coin') {
            // Reduced glow
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffff00';
            
            // Coin body
            ctx.fillStyle = '#ffff00';
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.size/2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Inner circle
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.size/3, 0, Math.PI * 2);
            ctx.stroke();
            
            // Sparkle effect
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-2, -this.size/4, 4, this.size/8);
            ctx.fillRect(-this.size/4, -2, this.size/8, 4);
            
            ctx.shadowBlur = 0;
        }
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x - this.size/2,
            y: this.y - this.size/2,
            width: this.size,
            height: this.size
        };
    }
}

// Platform Class (safe to stand on)
class Platform {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = '#00aaff';
    }
    
    update(speed) {
        this.x -= speed;
    }
    
    draw(ctx) {
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Grid pattern
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        for (let i = 0; i < this.width; i += 10) {
            ctx.beginPath();
            ctx.moveTo(this.x + i, this.y);
            ctx.lineTo(this.x + i, this.y + this.height);
            ctx.stroke();
        }
        
        ctx.shadowBlur = 0;
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
    
    checkPlayerCollision(player) {
        const playerBounds = player.getBounds();
        const platformBounds = this.getBounds();
        
        // Extended hitbox - reaches 15px below the platform
        const hitboxExtension = 15;
        
        // Check if player is landing on top of platform (with extended hitbox)
        if (playerBounds.x + playerBounds.width > platformBounds.x &&
            playerBounds.x < platformBounds.x + platformBounds.width &&
            playerBounds.y + playerBounds.height >= platformBounds.y &&
            playerBounds.y + playerBounds.height <= platformBounds.y + hitboxExtension &&
            player.velocityY >= 0) {
            return 'top';
        }
        return null;
    }
}

// Wheel Class (rotating spike)
class Wheel {
    constructor(x, y, radius = 30) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.rotation = 0;
        this.color = '#ff0066';
        this.spikes = 8;
    }
    
    update(speed) {
        this.x -= speed;
        this.rotation += 0.1;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.radius, this.y + this.radius);
        ctx.rotate(this.rotation);
        
        // Glow effect
        ctx.shadowBlur = 25;
        ctx.shadowColor = this.color;
        
        // Draw center circle
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw spikes
        for (let i = 0; i < this.spikes; i++) {
            const angle = (i / this.spikes) * Math.PI * 2;
            
            ctx.fillStyle = this.color;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(
                Math.cos(angle - 0.2) * this.radius,
                Math.sin(angle - 0.2) * this.radius
            );
            ctx.lineTo(
                Math.cos(angle) * (this.radius + 10),
                Math.sin(angle) * (this.radius + 10)
            );
            ctx.lineTo(
                Math.cos(angle + 0.2) * this.radius,
                Math.sin(angle + 0.2) * this.radius
            );
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        
        ctx.shadowBlur = 0;
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.radius * 2,
            height: this.radius * 2
        };
    }
}

// Jump Pad Class
class JumpPad {
    constructor(x, y, power = 1.5) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 20;
        this.power = power;
        this.active = false;
    }
    
    update(speed) {
        this.x -= speed;
        if (this.active) {
            this.active = false;
        }
    }
    
    draw(ctx) {
        const glowColor = this.active ? '#ffff00' : '#00ff00';
        
        // Enhanced glow
        ctx.shadowBlur = this.active ? 30 : 20;
        ctx.shadowColor = glowColor;
        
        ctx.fillStyle = glowColor;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        // Draw pad with rounded corners effect
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Inner glow
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(this.x + 5, this.y + 5, this.width - 10, this.height - 10);
        
        // Draw animated arrow
        const bounce = this.active ? 5 : Math.sin(Date.now() * 0.005) * 3;
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, this.y - 15 - bounce);
        ctx.lineTo(this.x + this.width/2 - 12, this.y - bounce);
        ctx.lineTo(this.x + this.width/2 + 12, this.y - bounce);
        ctx.closePath();
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// Text Class (decorative, no collision)
class TextObject {
    constructor(x, y, text, color = '#00ffff', size = 24) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.size = size;
    }
    
    update(speed) {
        this.x -= speed;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.font = `bold ${this.size}px Orbitron`;
        ctx.fillText(this.text, this.x, this.y);
        ctx.shadowBlur = 0;
        ctx.restore();
    }
}

// Level Generator with unique, longer levels
class LevelGenerator {
    static generateLevel(levelNum) {
        // Check if there's a custom override for this level
        const customLevels = JSON.parse(localStorage.getItem('officialLevelOverrides') || '{}');
        
        if (customLevels[levelNum]) {
            // Use custom level data
            return this.convertEditorToGameLevel(customLevels[levelNum], levelNum);
        }
        
        // Otherwise generate default level
        const level = {
            obstacles: [],
            portals: [],
            collectibles: [],
            jumpPads: [],
            platforms: [],
            wheels: [],
            textObjects: [],
            speed: CONFIG.baseSpeed + (levelNum - 1) * 0.4,
            length: 8000 + levelNum * 2000, // Much longer levels
            bgColor: this.getLevelColor(levelNum),
            theme: this.getLevelTheme(levelNum)
        };
        
        // Generate unique level patterns based on level number
        switch(levelNum) {
            case 1: this.generateLevel1(level); break;
            case 2: this.generateLevel2(level); break;
            case 3: this.generateLevel3(level); break;
            case 4: this.generateLevel4(level); break;
            case 5: this.generateLevel5(level); break;
            case 6: this.generateLevel6(level); break;
            case 7: this.generateLevel7(level); break;
            case 8: this.generateLevel8(level); break;
            case 9: this.generateLevel9(level); break;
            case 10: this.generateLevel10(level); break;
            case 11: this.generateLevel11(level); break;
            case 12: this.generateLevel12(level); break;
            case 13: this.generateLevel13(level); break;
            case 14: this.generateLevel14(level); break;
            case 15: this.generateLevel15(level); break;
            case 16: this.generateLevel16(level); break;
            case 17: this.generateLevel17(level); break;
            case 18: this.generateLevel18(level); break;
            case 19: this.generateLevel19(level); break;
            case 20: this.generateLevel20(level); break;
            case 21: this.generateLevel21(level); break;
            case 22: this.generateLevel22(level); break;
            case 23: this.generateLevel23(level); break;
            case 24: this.generateLevel24(level); break;
            case 25: this.generateLevel25(level); break;
            case 26: this.generateLevel26(level); break;
            case 27: this.generateLevel27(level); break;
            case 28: this.generateLevel28(level); break;
            case 29: this.generateLevel29(level); break;
            case 30: this.generateLevel30(level); break;
            case 28: this.generateLevel28(level); break;
            case 29: this.generateLevel29(level); break;
            case 30: this.generateLevel30(level); break;
        }
        
        // Clean up obstacles that overlap with portals
        this.removeObstaclesNearPortals(level);
        
        return level;
    }
    
    // Remove obstacles that are too close to portals
    static removeObstaclesNearPortals(level) {
        const portalClearance = 150; // Distance to clear around portals
        
        level.obstacles = level.obstacles.filter(obstacle => {
            for (let portal of level.portals) {
                const distance = Math.abs(obstacle.x - portal.x);
                if (distance < portalClearance) {
                    return false; // Remove this obstacle
                }
            }
            return true; // Keep this obstacle
        });
    }
    
    // Convert editor objects to game level (for custom overrides)
    static convertEditorToGameLevel(customData, levelNum) {
        const level = {
            obstacles: [],
            portals: [],
            collectibles: [],
            jumpPads: [],
            platforms: [],
            wheels: [],
            textObjects: [],
            speed: customData.speed || (CONFIG.baseSpeed + (levelNum - 1) * 0.4),
            length: 10000,
            bgColor: this.getLevelColor(levelNum),
            theme: this.getLevelTheme(levelNum)
        };
        
        customData.objects.forEach(obj => {
            if (obj.type === 'spike') {
                level.obstacles.push(new Obstacle(obj.x, obj.y, 30, 40, 'spike'));
            } else if (obj.type === 'block') {
                level.obstacles.push(new Obstacle(obj.x, obj.y, 40, 60, 'block'));
            } else if (obj.type === 'platform') {
                level.platforms.push(new Platform(obj.x, obj.y, 80, 20));
            } else if (obj.type === 'wheel') {
                level.wheels.push(new Wheel(obj.x, obj.y, 30));
            } else if (obj.type === 'ceiling-spike') {
                level.obstacles.push(new Obstacle(obj.x, obj.y, 30, 40, 'ceiling-spike'));
            } else if (obj.type === 'coin') {
                level.collectibles.push(new Collectible(obj.x + 20, obj.y + 20));
            } else if (obj.type === 'jumppad') {
                level.jumpPads.push(new JumpPad(obj.x, obj.y, 1.5));
            } else if (obj.type === 'portal-gravity') {
                const portal = new Portal(obj.x, 'gravity');
                level.portals.push(portal);
            } else if (obj.type === 'portal-stop-gravity') {
                const portal = new Portal(obj.x, 'gravity');
                level.portals.push(portal);
            } else if (obj.type === 'portal-ufo') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.UFO;
                level.portals.push(portal);
            } else if (obj.type === 'portal-stop-ufo') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.CUBE;
                level.portals.push(portal);
            } else if (obj.type === 'portal-ball') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.BALL;
                level.portals.push(portal);
            } else if (obj.type === 'portal-stop-ball') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.CUBE;
                level.portals.push(portal);
            } else if (obj.type === 'portal-ship') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.SHIP;
                level.portals.push(portal);
            } else if (obj.type === 'portal-wave') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.WAVE;
                level.portals.push(portal);
            } else if (obj.type === 'text') {
                level.textObjects.push(new TextObject(obj.x, obj.y, obj.text, obj.color, obj.size));
            }
        });
        
        return level;
    }
    
    // Level 1: Tutorial - Simple spikes with rhythm
    static generateLevel1(level) {
        // Welcome text
        level.textObjects.push(new TextObject(900, 200, 'WELCOME TO NEON RUSH!', '#00ffff', 32));
        level.textObjects.push(new TextObject(1500, 300, 'Jump with SPACE or CLICK', '#ffff00', 24));
        
        let x = 800;
        for (let i = 0; i < 80; i++) {
            // Rhythmic spike pattern
            if (i % 8 === 0 || i % 8 === 2) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 40, 30, 40, 'spike'));
            }
            // Double spike challenge
            if (i % 16 === 10) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 40, 30, 40, 'spike'));
                level.obstacles.push(new Obstacle(x + 50, CONFIG.height - 40, 30, 40, 'spike'));
            }
            // Coins in safe spots
            if (i % 6 === 3) {
                level.collectibles.push(new Collectible(x, CONFIG.height - 150));
            }
            // Jump pad every so often
            if (i % 20 === 15) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 1.3));
                level.collectibles.push(new Collectible(x + 100, CONFIG.height - 250));
            }
            x += 160;
        }
        
        // End text
        level.textObjects.push(new TextObject(x - 500, 250, 'GOOD LUCK!', '#ff00ff', 28));
    }
    
    // Level 2: Jump Pads and Platforms
    static generateLevel2(level) {
        let x = 800;
        for (let i = 0; i < 90; i++) {
            // Jump pad sequences
            if (i % 10 === 0) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 1.6));
                level.collectibles.push(new Collectible(x + 80, CONFIG.height - 280));
                level.collectibles.push(new Collectible(x + 160, CONFIG.height - 200));
            }
            // Spike clusters
            if (i % 7 === 3) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 45, 30, 45, 'spike'));
                level.obstacles.push(new Obstacle(x + 35, CONFIG.height - 45, 30, 45, 'spike'));
            }
            // Platform blocks
            if (i % 15 === 8) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 150, 80, 30, 'block'));
                level.collectibles.push(new Collectible(x + 40, CONFIG.height - 180));
            }
            x += 145;
        }
    }
    
    // Level 3: UFO Mode - Vertical Navigation
    static generateLevel3(level) {
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.UFO;
        x += 200;
        
        for (let i = 0; i < 100; i++) {
            // Alternating obstacles creating tunnels
            if (i % 5 === 0) {
                const height = 80 + Math.sin(i * 0.5) * 40;
                level.obstacles.push(new Obstacle(x, CONFIG.height - height, 40, height, 'block'));
            }
            if (i % 5 === 2) {
                const height = 80 + Math.cos(i * 0.5) * 40;
                level.obstacles.push(new Obstacle(x, 0, 40, height, 'block'));
            }
            // Coins in the middle path
            if (i % 4 === 1) {
                const coinY = CONFIG.height / 2 + Math.sin(i * 0.3) * 80;
                level.collectibles.push(new Collectible(x, coinY));
            }
            // Narrow gaps with gravity portal before
            if (i % 12 === 8) {
                level.portals.push(new Portal(x - 100, 'gravity')); // Add gravity portal before
                level.obstacles.push(new Obstacle(x, CONFIG.height - 200, 40, 200, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 40, 200, 'block'));
            }
            x += 135;
        }
    }
    
    // Level 4: Gravity Flip Mastery
    static generateLevel4(level) {
        let x = 800;
        let isFlipped = false;
        
        for (let i = 0; i < 110; i++) {
            // Gravity portals at strategic points
            if (i % 18 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
                isFlipped = !isFlipped;
            }
            
            // Obstacles that require gravity awareness
            if (i % 5 === 0) {
                if (isFlipped) {
                    level.obstacles.push(new Obstacle(x, 0, 30, 55, 'ceiling-spike'));
                } else {
                    level.obstacles.push(new Obstacle(x, CONFIG.height - 55, 30, 55, 'spike'));
                }
            }
            
            // Both floor and ceiling hazards
            if (i % 8 === 4) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 30, 50, 'spike'));
                level.obstacles.push(new Obstacle(x + 100, 0, 30, 50, 'ceiling-spike'));
            }
            
            // Coins positioned for gravity flips
            if (i % 6 === 2) {
                const coinY = isFlipped ? 100 : CONFIG.height - 100;
                level.collectibles.push(new Collectible(x, coinY));
            }
            
            x += 130;
        }
    }
    
    // Level 5: Ship Mode - Wave Navigation (EASIER)
    static generateLevel5(level) {
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.SHIP;
        x += 200;
        
        for (let i = 0; i < 100; i++) {
            // Gentler sine wave with wider tunnels
            const waveHeight = Math.sin(i * 0.2) * 120 + CONFIG.height / 2;
            
            // Only place obstacles every other iteration for more space
            if (i % 2 === 0) {
                // Wider gaps - increased from 120 to 180 pixels
                level.obstacles.push(new Obstacle(x, 0, 35, waveHeight - 90, 'block'));
                level.obstacles.push(new Obstacle(x, waveHeight + 90, 35, CONFIG.height - waveHeight - 90, 'block'));
            }
            
            // Coins following the safe path
            if (i % 4 === 0) {
                level.collectibles.push(new Collectible(x, waveHeight));
            }
            
            // Remove narrow sections entirely for easier gameplay
            
            x += 140; // Increased spacing between obstacles
        }
    }
    
    // Level 6: Wave Mode - Zigzag Chaos
    static generateLevel6(level) {
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.WAVE;
        x += 200;
        
        for (let i = 0; i < 130; i++) {
            // Tight vertical gaps
            if (i % 6 === 0) {
                const gapY = 150 + Math.sin(i * 0.4) * 80;
                level.obstacles.push(new Obstacle(x, 0, 35, gapY - 50, 'block'));
                level.obstacles.push(new Obstacle(x, gapY + 50, 35, CONFIG.height - gapY - 50, 'block'));
            }
            
            // Diagonal patterns
            if (i % 8 === 4) {
                const offset = (i % 16) < 8 ? 100 : 300;
                level.obstacles.push(new Obstacle(x, offset, 35, 80, 'block'));
                level.obstacles.push(new Obstacle(x, offset + 200, 35, 80, 'block'));
            }
            
            // Coins in zigzag pattern
            if (i % 3 === 1) {
                const coinY = CONFIG.height / 2 + Math.sin(i * 0.6) * 150;
                level.collectibles.push(new Collectible(x, coinY));
            }
            
            // Spike walls
            if (i % 15 === 10) {
                for (let j = 0; j < 3; j++) {
                    level.obstacles.push(new Obstacle(x, 100 + j * 150, 30, 50, 'spike'));
                }
            }
            
            x += 110;
        }
    }
    
    // Level 7: Ball Mode - Bounce Madness
    static generateLevel7(level) {
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.BALL;
        x += 200;
        
        for (let i = 0; i < 140; i++) {
            // Spike clusters requiring precise timing
            if (i % 7 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 60, 30, 60, 'spike'));
                level.obstacles.push(new Obstacle(x + 40, CONFIG.height - 60, 30, 60, 'spike'));
            }
            
            // Ceiling spikes for gravity flip challenges
            if (i % 7 === 3) {
                level.obstacles.push(new Obstacle(x, 0, 30, 60, 'ceiling-spike'));
                level.obstacles.push(new Obstacle(x + 40, 0, 30, 60, 'ceiling-spike'));
            }
            
            // Jump pads for big bounces
            if (i % 10 === 5) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.0));
                // Coins at jump peak
                level.collectibles.push(new Collectible(x + 80, CONFIG.height - 300));
                level.collectibles.push(new Collectible(x + 160, CONFIG.height - 250));
            }
            
            // Platform obstacles with gravity portal before
            if (i % 12 === 8) {
                level.portals.push(new Portal(x - 100, 'gravity')); // Add gravity portal before
                level.obstacles.push(new Obstacle(x, CONFIG.height - 180, 60, 40, 'block'));
                level.obstacles.push(new Obstacle(x, 140, 60, 40, 'block'));
            }
            
            // Regular coins
            if (i % 4 === 2) {
                level.collectibles.push(new Collectible(x, CONFIG.height - 200));
            }
            
            x += 105;
        }
    }
    
    // Level 8: Mode Mastery - All Forms
    static generateLevel8(level) {
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.SHIP, MODES.WAVE, MODES.BALL];
        
        for (let section = 0; section < 5; section++) {
            const portal = new Portal(x, 'mode');
            portal.mode = modes[section];
            level.portals.push(portal);
            x += 200;
            
            // Each section has unique challenges for that mode
            for (let i = 0; i < 35; i++) {
                if (modes[section] === MODES.CUBE) {
                    // Cube: Rhythmic jumps
                    if (i % 4 === 0) {
                        level.obstacles.push(new Obstacle(x, CONFIG.height - 55, 30, 55, 'spike'));
                    }
                    if (i % 8 === 5) {
                        level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 1.5));
                    }
                } else if (modes[section] === MODES.UFO) {
                    // UFO: Vertical navigation
                    if (i % 5 === 0) {
                        level.obstacles.push(new Obstacle(x, CONFIG.height - 120, 40, 120, 'block'));
                        level.obstacles.push(new Obstacle(x, 0, 40, 120, 'block'));
                    }
                } else if (modes[section] === MODES.SHIP) {
                    // Ship: Wave patterns
                    const waveY = Math.sin(i * 0.4) * 100 + CONFIG.height / 2;
                    level.obstacles.push(new Obstacle(x, waveY - 30, 35, 60, 'block'));
                } else if (modes[section] === MODES.WAVE) {
                    // Wave: Tight gaps
                    if (i % 6 === 0) {
                        const gapY = 200 + Math.sin(i * 0.5) * 60;
                        level.obstacles.push(new Obstacle(x, 0, 35, gapY - 40, 'block'));
                        level.obstacles.push(new Obstacle(x, gapY + 40, 35, CONFIG.height - gapY - 40, 'block'));
                    }
                } else if (modes[section] === MODES.BALL) {
                    // Ball: Bounce challenges
                    if (i % 5 === 0) {
                        level.obstacles.push(new Obstacle(x, CONFIG.height - 60, 30, 60, 'spike'));
                    }
                    if (i % 10 === 7) {
                        level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 1.9));
                    }
                }
                
                // Coins for all modes
                if (i % 5 === 2) {
                    const coinY = CONFIG.height / 2 + Math.sin(i * 0.3) * 100;
                    level.collectibles.push(new Collectible(x, coinY));
                }
                
                x += 95;
            }
        }
    }
    
    // Level 9: Speed Demon - Maximum Velocity
    static generateLevel9(level) {
        level.speed = CONFIG.baseSpeed + 4.5;
        let x = 800;
        
        for (let i = 0; i < 170; i++) {
            // Frequent gravity flips
            if (i % 12 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            
            // Dense spike patterns
            if (i % 4 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 28, 50, 'spike'));
            }
            if (i % 4 === 2) {
                level.obstacles.push(new Obstacle(x, 0, 28, 50, 'ceiling-spike'));
            }
            
            // Triple spike challenges
            if (i % 16 === 8) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 28, 50, 'spike'));
                level.obstacles.push(new Obstacle(x + 35, CONFIG.height - 50, 28, 50, 'spike'));
                level.obstacles.push(new Obstacle(x + 70, CONFIG.height - 50, 28, 50, 'spike'));
            }
            
            // Block walls requiring jumps
            if (i % 20 === 15) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 140, 35, 140, 'block'));
            }
            
            // Strategic jump pads
            if (i % 10 === 5) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.1));
                level.collectibles.push(new Collectible(x + 100, CONFIG.height - 280));
            }
            
            // Fast coin trails
            if (i % 3 === 1) {
                const coinY = CONFIG.height / 2 + Math.sin(i * 0.5) * 120;
                level.collectibles.push(new Collectible(x, coinY));
            }
            
            // Mode changes for variety
            if (i % 40 === 30) {
                const portal = new Portal(x, 'mode');
                portal.mode = [MODES.CUBE, MODES.UFO, MODES.WAVE][Math.floor(i / 40) % 3];
                level.portals.push(portal);
            }
            
            x += 85;
        }
    }
    
    // Level 10: Ultimate Gauntlet
    static generateLevel10(level) {
        level.speed = CONFIG.baseSpeed + 5.5;
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.SHIP, MODES.WAVE, MODES.BALL];
        
        for (let i = 0; i < 200; i++) {
            // Rapid mode changes
            if (i % 25 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = modes[Math.floor(i / 25) % modes.length];
                level.portals.push(portal);
            }
            
            // Frequent gravity flips
            if (i % 15 === 7) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            
            // Dense obstacle patterns
            if (i % 3 === 0) {
                const height = 40 + Math.sin(i * 0.2) * 25;
                level.obstacles.push(new Obstacle(x, CONFIG.height - height, 28, height, 'spike'));
            }
            if (i % 3 === 1) {
                const height = 40 + Math.cos(i * 0.2) * 25;
                level.obstacles.push(new Obstacle(x, 0, 28, height, 'ceiling-spike'));
            }
            
            // Block walls with gravity portal before
            if (i % 20 === 10) {
                level.portals.push(new Portal(x - 120, 'gravity')); // Add gravity portal before
                level.obstacles.push(new Obstacle(x, CONFIG.height - 180, 35, 180, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 35, 180, 'block'));
            }
            
            // Strategic jump pads
            if (i % 12 === 5) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.3));
            }
            
            // Coin trails
            if (i % 4 === 2) {
                const coinY = CONFIG.height / 2 + Math.sin(i * 0.4) * 120;
                level.collectibles.push(new Collectible(x, coinY));
            }
            
            x += 75;
        }
    }
    
    // Level 11: Ball Master - Advanced Ball Mechanics
    static generateLevel11(level) {
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.BALL;
        x += 200;
        
        for (let i = 0; i < 150; i++) {
            // Alternating platforms for ball bouncing
            if (i % 8 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 100, 80, 30, 'block'));
                level.collectibles.push(new Collectible(x + 40, CONFIG.height - 130));
            }
            
            // Spike patterns requiring gravity flips
            if (i % 6 === 3) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 55, 30, 55, 'spike'));
                level.obstacles.push(new Obstacle(x + 50, 0, 30, 55, 'ceiling-spike'));
            }
            
            // Jump pads for big air
            if (i % 12 === 8) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.2));
            }
            
            x += 110;
        }
    }
    
    // Level 12: Dual Mode - Cube and Ball Switching
    static generateLevel12(level) {
        let x = 800;
        
        for (let i = 0; i < 160; i++) {
            // Alternate between cube and ball
            if (i % 30 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = (i / 30) % 2 === 0 ? MODES.BALL : MODES.CUBE;
                level.portals.push(portal);
            }
            
            // Mixed obstacles
            if (i % 5 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 30, 50, 'spike'));
            }
            
            if (i % 10 === 5) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 1.7));
            }
            
            if (i % 4 === 2) {
                level.collectibles.push(new Collectible(x, CONFIG.height - 180));
            }
            
            x += 100;
        }
    }
    
    // Level 13: Tunnel Vision - EASIER
    static generateLevel13(level) {
        level.speed = CONFIG.baseSpeed + 2; // Reduced from +3
        let x = 800;
        
        for (let i = 0; i < 150; i++) { // Reduced from 180
            // Wider spike patterns
            if (i % 5 === 0) { // Changed from every 4 to every 5
                level.obstacles.push(new Obstacle(x, CONFIG.height - 48, 28, 48, 'spike'));
            }
            
            // Wider gaps with gravity portal before
            if (i % 20 === 15) { // Changed from 15 to 20, and position
                level.portals.push(new Portal(x - 100, 'gravity')); // Add gravity portal before
                level.obstacles.push(new Obstacle(x, CONFIG.height - 220, 35, 220, 'block')); // Wider gap (220 vs 200)
                level.obstacles.push(new Obstacle(x, 0, 35, 160, 'block')); // Wider gap
            }
            
            if (i % 6 === 3) {
                level.collectibles.push(new Collectible(x, CONFIG.height / 2));
            }
            
            x += 110; // Increased spacing from 90
        }
    }
    
    // Level 14: Chaos Theory - Random Patterns
    static generateLevel14(level) {
        level.speed = CONFIG.baseSpeed + 4;
        let x = 800;
        
        for (let i = 0; i < 170; i++) {
            const rand = Math.random();
            
            if (rand < 0.3) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 30, 50, 'spike'));
            } else if (rand < 0.5) {
                level.obstacles.push(new Obstacle(x, 0, 30, 50, 'ceiling-spike'));
            } else if (rand < 0.6) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 120, 40, 120, 'block'));
            }
            
            if (i % 10 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            
            if (i % 5 === 2) {
                level.collectibles.push(new Collectible(x, CONFIG.height - 150 - Math.random() * 100));
            }
            
            x += 95;
        }
    }
    
    // Level 15: Ball Parkour - HARDER
    static generateLevel15(level) {
        level.speed = CONFIG.baseSpeed + 3;
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.BALL;
        x += 200;
        
        for (let i = 0; i < 160; i++) {
            // Floating platforms
            if (i % 6 === 0) {
                const platformY = 200 + Math.sin(i * 0.5) * 100;
                level.obstacles.push(new Obstacle(x, platformY, 60, 25, 'block'));
                level.collectibles.push(new Collectible(x + 30, platformY - 30));
            }
            
            // Dense ground spikes
            if (i % 4 === 2) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 30, 50, 'spike'));
            }
            
            // Ceiling spikes
            if (i % 5 === 3) {
                level.obstacles.push(new Obstacle(x, 0, 30, 50, 'ceiling-spike'));
            }
            
            x += 100;
        }
    }
    
    // Level 16: Hyper Speed
    static generateLevel16(level) {
        level.speed = CONFIG.baseSpeed + 6;
        let x = 800;
        for (let i = 0; i < 200; i++) {
            if (i % 3 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 45, 28, 45, 'spike'));
            }
            if (i % 3 === 1) {
                level.obstacles.push(new Obstacle(x, 0, 28, 45, 'ceiling-spike'));
            }
            if (i % 8 === 4) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.0));
            }
            if (i % 12 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            x += 70;
        }
    }
    
    // Level 17: Memory Lane
    static generateLevel17(level) {
        let x = 800;
        const pattern = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1];
        for (let i = 0; i < 180; i++) {
            if (pattern[i % pattern.length] === 1) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 30, 50, 'spike'));
            }
            if (i % 20 === 10) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 1.8));
            }
            if (i % 5 === 2) {
                level.collectibles.push(new Collectible(x, CONFIG.height - 160));
            }
            x += 95;
        }
    }
    
    // Level 18: Ball & Chain
    static generateLevel18(level) {
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.BALL;
        x += 200;
        for (let i = 0; i < 160; i++) {
            if (i % 6 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 65, 30, 65, 'spike'));
                level.obstacles.push(new Obstacle(x + 40, CONFIG.height - 65, 30, 65, 'spike'));
                level.obstacles.push(new Obstacle(x + 80, CONFIG.height - 65, 30, 65, 'spike'));
            }
            if (i % 10 === 5) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.1));
            }
            if (i % 15 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            x += 105;
        }
    }
    
    // Level 19: Insanity
    static generateLevel19(level) {
        level.speed = CONFIG.baseSpeed + 5.5;
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.BALL, MODES.WAVE];
        for (let i = 0; i < 190; i++) {
            if (i % 20 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = modes[Math.floor(i / 20) % modes.length];
                level.portals.push(portal);
            }
            if (i % 2 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 48, 28, 48, 'spike'));
            }
            if (i % 2 === 1) {
                level.obstacles.push(new Obstacle(x, 0, 28, 48, 'ceiling-spike'));
            }
            if (i % 10 === 5) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            x += 80;
        }
    }
    
    // Level 20: The Gauntlet
    static generateLevel20(level) {
        level.speed = CONFIG.baseSpeed + 6;
        let x = 800;
        for (let i = 0; i < 210; i++) {
            if (i % 4 === 0) {
                const height = 45 + Math.sin(i * 0.3) * 20;
                level.obstacles.push(new Obstacle(x, CONFIG.height - height, 28, height, 'spike'));
            }
            if (i % 4 === 2) {
                const height = 45 + Math.cos(i * 0.3) * 20;
                level.obstacles.push(new Obstacle(x, 0, 28, height, 'ceiling-spike'));
            }
            if (i % 18 === 9) {
                level.portals.push(new Portal(x - 110, 'gravity')); // Add gravity portal before
                level.obstacles.push(new Obstacle(x, CONFIG.height - 190, 35, 190, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 35, 190, 'block'));
            }
            if (i % 11 === 6) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.4));
            }
            x += 75;
        }
    }
    
    // Level 21: Ball Physics
    static generateLevel21(level) {
        let x = 800;
        level.portals.push(new Portal(x, 'mode'));
        level.portals[0].mode = MODES.BALL;
        x += 200;
        for (let i = 0; i < 170; i++) {
            if (i % 9 === 0) {
                const platformY = 150 + Math.sin(i * 0.4) * 120;
                level.obstacles.push(new Obstacle(x, platformY, 80, 30, 'block'));
            }
            if (i % 7 === 3) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 60, 30, 60, 'spike'));
                level.obstacles.push(new Obstacle(x, 0, 30, 60, 'ceiling-spike'));
            }
            if (i % 13 === 8) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.3));
            }
            if (i % 4 === 1) {
                level.collectibles.push(new Collectible(x, CONFIG.height - 200));
            }
            x += 108;
        }
    }
    
    // Level 22: Endurance
    static generateLevel22(level) {
        level.speed = CONFIG.baseSpeed + 4.5;
        level.length = 20000;
        let x = 800;
        for (let i = 0; i < 250; i++) {
            if (i % 5 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 50, 30, 50, 'spike'));
            }
            if (i % 8 === 4) {
                level.obstacles.push(new Obstacle(x, 0, 30, 50, 'ceiling-spike'));
            }
            if (i % 15 === 10) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 1.9));
            }
            if (i % 20 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            if (i % 6 === 3) {
                level.collectibles.push(new Collectible(x, CONFIG.height - 170));
            }
            x += 88;
        }
    }
    
    // Level 23: Technical
    static generateLevel23(level) {
        level.speed = CONFIG.baseSpeed + 5;
        let x = 800;
        for (let i = 0; i < 200; i++) {
            if (i % 6 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 52, 28, 52, 'spike'));
                level.obstacles.push(new Obstacle(x + 32, CONFIG.height - 52, 28, 52, 'spike'));
                level.obstacles.push(new Obstacle(x + 64, CONFIG.height - 52, 28, 52, 'spike'));
            }
            if (i % 16 === 12) {
                level.portals.push(new Portal(x - 115, 'gravity')); // Add gravity portal before
                level.obstacles.push(new Obstacle(x, CONFIG.height - 210, 35, 210, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 35, 210, 'block'));
            }
            if (i % 10 === 7) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.2));
            }
            if (i % 14 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            x += 82;
        }
    }
    
    // Level 24: Nightmare
    static generateLevel24(level) {
        level.speed = CONFIG.baseSpeed + 6.5;
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.BALL, MODES.WAVE, MODES.SHIP];
        for (let i = 0; i < 220; i++) {
            if (i % 18 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = modes[Math.floor(i / 18) % modes.length];
                level.portals.push(portal);
            }
            if (i % 2 === 0) {
                const height = 42 + Math.random() * 25;
                level.obstacles.push(new Obstacle(x, CONFIG.height - height, 28, height, 'spike'));
            }
            if (i % 2 === 1) {
                const height = 42 + Math.random() * 25;
                level.obstacles.push(new Obstacle(x, 0, 28, height, 'ceiling-spike'));
            }
            if (i % 11 === 5) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            if (i % 9 === 4) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.5));
            }
            x += 72;
        }
    }
    
    // Level 25: The Final Test
    static generateLevel25(level) {
        level.speed = CONFIG.baseSpeed + 7;
        level.length = 25000;
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.SHIP, MODES.WAVE, MODES.BALL];
        for (let i = 0; i < 280; i++) {
            if (i % 22 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = modes[Math.floor(i / 22) % modes.length];
                level.portals.push(portal);
            }
            if (i % 13 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            if (i % 2 === 0) {
                const height = 40 + Math.sin(i * 0.15) * 30;
                level.obstacles.push(new Obstacle(x, CONFIG.height - height, 28, height, 'spike'));
            }
            if (i % 2 === 1) {
                const height = 40 + Math.cos(i * 0.15) * 30;
                level.obstacles.push(new Obstacle(x, 0, 28, height, 'ceiling-spike'));
            }
            if (i % 19 === 14) {
                level.portals.push(new Portal(x - 110, 'gravity')); // Add gravity portal before
                level.obstacles.push(new Obstacle(x, CONFIG.height - 200, 35, 200, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 35, 200, 'block'));
            }
            if (i % 10 === 6) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.6));
            }
            if (i % 5 === 2) {
                const coinY = CONFIG.height / 2 + Math.sin(i * 0.5) * 140;
                level.collectibles.push(new Collectible(x, coinY));
            }
            x += 68;
        }
    }
    
    // Level 26: Hell Gate - EXTREME
    static generateLevel26(level) {
        level.speed = CONFIG.baseSpeed + 7.5;
        let x = 800;
        
        for (let i = 0; i < 300; i++) {
            // Ultra dense spikes
            if (i % 2 === 0) {
                const height = 45 + Math.random() * 20;
                level.obstacles.push(new Obstacle(x, CONFIG.height - height, 26, height, 'spike'));
            }
            if (i % 2 === 1) {
                const height = 45 + Math.random() * 20;
                level.obstacles.push(new Obstacle(x, 0, 26, height, 'ceiling-spike'));
            }
            
            // Gravity flips every 10
            if (i % 10 === 0) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            
            // Jump pads for survival
            if (i % 15 === 8) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.7));
            }
            
            x += 65;
        }
    }
    
    // Level 27: Demon Mode - EXTREME
    static generateLevel27(level) {
        level.speed = CONFIG.baseSpeed + 8;
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.BALL, MODES.WAVE, MODES.SHIP];
        
        for (let i = 0; i < 320; i++) {
            // Rapid mode changes
            if (i % 15 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = modes[Math.floor(Math.random() * modes.length)];
                level.portals.push(portal);
            }
            
            // Triple spike patterns
            if (i % 3 === 0) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 48, 26, 48, 'spike'));
                level.obstacles.push(new Obstacle(x + 28, CONFIG.height - 48, 26, 48, 'spike'));
                level.obstacles.push(new Obstacle(x + 56, CONFIG.height - 48, 26, 48, 'spike'));
            }
            
            // Ceiling hazards
            if (i % 3 === 1) {
                level.obstacles.push(new Obstacle(x, 0, 26, 48, 'ceiling-spike'));
            }
            
            // Gravity chaos
            if (i % 12 === 6) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            
            x += 60;
        }
    }
    
    // Level 28: Bloodbath - EXTREME
    static generateLevel28(level) {
        level.speed = CONFIG.baseSpeed + 8.5;
        level.length = 30000;
        let x = 800;
        
        for (let i = 0; i < 350; i++) {
            // Alternating spike walls
            if (i % 2 === 0) {
                const height = 40 + Math.sin(i * 0.1) * 35;
                level.obstacles.push(new Obstacle(x, CONFIG.height - height, 26, height, 'spike'));
                level.obstacles.push(new Obstacle(x + 30, CONFIG.height - height, 26, height, 'spike'));
            }
            if (i % 2 === 1) {
                const height = 40 + Math.cos(i * 0.1) * 35;
                level.obstacles.push(new Obstacle(x, 0, 26, height, 'ceiling-spike'));
                level.obstacles.push(new Obstacle(x + 30, 0, 26, height, 'ceiling-spike'));
            }
            
            // Narrow block sections
            if (i % 25 === 20) {
                level.portals.push(new Portal(x - 100, 'gravity'));
                level.obstacles.push(new Obstacle(x, CONFIG.height - 220, 35, 220, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 35, 180, 'block'));
            }
            
            // Jump pads
            if (i % 18 === 10) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 2.8));
            }
            
            x += 58;
        }
    }
    
    // Level 29: Cataclysm - EXTREME
    static generateLevel29(level) {
        level.speed = CONFIG.baseSpeed + 9;
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.BALL, MODES.WAVE, MODES.SHIP];
        
        for (let i = 0; i < 380; i++) {
            // Constant mode switching
            if (i % 12 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = modes[i % modes.length];
                level.portals.push(portal);
            }
            
            // Constant gravity flips
            if (i % 10 === 5) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            
            // Quadruple spike patterns
            if (i % 4 === 0) {
                for (let j = 0; j < 4; j++) {
                    level.obstacles.push(new Obstacle(x + j * 26, CONFIG.height - 46, 24, 46, 'spike'));
                }
            }
            
            // Ceiling patterns
            if (i % 4 === 2) {
                for (let j = 0; j < 3; j++) {
                    level.obstacles.push(new Obstacle(x + j * 26, 0, 24, 46, 'ceiling-spike'));
                }
            }
            
            // Block walls
            if (i % 30 === 25) {
                level.obstacles.push(new Obstacle(x, CONFIG.height - 230, 35, 230, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 35, 200, 'block'));
            }
            
            x += 55;
        }
    }
    
    // Level 30: Apocalypse - ULTIMATE EXTREME
    static generateLevel30(level) {
        level.speed = CONFIG.baseSpeed + 10;
        level.length = 35000;
        let x = 800;
        const modes = [MODES.CUBE, MODES.UFO, MODES.BALL, MODES.WAVE, MODES.SHIP];
        
        for (let i = 0; i < 400; i++) {
            // Hyper mode switching
            if (i % 10 === 0) {
                const portal = new Portal(x, 'mode');
                portal.mode = modes[Math.floor(Math.random() * modes.length)];
                level.portals.push(portal);
            }
            
            // Hyper gravity flips
            if (i % 8 === 4) {
                level.portals.push(new Portal(x, 'gravity'));
            }
            
            // Quintuple spike walls
            if (i % 3 === 0) {
                for (let j = 0; j < 5; j++) {
                    const height = 42 + Math.random() * 28;
                    level.obstacles.push(new Obstacle(x + j * 24, CONFIG.height - height, 22, height, 'spike'));
                }
            }
            
            // Ceiling death
            if (i % 3 === 1) {
                for (let j = 0; j < 4; j++) {
                    const height = 42 + Math.random() * 28;
                    level.obstacles.push(new Obstacle(x + j * 24, 0, 22, height, 'ceiling-spike'));
                }
            }
            
            // Impossible sections
            if (i % 35 === 30) {
                level.portals.push(new Portal(x - 110, 'gravity'));
                level.obstacles.push(new Obstacle(x, CONFIG.height - 240, 35, 240, 'block'));
                level.obstacles.push(new Obstacle(x, 0, 35, 220, 'block'));
            }
            
            // Emergency jump pads
            if (i % 20 === 15) {
                level.jumpPads.push(new JumpPad(x, CONFIG.height - 20, 3.0));
            }
            
            // Coins for the brave
            if (i % 6 === 3) {
                const coinY = CONFIG.height / 2 + Math.sin(i * 0.6) * 150;
                level.collectibles.push(new Collectible(x, coinY));
            }
            
            x += 52;
        }
    }
    
    static getLevelColor(levelNum) {
        const colors = [
            '#0a0a2e', '#1a0a3e', '#0a1a3e', '#2e0a1a', '#1a2e0a',
            '#0a2e2e', '#2e1a0a', '#2e0a2e', '#0a2e1a', '#3e1a0a',
            '#1a1a3e', '#3e0a3e', '#0a3e1a', '#3e1a1a', '#1a3e3e',
            '#2e2e0a', '#0a2e3e', '#3e0a0a', '#0a3e3e', '#3e3e0a',
            '#1a0a1a', '#0a1a1a', '#2e1a2e', '#1a2e1a', '#3e1a3e',
            '#1a3e0a', '#0a3e2e', '#2e0a3e', '#3e2e1a', '#1a1a0a'
        ];
        return colors[(levelNum - 1) % colors.length];
    }
    
    static getLevelTheme(levelNum) {
        const themes = [
            'Beginner', 'Jump Master', 'UFO Flight', 'Gravity Shift', 'Ship Pilot',
            'Wave Rider', 'Ball Bounce', 'Mode Mixer', 'Speed Demon', 'Ultimate Challenge',
            'Spike Valley', 'Platform Paradise', 'Tunnel Vision', 'Flip Frenzy', 'Sky High',
            'Zigzag Zone', 'Bounce House', 'Portal Panic', 'Rush Hour', 'Chaos Theory',
            'Precision Test', 'Rhythm Master', 'Obstacle Course', 'Time Trial', 'Endurance Run',
            'Hell Gate', 'Demon Mode', 'Bloodbath', 'Cataclysm', 'Apocalypse'
        ];
        return themes[levelNum - 1] || 'Mystery Level';
    }
}

// Ambient Music System
class MusicSystem {
    constructor() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.isPlaying = false;
        this.volume = 0.15;
        this.oscillators = [];
        this.gainNodes = [];
    }
    
    playAmbientMusic() {
        if (this.isPlaying) return;
        
        this.stop();
        
        // Create ambient pad sounds
        const now = this.audioContext.currentTime;
        
        // Base frequencies for ambient chords (C minor pentatonic)
        const frequencies = [130.81, 155.56, 196.00, 233.08, 293.66];
        
        frequencies.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            osc.type = 'sine';
            osc.frequency.value = freq;
            
            filter.type = 'lowpass';
            filter.frequency.value = 800;
            filter.Q.value = 1;
            
            gain.gain.value = 0;
            gain.gain.setTargetAtTime(this.volume / frequencies.length, now + i * 0.5, 0.5);
            
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc.start(now);
            
            this.oscillators.push(osc);
            this.gainNodes.push(gain);
        });
        
        this.isPlaying = true;
    }
    
    playLevelMusic(levelNum) {
        // Just play ambient music for all levels
        this.playAmbientMusic();
    }
    
    stop() {
        this.oscillators.forEach(osc => {
            try {
                osc.stop();
            } catch(e) {}
        });
        
        this.oscillators = [];
        this.gainNodes = [];
        this.isPlaying = false;
    }
}

// Level Editor
class LevelEditor {
    constructor(game) {
        this.game = game;
        this.canvas = document.getElementById('editorCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 1200;
        this.canvas.height = 600;
        
        this.currentTool = 'spike';
        this.objects = [];
        this.scrollX = 0;
        this.isDragging = false;
        this.levelSpeed = 7; // Default speed
        
        this.setupEditorEvents();
    }
    
    updateSpeed(value) {
        this.levelSpeed = parseFloat(value);
        document.getElementById('speed-value').textContent = value;
    }
    
    setupEditorEvents() {
        this.canvas.addEventListener('mousedown', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            const x = (e.clientX - rect.left) * scaleX + this.scrollX;
            const y = (e.clientY - rect.top) * scaleY;
            this.placeObject(x, y);
            this.isDragging = true;
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const rect = this.canvas.getBoundingClientRect();
                const scaleX = this.canvas.width / rect.width;
                const scaleY = this.canvas.height / rect.height;
                const x = (e.clientX - rect.left) * scaleX + this.scrollX;
                const y = (e.clientY - rect.top) * scaleY;
                this.placeObject(x, y);
            }
        });
        
        this.canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
        });
        
        this.canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
        });
        
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.scrollX += e.deltaY * 2;
            if (this.scrollX < 0) this.scrollX = 0;
            if (this.scrollX > 10000) this.scrollX = 10000;
            this.draw();
        }, { passive: false });
    }
    
    setTool(tool, event) {
        this.currentTool = tool;
        document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
        if (event && event.target) {
            event.target.classList.add('active');
        }
    }
    
    placeObject(x, y) {
        const gridSize = 40;
        const gridX = Math.floor(x / gridSize) * gridSize;
        const gridY = Math.floor(y / gridSize) * gridSize;
        
        if (this.currentTool === 'erase') {
            this.objects = this.objects.filter(obj => 
                !(Math.abs(obj.x - gridX) < gridSize && Math.abs(obj.y - gridY) < gridSize)
            );
        } else if (this.currentTool === 'text') {
            // Prompt for text input
            const text = prompt('Enter text to display (max 50 characters):');
            if (text && text.trim()) {
                // Remove existing object at this position
                this.objects = this.objects.filter(obj => 
                    !(Math.abs(obj.x - gridX) < gridSize && Math.abs(obj.y - gridY) < gridSize)
                );
                
                // Add text object
                this.objects.push({
                    type: 'text',
                    x: gridX,
                    y: gridY,
                    text: text.trim().substring(0, 50),
                    color: '#00ffff',
                    size: 24
                });
            }
        } else {
            // Remove existing object at this position
            this.objects = this.objects.filter(obj => 
                !(Math.abs(obj.x - gridX) < gridSize && Math.abs(obj.y - gridY) < gridSize)
            );
            
            // Add new object
            this.objects.push({
                type: this.currentTool,
                x: gridX,
                y: gridY
            });
        }
        
        this.draw();
    }
    
    draw() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid
        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
        this.ctx.lineWidth = 1;
        const gridSize = 40;
        for (let i = 0; i < this.canvas.width; i += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i < this.canvas.height; i += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(this.canvas.width, i);
            this.ctx.stroke();
        }
        
        // Draw ground line
        this.ctx.strokeStyle = '#00ffff';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(0, CONFIG.height - CONFIG.playerSize);
        this.ctx.lineTo(this.canvas.width, CONFIG.height - CONFIG.playerSize);
        this.ctx.stroke();
        
        // Draw scroll indicator
        this.ctx.fillStyle = '#00ffff';
        this.ctx.font = '14px Orbitron';
        this.ctx.fillText(`Scroll: ${Math.floor(this.scrollX)}px (Use mouse wheel)`, 10, 20);
        
        // Draw objects
        this.objects.forEach(obj => {
            const x = obj.x - this.scrollX;
            if (x < -100 || x > this.canvas.width + 100) return;
            
            this.ctx.fillStyle = '#ff0066';
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            
            if (obj.type === 'spike') {
                this.ctx.beginPath();
                this.ctx.moveTo(x, obj.y + 40);
                this.ctx.lineTo(x + 20, obj.y);
                this.ctx.lineTo(x + 40, obj.y + 40);
                this.ctx.closePath();
                this.ctx.fill();
                this.ctx.stroke();
            } else if (obj.type === 'block') {
                this.ctx.fillRect(x, obj.y, 40, 60);
                this.ctx.strokeRect(x, obj.y, 40, 60);
            } else if (obj.type === 'platform') {
                this.ctx.fillStyle = '#00aaff';
                this.ctx.fillRect(x, obj.y, 80, 20);
                this.ctx.strokeRect(x, obj.y, 80, 20);
                // Grid pattern
                this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                for (let i = 0; i < 80; i += 10) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x + i, obj.y);
                    this.ctx.lineTo(x + i, obj.y + 20);
                    this.ctx.stroke();
                }
            } else if (obj.type === 'wheel') {
                this.ctx.fillStyle = '#ff0066';
                this.ctx.strokeStyle = '#ffffff';
                this.ctx.lineWidth = 2;
                // Draw wheel
                this.ctx.beginPath();
                this.ctx.arc(x + 30, obj.y + 30, 25, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.stroke();
                // Draw spikes
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    this.ctx.beginPath();
                    this.ctx.moveTo(x + 30, obj.y + 30);
                    this.ctx.lineTo(
                        x + 30 + Math.cos(angle) * 35,
                        obj.y + 30 + Math.sin(angle) * 35
                    );
                    this.ctx.stroke();
                }
            } else if (obj.type === 'ceiling-spike') {
                this.ctx.beginPath();
                this.ctx.moveTo(x, obj.y);
                this.ctx.lineTo(x + 20, obj.y + 40);
                this.ctx.lineTo(x + 40, obj.y);
                this.ctx.closePath();
                this.ctx.fill();
                this.ctx.stroke();
            } else if (obj.type === 'coin') {
                this.ctx.fillStyle = '#ffff00';
                this.ctx.beginPath();
                this.ctx.arc(x + 20, obj.y + 20, 10, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.stroke();
            } else if (obj.type === 'jumppad') {
                this.ctx.fillStyle = '#00ff00';
                this.ctx.fillRect(x, obj.y, 50, 20);
                this.ctx.strokeRect(x, obj.y, 50, 20);
            } else if (obj.type === 'portal-gravity') {
                this.ctx.fillStyle = '#ffff00';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#ffff00';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#ffff00';
                this.ctx.font = 'bold 24px Arial';
                this.ctx.fillText('↕', x + 12, this.canvas.height / 2);
            } else if (obj.type === 'portal-stop-gravity') {
                this.ctx.fillStyle = '#ff8800';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#ff8800';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#ff8800';
                this.ctx.font = 'bold 18px Arial';
                this.ctx.fillText('STOP', x + 3, this.canvas.height / 2 - 10);
                this.ctx.fillText('↕', x + 12, this.canvas.height / 2 + 15);
            } else if (obj.type === 'portal-ufo') {
                this.ctx.fillStyle = '#00ff00';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#00ff00';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#00ff00';
                this.ctx.font = 'bold 20px Arial';
                this.ctx.fillText('UFO', x + 5, this.canvas.height / 2);
            } else if (obj.type === 'portal-stop-ufo') {
                this.ctx.fillStyle = '#00aaff';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#00aaff';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#00aaff';
                this.ctx.font = 'bold 16px Arial';
                this.ctx.fillText('CUBE', x + 3, this.canvas.height / 2);
            } else if (obj.type === 'portal-ball') {
                this.ctx.fillStyle = '#ff00ff';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#ff00ff';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#ff00ff';
                this.ctx.font = 'bold 18px Arial';
                this.ctx.fillText('BALL', x + 3, this.canvas.height / 2);
            } else if (obj.type === 'portal-stop-ball') {
                this.ctx.fillStyle = '#8800ff';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#8800ff';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#8800ff';
                this.ctx.font = 'bold 16px Arial';
                this.ctx.fillText('CUBE', x + 3, this.canvas.height / 2);
            } else if (obj.type === 'portal-ship') {
                this.ctx.fillStyle = '#00ddff';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#00ddff';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#00ddff';
                this.ctx.font = 'bold 16px Arial';
                this.ctx.fillText('SHIP', x + 3, this.canvas.height / 2);
            } else if (obj.type === 'portal-wave') {
                this.ctx.fillStyle = '#ffaa00';
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(x, 0, 40, this.canvas.height);
                this.ctx.globalAlpha = 1;
                this.ctx.strokeStyle = '#ffaa00';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x, 0, 40, this.canvas.height);
                this.ctx.fillStyle = '#ffaa00';
                this.ctx.font = 'bold 16px Arial';
                this.ctx.fillText('WAVE', x + 3, this.canvas.height / 2);
            } else if (obj.type === 'text') {
                // Draw text with glow effect
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = obj.color || '#00ffff';
                this.ctx.fillStyle = obj.color || '#00ffff';
                this.ctx.font = `bold ${obj.size || 24}px Orbitron`;
                this.ctx.fillText(obj.text || 'TEXT', x, obj.y + (obj.size || 24));
                this.ctx.shadowBlur = 0;
                
                // Draw bounding box in editor
                this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(x - 5, obj.y - 5, 200, (obj.size || 24) + 10);
            }
        });
    }
    
    convertToGameLevel(objects, customSpeed = null) {
        // Convert editor objects to game level
        const level = {
            obstacles: [],
            portals: [],
            collectibles: [],
            jumpPads: [],
            platforms: [],
            wheels: [],
            textObjects: [],
            speed: customSpeed !== null ? customSpeed : this.levelSpeed,
            length: 10000,
            bgColor: '#0a0a2e',
            theme: 'Custom'
        };
        
        objects.forEach(obj => {
            if (obj.type === 'spike') {
                level.obstacles.push(new Obstacle(obj.x, obj.y, 30, 40, 'spike'));
            } else if (obj.type === 'block') {
                level.obstacles.push(new Obstacle(obj.x, obj.y, 40, 60, 'block'));
            } else if (obj.type === 'platform') {
                level.platforms.push(new Platform(obj.x, obj.y, 80, 20));
            } else if (obj.type === 'wheel') {
                level.wheels.push(new Wheel(obj.x, obj.y, 30));
            } else if (obj.type === 'ceiling-spike') {
                level.obstacles.push(new Obstacle(obj.x, obj.y, 30, 40, 'ceiling-spike'));
            } else if (obj.type === 'coin') {
                level.collectibles.push(new Collectible(obj.x + 20, obj.y + 20));
            } else if (obj.type === 'jumppad') {
                level.jumpPads.push(new JumpPad(obj.x, obj.y, 1.5));
            } else if (obj.type === 'portal-gravity') {
                const portal = new Portal(obj.x, 'gravity');
                level.portals.push(portal);
            } else if (obj.type === 'portal-stop-gravity') {
                const portal = new Portal(obj.x, 'gravity');
                level.portals.push(portal);
            } else if (obj.type === 'portal-ufo') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.UFO;
                level.portals.push(portal);
            } else if (obj.type === 'portal-stop-ufo') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.CUBE; // Return to cube mode
                level.portals.push(portal);
            } else if (obj.type === 'portal-ball') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.BALL;
                level.portals.push(portal);
            } else if (obj.type === 'portal-stop-ball') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.CUBE; // Return to cube mode
                level.portals.push(portal);
            } else if (obj.type === 'portal-ship') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.SHIP;
                level.portals.push(portal);
            } else if (obj.type === 'portal-wave') {
                const portal = new Portal(obj.x, 'mode');
                portal.mode = MODES.WAVE;
                level.portals.push(portal);
            } else if (obj.type === 'text') {
                level.textObjects.push(new TextObject(obj.x, obj.y, obj.text, obj.color, obj.size));
            }
        });
        
        return level;
    }
    
    testLevel() {
        const level = this.convertToGameLevel(this.objects);
        this.game.testCustomLevel(level);
    }
    
    saveLevel() {
        const levelData = {
            objects: this.objects,
            speed: this.levelSpeed
        };
        localStorage.setItem('customLevel', JSON.stringify(levelData));
        alert('Level saved!');
    }
    
    loadLevel() {
        const levelData = localStorage.getItem('customLevel');
        if (levelData) {
            const data = JSON.parse(levelData);
            if (data.objects) {
                this.objects = data.objects;
                this.levelSpeed = data.speed || 7;
                document.getElementById('speed-slider').value = this.levelSpeed;
                document.getElementById('speed-value').textContent = this.levelSpeed;
            } else {
                // Old format compatibility
                this.objects = data;
            }
            this.draw();
            alert('Level loaded!');
        } else {
            alert('No saved level found!');
        }
    }
    
    publishLevel() {
        if (this.objects.length === 0) {
            alert('Cannot publish an empty level!');
            return;
        }
        
        const levelName = prompt('Enter a name for your level:');
        if (!levelName) return;
        
        const authorName = prompt('Enter your name (author):') || 'Anonymous';
        
        const publishedLevel = {
            id: Date.now(),
            name: levelName,
            author: authorName,
            objects: JSON.parse(JSON.stringify(this.objects)),
            speed: this.levelSpeed,
            date: new Date().toLocaleDateString(),
            plays: 0,
            difficulty: this.calculateDifficulty()
        };
        
        // Get existing published levels
        const publishedLevels = JSON.parse(localStorage.getItem('publishedLevels') || '[]');
        publishedLevels.push(publishedLevel);
        localStorage.setItem('publishedLevels', JSON.stringify(publishedLevels));
        
        alert(`Level "${levelName}" published successfully!`);
    }
    
    calculateDifficulty() {
        let difficulty = 0;
        this.objects.forEach(obj => {
            if (obj.type === 'spike' || obj.type === 'ceiling-spike') difficulty += 1;
            if (obj.type === 'wheel') difficulty += 2;
            if (obj.type === 'block') difficulty += 0.5;
        });
        
        if (difficulty < 20) return 'Easy';
        if (difficulty < 50) return 'Medium';
        if (difficulty < 100) return 'Hard';
        return 'Extreme';
    }
    
    saveOfficialLevel() {
        if (!this.game.editingOfficialLevel) {
            alert('No official level is being edited!');
            return;
        }
        
        const levelNum = this.game.editingOfficialLevel;
        
        if (confirm(`Save changes to Official Level ${levelNum}? This will permanently override the default level.`)) {
            const customLevels = JSON.parse(localStorage.getItem('officialLevelOverrides') || '{}');
            
            customLevels[levelNum] = {
                objects: JSON.parse(JSON.stringify(this.objects)),
                speed: this.levelSpeed
            };
            
            localStorage.setItem('officialLevelOverrides', JSON.stringify(customLevels));
            alert(`Level ${levelNum} saved successfully!`);
            
            // Return to level manager
            this.game.showLevelManager();
        }
    }
    
    clear() {
        if (confirm('Clear all objects?')) {
            this.objects = [];
            this.draw();
        }
    }
}

// Main Game Class
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = CONFIG.width;
        this.canvas.height = CONFIG.height;
        
        this.state = 'menu';
        this.currentLevel = 1;
        this.player = null;
        this.level = null;
        this.camera = 0;
        this.particles = [];
        this.attempts = 0;
        this.coinsCollected = 0;
        this.isCustomLevel = false;
        
        this.keys = {};
        this.mouseDown = false;
        this.lastAutoJump = 0;
        
        this.saveData = this.loadSaveData();
        this.music = new MusicSystem();
        this.editor = new LevelEditor(this);
        
        this.setupEventListeners();
        this.updateUI();
        this.gameLoop();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (this.state === 'playing' && (e.code === 'Space' || e.code === 'ArrowUp')) {
                this.player.jump();
                this.lastAutoJump = Date.now();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        this.canvas.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.mouseDown = true;
            if (this.state === 'playing') {
                this.player.jump();
                this.lastAutoJump = Date.now();
            }
        });
        
        this.canvas.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.mouseDown = false;
        });
        
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.mouseDown = true;
            if (this.state === 'playing') {
                this.player.jump();
                this.lastAutoJump = Date.now();
            }
        }, { passive: false });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.mouseDown = false;
        }, { passive: false });
        
        // Prevent context menu on long press
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    loadSaveData() {
        const saved = localStorage.getItem('neonRushSave');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            levelsCompleted: [],
            stars: {},
            coins: 0,
            unlockedSkins: ['default'],
            currentSkin: 'default'
        };
    }
    
    saveGame() {
        localStorage.setItem('neonRushSave', JSON.stringify(this.saveData));
    }
    
    showMenu() {
        this.state = 'menu';
        this.music.stop();
        this.canvas.classList.remove('active');
        document.getElementById('progress-bar').classList.add('hidden');
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('menu-screen').classList.add('active');
        this.updateUI();
    }
    
    showLevelSelect() {
        this.state = 'levelSelect';
        this.canvas.classList.remove('active');
        document.getElementById('progress-bar').classList.add('hidden');
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('level-select').classList.add('active');
        this.renderLevelSelect();
    }
    
    showSkins() {
        this.state = 'skins';
        this.canvas.classList.remove('active');
        document.getElementById('progress-bar').classList.add('hidden');
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('skins-screen').classList.add('active');
        this.renderSkins();
    }
    
    showEditor() {
        this.state = 'editor';
        this.customLevelData = null; // Clear custom level data when returning to editor
        this.canvas.classList.remove('active');
        document.getElementById('progress-bar').classList.add('hidden');
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('editor-screen').classList.add('active');
        
        // Show/hide buttons based on whether we're editing an official level
        const saveOfficialBtn = document.getElementById('save-official-btn');
        const menuBtn = document.getElementById('editor-menu-btn');
        const managerBtn = document.getElementById('editor-manager-btn');
        
        if (this.editingOfficialLevel) {
            saveOfficialBtn.style.display = 'inline-block';
            menuBtn.style.display = 'none';
            managerBtn.style.display = 'inline-block';
        } else {
            saveOfficialBtn.style.display = 'none';
            menuBtn.style.display = 'inline-block';
            managerBtn.style.display = 'none';
            this.editingOfficialLevel = null;
        }
        
        this.editor.draw();
    }
    
    backToLevelManager() {
        this.editingOfficialLevel = null;
        this.showLevelManager();
    }
    
    showCustomLevels() {
        this.state = 'customLevels';
        this.canvas.classList.remove('active');
        document.getElementById('progress-bar').classList.add('hidden');
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('custom-levels-screen').classList.add('active');
        this.renderCustomLevels();
    }
    
    renderCustomLevels() {
        const grid = document.getElementById('published-levels-grid');
        const noLevelsMsg = document.getElementById('no-levels-message');
        grid.innerHTML = '';
        
        const publishedLevels = JSON.parse(localStorage.getItem('publishedLevels') || '[]');
        
        if (publishedLevels.length === 0) {
            noLevelsMsg.style.display = 'block';
            return;
        }
        
        noLevelsMsg.style.display = 'none';
        
        publishedLevels.forEach((level, index) => {
            const card = document.createElement('div');
            card.className = 'custom-level-card';
            
            card.innerHTML = `
                <button class="delete-btn" onclick="event.stopPropagation(); game.deleteCustomLevel(${level.id})">✕</button>
                <h3>${level.name}</h3>
                <p class="level-author">by ${level.author}</p>
                <div class="level-stats">
                    <span>Difficulty: ${level.difficulty}</span>
                    <span>Plays: ${level.plays}</span>
                </div>
                <p class="level-date">Published: ${level.date}</p>
            `;
            
            card.onclick = () => this.playCustomLevel(level);
            
            grid.appendChild(card);
        });
    }
    
    playCustomLevel(levelData) {
        // Increment play count
        const publishedLevels = JSON.parse(localStorage.getItem('publishedLevels') || '[]');
        const levelIndex = publishedLevels.findIndex(l => l.id === levelData.id);
        if (levelIndex !== -1) {
            publishedLevels[levelIndex].plays++;
            localStorage.setItem('publishedLevels', JSON.stringify(publishedLevels));
        }
        
        // Convert level data to game level with custom speed
        const level = this.editor.convertToGameLevel(levelData.objects, levelData.speed || 7);
        level.theme = levelData.name;
        
        // Store for respawning
        this.customLevelData = JSON.parse(JSON.stringify(levelData.objects));
        
        // Start the level
        this.level = level;
        this.state = 'playing';
        this.isCustomLevel = true;
        this.attempts = 1;
        this.coinsCollected = 0;
        this.camera = 0;
        
        this.player = new Player(100, CONFIG.height - CONFIG.playerSize);
        this.player.color = this.getSkinColor(this.saveData.currentSkin);
        this.particles = [];
        
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('game-ui').classList.add('active');
        this.canvas.classList.add('active');
        document.getElementById('progress-bar').classList.remove('hidden');
        document.getElementById('current-level').textContent = `${levelData.name} by ${levelData.author}`;
        document.getElementById('attempt-count').textContent = `Attempt: ${this.attempts}`;
        
        // Play ambient music
        this.music.playAmbientMusic();
    }
    
    deleteCustomLevel(levelId) {
        if (!confirm('Delete this level? This cannot be undone!')) return;
        
        const publishedLevels = JSON.parse(localStorage.getItem('publishedLevels') || '[]');
        const filtered = publishedLevels.filter(l => l.id !== levelId);
        localStorage.setItem('publishedLevels', JSON.stringify(filtered));
        
        this.renderCustomLevels();
    }
    

    
    testCustomLevel(level) {
        // Store the original level data for respawning
        if (!this.customLevelData) {
            this.customLevelData = JSON.parse(JSON.stringify(this.editor.objects));
        }
        
        // Recreate level from stored data to reset positions
        this.level = this.editor.convertToGameLevel(this.customLevelData);
        
        this.state = 'playing';
        this.isCustomLevel = true;
        this.attempts = 1;
        this.coinsCollected = 0;
        this.camera = 0;
        
        this.player = new Player(100, CONFIG.height - CONFIG.playerSize);
        this.player.color = this.getSkinColor(this.saveData.currentSkin);
        this.particles = [];
        
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('game-ui').classList.add('active');
        this.canvas.classList.add('active');
        document.getElementById('progress-bar').classList.remove('hidden');
        document.getElementById('current-level').textContent = 'Custom Level';
        document.getElementById('attempt-count').textContent = `Attempt: ${this.attempts}`;
        
        // Play ambient music
        this.music.playAmbientMusic();
    }
    
    respawnCustomLevel() {
        // Recreate level from stored data to reset all positions
        this.level = this.editor.convertToGameLevel(this.customLevelData);
        
        this.state = 'playing';
        this.attempts++;
        this.coinsCollected = 0;
        this.camera = 0;
        
        this.player = new Player(100, CONFIG.height - CONFIG.playerSize);
        this.player.color = this.getSkinColor(this.saveData.currentSkin);
        this.particles = [];
        
        document.getElementById('attempt-count').textContent = `Attempt: ${this.attempts}`;
    }
    
    showLevelManager() {
        this.state = 'levelManager';
        this.canvas.classList.remove('active');
        document.getElementById('progress-bar').classList.add('hidden');
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('level-manager-screen').classList.add('active');
        this.renderLevelManager();
    }
    
    renderLevelManager() {
        const grid = document.getElementById('manager-level-grid');
        grid.innerHTML = '';
        
        // Load custom level data from localStorage
        const customLevels = JSON.parse(localStorage.getItem('officialLevelOverrides') || '{}');
        
        // Show all 30 levels
        for (let i = 1; i <= 30; i++) {
            const card = document.createElement('div');
            card.className = 'level-card manager-card';
            
            const levelName = LevelGenerator.getLevelTheme(i);
            const isCustomized = customLevels[i] !== undefined;
            
            if (isCustomized) {
                card.style.borderColor = '#ffff00';
                card.style.background = 'linear-gradient(135deg, rgba(255, 255, 0, 0.2), rgba(255, 165, 0, 0.2))';
            }
            
            card.innerHTML = `
                <h3>Level ${i}</h3>
                <p class="level-name">${levelName}</p>
                ${isCustomized ? '<p class="custom-badge">✓ Modified</p>' : '<p class="custom-badge">Default</p>'}
                <div class="manager-buttons">
                    <button class="manager-btn edit-btn" onclick="event.stopPropagation(); game.editOfficialLevel(${i})">✎ Edit</button>
                    ${isCustomized ? `<button class="manager-btn reset-btn" onclick="event.stopPropagation(); game.resetOfficialLevel(${i})">↺ Reset</button>` : ''}
                </div>
            `;
            
            grid.appendChild(card);
        }
    }
    
    editOfficialLevel(levelNum) {
        // Load custom level data if it exists, otherwise generate default
        const customLevels = JSON.parse(localStorage.getItem('officialLevelOverrides') || '{}');
        
        let editorObjects, speed;
        
        if (customLevels[levelNum]) {
            // Load custom version
            editorObjects = customLevels[levelNum].objects;
            speed = customLevels[levelNum].speed;
        } else {
            // Generate default level and convert to editor format
            const level = LevelGenerator.generateLevel(levelNum);
            editorObjects = this.convertLevelToEditorObjects(level);
            speed = level.speed;
        }
        
        // Store which level we're editing
        this.editingOfficialLevel = levelNum;
        
        // Load into editor
        this.editor.objects = editorObjects;
        this.editor.speed = speed;
        
        // Show editor
        this.showEditor();
    }
    
    resetOfficialLevel(levelNum) {
        if (!confirm(`Reset Level ${levelNum} to default? This cannot be undone!`)) return;
        
        const customLevels = JSON.parse(localStorage.getItem('officialLevelOverrides') || '{}');
        delete customLevels[levelNum];
        localStorage.setItem('officialLevelOverrides', JSON.stringify(customLevels));
        
        this.renderLevelManager();
    }
    
    exportModifiedLevels() {
        const customLevels = JSON.parse(localStorage.getItem('officialLevelOverrides') || '{}');
        
        if (Object.keys(customLevels).length === 0) {
            alert('No modified levels to export! Edit some levels first.');
            return;
        }
        
        // Create JavaScript file content
        const fileContent = `// Custom Level Overrides - Generated by Neon Rush Level Manager
// Place this file in the same directory as your game files
// Add <script src="custom-levels.js"></script> BEFORE game.js in index.html

const CUSTOM_LEVEL_OVERRIDES = ${JSON.stringify(customLevels, null, 2)};

// Auto-load custom levels when the page loads
if (typeof localStorage !== 'undefined') {
    localStorage.setItem('officialLevelOverrides', JSON.stringify(CUSTOM_LEVEL_OVERRIDES));
    console.log('Custom levels loaded successfully!');
}`;
        
        // Create and download the file
        const blob = new Blob([fileContent], { type: 'text/javascript' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'custom-levels.js';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert(`Exported ${Object.keys(customLevels).length} modified level(s)!\n\nTo use in your game:\n1. Add the downloaded file to your game folder\n2. Add this line to index.html BEFORE game.js:\n   <script src="custom-levels.js"></script>`);
    }
    
    importModifiedLevels() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.js';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const content = event.target.result;
                    
                    // Extract the JSON data from the file
                    const match = content.match(/const CUSTOM_LEVEL_OVERRIDES = ({[\s\S]*?});/);
                    if (!match) {
                        alert('Invalid custom levels file format!');
                        return;
                    }
                    
                    const customLevels = JSON.parse(match[1]);
                    
                    // Validate the data
                    if (typeof customLevels !== 'object') {
                        alert('Invalid custom levels data!');
                        return;
                    }
                    
                    // Merge with existing custom levels
                    const existing = JSON.parse(localStorage.getItem('officialLevelOverrides') || '{}');
                    const merged = { ...existing, ...customLevels };
                    
                    localStorage.setItem('officialLevelOverrides', JSON.stringify(merged));
                    
                    alert(`Successfully imported ${Object.keys(customLevels).length} level(s)!`);
                    this.renderLevelManager();
                } catch (error) {
                    alert('Error reading file: ' + error.message);
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    }
    
    convertLevelToEditorObjects(level) {
        const objects = [];
        
        // Convert obstacles
        level.obstacles.forEach(obstacle => {
            objects.push({
                type: obstacle.type,
                x: obstacle.x,
                y: obstacle.y,
                width: obstacle.width,
                height: obstacle.height
            });
        });
        
        // Convert platforms
        level.platforms.forEach(platform => {
            objects.push({
                type: 'platform',
                x: platform.x,
                y: platform.y,
                width: platform.width,
                height: platform.height
            });
        });
        
        // Convert wheels
        level.wheels.forEach(wheel => {
            objects.push({
                type: 'wheel',
                x: wheel.x,
                y: wheel.y,
                radius: wheel.radius
            });
        });
        
        // Convert portals
        level.portals.forEach(portal => {
            if (portal.type === 'gravity') {
                objects.push({
                    type: 'portal-gravity',
                    x: portal.x,
                    y: 0
                });
            } else if (portal.type === 'mode') {
                // Map mode to portal type
                const modeMap = {
                    'ufo': 'portal-ufo',
                    'ship': 'portal-ship',
                    'wave': 'portal-wave',
                    'ball': 'portal-ball',
                    'cube': 'portal-stop-ufo' // Assuming stop portal returns to cube
                };
                objects.push({
                    type: modeMap[portal.mode] || 'portal-ufo',
                    x: portal.x,
                    y: 0
                });
            }
        });
        
        // Convert collectibles
        level.collectibles.forEach(coin => {
            objects.push({
                type: 'coin',
                x: coin.x,
                y: coin.y
            });
        });
        
        // Convert jump pads
        level.jumpPads.forEach(pad => {
            objects.push({
                type: 'jumppad',
                x: pad.x,
                y: pad.y,
                power: pad.power
            });
        });
        
        // Convert text objects
        if (level.textObjects) {
            level.textObjects.forEach(textObj => {
                objects.push({
                    type: 'text',
                    x: textObj.x,
                    y: textObj.y,
                    text: textObj.text,
                    color: textObj.color,
                    size: textObj.size
                });
            });
        }
        
        return objects;
    }
    
    renderLevelSelect() {
        const grid = document.getElementById('level-grid');
        grid.innerHTML = '';
        
        // Only show levels 1-24 in level select
        for (let i = 1; i <= 24; i++) {
            const card = document.createElement('div');
            card.className = 'level-card';
            
            // All levels unlocked
            const stars = this.saveData.stars[i] || 0;
            const levelName = LevelGenerator.getLevelTheme(i);
            
            card.innerHTML = `
                <h3>Level ${i}</h3>
                <p class="level-name">${levelName}</p>
                <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
            `;
            
            card.onclick = () => this.startLevel(i, true);
            
            grid.appendChild(card);
        }
        
        // Add special "Secret Levels" card for levels 25-30
        const secretCard = document.createElement('div');
        secretCard.className = 'level-card secret-card';
        secretCard.style.gridColumn = 'span 2';
        secretCard.style.background = 'linear-gradient(135deg, rgba(255, 0, 102, 0.2), rgba(138, 0, 255, 0.2))';
        secretCard.style.borderColor = '#ff0066';
        
        const secretStars = [25, 26, 27, 28, 29, 30].reduce((sum, lvl) => sum + (this.saveData.stars[lvl] || 0), 0);
        
        secretCard.innerHTML = `
            <h3>🔥 SECRET LEVELS 🔥</h3>
            <p class="level-name">Extreme Difficulty</p>
            <div class="stars">${'★'.repeat(secretStars)}${'☆'.repeat(18 - secretStars)}</div>
            <p style="font-size: 0.9em; color: #ff0066; margin-top: 10px;">Levels 25-30</p>
        `;
        
        secretCard.onclick = () => this.showSecretLevels();
        
        grid.appendChild(secretCard);
    }
    
    showSecretLevels() {
        const grid = document.getElementById('level-grid');
        grid.innerHTML = '';
        
        for (let i = 25; i <= 30; i++) {
            const card = document.createElement('div');
            card.className = 'level-card';
            card.style.borderColor = '#ff0066';
            card.style.background = 'linear-gradient(135deg, rgba(255, 0, 102, 0.15), rgba(138, 0, 255, 0.15))';
            
            const stars = this.saveData.stars[i] || 0;
            const levelName = LevelGenerator.getLevelTheme(i);
            
            card.innerHTML = `
                <h3>Level ${i}</h3>
                <p class="level-name" style="color: #ff0066;">${levelName}</p>
                <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
            `;
            
            card.onclick = () => this.startLevel(i, true);
            
            grid.appendChild(card);
        }
        
        // Back button
        const backCard = document.createElement('div');
        backCard.className = 'level-card';
        backCard.style.background = 'rgba(0, 255, 255, 0.1)';
        backCard.innerHTML = `<h3>← BACK</h3>`;
        backCard.onclick = () => this.renderLevelSelect();
        grid.appendChild(backCard);
    }
    
    renderSkins() {
        const grid = document.getElementById('skins-grid');
        grid.innerHTML = '';
        
        const skins = [
            { name: 'default', color: '#00ffff', cost: 0 },
            { name: 'fire', color: '#ff4400', cost: 10 },
            { name: 'ice', color: '#00aaff', cost: 15 },
            { name: 'toxic', color: '#00ff00', cost: 20 },
            { name: 'shadow', color: '#8800ff', cost: 25 },
            { name: 'gold', color: '#ffdd00', cost: 30 }
        ];
        
        skins.forEach(skin => {
            const card = document.createElement('div');
            card.className = 'skin-card';
            
            const unlocked = this.saveData.unlockedSkins.includes(skin.name);
            const isEquipped = this.saveData.currentSkin === skin.name;
            
            if (!unlocked && this.saveData.coins < skin.cost) {
                card.classList.add('locked');
            }
            
            // Add glow effect to equipped skin
            if (isEquipped) {
                card.style.boxShadow = `0 0 30px ${skin.color}`;
                card.style.borderColor = skin.color;
            }
            
            card.innerHTML = `
                <div style="width:60px;height:60px;background:${skin.color};border:3px solid #fff;box-shadow:0 0 15px ${skin.color};"></div>
                <p style="margin:8px 0 4px 0;">${skin.name.toUpperCase()}</p>
                <p style="font-size:0.9em;color:${isEquipped ? '#00ff00' : '#00ffff'};">${unlocked ? (isEquipped ? '✓ EQUIPPED' : 'CLICK TO EQUIP') : `${skin.cost} coins`}</p>
            `;
            
            card.onclick = () => {
                if (unlocked) {
                    this.saveData.currentSkin = skin.name;
                    this.saveGame();
                    this.renderSkins();
                    this.updateUI();
                } else if (this.saveData.coins >= skin.cost) {
                    this.saveData.coins -= skin.cost;
                    this.saveData.unlockedSkins.push(skin.name);
                    this.saveData.currentSkin = skin.name;
                    this.saveGame();
                    this.renderSkins();
                    this.updateUI();
                }
            };
            
            grid.appendChild(card);
        });
    }

    startLevel(levelNum, resetAttempts = false) {
        this.currentLevel = levelNum;
        this.state = 'playing';
        this.isCustomLevel = false;
        
        if (resetAttempts) {
            this.attempts = 1;
        } else {
            this.attempts++;
        }
        
        this.coinsCollected = 0;
        this.camera = 0;
        
        this.player = new Player(100, CONFIG.height - CONFIG.playerSize);
        this.player.color = this.getSkinColor(this.saveData.currentSkin);
        
        this.level = LevelGenerator.generateLevel(levelNum);
        this.particles = [];
        
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById('game-ui').classList.add('active');
        this.canvas.classList.add('active');
        document.getElementById('progress-bar').classList.remove('hidden');
        
        // Get level name
        const levelName = LevelGenerator.getLevelTheme(levelNum);
        document.getElementById('current-level').textContent = `Level ${levelNum}: ${levelName}`;
        document.getElementById('attempt-count').textContent = `Attempt: ${this.attempts}`;
        
        // Play level music
        this.music.playLevelMusic(levelNum);
    }
    
    getSkinColor(skinName) {
        const colors = {
            'default': '#00ffff',
            'fire': '#ff4400',
            'ice': '#00aaff',
            'toxic': '#00ff00',
            'shadow': '#8800ff',
            'gold': '#ffdd00'
        };
        return colors[skinName] || '#00ffff';
    }
    
    pauseGame() {
        if (this.state === 'playing') {
            this.state = 'paused';
            document.getElementById('pause-screen').classList.add('active');
        }
    }
    
    resumeGame() {
        if (this.state === 'paused') {
            this.state = 'playing';
            document.getElementById('pause-screen').classList.remove('active');
        }
    }
    
    restartLevel() {
        if (this.isCustomLevel) {
            this.testCustomLevel(this.level);
        } else {
            this.startLevel(this.currentLevel);
        }
        document.getElementById('pause-screen').classList.remove('active');
        document.getElementById('complete-screen').classList.remove('active');
    }
    
    nextLevel() {
        if (this.currentLevel < 30) {
            this.startLevel(this.currentLevel + 1, true);
            document.getElementById('complete-screen').classList.remove('active');
        } else {
            this.showMenu();
        }
    }
    
    completeLevel() {
        this.state = 'complete';
        
        // Calculate stars (based on attempts)
        let stars = 3;
        if (this.attempts > 5) stars = 2;
        if (this.attempts > 10) stars = 1;
        
        // Save progress
        if (!this.saveData.levelsCompleted.includes(this.currentLevel)) {
            this.saveData.levelsCompleted.push(this.currentLevel);
        }
        
        if (!this.saveData.stars[this.currentLevel] || this.saveData.stars[this.currentLevel] < stars) {
            this.saveData.stars[this.currentLevel] = stars;
        }
        
        this.saveData.coins += this.coinsCollected;
        this.saveGame();
        
        // Show complete screen
        document.getElementById('complete-screen').classList.add('active');
        document.getElementById('stars-earned').innerHTML = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        document.getElementById('coins-earned').textContent = this.coinsCollected;
        document.getElementById('final-attempts').textContent = this.attempts;
        
        this.updateUI();
    }
    
    gameOver() {
        this.state = 'dead';
        
        // Create death particles (reduced from 30 to 15)
        for (let i = 0; i < 15; i++) {
            this.particles.push(new Particle(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height / 2,
                this.player.color,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 15
            ));
        }
        
        this.playSound('death');
        
        // Show death screen
        const progress = Math.floor((this.camera / this.level.length) * 100);
        document.getElementById('death-attempt').textContent = this.attempts + 1;
        document.getElementById('death-progress').textContent = progress;
        document.getElementById('death-screen').classList.add('active');
        
        // Auto-restart after 1.5 seconds
        setTimeout(() => {
            document.getElementById('death-screen').classList.remove('active');
            
            if (this.isCustomLevel) {
                // Restart custom level with fresh positions
                this.respawnCustomLevel();
            } else {
                // Restart regular level
                this.startLevel(this.currentLevel);
            }
        }, 1500);
    }
    
    updateUI() {
        document.getElementById('total-stars').textContent = 
            Object.values(this.saveData.stars).reduce((a, b) => a + b, 0);
        document.getElementById('total-coins').textContent = this.saveData.coins;
    }
    
    playSound(type) {
        // Create simple beep sounds using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        if (type === 'jump') {
            oscillator.frequency.value = 400;
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } else if (type === 'death') {
            oscillator.frequency.value = 100;
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } else if (type === 'coin') {
            oscillator.frequency.value = 800;
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.15);
        }
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    update() {
        if (this.state !== 'playing') return;
        
        // Auto-jump when holding
        if ((this.mouseDown || this.keys['Space'] || this.keys['ArrowUp']) && 
            Date.now() - this.lastAutoJump > CONFIG.autoJumpInterval) {
            this.player.jump();
            this.lastAutoJump = Date.now();
        }
        
        this.player.update();
        this.camera += this.level.speed;
        
        // Optimized collision detection - only check visible objects
        const playerBounds = this.player.getBounds();
        const checkRange = CONFIG.width + 200; // Only check objects within screen range
        
        // Update and check obstacles
        for (let i = 0; i < this.level.obstacles.length; i++) {
            const obs = this.level.obstacles[i];
            obs.update(this.level.speed);
            if (obs.x > -100 && obs.x < checkRange) { // Only check if on screen
                if (this.checkCollision(playerBounds, obs.getBounds())) {
                    this.gameOver();
                    break;
                }
            }
        }
        
        // Update and check portals
        for (let i = 0; i < this.level.portals.length; i++) {
            const portal = this.level.portals[i];
            portal.update(this.level.speed);
            if (portal.x > -100 && portal.x < checkRange) {
                if (this.checkCollision(playerBounds, portal.getBounds())) {
                    if (portal.type === 'gravity') {
                        this.player.gravityFlipped = !this.player.gravityFlipped;
                    } else if (portal.type === 'mode' && portal.mode) {
                        this.player.mode = portal.mode;
                    }
                }
            }
        }
        
        // Update and check collectibles
        for (let i = 0; i < this.level.collectibles.length; i++) {
            const coin = this.level.collectibles[i];
            coin.update(this.level.speed);
            if (!coin.collected && coin.x > -100 && coin.x < checkRange) {
                if (this.checkCollision(playerBounds, coin.getBounds())) {
                    coin.collected = true;
                    this.coinsCollected++;
                    this.playSound('coin');
                    
                    // Coin particles (reduced from 10 to 5)
                    for (let j = 0; j < 5; j++) {
                        this.particles.push(new Particle(
                            coin.x, coin.y, '#ffff00',
                            (Math.random() - 0.5) * 5,
                            (Math.random() - 0.5) * 5
                        ));
                    }
                }
            }
        }
        
        // Update and check jump pads
        for (let i = 0; i < this.level.jumpPads.length; i++) {
            const pad = this.level.jumpPads[i];
            pad.update(this.level.speed);
            if (pad.x > -100 && pad.x < checkRange) {
                if (this.checkCollision(playerBounds, pad.getBounds())) {
                    if (!pad.active) {
                        this.player.velocityY = CONFIG.jumpForce * pad.power * (this.player.gravityFlipped ? -1 : 1);
                        pad.active = true;
                        this.playSound('jump');
                    }
                }
            }
        }
        
        // Update and check platforms (safe to land on)
        for (let i = 0; i < this.level.platforms.length; i++) {
            const platform = this.level.platforms[i];
            platform.update(this.level.speed);
            if (platform.x > -100 && platform.x < checkRange) {
                const collision = platform.checkPlayerCollision(this.player);
                if (collision === 'top') {
                    this.player.y = platform.y - this.player.height;
                    this.player.velocityY = 0;
                    this.player.isGrounded = true;
                }
            }
        }
        
        // Update and check wheels (deadly)
        for (let i = 0; i < this.level.wheels.length; i++) {
            const wheel = this.level.wheels[i];
            wheel.update(this.level.speed);
            if (wheel.x > -100 && wheel.x < checkRange) {
                if (this.checkCollision(playerBounds, wheel.getBounds())) {
                    this.gameOver();
                    break;
                }
            }
        }
        
        // Update text objects (no collision)
        if (this.level.textObjects) {
            for (let i = 0; i < this.level.textObjects.length; i++) {
                this.level.textObjects[i].update(this.level.speed);
            }
        }
        
        // Update particles
        this.particles = this.particles.filter(p => {
            p.update();
            return p.life > 0;
        });
        
        // Check if level complete
        if (this.camera >= this.level.length) {
            this.completeLevel();
        }
        
        // Update progress bar
        const progress = (this.camera / this.level.length) * 100;
        document.getElementById('progress-fill').style.width = progress + '%';
        
        // Check boundaries
        if (this.player.y < -50 || this.player.y > CONFIG.height + 50) {
            this.gameOver();
        }
    }
    
    draw() {
        // Clear canvas with gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, CONFIG.height);
        gradient.addColorStop(0, this.level ? this.level.bgColor : '#000');
        gradient.addColorStop(1, '#000000');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
        
        if (this.state === 'playing' || this.state === 'paused' || this.state === 'complete') {
            // Draw animated grid background
            const offset = (this.camera * 0.5) % 50;
            this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)';
            this.ctx.lineWidth = 1;
            for (let i = -offset; i < CONFIG.width; i += 50) {
                this.ctx.beginPath();
                this.ctx.moveTo(i, 0);
                this.ctx.lineTo(i, CONFIG.height);
                this.ctx.stroke();
            }
            for (let i = 0; i < CONFIG.height; i += 50) {
                this.ctx.beginPath();
                this.ctx.moveTo(0, i);
                this.ctx.lineTo(CONFIG.width, i);
                this.ctx.stroke();
            }
            
            // Draw pulsing background elements (reduced from 5 to 3)
            const pulseTime = Date.now() * 0.001;
            for (let i = 0; i < 3; i++) {
                const x = (this.camera * 0.3 + i * 400) % CONFIG.width;
                const y = CONFIG.height / 2 + Math.sin(pulseTime + i) * 100;
                const radius = 50 + Math.sin(pulseTime * 2 + i) * 20;
                
                const radialGradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
                radialGradient.addColorStop(0, 'rgba(0, 255, 255, 0.08)');
                radialGradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
                this.ctx.fillStyle = radialGradient;
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            // Draw enhanced ground line with glow
            this.ctx.strokeStyle = '#00ffff';
            this.ctx.lineWidth = 4;
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = '#00ffff';
            this.ctx.beginPath();
            this.ctx.moveTo(0, CONFIG.height - CONFIG.playerSize);
            this.ctx.lineTo(CONFIG.width, CONFIG.height - CONFIG.playerSize);
            this.ctx.stroke();
            this.ctx.shadowBlur = 0;
            
            // Draw level elements (only visible ones)
            const drawRange = CONFIG.width + 100;
            
            for (let i = 0; i < this.level.obstacles.length; i++) {
                const obs = this.level.obstacles[i];
                if (obs.x > -100 && obs.x < drawRange) obs.draw(this.ctx);
            }
            
            for (let i = 0; i < this.level.portals.length; i++) {
                const portal = this.level.portals[i];
                if (portal.x > -100 && portal.x < drawRange) portal.draw(this.ctx);
            }
            
            for (let i = 0; i < this.level.platforms.length; i++) {
                const platform = this.level.platforms[i];
                if (platform.x > -100 && platform.x < drawRange) platform.draw(this.ctx);
            }
            
            for (let i = 0; i < this.level.wheels.length; i++) {
                const wheel = this.level.wheels[i];
                if (wheel.x > -100 && wheel.x < drawRange) wheel.draw(this.ctx);
            }
            
            for (let i = 0; i < this.level.collectibles.length; i++) {
                const coin = this.level.collectibles[i];
                if (!coin.collected && coin.x > -100 && coin.x < drawRange) coin.draw(this.ctx);
            }
            
            for (let i = 0; i < this.level.jumpPads.length; i++) {
                const pad = this.level.jumpPads[i];
                if (pad.x > -100 && pad.x < drawRange) pad.draw(this.ctx);
            }
            
            // Draw text objects (decorative, no collision)
            if (this.level.textObjects) {
                for (let i = 0; i < this.level.textObjects.length; i++) {
                    const textObj = this.level.textObjects[i];
                    if (textObj.x > -200 && textObj.x < drawRange) textObj.draw(this.ctx);
                }
            }
            
            // Draw particles
            this.particles.forEach(p => p.draw(this.ctx));
            
            // Draw player
            if (this.player) {
                this.player.draw(this.ctx);
            }
        }
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
let game;
window.addEventListener('load', () => {
    game = new Game();
});
