# 🍳 FABINI × Shopify — produktová stránka

Case study je postavená na výchozím Shopify tématu **Dawn** a prezentuje pánev **FABINI Mattia 3.0**. Řešení vzniklo přímo v Liquid, HTML, CSS a vanilla JavaScriptu, bez page builderů a aplikací třetích stran.

## 📸 Ukázka řešení

<p align="center">
  <img src="docs/images/product-desktop.png" alt="Produktová stránka FABINI Mattia 3.0 na desktopu" width="39%">
  <img src="docs/images/product-mobile.png" alt="Produktová stránka FABINI Mattia 3.0 na mobilu" width="18%">
  <img src="docs/images/homepage-desktop.png" alt="Doplňková homepage FABINI na desktopu" width="39%">
</p>

## 💡 Koncept a UX

📐 [Otevřít kompletní design draft v PDF](docs/Fabini-Design-Draft.pdf)

Cílem bylo převzít hlavní rozpoznatelné prvky webu FABINI.cz a zasadit je do nového konceptu, který zjednodušuje a zrychluje nákup i získání důležitých informací o produktu. Produkt je prezentován kvalitně a s dostatkem kontextu, ale bez prvků, které by zbytečně odváděly pozornost od výběru varianty a dokončení nákupu. **Analýza současného webu, koncept i výsledný design vznikly bez použití AI.**

- vyčištěná vizuální hierarchie a jasnější vedení pozornosti uživatele
- ikony pro rychlé a univerzální pochopení obsahu bez nutnosti vše číst
- sjednocený význam barev CTA: černá pro nákup, zelená pro objevování
- zjednodušené názvy produktů bez parametrů, které zákazník volí až v detailu
- rychlý výběr velikosti a barvy pomocí variant a metaobjektových swatchů
- jednoduchý relevantní cross-sell, který lze přidat společně s produktem
- rychle dostupné informace o materiálu, péči a FABINI garanci jako klíčových vlastnostech produktu
- sticky galerie a mobilní nákupní CTA pro snadné dokončení nákupu

Rozhraní využívá postupné odhalování informací: hlavní nákupní prvky jsou viditelné okamžitě, zatímco podrobnosti o materiálu, rozměrech, péči a garanci zůstávají rychle dostupné v přehledných záložkách. Velikost, barva, dostupnost, cena i relevantní doplněk jsou soustředěné v jednom nákupním toku, což snižuje rozhodovací zátěž zákazníka.

Návrh je mobile-first se samostatnými breakpointy pro mobil, tablet a desktop. Desktop využívá sticky galerii a mobil sticky CTA, aby hlavní nákupní akce zůstala snadno dostupná v průběhu celé interakce. Vizuální systém využívá SF Compact Display se systémovými fallbacky, odstíny `#232323` a `#F5F5F7`, jemné zaoblení a omezenou barevnou paletu.

Výsledkem je produktová stránka, která zachovává charakter značky FABINI, ale omezuje vizuální i rozhodovací šum a soustředí celý uživatelský tok na pochopení produktu, výběr správné varianty a dokončení nákupu.

## 🧩 Struktura řešení

- `sections/main-product.liquid` — sémantická struktura, Shopify data, varianty, cross-sell a formulář
- `assets/main-product.css` — izolované styly nákupní sekce a responzivní chování
- `assets/main-product.js` — galerie, varianty, záložky a společné vložení produktů do košíku
- `sections/related-products.liquid` — vlastní prezentace doporučených produktů
- `sections/fabini-homepage.liquid` — doplňková homepage pro konzistentní prezentaci značky
- `assets/header.css` — samostatné styly responzivního headeru

Rozdělení drží Liquid zaměřený na obsah a Shopify logiku, zatímco vzhled a interakce zůstávají v samostatných znovupoužitelných souborech. Pro hlavní menu jsem do Theme editoru doplnil několik nastavení; zbytek administrace z časových důvodů využívá nativní možnosti tématu Dawn.

## 🚀 Lokální spuštění

```bash
npm install
npm start
```

## 🔭 Možný další rozvoj

Pro reálné nasazení bych řešení ověřil na širším produktovém katalogu a sjednotil chování šablony pro různé kombinace variant, médií a dostupnosti. Pod nákupní sekci bych dále doplnil bohatší produktovou prezentaci, skutečné recenze a social proof, například zákaznické příspěvky z Instagramu.

Další rozvoj by zahrnoval také celý navazující nákupní tok: přepracování košíku, relevantní cross-sell v jeho obsahu, případný cross-sell popup po přidání produktu a úpravu checkoutu tak, aby vizuálně i funkčně navazoval na produktovou stránku. Následovalo by uživatelské testování, analytika interakcí, end-to-end testy nákupního procesu a optimalizace načítání médií.

## ⏱️ Omezení a časové úspory case study

Rozsah case study neumožnil dokončit produkční automatizaci, překlady, všechny formáty cen ani rozsáhlejší úpravy administrace. Homepage má z časových důvodů pevně sestavenou strukturu a slouží především jako vizuální doplnění produktové stránky. V produkčním řešení bych její obsah převedl na plně konfigurovatelné sekce a bloky v Theme editoru.

Trial verze Shopify navíc neumožnila přidat k produktu video. Galerie je na něj připravená, ale nebylo možné ji ověřit s reálným produktovým videem.
