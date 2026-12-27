// Demo site details. Change these for a real installation.
export const SITE = {
  name: "Demo Rooftop Array",
  location: "Kandy, Sri Lanka",
  panels: 24,
  panelWatts: 320,
};

export const capacityKwp = (SITE.panels * SITE.panelWatts) / 1000;
