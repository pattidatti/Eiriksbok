// Må importeres først. Alle lerreter tegnes av prosessoren (willReadFrequently), ikke av det etterlignede skjermkortet:
// Chromium hos GitHub mistet ellers deler av bildet når mange store bilder ble brukt samtidig.
const hent = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (type, o) { return hent.call(this, type, type === '2d' ? { ...o, willReadFrequently: true } : o); };
