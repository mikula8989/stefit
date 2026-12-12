// Timed unilateral exercises use one block with a halfway signal.
const E=(name,sets,reps,seconds,side,kind,cue)=>({name,sets,reps,seconds,side,kind,cue});
const m=(n,r,s,c,side=false)=>E(n,1,r,s,side,'mobility',c);
const stretch=(n,sets,s,side,c)=>E(n,sets,s+' s',s,side,'mobility',c);
const core=(n,sets,r,s,side,c)=>E(n,sets,r,s,side,'core',c);
const g=(n,sets,r,c,side=false)=>E(n,sets,r,0,side,'strength',c);
const warm=(n,r,s,c,side=false)=>E(n,1,r,s,side,'warmup',c);
const PLANS={
A:{title:'Full Body A',type:'gym',time:'60–70 min.',items:[warm('Stationary Bike / Elliptical','5–8 min.',360,'Lengvas tempas, palaipsniui sušilk.'),warm('Standing Leg Swings','10',25,'Laikykis atramos, judink koją kontroliuojamai.',true),warm('Bodyweight Squats','12',35,'Keliai seka pėdų kryptį.'),g('Leg Press',2,'10–12','Pėdos stabiliai, dubuo lieka ant atlošo.'),g('Seated Leg Curl',2,'10–15','Lenk kelius lėtai, nekelk dubens.'),warm('Arm Circles','10',25,'Ratu suk rankas pirmyn ir atgal.',true),g('Assisted Pull-ups',3,'8–12','Atsiklaupk ant judančios atramos veidu į treniruoklį. Trauk alkūnes žemyn, neįsiūbuok.'),g('Machine Chest Press',2,'10–12','Rankenos krūtinės aukštyje, nugara prie atlošo; stumk pirmyn kontroliuojamai.'),g('Rotary Torso Machine',2,'10–12','Lengvas svoris; lėtai suk liemenį pagal treniruoklio instrukciją.',true)]},
B:{title:'Gym B – Functional Fitness',type:'gym',time:'55–60 min.',items:[warm('Stationary Bike / Elliptical','5 min.',300,'Lengvas tempas, palaipsniui sušilk.'),warm('Dynamic Reverse Lunges','6',25,'Ženk atgal, stabiliai laikyk priekinę pėdą.',true),warm('Bodyweight Good Mornings','12',35,'Dubuo atgal, nugara neutrali.'),g('Dumbbell Romanian Deadlift',2,'10–12','Minkšti keliai, dubuo atgal, hanteliai arti kojų, nugara neutrali.'),g('Step-ups',2,'8','Naudok stabilią neaukštą pakylą. Užlipk per visą pėdą, nesistumk galine koja. Lėtai nulipk. Pradėk be svorio; prireikus naudok lengvus hantelius.',true),g('Seated Cable Row',2,'10–12','Trauk alkūnes atgal, neįsiūbuok.'),g('Machine Shoulder Press',2,'10–12','Spausk aukštyn nesiriečiant per juosmenį.'),g('Captain’s Chair Knee Raises',2,'10–15','Kelk sulenktus kelius, pabaigoje švelniai užriesk dubenį. Nesiūbuok.')]},
C:{title:'Mobility & Core A',type:'home',time:'Iki 20 min.',items:[m('Cat-Cow','10',45,'Lėtai apvalink ir ištiesk stuburą.'),m('90/90 Hip Switches','8',35,'Sėdėk aukštai, keisk klubų rotaciją.',true),m('World’s Greatest Stretch','4',40,'Įtūpsto padėtyje pasuk krūtinę aukštyn.',true),m('Adductor Rockbacks','8',35,'Ištiesk vieną koją šonan, dubenį stumk atgal.',true),E('Active Hamstring Stretch',2,'8',35,true,'mobility','Gulint laikyk šlaunį ir lėtai tiesk kelį.'),m('Wall Slides','12',50,'Slink rankomis sienoje, šonkauliai ramūs.'),m('Open Book Rotations','6',40,'Gulint ant šono atverk krūtinę, keliai kartu.',true),core('Dead Bug',2,'8',35,true,'Kairė ranka ir dešinė koja; grįžk ir keisk puses. Juosmuo stabilus.'),core('Side Plank',2,'30 s',30,true,'Dubuo aukštai, petys virš alkūnės.'),core('Bird Dog',2,'8',35,true,'Tiesk priešingą ranką ir koją, dubuo stabilus.'),core('Single Leg Balance & Reach',2,'5',30,true,'Stovėk ant vienos kojos, siek pirmyn.'),stretch('Standing Elevated Hamstring Stretch',2,45,true,'Kulnas ant žemos atramos, lenkis per klubą, ne per jėgą.')]},
D:{title:'Full Body Flexibility',type:'home',time:'Iki 20 min.',items:[m('Knee-to-Wall Ankle Mobilization','10',40,'Stovėdama veidu į sieną stumk priekinį kelį link sienos, kulnas lieka ant grindų.',true),m('Quadruped Hip CARs','5',40,'Lėtai suk klubą nejudindama liemens.',true),E('Prone Thoracic Extension',2,'8–10',40,false,'mobility','Gulint ant pilvo švelniai pakelk krūtinę, neperlenk juosmens.'),stretch('Half-Kneeling Hip Flexor Stretch',1,45,true,'Pakišk dubenį, įtempk galinės kojos sėdmenį ir švelniai pasislink pirmyn.'),m('Hamstring Sweeps','10',40,'Kulnas pirmyn, pirštai aukštyn. Lenkis per klubus, brauk abiem rankomis link pėdos ir atsitiesk. Keisk kojas.',true),stretch('Butterfly Stretch',1,60,false,'Pėdų padai kartu, nugara tiesi. Leisk keliams nusileisti į šonus ir švelniai palink per klubus.'),stretch('Doorway Chest Stretch',1,45,true,'Dilbį laikyk prispaustą prie staktos, alkūnę peties aukštyje. Ženk pro durų angą ir švelniai perkelk krūtinę pirmyn.'),stretch('Child’s Pose with Side Reach',1,45,true,'Dubuo ant kulnų; abi rankas tiesk į tą pačią pusę.'),stretch('Downward Dog',2,30,false,'Keliai gali būti sulenkti, ilgink nugarą.')]},
P:{title:'Mobility & Pilates',type:'home',time:'Iki 20 min.',items:[m('Supported Cossack Squats','6',35,'Laikykis atramos, perkelk svorį į šoną.',true),m('Hamstring Sweeps','10',40,'Kulnas pirmyn, pirštai aukštyn. Lenkis per klubus, brauk abiem rankomis link pėdos ir atsitiesk. Keisk kojas.',true),m('Thread the Needle','6',40,'Prakišk ranką po kita ir pasuk krūtinę.',true),m('Shoulder CARs','5',40,'Didelis lėtas rankos ratas be juosmens kompensacijos.',true),m('Downward Dog to Upward Dog Flow','6',60,'Judėk švelniai, prireikus rinkis žemą kobrą.'),core('Reverse Crunch',2,'12–15',45,false,'Švelniai pakelk dubenį, nenaudok inercijos.'),core('Bear Plank Shoulder Taps',2,'8',35,true,'Keliai vos virš grindų; pakaitomis paliesk priešingą petį, dubuo stabilus.'),core('Supported Hip Airplane',2,'5',35,true,'Laikykis atramos, lėtai atverk ir užverk klubą.'),core('Pilates Swimming',2,'30 s',30,false,'Gulint ant pilvo kelk priešingą ranką ir koją.'),stretch('Seated Single Leg Hamstring Stretch',2,45,true,'Sėdėk aukštai, lenkis per klubą.')]},
S:{title:'Post-cardio Stretch',type:'home',time:'8–10 min.',items:[stretch('Half Split Stretch',2,45,true,'Ištiesk priekinę koją, dubenį stumk atgal.'),stretch('Standing Quad Stretch',1,45,true,'Laikykis atramos, keliai arti.'),stretch('Pigeon Stretch',1,45,true,'Nespausk kelio; jei nepatogu, rinkis Figure Four.'),stretch('Standing Calf Stretch',1,45,true,'Galinės tiesios kojos kulnas ant žemės, lenkis link sienos.'),stretch('Standing Side Bend Stretch',1,30,true,'Ranką kelk aukštyn ir švelniai lenkis į šoną.')]},
R:{title:'Recovery Flow',type:'home',time:'8–12 min.',items:[stretch('Diaphragmatic Breathing',1,60,false,'Ramiai kvėpuok į šonkaulius ir pilvą.'),m('Supine Windshield Wipers','10',35,'Sulenktus kelius nuleisk į šonus, pėdos ant grindų. Lengvas atsigavimo variantas.',true),stretch('Supine Figure Four Stretch',1,45,true,'Čiurną uždėk ant priešingos šlaunies virš kelio. Abiem rankomis suimk atraminę šlaunį iš galo, trauk link krūtinės.'),stretch('Happy Baby Pose',1,60,false,'Laikyk šlaunis arba pėdas, atsipalaiduok.'),stretch('Puppy Pose',1,45,false,'Klubai virš kelių, rankos pirmyn.'),stretch('Sphinx Pose',1,30,false,'Alkūnės po pečiais, švelniai atverk krūtinę.'),stretch('Legs Up the Wall',1,90,false,'Patogiai atsigulk, kojas atremk į sieną.')]}}

// Optional dumbbell-based replacement for a scheduled gym day.
PLANS.H={title:'Mankšta namuose',type:'home',time:'15–20 min.',items:[
 m('Hamstring Sweeps','10',30,'Kulnas pirmyn, pirštai aukštyn. Lenkis per klubus ir brauk rankomis link pėdos.',true),
 E('Goblet Squat',2,'10–12',55,false,'strength','Hantelį laikyk prie krūtinės. Tūpk patogia amplitude, keliai seka pėdas, kulnai ant grindų.'),
 E('Dumbbell Reverse Lunges',2,'6–8',35,true,'strength','Hanteliai prie šonų. Ženk atgal viena koja, sulenk kelius ir grįžk. Po signalo keisk koją.'),
 E('Push-ups',2,'6–12',45,false,'strength','Delnai šiek tiek plačiau už pečius, kūnas tiesus. Leisk krūtinę žemyn ir atsistumk. Jei per sunku, remkis keliais.'),
 E('Dumbbell Bent-over Row',2,'10–12',50,false,'strength','Minkšti keliai, dubuo atgal, nugara neutrali. Trauk abu hantelius link šonkaulių, lėtai nuleisk.'),
 E('Glute Bridge',2,'12–15',50,false,'strength','Gulėdama sulenk kelius. Spausk pėdas į grindis, įtempk sėdmenis, pakelk dubenį ir lėtai nuleisk.'),
 core('Bird Dog',2,'6–8',30,true,'Tiesk priešingą ranką ir koją, dubuo stabilus. Grįžk, keisk puses.'),
 core('Side Plank',1,'25 s',25,true,'Petys virš alkūnės, dubuo aukštai. Lengvesnis variantas: sulenkti keliai ant kilimėlio.'),
 E('Downward Dog to Warrior II',1,'45 s',45,true,'mobility','Iš Downward Dog ženk pėda tarp delnų. Pasuk galinę pėdą, nuleisk kulną, pakilk ir ištiesk rankas į šonus. Grąžink delnus ant grindų, ženk atgal į Downward Dog ir keisk pusę.')
]};

PLANS.M={title:'HOME ROUTINE',type:'home',items:[]};
const QUICK={C:[0,1,7,11],D:[3,4,6],P:[1,5,8,9],S:[0,2,3],R:[0,2,6]};
const FOODS={breakfast:[['Graikiškas jogurtas, uogos ir avižos','graikiškas jogurtas|uogos|avižos'],['Omletas su daržovėmis ir duona','kiaušiniai|špinatai|pilno grūdo duona'],['Varškė su obuoliu ir riešutais','varškė|obuoliai|riešutai'],['Avižinė košė su jogurtu ir bananais','avižos|jogurtas|bananai'],['Kiaušiniai, avokadas ir ruginė duona','kiaušiniai|avokadas|ruginė duona'],['Skyr, kriaušė ir sėklos','skyr|kriaušės|sėklos'],['Pilno grūdo sumuštinis su humusu','pilno grūdo duona|humusas|agurkai']],lunch:[['Vištiena, grikiai ir daržovės','vištiena|grikiai|daržovės'],['Avinžirnių ir fetos salotos','avinžirniai|feta|pomidorai'],['Lašišos ir ryžių dubenėlis','lašiša|ryžiai|agurkai'],['Lęšių sriuba su duona','lęšiai|morkos|duona'],['Kalakutiena su bulvėmis ir salotomis','kalakutiena|bulvės|salotos'],['Tuno ir pupelių salotos','tunas|pupelės|pomidorai'],['Tofu su ryžiais ir daržovėmis','tofu|ryžiai|daržovės']],snack:[['Skyr ir obuolys','skyr|obuoliai'],['Humusas ir morkos','humusas|morkos'],['Jogurtas ir riešutai','jogurtas|riešutai'],['Varškė ir uogos','varškė|uogos'],['Bananas ir kefyras','bananai|kefyras'],['Kriaušė ir sūris','kriaušės|sūris'],['Virti kiaušiniai ir agurkai','kiaušiniai|agurkai']],dinner:[['Lašiša, bulvės ir brokoliai','lašiša|bulvės|brokoliai'],['Vištienos ir daržovių troškinys','vištiena|daržovės|ryžiai'],['Pilno grūdo makaronai su lęšių padažu','makaronai|lęšiai|pomidorai'],['Menkė, grikiai ir salotos','menkė|grikiai|salotos'],['Tofu, keptos daržovės ir kuskusas','tofu|daržovės|kuskusas'],['Kalakutienos kukuliai ir ryžiai','kalakutiena|ryžiai|daržovės'],['Pupelių ir daržovių troškinys','pupelės|pomidorai|daržovės']]};

// GYM A substitutes are session-local; each replaces exactly one planned slot.
const GYM_A_ALTERNATIVES={
  "Leg Press": [
    {
      "name": "Hack Squat",
      "sets": 2,
      "reps": "8–10",
      "side": false,
      "cue": "Nugara ir dubuo prie atlošo; pėdos pilnai ant platformos. Leiskis kontroliuojamai, keliai seka pėdų kryptį.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Goblet Squat",
      "sets": 2,
      "reps": "10–12",
      "side": false,
      "cue": "Hantelį laikyk prie krūtinės. Tūpk patogia amplitude, keliai seka pėdas; atsistok per visą pėdą.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Seated Leg Curl": [
    {
      "name": "Lying Leg Curl",
      "sets": 2,
      "reps": "10–15",
      "side": false,
      "cue": "Gulk ant pilvo, atramą nustatyk virš kulnų. Lenk kelius nepakeldama dubens; lėtai grąžink.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Swiss Ball Leg Curl",
      "sets": 2,
      "reps": "10–15",
      "side": false,
      "cue": "Gulint kulnus padėk ant kamuolio, pakelk dubenį. Sulenk kelius, pritrauk kamuolį ir lėtai ištiesk kojas.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Assisted Pull-ups": [
    {
      "name": "Lat Pulldown",
      "sets": 3,
      "reps": "8–12",
      "side": false,
      "cue": "Sėdėk veidu į treniruoklį, užfiksuok šlaunis. Trauk rankeną priešais galvą link viršutinės krūtinės, neįsiūbuok.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Single-Arm Cable Pulldown",
      "sets": 3,
      "reps": "10–12",
      "side": true,
      "cue": "Sėdėk ar klūpėk veidu į aukštą trosą. Trauk alkūnę link šonkaulių; liemenį laikyk stabiliai. Atlik abi puses.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Machine Chest Press": [
    {
      "name": "Smith Machine Bench Press",
      "sets": 2,
      "reps": "8–10",
      "side": false,
      "cue": "Sureguliuok suoliuką ir apsauginius ribotuvus. Nuleisk štangą link krūtinės, stumk aukštyn kontroliuojamai.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Dumbbell Bench Press",
      "sets": 2,
      "reps": "10–12",
      "side": false,
      "cue": "Pėdos stabiliai ant grindų, mentės ant suoliuko. Leisk hantelius šalia krūtinės, alkūnės apie 45–60° nuo liemens.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Rotary Torso Machine": [
    {
      "name": "Cable Torso Rotation",
      "sets": 2,
      "reps": "10–12",
      "side": true,
      "cue": "Trosas krūtinės aukštyje, atsistok šonu. Abiem rankomis trauk rankeną skersai kūno, suk krūtinės ląstą ir klubus patogia amplitude. Lengvas svoris.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Dumbbell Woodchop",
      "sets": 2,
      "reps": "10–12",
      "side": true,
      "cue": "Lengvą hantelį laikyk abiem rankomis. Vesk įstrižai nuo vieno peties link priešingo klubo, lengvai pasuk klubus ir pėdas; grįžk lėtai. Abi pusės.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ]
};

// GYM B substitutes preserve the current planned slot and session history.
const GYM_B_LEGACY_ITEMS=[{"name":"Stationary Bike / Elliptical","sets":1,"reps":"5–8 min.","seconds":360,"side":false,"kind":"warmup","cue":"Lengvas tempas, palaipsniui sušilk."},{"name":"Dynamic Reverse Lunges","sets":1,"reps":"6","seconds":25,"side":true,"kind":"warmup","cue":"Ženk atgal, stabiliai laikyk priekinę pėdą."},{"name":"Bodyweight Good Mornings","sets":1,"reps":"12","seconds":35,"side":false,"kind":"warmup","cue":"Dubuo atgal, nugara neutrali."},{"name":"Dumbbell Reverse Lunges","sets":2,"reps":"8–10","seconds":0,"side":true,"kind":"strength","cue":"Ženk atgal, atsistok per priekinę pėdą."},{"name":"Barbell / Dumbbell Romanian Deadlift","sets":2,"reps":"10–12","seconds":0,"side":false,"kind":"strength","cue":"Minkšti keliai, dubuo atgal, svoris arti kūno."},{"name":"Seated Cable Row","sets":3,"reps":"10–12","seconds":0,"side":false,"kind":"strength","cue":"Trauk alkūnes atgal, neįsiūbuok."},{"name":"Machine Shoulder Press","sets":2,"reps":"10–12","seconds":0,"side":false,"kind":"strength","cue":"Spausk aukštyn nesiriečiant per juosmenį."},{"name":"Machine Chest Press","sets":2,"reps":"10–12","seconds":0,"side":false,"kind":"strength","cue":"Kontroliuok svorį ir pečių padėtį."},{"name":"Captain’s Chair Knee Raises","sets":2,"reps":"10–15","seconds":0,"side":false,"kind":"strength","cue":"Kelk sulenktus kelius, pabaigoje švelniai užriesk dubenį. Nesiūbuok."}];
const GYM_B_LEGACY_ALTERNATIVES={"Dumbbell Reverse Lunges":[{"name":"Dumbbell Step-ups","sets":2,"reps":"8–10","side":true,"cue":"Naudok stabilią neaukštą pakylą. Užlipk per visą priekinę pėdą, nesistumk galine koja. Lėtai nulipk.","kind":"strength","seconds":0,"duration":0,"rest":false},{"name":"Supported Split Squat","sets":2,"reps":"8–10","side":true,"cue":"Stovėk išžergusi kojas pirmyn ir atgal, viena ranka laikykis atramos. Leiskis vertikaliai, priekinį kelį laikyk pėdos kryptimi.","kind":"strength","seconds":0,"duration":0,"rest":false}],"Barbell / Dumbbell Romanian Deadlift":[{"name":"Cable Pull-through","sets":2,"reps":"10–12","side":false,"cue":"Stovėk nugara į žemą trosą, rankena tarp kojų. Minkšti keliai, dubenį stumk atgal; atsitiesk per klubus, ne per juosmenį.","kind":"strength","seconds":0,"duration":0,"rest":false},{"name":"Supported Single-Leg RDL","sets":2,"reps":"8–10","side":true,"cue":"Viena ranka laikykis atramos, kitoje lengvas hantelis. Atraminis kelis minkštas, lenkis per klubą, laisvą koją tiesk atgal. Dubuo tiesus.","kind":"strength","seconds":0,"duration":0,"rest":false}],"Seated Cable Row":[{"name":"Chest-Supported Dumbbell Row","sets":3,"reps":"10–12","side":false,"cue":"Krūtine atsigulk ant įstrižo suoliuko, pėdos ant grindų. Trauk hantelius link šonkaulių, pečių nekelk.","kind":"strength","seconds":0,"duration":0,"rest":false},{"name":"Single-Arm Dumbbell Row","sets":3,"reps":"10–12","side":true,"cue":"Viena ranka atsiremk į stabilų suoliuką, nugara neutrali. Kita ranka trauk hantelį link klubo, nesuk liemens.","kind":"strength","seconds":0,"duration":0,"rest":false}],"Machine Shoulder Press":[{"name":"Seated Dumbbell Shoulder Press","sets":2,"reps":"10–12","side":false,"cue":"Sėdėk ant suoliuko su atlošu. Hantelius laikyk pečių aukštyje, spausk aukštyn nesiriečiant per juosmenį.","kind":"strength","seconds":0,"duration":0,"rest":false},{"name":"Standing Dumbbell Shoulder Press","sets":2,"reps":"10–12","side":false,"cue":"Pėdos klubų plotyje, šonkauliai virš dubens. Lengvus hantelius spausk virš galvos, neatsilošk.","kind":"strength","seconds":0,"duration":0,"rest":false}],"Captain’s Chair Knee Raises":[{"name":"Reverse Crunch","sets":2,"reps":"10–15","side":false,"cue":"Gulėdama sulenk kelius ir švelniai atkelk dubenį nuo kilimėlio. Lėtai nuleisk, nenaudok inercijos.","kind":"strength","seconds":0,"duration":0,"rest":false},{"name":"Lying Knee Raises","sets":2,"reps":"10–15","side":false,"cue":"Gulėdama sulenk kelius ir kelk šlaunis link vertikalės. Lėtai nuleisk, neleisk juosmeniui išsiriesti.","kind":"strength","seconds":0,"duration":0,"rest":false}],"Machine Chest Press":[{"name":"Smith Machine Bench Press","sets":2,"reps":"8–10","side":false,"cue":"Sureguliuok suoliuką ir apsauginius ribotuvus. Nuleisk štangą link krūtinės, stumk aukštyn kontroliuojamai.","kind":"strength","seconds":0,"duration":0,"rest":false},{"name":"Dumbbell Bench Press","sets":2,"reps":"10–12","side":false,"cue":"Pėdos stabiliai ant grindų, mentės ant suoliuko. Leisk hantelius šalia krūtinės, alkūnės apie 45–60° nuo liemens.","kind":"strength","seconds":0,"duration":0,"rest":false}]};
const GYM_B_ALTERNATIVES={
  "Dumbbell Romanian Deadlift": [
    {
      "name": "Cable Pull-through",
      "sets": 2,
      "reps": "10–12",
      "side": false,
      "cue": "Stovėk nugara į žemą trosą, rankena tarp kojų. Minkšti keliai, dubenį stumk atgal; atsitiesk per klubus, ne per juosmenį.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Supported Single-Leg RDL",
      "sets": 2,
      "reps": "8–10",
      "side": true,
      "cue": "Viena ranka laikykis atramos, kitoje lengvas hantelis. Atraminis kelis minkštas, lenkis per klubą, laisvą koją tiesk atgal. Dubuo tiesus.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Step-ups": [
    {
      "name": "Dumbbell Reverse Lunges",
      "sets": 2,
      "reps": "8–10",
      "seconds": 0,
      "side": true,
      "kind": "strength",
      "cue": "Ženk atgal, atsistok per priekinę pėdą.",
      "duration": 0,
      "rest": false
    },
    {
      "name": "Supported Split Squat",
      "sets": 2,
      "reps": "8–10",
      "side": true,
      "cue": "Stovėk išžergusi kojas pirmyn ir atgal, viena ranka laikykis atramos. Leiskis vertikaliai, priekinį kelį laikyk pėdos kryptimi.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Seated Cable Row": [
    {
      "name": "Chest-Supported Dumbbell Row",
      "sets": 2,
      "reps": "10–12",
      "side": false,
      "cue": "Krūtine atsigulk ant įstrižo suoliuko, pėdos ant grindų. Trauk hantelius link šonkaulių, pečių nekelk.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Single-Arm Dumbbell Row",
      "sets": 2,
      "reps": "10–12",
      "side": true,
      "cue": "Viena ranka atsiremk į stabilų suoliuką, nugara neutrali. Kita ranka trauk hantelį link klubo, nesuk liemens.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Machine Shoulder Press": [
    {
      "name": "Seated Dumbbell Shoulder Press",
      "sets": 2,
      "reps": "10–12",
      "side": false,
      "cue": "Sėdėk ant suoliuko su atlošu. Hantelius laikyk pečių aukštyje, spausk aukštyn nesiriečiant per juosmenį.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Standing Dumbbell Shoulder Press",
      "sets": 2,
      "reps": "10–12",
      "side": false,
      "cue": "Pėdos klubų plotyje, šonkauliai virš dubens. Lengvus hantelius spausk virš galvos, neatsilošk.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ],
  "Captain’s Chair Knee Raises": [
    {
      "name": "Reverse Crunch",
      "sets": 2,
      "reps": "10–15",
      "side": false,
      "cue": "Gulėdama sulenk kelius ir švelniai atkelk dubenį nuo kilimėlio. Lėtai nuleisk, nenaudok inercijos.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    },
    {
      "name": "Lying Knee Raises",
      "sets": 2,
      "reps": "10–15",
      "side": false,
      "cue": "Gulėdama sulenk kelius ir kelk šlaunis link vertikalės. Lėtai nuleisk, neleisk juosmeniui išsiriesti.",
      "kind": "strength",
      "seconds": 0,
      "duration": 0,
      "rest": false
    }
  ]
};
const GYM_ALTERNATIVES={A:GYM_A_ALTERNATIVES,B:GYM_B_ALTERNATIVES};
