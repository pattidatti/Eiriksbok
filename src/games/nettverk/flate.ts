/** Et tomt lerret å male på. Virker også i maletråden, der det ikke finnes noe dokument. */
export function nyttLerret(b = 300, h = 150): HTMLCanvasElement {
    const [bredde, hoyde] = [Math.max(1, Math.round(b)), Math.max(1, Math.round(h))];
    if (typeof document === 'undefined')
        return new OffscreenCanvas(bredde, hoyde) as unknown as HTMLCanvasElement;
    const l = document.createElement('canvas');
    [l.width, l.height] = [bredde, hoyde];
    return l;
}
