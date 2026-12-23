import Phaser from 'phaser';

export class ExplosionRenderer {
  private scene: Phaser.Scene;
  private activeProjectiles: Set<Phaser.GameObjects.Graphics> = new Set();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public clearAllProjectiles(): void {
    for (const proj of this.activeProjectiles) {
      try {
        proj.destroy();
      } catch (_) {}
    }
    this.activeProjectiles.clear();
  }

  public playShockwave(x: number, y: number, colorRgb: number, maxRadius: number = 70): void {
    try {
      const shockwave = this.scene.add.graphics();
      shockwave.lineStyle(3, colorRgb, 1);
      shockwave.strokeCircle(0, 0, 10);
      shockwave.setPosition(x, y);

      this.scene.tweens.add({
        targets: shockwave,
        scaleX: Math.max(1, maxRadius / 10),
        scaleY: Math.max(1, maxRadius / 10),
        alpha: 0,
        duration: 180,
        ease: 'Quad.easeOut',
        onComplete: () => {
          try { shockwave.destroy(); } catch (_) {}
        }
      });

      const flash = this.scene.add.graphics();
      flash.fillStyle(0xffffff, 0.9);
      flash.fillCircle(0, 0, 16);
      flash.setPosition(x, y);

      this.scene.tweens.add({
        targets: flash,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        duration: 130,
        ease: 'Linear',
        onComplete: () => {
          try { flash.destroy(); } catch (_) {}
        }
      });
    } catch (_) {}
  }

  public animateOrbTransfer(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    colorRgb: number,
    radius: number,
    durationMs: number = 180
  ): Promise<void> {
    return new Promise((resolve) => {
      let isSettled = false;
      let orb: Phaser.GameObjects.Graphics | null = null;

      const finish = () => {
        if (isSettled) return;
        isSettled = true;
        if (timer) clearTimeout(timer);
        if (orb) {
          this.activeProjectiles.delete(orb);
          try { orb.destroy(); } catch (_) {}
        }
        resolve();
      };

      // Guaranteed safety timeout: promise MUST resolve even if tab loses focus or tween drops
      const timer = setTimeout(finish, durationMs + 60);

      try {
        orb = this.scene.add.graphics();
        this.activeProjectiles.add(orb);

        const safeRadius = Math.max(4, radius || 8);
        const safeColor = colorRgb !== undefined && !isNaN(colorRgb) ? colorRgb : 0x00d2ff;

        // Outer glow
        orb.fillStyle(safeColor, 0.65);
        orb.fillCircle(0, 0, safeRadius * 1.3);
        // Core
        orb.fillStyle(0xffffff, 1.0);
        orb.fillCircle(0, 0, safeRadius * 0.7);

        orb.setPosition(fromX, fromY);

        this.scene.tweens.add({
          targets: orb,
          x: toX,
          y: toY,
          duration: durationMs,
          ease: 'Cubic.easeInOut',
          onComplete: () => {
            try {
              const ripple = this.scene.add.graphics();
              ripple.lineStyle(2, safeColor, 0.8);
              ripple.strokeCircle(0, 0, safeRadius);
              ripple.setPosition(toX, toY);

              this.scene.tweens.add({
                targets: ripple,
                scaleX: 1.6,
                scaleY: 1.6,
                alpha: 0,
                duration: 90,
                onComplete: () => {
                  try { ripple.destroy(); } catch (_) {}
                }
              });
            } catch (_) {}
            finish();
          }
        });
      } catch (_) {
        finish();
      }
    });
  }
}
