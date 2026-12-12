/* V28: all nine approved anatomical cards with highlighted target areas. */
const EXERCISE_MEDIA={
  "Stationary Bike / Elliptical": {
    "images": [
      "./assets/exercises/v12/stationary-bike-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/stationary-bike/"
  },
  "Standing Leg Swings": {
    "images": [
      "./assets/exercises/v19/leg-swings.svg"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/leg-swing-front-to-back/",
    "note": "Koją kontroliuojamai judink atgal ir pirmyn; laikykis atramos."
  },
  "Bodyweight Squats": {
    "images": [
      "./assets/exercises/v31/bodyweight-squat-start.webp",
      "./assets/exercises/v12/bodyweight-squat-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bodyweight-squat/",
    "labels": [
      "1. Atsistok",
      "2. Tūpk"
    ],
    "phaseStatus": "two"
  },
  "Leg Press": {
    "images": [
      "./assets/exercises/v12/leg-press-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/leg-press/"
  },
  "Seated Leg Curl": {
    "images": [
      "./assets/exercises/v12/seated-leg-curl-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/seated-leg-curl/"
  },
  "Arm Circles": {
    "images": [
      "./assets/exercises/v20/arm-circles.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://wellnessed.com/warm-up-exercises/",
    "note": "Rankas suk per petį, abiem kryptimis."
  },
  "Assisted Pull-ups / Lat Pulldown": {
    "images": [
      "./assets/exercises/v19/lat-pulldown-start.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/lat-pulldown/",
    "note": "Pavaizduota Lat Pulldown alternatyva iš nugaros: sėdėk veidu į treniruoklį, rankeną trauk link krūtinės. Assisted pull-up atliekamas atsiklaupus ant judančios atramos, taip pat veidu į treniruoklį."
  },
  "Machine Chest Press": {
    "images": [
      "./assets/exercises/v20/chest-press.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.technogym.com/en-GB/product/selection-700-chest-press_MNFC.html",
    "note": "Sėdimas krūtinės spaudimo treniruoklis: rankenos krūtinės aukštyje, nugara prie atlošo; stumk rankenas pirmyn. Rankenų ir svirties konstrukcija gali skirtis pagal treniruoklio modelį."
  },
  "Rotary Torso Machine": {
    "images": [
      "./assets/exercises/v20/rotary-torso.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.technogym.com/en-INT/product/selection-900-rotary-torso_MNYP.html",
    "note": "Sėdėk stabiliai, sureguliuok atramas. Lėtai suk liemenį; konkretaus treniruoklio judesį nustatyk pagal jo instrukciją."
  },
  "Dynamic Reverse Lunges": {
    "images": [
      "./assets/exercises/v31/bodyweight-reverse-lunge-start.webp",
      "./assets/exercises/v12/bodyweight-reverse-lunge-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bodyweight-reverse-lunge/",
    "labels": [
      "1. Atsistok",
      "2. Ženk atgal"
    ],
    "phaseStatus": "two"
  },
  "Bodyweight Good Mornings": {
    "images": [
      "./assets/exercises/v12/bodyweight-good-morning-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bodyweight-good-morning/"
  },
  "Dumbbell Reverse Lunges": {
    "images": [
      "./assets/exercises/v32/reverse-lunge-start.webp",
      "./assets/exercises/v12/reverse-lunge-peak.webp"
    ],
    "labels": [
      "1. Atsistok su hanteliais",
      "2. Ženk atgal"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/reverse-lunge/",
    "phaseStatus": "two"
  },
  "Barbell / Dumbbell Romanian Deadlift": {
    "images": [
      "./assets/exercises/v12/dumbbell-romanian-deadlift-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/dumbbell-romanian-deadlift/"
  },
  "Seated Cable Row": {
    "images": [
      "./assets/exercises/v12/seated-cable-row-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/seated-cable-row/"
  },
  "Machine Shoulder Press": {
    "images": [
      "./assets/exercises/v12/machine-shoulder-press-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/machine-shoulder-press/"
  },
  "Captain’s Chair Knee Raises": {
    "images": [
      "./assets/exercises/v12/captains-chair-knee-raise-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/captains-chair-knee-raise/"
  },
  "Cat-Cow": {
    "images": [
      "./assets/exercises/v20/cat-cow.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.nasm.org/resource-center/exercise-library/",
    "note": "Viename paveiksle – suapvalinta ir įgaubta nugara. Judėk lėtai."
  },
  "90/90 Hip Switches": {
    "images": [
      "./assets/exercises/v19/hip-switches.svg"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/90-90-switch/",
    "note": "Abu judesio galai vienoje iliustracijoje; keisk puses lėtai."
  },
  "World’s Greatest Stretch": {
    "images": [
      "./assets/exercises/18.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/worlds-greatest-stretch/"
  },
  "Adductor Rockbacks": {
    "images": [
      "./assets/exercises/v20/adductor-rockbacks.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.physioprint.org/en/exercise/adductor-rock-back",
    "note": "Dubenį stumk link kulno ir grįžk."
  },
  "Active Hamstring Stretch": {
    "images": [
      "./assets/exercises/v20/active-hamstring-stretch.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://leedscommunityhealthcare.nhs.uk/our-services-a-z/physiotherapy-ican/physiotherapy-exercises-ican-physio/",
    "note": "Laikyk šlaunį ir pakaitomis tiesk bei sulenk kelį."
  },
  "Wall Slides": {
    "images": [
      "./assets/exercises/v20/wall-slides.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://sportsrehab.ucsf.edu/content/shoulder-mobile",
    "note": "Nuo parodytos W padėties slink rankomis aukštyn ir žemyn."
  },
  "Open Book Rotations": {
    "images": [
      "./assets/exercises/v20/open-book.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://homephysiotherapyexercises.com/home-exercises-for-shoulder-strengthening/",
    "note": "Keliai lieka kartu, suk krūtinės ląstą."
  },
  "Dead Bug": {
    "images": [
      "./assets/exercises/v20/dead-bug-diagram.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://www.nasm.org/resource-center/exercise-library/dead-bug",
    "note": "Schema iš viršaus: kairė ranka ir dešinė koja tiesiamos kartu. Grįžk į pradinę padėtį, tada dešinė ranka ir kairė koja. Neatkelk juosmens."
  },
  "Side Plank": {
    "images": [
      "./assets/exercises/v12/side-plank-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/side-plank/"
  },
  "Bird Dog": {
    "images": [
      "./assets/exercises/v25/bird-dog-start.webp",
      "./assets/exercises/v12/bird-dog-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bird-dog/",
    "labels": [
      "1. Keturpėsčia",
      "2. Priešinga ranka ir koja"
    ],
    "phaseStatus": "two"
  },
  "Single Leg Balance & Reach": {
    "images": [
      "./assets/exercises/v20/single-leg-balance-reach.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.ohio.edu/wellworks/movement-library",
    "note": "Siek pirmyn, stovėdama ant vienos kojos."
  },
  "Standing Elevated Hamstring Stretch": {
    "images": [
      "./assets/exercises/26.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bench-hamstring-stretch/"
  },
  "Knee-to-Wall Ankle Mobilization": {
    "images": [
      "./assets/exercises/v27/knee-to-wall.webp"
    ],
    "labels": [
      "1. Pradžia → 2. Kelis link sienos"
    ],
    "note": "Stovėk veidu į sieną, priekinį kulną laikyk ant grindų. Lėtai stumk kelį link sienos, grįžk. Turėtų jaustis čiurnos mobilizacija arba blauzdos tempimas, ne skausmas.",
    "phaseStatus": "two",
    "refs": [
      "https://www.plymouthhospitals.nhs.uk/display-pil/pil-ankle-sprain-injury-3960",
      "https://theprehabguys.com/vimeo-video/knee-to-wall-ankle-dorsiflexion-assessment/",
      "https://fysiofitaal.nl/en/exercise/loaded-passive-mobilisation-ankle-dorsiflexion/"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.plymouthhospitals.nhs.uk/display-pil/pil-ankle-sprain-injury-3960"
  },
  "Quadruped Hip CARs": {
    "images": [
      "./assets/exercises/v27/quadruped-hip-cars.webp"
    ],
    "labels": [
      "1. Keturiomis → 2. Kelis į šoną → 3. Atgal"
    ],
    "note": "Keturpėsčioje padėtyje pakelk sulenktą kelį, trauk jį pirmyn po pilvu, atverk šonan, pasuk šlaunį atgal ir grįžk po klubu. Dubuo stabilus. Paveiksle parodytos trys orientacinės padėtys. Kartok priešinga kryptimi.",
    "phaseStatus": "three",
    "refs": [
      "https://theprehabguys.com/vimeo-video/quadruped-hip-car/",
      "https://www.physioprint.org/en/exercise/quadruped-hip-circles",
      "https://drnotley.com/quadruped-hip-circles-cars-exercise/"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://theprehabguys.com/vimeo-video/quadruped-hip-car/"
  },
  "Prone Thoracic Extension": {
    "images": [
      "./assets/exercises/v27/prone-thoracic-extension.webp"
    ],
    "labels": [
      "1. Pradžia → 2. Švelniai pakelk krūtinę"
    ],
    "note": "Viršuje – gulint ant pilvo, apačioje – pakėlus krūtinę. Dubenį laikyk ant grindų, rankas prie galvos, kelk tik iki patogios amplitudės; neversk kaklo atgal ir nespausk juosmens.",
    "phaseStatus": "two",
    "refs": [
      "https://theprehabguys.com/vimeo-video/prone-thoracic-extension-hands-behind-head/",
      "https://www.jkpts.co.kr/_PR/view/index.php?aidx=49835&bidx=4475",
      "https://research.cirius.or.kr/en/rehabilitation/prone-cobra-thoracic-back-extension-strengthen"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://theprehabguys.com/vimeo-video/prone-thoracic-extension-hands-behind-head/"
  },
  "Half-Kneeling Hip Flexor Stretch": {
    "images": [
      "./assets/exercises/v27/half-kneeling-hip-flexor.webp"
    ],
    "labels": [
      "1. Pradžia → 2. Dubuo pirmyn"
    ],
    "note": "Atsiklaupk ant vieno kelio, pakišk dubenį ir įtempk galinės kojos sėdmenį. Švelniai pasislink pirmyn. Tempimas jaučiamas galinės kojos klubo priekyje.",
    "phaseStatus": "two",
    "refs": [
      "https://www.hss.edu/health-library/move-better/hip-flexor-stretch",
      "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20546848",
      "https://www.dunsboroughphysio.com.au/lower-limb-flexibility-exercises.html"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.hss.edu/health-library/move-better/hip-flexor-stretch"
  },
  "Supine Hamstring Stretch": {
    "images": [
      "./assets/exercises/v20/active-hamstring-stretch.webp"
    ],
    "labels": [
      "Galutinė padėtis"
    ],
    "note": "Gulėk ant nugaros, galva ir pečiai lieka ant kilimėlio. Pradėk sulenkusi kelį, suimk šlaunį arba naudok diržą aplink pėdą, švelniai tiesk kelį iki tempimo. Paveiksle parodytas variantas be diržo.",
    "phaseStatus": "one",
    "refs": [
      "https://www.hss.edu/health-library/move-better/hip-strengthening-exercises",
      "https://www.veteranshealthlibrary.va.gov/rehab/PhysicalTherapy/HipKnee/3%2C89923",
      "https://na.physitrack.com/home-exercise-video/hamstring-and-adductor-stretch"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.hss.edu/health-library/move-better/hip-strengthening-exercises"
  },
  "Butterfly Stretch": {
    "images": [
      "./assets/exercises/v27/butterfly.webp"
    ],
    "labels": [
      "1. Sėdėk tiesiai → 2. Palink per klubus"
    ],
    "note": "Sėdėk ant grindų, suglausk pėdų padus ir laikyk pėdas rankomis. Leisk keliams atsipalaiduoti į šonus; švelniai palink pirmyn per klubus, išlaikydama ilgą nugarą. Nespausk kelių ir nespyruok.",
    "phaseStatus": "two",
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.arthritis.org/health-wellness/healthy-living/physical-activity/success-strategies/lower-body-stretches",
    "refs": [
      "https://www.arthritis.org/health-wellness/healthy-living/physical-activity/success-strategies/lower-body-stretches",
      "https://www.nasm.org/resource-center/exercise-library/static-butterfly-stretch",
      "https://www.physioprint.org/en/exercise/butterfly-stretch"
    ]
  },
  "Doorway Chest Stretch": {
    "images": [
      "./assets/exercises/v27/doorway-chest.webp"
    ],
    "labels": [
      "1. Dilbis ant staktos → 2. Ženk pirmyn"
    ],
    "note": "Atsistok durų angoje, vieną dilbį atremk į staktą, alkūnė maždaug peties aukštyje. Dilbio nejudink. Ženk pirmyn pro angą ir švelniai perkelk krūtinę pirmyn, kol pajusi tempimą krūtinėje. Peties nespausk. Laikyk, po signalo keisk pusę.",
    "phaseStatus": "two",
    "source": "STEFIT originali iliustracija",
    "ref": "https://sunderlandims.co.uk/exercises/pectoral-stretch-in-doorway/",
    "refs": [
      "https://sunderlandims.co.uk/exercises/pectoral-stretch-in-doorway/",
      "https://innercompas.ch/en/body-movement/doorway-chest-stretch",
      "https://procaryote.com/en/exercises/shoulder/doorway-pectoral-stretch/"
    ]
  },
  "Child’s Pose with Side Reach": {
    "images": [
      "./assets/exercises/v27/child-side-reach.webp"
    ],
    "labels": [
      "1. Rankos pirmyn → 2. Abi rankos į vieną šoną"
    ],
    "note": "Klūpėdama atsisėsk ant kulnų, rankas ištiesk pirmyn. Abi rankas nunešk į tą pačią pusę, klubus laikyk ant kulnų; tempimas jaučiamas priešingame liemens šone. Grįžk ir keisk pusę.",
    "phaseStatus": "two",
    "refs": [
      "https://www.fhft.nhs.uk/patients-and-visitors/patient-information-library/pelvic-health-exercises",
      "https://www.connecticutchildrens.org/specialties-conditions/sports-medicine/home-exercise-programs/back-stretching-home-exercise-program",
      "https://www.physioprint.org/en/exercise/side-reaching-child-s-pose"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.fhft.nhs.uk/patients-and-visitors/patient-information-library/pelvic-health-exercises"
  },
  "Downward Dog": {
    "images": [
      "./assets/exercises/v27/downward-dog.webp"
    ],
    "labels": [
      "1. Keturiomis → 2. Dubuo aukštyn"
    ],
    "note": "Pradėk keturiomis, pakišk pirštus, pakelk kelius ir dubenį aukštyn bei atgal. Ilgink stuburą, galva tarp rankų. Jei reikia, kelius palik šiek tiek sulenktus; kulnų spausti į grindis nebūtina.",
    "phaseStatus": "two",
    "refs": [
      "https://health.clevelandclinic.org/downward-dog-adho-mukha-svanasana",
      "https://www.artofliving.org/us-en/yoga/yoga-poses/downward-facing-dog-adho-mukha-svanasana",
      "https://www.connecticutchildrens.org/specialties-conditions/sports-medicine/home-exercise-programs/upper-extremity-stretching-home-exercise-program"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://health.clevelandclinic.org/downward-dog-adho-mukha-svanasana"
  },
  "Supported Cossack Squats": {
    "images": [
      "./assets/exercises/v20/supported-cossack.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://tommorrison.uk/blog/the-best-way-to-increase-your-flexibility",
    "note": "Laikykis stabilios atramos priešais save. Dubenį perkelk virš sulenktos kojos, kitą tiesk šonan."
  },
  "Hamstring Sweeps": {
    "images": [
      "./assets/exercises/v27/hamstring-sweeps.webp"
    ],
    "labels": [
      "1. Kulnas pirmyn → 2. Pasilenk"
    ],
    "note": "Pradėk stovėdama, vieną kulną pastatyk priekyje, pirštai aukštyn. Galinį kelį šiek tiek sulenk, dubenį stumk atgal, abiem rankomis brauk link priekinės pėdos, tada atsitiesk. Kartok pakaitomis; nesiek grindų per jėgą.",
    "phaseStatus": "two",
    "source": "STEFIT originali iliustracija",
    "ref": "https://support.runna.com/en/articles/8791654-hamstring-sweeps-exercise-tutorial",
    "refs": [
      "https://support.runna.com/en/articles/8791654-hamstring-sweeps-exercise-tutorial",
      "https://rehab.hartfordhospital.org/services/sports-medicine/conditions-treatments/dynamic-stretch-warmup",
      "https://www.polar.com/blog/dynamic-stretches-before-running/"
    ]
  },
  "Thread the Needle": {
    "images": [
      "./assets/exercises/37.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/thread-the-needle/"
  },
  "Shoulder CARs": {
    "images": [
      "./assets/exercises/v20/shoulder-cars.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.physioprint.org/en/exercise/shoulder-controlled-articular-rotations",
    "note": "Lėtai suk ranką pirmyn, virš galvos, atgal ir žemyn, nejudindama liemens."
  },
  "Downward Dog to Upward Dog Flow": {
    "images": [
      "./assets/exercises/v19/dog-flow.svg"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/downward-dog-to-upward-dog/",
    "note": "Abi pozos vienoje iliustracijoje."
  },
  "Reverse Crunch": {
    "images": [
      "./assets/exercises/v12/reverse-crunches-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/reverse-crunches/"
  },
  "Bear Plank Shoulder Taps": {
    "images": [
      "./assets/exercises/v12/bear-plank-hold-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://theprehabguys.com/vimeo-video/bear-position-shoulder-tap/",
    "note": "Pavaizduota pradinė padėtis. Kelius laikyk ore, pakaitomis paliesk priešingą petį, dubuo stabilus."
  },
  "Supported Hip Airplane": {
    "images": [
      "./assets/exercises/generated/supported-hip-airplane.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/generated/supported-hip-airplane.webp"
  },
  "Pilates Swimming": {
    "images": [
      "./assets/exercises/generated/pilates-swimming.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://fisioterapiauniversal.com/en/herramientas/planes/",
    "note": "Pakaitomis kelk priešingą ranką ir koją, maža amplitude."
  },
  "Seated Single Leg Hamstring Stretch": {
    "images": [
      "./assets/exercises/v12/head-to-knee-pose-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/head-to-knee-pose/"
  },
  "Half Split Stretch": {
    "images": [
      "./assets/exercises/45.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/low-lunge-to-half-split/"
  },
  "Standing Quad Stretch": {
    "images": [
      "./assets/exercises/v12/standing-quad-stretch-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/standing-quad-stretch/"
  },
  "Pigeon Stretch": {
    "images": [
      "./assets/exercises/v12/pigeon-stretch-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/pigeon-stretch/"
  },
  "Standing Calf Stretch": {
    "images": [
      "./assets/exercises/v20/calf-stretch.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20546848",
    "note": "Galinė koja tiesi, jos kulnas ant grindų. Rankos atremtos į sieną."
  },
  "Standing Side Bend Stretch": {
    "images": [
      "./assets/exercises/v12/standing-side-bend-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/standing-side-bend/"
  },
  "Diaphragmatic Breathing": {
    "images": [
      "./assets/exercises/generated/diaphragmatic-breathing.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/generated/diaphragmatic-breathing.webp"
  },
  "Supine Windshield Wipers": {
    "images": [
      "./assets/exercises/v20/windshield-wipers.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.physioprint.org/en/exercise/supine-knee-rocking",
    "note": "Lengvas atsigavimo variantas: sulenktus kelius nuleisk į šonus, pėdos remiasi į grindis. Tiesios pakeltos kojos yra sunkesnė variacija, jos šioje poilsio programoje nereikia."
  },
  "Supine Figure Four Stretch": {
    "images": [
      "./assets/exercises/v20/figure-four-diagram.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://orthop.washington.edu/patient-care/articles/sports/stretching-exercises-lower-limbs-and-back.html",
    "note": "Čiurną uždėk ant priešingos šlaunies virš kelio. Pakelk atraminę pėdą, rankomis suimk atraminę šlaunį iš galo, švelniai trauk link krūtinės. Nespausk sukryžiuoto kelio."
  },
  "Happy Baby Pose": {
    "images": [
      "./assets/exercises/53.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/happy-baby/"
  },
  "Puppy Pose": {
    "images": [
      "./assets/exercises/54.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/puppy-pose/"
  },
  "Sphinx Pose": {
    "images": [
      "./assets/exercises/55.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/sphinx-pose/"
  },
  "Legs Up the Wall": {
    "images": [
      "./assets/exercises/generated/legs-up-the-wall.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.everydayyoga.com/blogs/guides/how-to-do-legs-up-the-wall-in-yoga",
    "note": "Kojos remiasi į sieną; atpalaiduok liemenį."
  },
  "Kardio": {
    "images": [
      "./assets/exercises/v12/stationary-bike-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/stationary-bike/"
  },
  "Hack Squat": {
    "images": [
      "./assets/exercises/v22/hack-squat-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/hack-squat/"
  },
  "Goblet Squat": {
    "images": [
      "./assets/exercises/v32/db-goblet-squat-start.webp",
      "./assets/exercises/v22/db-goblet-squat-peak.webp"
    ],
    "labels": [
      "1. Hantelis prie krūtinės",
      "2. Pritūpk"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/db-goblet-squat/",
    "phaseStatus": "two"
  },
  "Lying Leg Curl": {
    "images": [
      "./assets/exercises/v22/leg-curl-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/leg-curl/"
  },
  "Swiss Ball Leg Curl": {
    "images": [
      "./assets/exercises/v22/ball-leg-curl-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/ball-leg-curl/"
  },
  "Lat Pulldown": {
    "images": [
      "./assets/exercises/v22/lat-pulldown-start.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/lat-pulldown/"
  },
  "Single-Arm Cable Pulldown": {
    "images": [
      "./assets/exercises/v22/one-arm-lat-pulldown-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/one-arm-lat-pulldown/"
  },
  "Smith Machine Bench Press": {
    "images": [
      "./assets/exercises/v22/smith-machine-bench-press-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/smith-machine-bench-press/"
  },
  "Dumbbell Bench Press": {
    "images": [
      "./assets/exercises/v22/db-bench-press-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/db-bench-press/"
  },
  "Cable Torso Rotation": {
    "images": [
      "./assets/exercises/v22/cable-torso-rotation.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://seto.fit/exercises/cable-horizontal-woodchop/"
  },
  "Dumbbell Woodchop": {
    "images": [
      "./assets/exercises/v22/dumbbell-woodchop.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.acefitness.org/resources/everyone/exercise-library/108/standing-wood-chop/"
  },
  "Assisted Pull-ups": {
    "images": [
      "./assets/exercises/v12/assisted-pull-ups-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/assisted-pull-ups/",
    "note": "Atsiklaupk ant judančios atramos veidu į treniruoklį; trauk alkūnes žemyn."
  },
  "Dumbbell Step-ups": {
    "images": [
      "./assets/exercises/v29/dumbbell-step-ups.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/dumbbell-step-ups.svg"
  },
  "Supported Split Squat": {
    "images": [
      "./assets/exercises/v29/supported-split-squat.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/supported-split-squat.svg"
  },
  "Cable Pull-through": {
    "images": [
      "./assets/exercises/v29/cable-pull-through.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/cable-pull-through.svg"
  },
  "Supported Single-Leg RDL": {
    "images": [
      "./assets/exercises/v29/supported-single-leg-rdl.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/supported-single-leg-rdl.svg"
  },
  "Chest-Supported Dumbbell Row": {
    "images": [
      "./assets/exercises/v29/chest-supported-dumbbell-row.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/chest-supported-dumbbell-row.svg"
  },
  "Single-Arm Dumbbell Row": {
    "images": [
      "./assets/exercises/v29/single-arm-dumbbell-row.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/single-arm-dumbbell-row.svg"
  },
  "Seated Dumbbell Shoulder Press": {
    "images": [
      "./assets/exercises/v29/seated-dumbbell-shoulder-press.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/seated-dumbbell-shoulder-press.svg"
  },
  "Standing Dumbbell Shoulder Press": {
    "images": [
      "./assets/exercises/v33/dumbbell-shoulder-press-start.webp",
      "./assets/exercises/v33/dumbbell-shoulder-press-peak.webp"
    ],
    "labels": [
      "1. Hanteliai pečių aukštyje",
      "2. Spausk aukštyn"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/dumbbell-shoulder-press/",
    "phaseStatus": "two"
  },
  "Lying Knee Raises": {
    "images": [
      "./assets/exercises/v29/lying-knee-raises.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/lying-knee-raises.svg"
  },
  "Dumbbell Romanian Deadlift": {
    "images": [
      "./assets/exercises/v33/dumbbell-romanian-deadlift-start.webp",
      "./assets/exercises/v12/dumbbell-romanian-deadlift-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/dumbbell-romanian-deadlift/",
    "labels": [
      "1. Atsistok",
      "2. Dubuo atgal"
    ],
    "phaseStatus": "two"
  },
  "Step-ups": {
    "images": [
      "./assets/exercises/v29/dumbbell-step-ups.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/dumbbell-step-ups.svg",
    "note": "Pavaizduotas variantas su hanteliais; pradėk be svorio, jeigu taip patogiau."
  },
  "Wall Push-ups": {
    "images": [
      "./assets/exercises/v31/wall-push-ups-start.webp",
      "./assets/exercises/v31/wall-push-ups-peak.webp"
    ],
    "labels": [
      "1. Rankos ištiestos",
      "2. Sulenk alkūnes"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/wall-push-ups/",
    "phaseStatus": "two"
  },
  "Glute Bridge": {
    "images": [
      "./assets/exercises/v31/glute-bridge-start.webp",
      "./assets/exercises/v31/glute-bridge-peak.webp"
    ],
    "labels": [
      "1. Dubuo ant grindų",
      "2. Pakelk dubenį"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/glute-bridge/",
    "phaseStatus": "two"
  },
  "Push-ups": {
    "images": [
      "./assets/exercises/v32/push-up-peak.webp",
      "./assets/exercises/v32/push-up-start.webp"
    ],
    "labels": [
      "1. Aukšta lenta",
      "2. Nuleisk krūtinę"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/push-up/",
    "phaseStatus": "two",
    "note": "Jei reikia, daryk nuo kelių."
  },
  "Knee Push-ups": {
    "images": [
      "./assets/exercises/v32/knee-push-ups-start.webp",
      "./assets/exercises/v32/knee-push-ups-peak.webp"
    ],
    "labels": [
      "1. Kūnas tiesus nuo kelių",
      "2. Sulenk alkūnes"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/knee-push-ups/",
    "phaseStatus": "two"
  },
  "Dumbbell Bent-over Row": {
    "images": [
      "./assets/exercises/v32/bent-over-db-row-start.webp",
      "./assets/exercises/v32/bent-over-db-row-peak.webp"
    ],
    "labels": [
      "1. Hanteliai žemyn",
      "2. Trauk link šonkaulių"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bent-over-db-row/",
    "phaseStatus": "two"
  },
  "Downward Dog to Warrior II": {
    "images": [
      "./assets/exercises/v32/downward-dog-to-low-lunge-start.webp",
      "./assets/exercises/v32/downward-dog-to-low-lunge-peak.webp",
      "./assets/exercises/v32/warrior-two-main.webp"
    ],
    "labels": [
      "1. Downward Dog",
      "2. Pėda tarp delnų",
      "3. Warrior II"
    ],
    "source": "RepDB",
    "ref": "https://hw.qld.gov.au/physical-activity/warrior-2/",
    "phaseStatus": "three",
    "refs": [
      "https://hw.qld.gov.au/physical-activity/warrior-2/",
      "https://destinationyoga.co.uk/latest-news/poses/how-to-do-warrior-ii-2-pose/",
      "https://movementwisdomyoga.com/lessons/warrior-ii"
    ],
    "note": "Tarpinėje pozoje galinį kelį galima trumpam nuleisti. Prieš pakylant į Warrior II, pakelk kelį ir pasuk galinę pėdą, kulną nuleisk. Grįžk į Downward Dog ir keisk pusę."
  }
};

// Two-phase schematic cards for GYM B substitutions.
Object.assign(EXERCISE_MEDIA,{
  "Dumbbell Step-ups": {
    "images": [
      "./assets/exercises/v29/dumbbell-step-ups.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/dumbbell-step-ups.svg"
  },
  "Supported Split Squat": {
    "images": [
      "./assets/exercises/v29/supported-split-squat.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/supported-split-squat.svg"
  },
  "Cable Pull-through": {
    "images": [
      "./assets/exercises/v29/cable-pull-through.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/cable-pull-through.svg"
  },
  "Supported Single-Leg RDL": {
    "images": [
      "./assets/exercises/v29/supported-single-leg-rdl.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/supported-single-leg-rdl.svg"
  },
  "Chest-Supported Dumbbell Row": {
    "images": [
      "./assets/exercises/v29/chest-supported-dumbbell-row.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/chest-supported-dumbbell-row.svg"
  },
  "Single-Arm Dumbbell Row": {
    "images": [
      "./assets/exercises/v29/single-arm-dumbbell-row.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/single-arm-dumbbell-row.svg"
  },
  "Seated Dumbbell Shoulder Press": {
    "images": [
      "./assets/exercises/v29/seated-dumbbell-shoulder-press.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/seated-dumbbell-shoulder-press.svg"
  },
  "Standing Dumbbell Shoulder Press": {
    "images": [
      "./assets/exercises/v29/standing-dumbbell-shoulder-press.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/standing-dumbbell-shoulder-press.svg"
  },
  "Lying Knee Raises": {
    "images": [
      "./assets/exercises/v29/lying-knee-raises.svg"
    ],
    "source": "STEFIT judesio schema",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/v29/lying-knee-raises.svg"
  }
});

// V30: new Gym B names reuse the matching exercise illustrations.
EXERCISE_MEDIA['Dumbbell Romanian Deadlift']={...EXERCISE_MEDIA['Barbell / Dumbbell Romanian Deadlift']};
EXERCISE_MEDIA['Step-ups']={...EXERCISE_MEDIA['Dumbbell Step-ups'],note:'Pavaizduotas variantas su hanteliais; pradėk be svorio, jeigu taip patogiau.'};
