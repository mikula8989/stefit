# stefit v2

Adresas: `https://mikula8989.github.io/stefit/v2/`. Sena versija (`/stefit/`) lieka nepakeista.

**Tikslas:** standesnis, tonizuotas kūnas ir mažiau riebalų. Raumenų masė ir jėga nėra tikslas. Salėje svoris didinamas pamažu, kad kūnas tvirtėtų.

## Namie ir Salė
Savaitės dienų nėra. Yra du mygtukai:
- **Salė** – A ir B keičiasi automatiškai, po kiekvienos 20 min kardio. Svorių patarimai pagal praėjusį kartą.
- **Namie** – 15–20 min treniruotė, kaskart sudaroma iš paskutinių 7 dienų (`v2/plan.js`): ko labiausiai trūksta iki tikslo (`GOAL`), kas ilsisi ir kas seniausiai daryta.
  - Prioritetas: kojos ir sėdmenys, nugara, pilvas; tada krūtinė ir pečiai; mobilumas po truputį kaskart.
  - Kojos nedirba dvi dienas iš eilės. Po 3 sunkių dienų iš eilės – lengva diena.
  - „Šiandien dar eisiu į salę“ – namie lieka tik trumpas mobilumas.

## Pratimai
- Varnelė – ar pratimas programoje. „Pakeisti“ – kitas tos pačios grupės pratimas. „Komentuoti“ – pastaba prie pratimo.
- Komentarai ir pratimų pasirinkimas siunčiami į privačią repozitoriją `mikula8989/workout-history`, failas `stefit/comments.json`. Į viešą repozitoriją nesiunčiama. Svoris, matavimai ir treniruotės lieka telefone. Raktas saugomas tik telefone ir nepatenka į atsarginę kopiją. Kitam telefonui galima paruošti nuorodą su raktu (Nustatymai → „Paruošti nuorodą kitam telefonui“), ten lieka vienas paspaudimas.

## Testai
`node --test tests/*.cjs`

## Ekranai
- **Šiandien:** Namie, Salė, savaitės balansas, 7 dienų žiedai ir judėjimas.
- **Pratimai:** visas sąrašas su paveikslėliais.
- **Salė:** be laikmačio. Kiekvienai serijai įrašai kg ir pakartojimus, tada spaudi ✓.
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
