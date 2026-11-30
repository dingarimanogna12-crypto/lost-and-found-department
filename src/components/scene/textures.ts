import * as THREE from "three";

/**
 * Generates a warm oak plank CanvasTexture for the miniature office floor.
 */
export function createWoodPlankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#B78356";
    ctx.fillRect(0, 0, 512, 512);

    const plankRows = 8;
    const plankHeight = 512 / plankRows;
    const tones = ["#B57F52", "#BE895C", "#AA7448", "#C49166", "#B07A4D"];

    for (let row = 0; row < plankRows; row++) {
      const y = row * plankHeight;
      const offset = (row % 2) * 128;
      const plankWidth = 256;

      for (let col = -1; col < 3; col++) {
        const x = col * plankWidth + offset;
        ctx.fillStyle = tones[(row * 3 + col + 4) % tones.length];
        ctx.fillRect(x + 1, y + 1, plankWidth - 2, plankHeight - 2);

        // Subtle horizontal wood grain streaks
        ctx.strokeStyle = "rgba(92, 64, 51, 0.14)";
        ctx.lineWidth = 1.2;
        for (let g = 0; g < 6; g++) {
          const gy = y + 8 + ((g * 9 + row * 5) % (plankHeight - 14));
          ctx.beginPath();
          ctx.moveTo(x + 6, gy);
          ctx.bezierCurveTo(
            x + plankWidth * 0.35,
            gy + ((g % 2) * 2 - 1) * 2,
            x + plankWidth * 0.65,
            gy - ((g % 2) * 2 - 1) * 2,
            x + plankWidth - 6,
            gy,
          );
          ctx.stroke();
        }

        // Plank seam shadow
        ctx.strokeStyle = "rgba(74, 48, 36, 0.42)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, plankWidth, plankHeight);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Generates a fine walnut wood grain texture for the counter & shelves.
 */
export function createWalnutTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#7B533D";
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 256;
      ctx.strokeStyle =
        i % 3 === 0 ? "rgba(62, 38, 28, 0.18)" : "rgba(155, 108, 78, 0.14)";
      ctx.lineWidth = 1.5 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        85,
        y + Math.sin(i) * 4,
        170,
        y - Math.cos(i) * 4,
        256,
        y,
      );
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a cozy storybook woven rug texture in berry, cream, and gold.
 */
export function createWovenRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Base berry field
    ctx.fillStyle = "#9C3D5E";
    ctx.fillRect(0, 0, 512, 384);

    // Outer cream border
    ctx.strokeStyle = "#FBE7C2";
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, 464, 336);

    // Inner gold stitch border
    ctx.strokeStyle = "#E7A948";
    ctx.lineWidth = 6;
    ctx.strokeRect(46, 46, 420, 292);

    // Subtle diamond weave motif in center
    ctx.strokeStyle = "rgba(255, 248, 241, 0.22)";
    ctx.lineWidth = 3;
    for (let x = 80; x <= 432; x += 44) {
      for (let y = 80; y <= 304; y += 44) {
        ctx.beginPath();
        ctx.moveTo(x, y - 12);
        ctx.lineTo(x + 12, y);
        ctx.lineTo(x, y + 12);
        ctx.lineTo(x - 12, y);
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Center cream medallion
    ctx.fillStyle = "#FFF8F1";
    ctx.beginPath();
    ctx.ellipse(256, 192, 68, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#5C4033";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
