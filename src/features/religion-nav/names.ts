/** Religionsnavnet midt i en setning: «Mer om islam», men «Mer om Jehovas vitner». */
export function nameInText(name: string): string {
    return /^(Islam|\S+isme|\S+dom|Samisk religion|Historiske religioner)$/i.test(name)
        ? name.toLowerCase()
        : name;
}
