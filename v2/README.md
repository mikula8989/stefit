# stefit v2

Adresas: `https://mikula8989.github.io/stefit/v2/`. Sena versija (`/stefit/`) lieka nepakeista.

**Tikslas:** standesnis, tonizuotas kūnas ir mažiau riebalų. Raumenų masė ir jėga nėra tikslas. Salėje svoris didinamas pamažu, kad kūnas tvirtėtų.

## Namie ir Salė
Savaitės dienų nėra. Yra du mygtukai:
- **Salė** (~50 min) – A ir B keičiasi automatiškai. Pirma 3–4 treniruokliai iš eilės, svorių patarimai pagal praėjusį kartą. Tada laisva zona: 4 pratimai ratu vienoje vietoje, 40 s darbo, 20 s poilsio, 3–4 ratai, su laikmačiu. Jei zona užimta – 14 min kardio intervalai. Pabaigoje 5 min ramiai.
- **Namie** (15–20 min) – kaskart sudaroma iš paskutinių 7 dienų (`v2/plan.js`): ko trūksta iki tikslo (`GOAL`), kas ilsisi, kas seniausiai daryta. Dienų tipai:
  - **Kompleksai** (`HIT`): apšilimas, du blokai po 2 ratus (pulsas, kompleksas, core) ir ~5 min jogos. Ne kitą dieną po salės ir ne dvi dienas iš eilės.
  - **Core ir klubai** (`CORE`): po vieną pratimą iš 5 dalių (pilvo priekis, šonai, nugaros apačia, klubų šonai, klubų priekis ir vidinė šlaunų pusė), 3 ratai, pirma tai, ko labiausiai trūksta.
  - **Joga** (`YOGA`): ~16 min seka iš `v2/yoga.js`: pradžia → saulės pasveikinimas → pagrindinės dalys į abi puses → pabaiga, su tikrais perėjimais. Po 3 sunkių dienų iš eilės visada joga.
  - „Šiandien dar eisiu į salę“ – namie lieka tik trumpas mobilumas.
- **Prioritetai** („Savaitės balansas“ → „Keisti prioritetus“): 5 sritys, kiekvienai min / mažiau / vid. / daugiau / max (`PRIO`, `goals`). Keičiasi savaitės tikslai ir dienų tipai, lange matosi artimiausios 7 dienos. Visur tas pats = po lygiai. Treniruoklių sąrašas salėje nesikeičia, „daugiau pulso“ zonoje siūlo 4 ratus.
- **Šuoliai**: visada bloko pradžioje, iki 30 s, daugiausia 3 dienos per savaitę ir niekada dvi dienas iš eilės, namie ir salėje kartu. „Šiandien be šuolių“ juos pakeičia.

## Paveikslėliai
Naujo pratimo failas: `assets/anatomy/<pavadinimas-mažosiomis-su-brūkšneliais>.webp`, jogos pozos: `assets/anatomy/yoga-<pose>.webp`. Įkėlus failą programėlė jį randa pati. Kol failo nėra, rodoma kortelė su nuoroda į pavyzdį.

## Pratimai
- Varnelė – ar pratimas programoje. „Pakeisti“ – kitas tos pačios grupės pratimas. „Komentuoti“ – pastaba prie pratimo.
- Komentarai ir pratimų pasirinkimas siunčiami į privačią repozitoriją `mikula8989/workout-history`, failas `stefit/comments.json`. Į viešą repozitoriją nesiunčiama. Svoris, matavimai ir treniruotės lieka telefone. Raktas saugomas tik telefone ir nepatenka į atsarginę kopiją. Kitam telefonui galima paruošti nuorodą su raktu (Nustatymai → „Paruošti nuorodą kitam telefonui“), ten lieka vienas paspaudimas.

## Testai
`node --test tests/*.cjs`

## Ekranai
- **Šiandien:** Namie, Salė, savaitės balansas, 7 dienų žiedai ir judėjimas.
- **Pratimai:** visas sąrašas su paveikslėliais.
- **Salė:** treniruokliai be laikmačio. Kiekvienai serijai įrašai kg ir pakartojimus, tada spaudi ✓.
  - Programa pasako, kada pridėti svorio.
  - Po serijos paleidžiamas poilsio laikmatis, bet jo galima nepaisyti.
  - Galima pasirinkti alternatyvų pratimą.
- **Progresas:** 4 savaičių kalendorius, savaičių suvestinė, salės pratimų svoriai, liemens, klubų ir svorio matavimai.
- **Maistas:** lėkštės taisyklė, dienos patiekalų idėjos iš senos versijos ir pirkinių sąrašas. Kalorijų skaičiuoti nereikia.

## Duomenys
- Saugomi telefone, raktas `stefit2`. Išsiunčiami tik komentarai ir pratimų pasirinkimas, jei įjungta.
- Pirmą kartą atidarius, istorija iš senos versijos **nukopijuojama**. Sena versija nekeičiama.
- Atsarginė kopija – JSON failas (Nustatymai).
- Veikia be interneto (service worker).
- Pratimų nuotraukos imamos iš `../assets` ir `../visuals.js`, maisto idėjos iš `../data.js`.
