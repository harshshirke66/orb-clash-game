import Phaser from 'phaser';

export class ParticleRenderer {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Spawns an energetic circular starburst of glowing particles at (x, y)
   * in the specified color.
   */
  public emitCaptureBurst(x: number, y: number, colorRgb: number, count: number = 8): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 40 + Math.random() * 35;
      const targetX = x + Math.cos(angle) * speed;
      const targetY = y + Math.sin(angle) * speed;

      const spark = this.scene.add.graphics();
      spark.fillStyle(colorRgb, 1.0);
      spark.fillCircle(0, 0, 3.5);
      spark.setPosition(x, y);

      this.scene.tweens.add({
        targets: spark,
        x: targetX,
        y: targetY,
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 220 + Math.random() * 80,
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy()
      });
    }
  }

  /**
   * Spawns triumphant multi-colored celebratory particles on match completion.
   */
  public emitVictoryConfetti(width: number, height: number): void {
    const colors = [0xff3366, 0x00d2ff, 0x00ff88, 0xffd600];
    const particleCount = 28;

    for (let i = 0; i < particleCount; i++) {
      const startX = width * (0.1 + Math.random() * 0.8);
      const startY = height * 0.4 + (Math.random() - 0.5) * 80;
      const color = colors[i % colors.length];

      const p = this.scene.add.graphics();
      p.fillStyle(color, 0.9);
      p.fillRect(-4, -4, 8, 8);
      p.setPosition(startX, startY);

      const targetX = startX + (Math.random() - 0.5) * 160;
      const targetY = startY + 120 + Math.random() * 140;

      this.scene.tweens.add({
        targets: p,
        x: targetX,
        y: targetY,
        angle: 360 * (Math.random() > 0.5 ? 1 : -1),
        alpha: 0,
        duration: 1200 + Math.random() * 600,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy()
      });
    }
  }
}

