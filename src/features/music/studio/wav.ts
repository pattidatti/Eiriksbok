/** Pakker lyden som en vanlig WAV-fil, 16 bit stereo. */
export function toWav(buffer: AudioBuffer): Blob {
    const channels = [0, 1].map((c) =>
        buffer.getChannelData(Math.min(c, buffer.numberOfChannels - 1))
    );
    let top = 0;
    channels.forEach((data) => {
        for (const v of data) top = Math.max(top, Math.abs(v));
    });
    // Skru ned hvis noe er for sterkt, ellers sprekker lyden.
    const scale = (top > 0.98 ? 0.98 / top : 1) * 32767;

    const bytes = buffer.length * 4;
    const view = new DataView(new ArrayBuffer(44 + bytes));
    const word = (at: number, text: string) =>
        [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    word(0, 'RIFF');
    view.setUint32(4, 36 + bytes, true);
    word(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 2, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    word(36, 'data');
    view.setUint32(40, bytes, true);
    for (let i = 0; i < buffer.length; i++) {
        view.setInt16(44 + i * 4, channels[0][i] * scale, true);
        view.setInt16(46 + i * 4, channels[1][i] * scale, true);
    }
    return new Blob([view.buffer], { type: 'audio/wav' });
}

export function download(blob: Blob, name: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export const fileName = (title: string) =>
    title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'Min låt';
