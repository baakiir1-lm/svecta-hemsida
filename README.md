# Svecta AB — Hemsida

Fristående webbprojekt för **Svecta AB**, skapat helt separat i `svecta-hemsida/`.

## Sidstruktur
- `index.html` — Startsida med värdeerbjudande, affärsområden, arbetssätt och CTA
- `tjanster.html` — Samtliga tjänster inom *Bygg, Installation & Fastighet* samt *Digitalisering & Verksamhetsutveckling* med interaktiv filtrering
- `om-oss.html` — Presentation av Svecta AB, värderingar och kundgrupper
- `kontakt.html` — Kontaktuppgifter, validerat kontaktformulär (med stöd för direktlänkat ämne via `?amne=...`) och vanliga frågor (FAQ)

## Förhandsgranska lokalt
Projektet är byggt med modern, beroendefri HTML5, CSS3 och ES-JavaScript utan något byggsteg.

1. **Snabbast:** Dubbelklicka på `index.html` i Utforskaren för att öppna hemsidan direkt i din webbläsare.
2. **Med lokal server (valfritt):** Öppna mappen `svecta-hemsida` i VS Code / Antigravity och använd valfri Live Server-extension, eller kör `npx serve` om du installerar Node.js senare.

## Anpassa före lansering
1. **E-post & kontaktuppgifter**: Byt ut `info@svecta.se` (och lägg till ev. telefonnummer/ort/org.nr) i sidfoten och på `kontakt.html`.
2. **Aktivera skarpt kontaktformulär**: Skapa ett kostnadsfritt formulär hos t.ex. [Formspree](https://formspree.io/) eller [Web3Forms](https://web3forms.com/) och klistra in din endpoint-URL i attributet `data-form-endpoint="..."` på `<form>` i `kontakt.html`. Utan endpoint fungerar formuläret med validering och en knapp för att öppna ifyllt e-postutkast.
3. **Publicering**: Dra-och-släpp eller koppla mappen via Git till **Cloudflare Pages**, **Vercel**, **Netlify** eller valfritt svenskt webbhotell (t.ex. Loopia, Oderland, One.com).
