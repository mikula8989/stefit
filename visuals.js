/* v19: reviewed movement pairs and corrected technique cues; remaining illustrations pending */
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
      "./assets/exercises/v12/bodyweight-squat-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bodyweight-squat/"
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
      "./assets/exercises/generated/arm-circles.webp"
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
      "./assets/exercises/v12/chest-press-machine-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://www.technogym.com/en-CA/stories/training-with-the-chest-press-machine/",
    "note": "Sureguliuok sėdynę, kad rankenos būtų krūtinės vidurio aukštyje. Nugara prie atlošo; stumk rankenas pirmyn. Iliustracijoje treniruoklio konstrukcija supaprastinta; reikalingas tikslesnis vaizdas."
  },
  "Rotary Torso Machine": {
    "images": [
      "./assets/exercises/generated/rotary-torso-machine.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.technogym.com/en-INT/product/selection-900-rotary-torso_MNYP.html",
    "note": "Paveiksle parodyta sėdėjimo ir rankų padėtis; konkretaus treniruoklio padus bei judesio kryptį nustatyk pagal jo instrukciją."
  },
  "Dynamic Reverse Lunges": {
    "images": [
      "./assets/exercises/v12/bodyweight-reverse-lunge-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bodyweight-reverse-lunge/"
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
      "./assets/exercises/v12/reverse-lunge-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/reverse-lunge/"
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
      "./assets/exercises/generated/cat-cow.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.nasm.org/resource-center/exercise-library/",
    "note": "Pakaitomis švelniai įgaubk ir suapvalink nugarą."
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
      "./assets/exercises/generated/adductor-rockbacks.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.physioprint.org/en/exercise/adductor-rock-back",
    "note": "Dubenį stumk link kulno ir grįžk."
  },
  "Active Hamstring Stretch": {
    "images": [
      "./assets/exercises/generated/active-hamstring-stretch.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://leedscommunityhealthcare.nhs.uk/our-services-a-z/physiotherapy-ican/physiotherapy-exercises-ican-physio/",
    "note": "Laikyk šlaunį ir pakaitomis tiesk bei sulenk kelį."
  },
  "Wall Slides": {
    "images": [
      "./assets/exercises/generated/wall-slides.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://sportsrehab.ucsf.edu/content/shoulder-mobile",
    "note": "Nuo parodytos W padėties slink rankomis aukštyn ir žemyn."
  },
  "Open Book Rotations": {
    "images": [
      "./assets/exercises/generated/open-book-rotations.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://homephysiotherapyexercises.com/home-exercises-for-shoulder-strengthening/",
    "note": "Keliai lieka kartu, suk krūtinės ląstą."
  },
  "Dead Bug": {
    "images": [
      "./assets/exercises/v19/dead-bug-start.webp"
    ],
    "source": "RepDB",
    "ref": "https://www.healthline.com/health/exercise-fitness/dead-bug-exercise",
    "note": "Rodoma pradinė padėtis. Tiesk KAIRĘ ranką ir DEŠINĘ koją; grįžk ir keisk puses."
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
      "./assets/exercises/v12/bird-dog-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/bird-dog/"
  },
  "Single Leg Balance & Reach": {
    "images": [
      "./assets/exercises/generated/single-leg-balance-reach.webp"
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
      "./assets/exercises/generated/knee-to-wall-ankle-mobilization.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://physiowinnipeg.com/exercise-library/",
    "note": "Priekinės pėdos kulnas lieka ant grindų."
  },
  "Quadruped Hip CARs": {
    "images": [
      "./assets/exercises/generated/quadruped-hip-cars.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.skimble.com/exercises/44209-quadruped-hip-car-how-to-do-exercise",
    "note": "Vaizdas rodo vieną rato fazę; suk klubą per visą patogią amplitudę."
  },
  "Prone Thoracic Extension": {
    "images": [
      "./assets/exercises/generated/prone-thoracic-extension.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://theprehabguys.com/vimeo-video/prone-thoracic-extension-hands-behind-head/",
    "note": "Krūtinę pakelk tik šiek tiek; neperlenk juosmens."
  },
  "Half-Kneeling Hip Flexor Stretch": {
    "images": [
      "./assets/exercises/v12/kneeling-hip-flexor-stretch-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/kneeling-hip-flexor-stretch/"
  },
  "Supine Hamstring Stretch": {
    "images": [
      "./assets/exercises/30.webp"
    ],
    "source": "RepDB",
    "ref": "https://github.com/RepDB/exercise-dataset/blob/main/images/flat/banded-hamstring-stretch-main.webp",
    "note": "Galvą palik ant kilimėlio; naudok rankšluostį ar diržą."
  },
  "Butterfly Stretch": {
    "images": [
      "./assets/exercises/v12/butterfly-stretch-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/butterfly-stretch/"
  },
  "Doorway Chest Stretch": {
    "images": [
      "./assets/exercises/generated/doorway-chest-stretch.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/generated/doorway-chest-stretch.webp"
  },
  "Child’s Pose with Side Reach": {
    "images": [
      "./assets/exercises/generated/child-side-reach.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://theprehabguys.com/vimeo-video/childs-pose-sideways-reach/",
    "note": "Abi rankas slink ta pačia kryptimi; dubuo lieka ant kulnų."
  },
  "Downward Dog": {
    "images": [
      "./assets/exercises/v12/downward-dog-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/downward-dog/"
  },
  "Supported Cossack Squats": {
    "images": [
      "./assets/exercises/generated/supported-cossack-squats.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://tommorrison.uk/blog/the-best-way-to-increase-your-flexibility",
    "note": "Laikykis stabilios atramos, svorį perkelk ant sulenktos kojos."
  },
  "Hamstring Sweeps": {
    "images": [
      "./assets/exercises/generated/hamstring-sweeps.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://github.com/mikula8989/stefit/blob/main/assets/exercises/generated/hamstring-sweeps.webp"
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
      "./assets/exercises/generated/shoulder-cars.webp"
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
      "./assets/exercises/generated/calf-stretch.webp"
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
      "./assets/exercises/generated/supine-windshield-wipers.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://www.strengthlog.com/lying-windshield-wiper-with-bent-knees/",
    "note": "Šiai atsigavimo programai skirtas lengvesnis variantas: sulenkti keliai, pėdos ant grindų. Pakeltos tiesios kojos – sunkesnė jėgos variacija."
  },
  "Supine Figure Four Stretch": {
    "images": [
      "./assets/exercises/generated/figure-four.webp"
    ],
    "source": "STEFIT originali iliustracija",
    "ref": "https://orthop.washington.edu/patient-care/articles/sports/stretching-exercises-lower-limbs-and-back.html",
    "note": "Gulėdama ant nugaros dešinę čiurną uždėk ant kairės šlaunies virš kelio. Abiem rankomis suimk kairės šlaunies galą ir trauk ją link krūtinės. Keisk pusę."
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
  }
};
