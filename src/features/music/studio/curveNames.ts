import { findDevice } from './devices';
import { patchOf, prismeOf } from './engine';
import type { Track } from './model';
import { longName, PRISME } from './prisme/spec';
import { fullName, SYNTH } from './synth';

/** Alt på et spor som kan styres med en kurve. */
export const curveChoices = (track: Track) => [
    { id: 'volum', name: 'Volum' },
    { id: 'side', name: 'Side' },
    ...(patchOf(track)
        ? SYNTH.params
              .filter((p) => !p.choices || p.id === 'fart')
              .map((p) => ({ id: `synth.${p.id}`, name: `Synth: ${fullName(p)}` }))
        : []),
    ...(prismeOf(track)
        ? PRISME.params
              .filter((p) => !p.choices)
              .map((p) => ({
                  id: `prisme.${p.id}`,
                  name: `Prisme: ${longName(p.id, prismeOf(track)!.macros)}`,
              }))
        : []),
    ...track.devices.flatMap((device) => {
        const spec = findDevice(device.type);
        return spec?.group === 'Lyd'
            ? spec.params.map((p) => ({
                  id: `${device.id}.${p.id}`,
                  name: `${spec.name}: ${p.name}`,
              }))
            : [];
    }),
];

export const curveName = (track: Track, id: string) =>
    curveChoices(track).find((c) => c.id === id)?.name ?? 'Bevegelse';
