import * as THREE from "three";

/**
 * Generates a rich dark oiled-walnut plank CanvasTexture for the office floor.
 */
export function createWoodPlankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#5A3826";
    ctx.fillRect(0, 0, 512, 512);

    const plankRows = 8;
    const plankHeight = 512 / plankRows;
    const tones = ["#5B3927", "#643F2C", "#4E3020", "#694430", "#533322"];

    for (let row = 0; row < plankRows; row++) {
      const y = row * plankHeight;
      const offset = (row % 2) * 128;
      const plankWidth = 256;

      for (let col = -1; col < 3; col++) {
        const x = col * plankWidth + offset;
        ctx.fillStyle = tones[(row * 3 + col + 4) % tones.length];
        ctx.fillRect(x + 1, y + 1, plankWidth - 2, plankHeight - 2);

        ctx.strokeStyle = "rgba(28, 16, 11, 0.28)";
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

        ctx.strokeStyle = "rgba(20, 11, 7, 0.58)";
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
 * Generates a deep dark walnut wood grain texture for the counter & shelves.
 */
export function createWalnutTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#482B1E";
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 48; i++) {
      const y = (i / 48) * 256;
      ctx.strokeStyle =
        i % 3 === 0 ? "rgba(26, 14, 9, 0.32)" : "rgba(110, 68, 46, 0.18)";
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
 * Generates an heirloom burgundy, aged-brass, and antique-paper woven rug texture.
 */
export function createWovenRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#5B1E30";
    ctx.fillRect(0, 0, 512, 384);

    ctx.strokeStyle = "#DFD1B4";
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 464, 336);

    ctx.strokeStyle = "#CFA15A";
    ctx.lineWidth = 5;
    ctx.strokeRect(46, 46, 420, 292);

    ctx.strokeStyle = "rgba(223, 209, 180, 0.16)";
    ctx.lineWidth = 2.5;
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

    ctx.fillStyle = "#E6D8BE";
    ctx.beginPath();
    ctx.ellipse(256, 192, 68, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#482B1E";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
