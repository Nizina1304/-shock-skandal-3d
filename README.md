# Shock & Skandal — Butik 3D (koncepcja nowej wersji strony)

Wiralowa, „filmowa" wersja sklepu **shock-skandal.com** zbudowana na
**Three.js + GSAP + ScrollTrigger**. Scrollując myszką, wchodzisz w głąb
wirtualnego butika — ubrania wiszą na złotych wieszakach naprzemiennie
po lewej i prawej stronie. Po najechaniu kursorem produkt **powiększa się**,
a w lewym dolnym rogu pojawia się panel z **ceną i szczegółami**. Klik otwiera
kartę produktu ze zdjęciem, rozmiarami, materiałem i linkiem do sklepu.

## Uruchomienie

Wymagany dowolny serwer statyczny (moduły ES), np.:

```bash
cd shock-skandal-3d
python3 -m http.server 8080
# lub: npx serve .
```

Następnie otwórz `http://localhost:8080`. Wymagane jest połączenie z internetem
(Three.js, GSAP i fonty ładowane z CDN).

## Struktura

```
index.html        — cała strona (sekcje przepisane ze sklepu)
css/style.css     — styl (ciemny butik + złoto, grain, marquee, RWD)
js/data.js        — 12 produktów z kolekcji „Nowości" (nazwy/ceny/opisy/URL ze sklepu)
js/main.js        — scena 3D: korytarz, wieszaki, kamera na ScrollTrigger, hover, modal
zdjęcia produktów i logo — ładowane z CDN sklepu
```

## Co przepisano ze strony

- pasek ogłoszeń: darmowa wysyłka do paczkomatu od 299,90 zł, kolekcja EVENT & CHRISTMAS,
- hero: Butik dla Kobiet (Wałbrzych),
- kolekcje: Sukienki, Buty, Jeansy, Swetry, Kurtki, Spódnice, Topy|Body, Torebki,
- wyprzedaż do −50% (realne pozycje i ceny),
- realizacja zamówień: wysyłka 1–4 dni / zwroty 14 dni, płatności (P24, BLIK, Visa, MC, Apple Pay),
  dane do wpłaty, kontakt (info@shock-skandal.com, 728 504 571),
- stopka z linkami do regulaminu, polityki prywatności i zwrotów.

## Podmiana logo / produktów

- Zdjęcia i logo ładowane są bezpośrednio z CDN sklepu (cdn.shopify.com / shock-skandal.com) — repo zawiera sam kod.
- Logo: w `index.html` zamień adres logo (nagłówek, preloader, stopa, favicon).
- Produkty: edytuj `js/data.js` — każdy wpis ma `name`, `price`, `img`, `url`,
  `tag`, `sizes`, `mat`, `desc`. Zdjęcia mogą być URL-em z CDN lub plikiem w repo.
- Liczba produktów w galerii 3D dostosowuje się automatycznie (`N` w main.js),
  a wysokość sekcji przewijania ustawia `.gal-space` w `css/style.css`
  (aktualnie `1150vh` ≈ 12 produktów).

## Sterowanie

- **Scroll** — wędrowanie kamery w głąb butika wzdłuż wieszaków,
- **Ruch myszy** — delikatny parallax kamery,
- **Hover** — powiększenie karty + panel z ceną i opisem,
- **Klik / tap** — pełna karta produktu z linkiem do sklepu,
- **ESC / ✕** — zamknięcie karty.
