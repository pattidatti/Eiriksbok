// Vareikonene. Ulik form OG ulik farge, så de kan skilles uten fargesyn.
type Vare = 'fisk' | 'korn' | 'salt' | 'klede' | 'ull' | 'pels';

export const VAREFARGE: Record<Vare, string> = {
    fisk: '#3b82b8',
    korn: '#e0a21b',
    salt: '#ffffff',
    klede: '#b8397a',
    ull: '#cfd6dd',
    pels: '#8a5630',
};

/** Tegner varen midt på (0, 0). `r` er omtrent halve bredden. */
export function tegnVare(c: CanvasRenderingContext2D, vare: Vare, r: number) {
    c.save();
    c.scale(r / 10, r / 10);
    c.fillStyle = VAREFARGE[vare];
    c.strokeStyle = '#2a2833';
    c.lineWidth = 1.8;
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    switch (vare) {
        case 'fisk':
            c.moveTo(-4, 0);
            c.quadraticCurveTo(3, -8, 10, 0);
            c.quadraticCurveTo(3, 8, -4, 0);
            c.lineTo(-10, -5);
            c.lineTo(-10, 5);
            c.closePath();
            c.fill();
            c.stroke();
            c.beginPath();
            c.arc(5.5, -1, 1.1, 0, 7);
            c.fillStyle = '#2a2833';
            c.fill();
            break;
        case 'korn':
            c.moveTo(0, 10);
            c.lineTo(0, -2);
            c.stroke();
            for (const [x, y, v] of [
                [0, -6, 0],
                [-4, -2, -0.6],
                [4, -2, 0.6],
                [-4, 4, -0.6],
                [4, 4, 0.6],
            ]) {
                c.beginPath();
                c.ellipse(x, y, 2.6, 4.4, v, 0, 7);
                c.fill();
                c.stroke();
            }
            break;
        case 'salt':
            c.moveTo(-10, 7);
            c.quadraticCurveTo(-3, -9, 0, -9);
            c.quadraticCurveTo(3, -9, 10, 7);
            c.closePath();
            c.fill();
            c.stroke();
            break;
        case 'klede':
            c.rect(-9, -7, 18, 14);
            c.fill();
            c.stroke();
            c.beginPath();
            c.moveTo(-3, -7);
            c.lineTo(-3, 7);
            c.moveTo(3, -7);
            c.lineTo(3, 7);
            c.stroke();
            break;
        case 'ull':
            for (const [x, y] of [
                [-5, 1],
                [5, 1],
                [0, -4],
                [0, 4],
            ]) {
                c.moveTo(x + 5, y);
                c.arc(x, y, 5, 0, 7);
            }
            c.stroke();
            c.fill();
            break;
        case 'pels':
            c.moveTo(-6, -9);
            c.lineTo(6, -9);
            c.lineTo(9, -3);
            c.lineTo(6, 1);
            c.lineTo(8, 8);
            c.lineTo(0, 5);
            c.lineTo(-8, 8);
            c.lineTo(-6, 1);
            c.lineTo(-9, -3);
            c.closePath();
            c.fill();
            c.stroke();
            break;
    }
    c.restore();
}
