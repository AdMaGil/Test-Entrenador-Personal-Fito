import { useEffect, useState } from "react";

// Fotos de fondo (licencia Unsplash). Se guardan en public/bg.
export const BG_PHOTOS = [
  { id: "zurich", name: "Lago Zúrich", by: "Daniel Lerman" },
  { id: "mountains", name: "Montañas", by: "Ilia Bronskiy" },
  { id: "sunset", name: "Atardecer", by: "Jordan Self" },
  { id: "kona", name: "Kona", by: "Elvis Gomez" },
] as const;
export type BgChoice = (typeof BG_PHOTOS)[number]["id"] | "none";

const KEY = "adolfo.bg";
const EVT = "adolfo-bg-change";

function read(): BgChoice {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "none" || BG_PHOTOS.some((p) => p.id === v)) return v as BgChoice;
  } catch { /* sin almacenamiento: valor por defecto */ }
  return "zurich";
}

export function setBg(v: BgChoice) {
  try { localStorage.setItem(KEY, v); } catch { /* ignorar */ }
  window.dispatchEvent(new Event(EVT));
}

export function useBg(): BgChoice {
  const [v, setV] = useState<BgChoice>(read);
  useEffect(() => {
    const f = () => setV(read());
    window.addEventListener(EVT, f);
    return () => window.removeEventListener(EVT, f);
  }, []);
  return v;
}

/** Foto fija detrás de la app. El estilo «cristal» se activa con data-bg en <html> (solo tema oscuro). */
export function Backdrop() {
  const bg = useBg();
  useEffect(() => {
    document.documentElement.dataset.bg = bg;
    return () => { delete document.documentElement.dataset.bg; };
  }, [bg]);
  if (bg === "none") return null;
  return (
    <>
      <div className="bg-photo" aria-hidden="true" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}bg/${bg}.jpg)` }} />
      <div className="bg-wash" aria-hidden="true" />
    </>
  );
}
