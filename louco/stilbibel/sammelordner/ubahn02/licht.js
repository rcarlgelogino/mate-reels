// Sammelordner sammelordner/ubahn02: drei Licht-Stimmungen für Räume unter der Erde. Aufbau wie LICHT in C_ort/03_welt_licht/buehne.js.
// Das „Sonnenlicht“ ist hier die Deckenbeleuchtung: Es kommt von oben, leicht von der Kamera her. Decken und Wände werfen keinen Schatten.
export const LICHTER = {
  ubahn: { name: "U-Bahn-Wagen", text: "Helles, leicht warmes Kunstlicht von der Decke, weiche Schatten nach unten. Draußen ist es schwarz.",
    himmel: [0x06070a, 0x0a0b0f, 0x0a0b0f], nebel: 0.004, hemi: [0xfff3e0, 0xb4aea4, 2.0], sonne: [0xfff1da, 2.6, [1.5, 8, 7]], gestirn: [0x000000, 0.02, 0],
    wolken: [0x000000, 0x000000, 0, 0.2], sterne: 0, lampen: 1, bloom: 0.2, spiegel: 0.2, nass: 0.9, vignette: 0.1, figur: [0.9, 0xfff8ee] },
  bahnsteig: { name: "Bahnsteig", text: "Kühleres Neonlicht in einer großen Halle, zum Tunnel hin wird es dunkel.",
    himmel: [0x06070a, 0x0a0b0f, 0x0a0b0f], nebel: 0.006, hemi: [0xeef4ff, 0xa4a6aa, 1.9], sonne: [0xf4f6ff, 2.4, [1.5, 8, 7]], gestirn: [0x000000, 0.02, 0],
    wolken: [0x000000, 0x000000, 0, 0.2], sterne: 0, lampen: 1, bloom: 0.22, spiegel: 0.25, nass: 0.9, vignette: 0.1, figur: [0.9, 0xf6f8ff] },
  tunnel: { name: "Tunnel", text: "Fast dunkel, nur die Tunnellampen und das Licht aus den Wagenfenstern.",
    himmel: [0x030305, 0x050508, 0x050508], nebel: 0.012, hemi: [0xaab8dc, 0x4a4e5c, 1.9], sonne: [0xc4d0f4, 1.5, [2, 8, 7]], gestirn: [0x000000, 0.02, 0],
    wolken: [0x000000, 0x000000, 0, 0.2], sterne: 0, lampen: 1, bloom: 0.34, spiegel: 0.15, nass: 0.9, vignette: 0.14, figur: [0.82, 0xe8ecff] },
};
