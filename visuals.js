/* v12: sourced demonstration images; no synthetic stick figures */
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
      "./assets/exercises/v12/leg-swing-front-to-back-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/leg-swing-front-to-back/"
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
      "https://wellnessed.com/wp-content/uploads/2021/12/arm-circles-dynamic-warm-up-exercise.png"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://wellnessed.com/warm-up-exercises/",
    "fallback": [
      "./assets/exercises/v12/arm-circles-start.webp",
      "./assets/exercises/05.webp"
    ]
  },
  "Assisted Pull-ups / Lat Pulldown": {
    "images": [
      "./assets/exercises/v12/assisted-pull-ups-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/assisted-pull-ups/"
  },
  "Machine Chest Press": {
    "images": [
      "./assets/exercises/v12/chest-press-machine-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/chest-press-machine/"
  },
  "Rotary Torso Machine": {
    "images": [
      "https://strengthwarehouseusa.com/cdn/shop/products/MuscleDFitnessMDE-18EliteLineRotaryTorsoMiddle4.jpg?v=1643540360&width=1000"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://strengthwarehouseusa.com/products/muscle-d-fitness-mde-18-rotary-torso",
    "fallback": []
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
      "./assets/exercises/v12/cat-cow-start.webp",
      "./assets/exercises/16.webp"
    ],
    "source": "Exercise Images (CC0)",
    "ref": "https://github.com/MarvinNazari/exercise-images/tree/main/images/cat-cow"
  },
  "90/90 Hip Switches": {
    "images": [
      "./assets/exercises/v12/90-90-switch-start.webp",
      "./assets/exercises/v12/90-90-switch-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/90-90-switch/"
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
      "./assets/exercises/19.webp"
    ],
    "source": "Exercise Images (CC0)",
    "ref": "https://github.com/MarvinNazari/exercise-images/tree/main/images/adductor-rock-backs"
  },
  "Active Hamstring Stretch": {
    "images": [
      "./assets/exercises/20.jpg"
    ],
    "source": "Free Exercise DB",
    "ref": "https://github.com/yuhonas/free-exercise-db/tree/main/exercises/90_90_Hamstring"
  },
  "Wall Slides": {
    "images": [
      "./assets/exercises/21.webp"
    ],
    "source": "Workout App",
    "ref": "https://github.com/mikula8989/workout-app/blob/main/assets/exercises/wall_slides.webp"
  },
  "Open Book Rotations": {
    "images": [
      "./assets/exercises/22.webp"
    ],
    "source": "Workout App",
    "ref": "https://github.com/mikula8989/workout-app/blob/main/assets/exercises/open_book.webp"
  },
  "Dead Bug": {
    "images": [
      "./assets/exercises/v12/dead-bug-peak.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/dead-bug/"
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
      "https://www.mensjournal.com/.image/c_fill%2Cw_1080%2Ch_920%2Cg_faces%3Acenter/MTk2MTM3MTQ4OTE3ODE4ODg1/reach.jpg"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://www.mensjournal.com/health-fitness/best-bodyweight-exercises-to-do-on-vacation-mens-journal",
    "fallback": [
      "./assets/exercises/57.webp"
    ],
    "note": "Atlik be hantelio."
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
      "./assets/exercises/27.webp"
    ],
    "source": "Workout App",
    "ref": "https://github.com/mikula8989/workout-app/blob/main/assets/exercises/ankle_rocks.webp"
  },
  "Quadruped Hip CARs": {
    "images": [
      "https://s3assets.skimble.com/assets/1756691/image_iphone.jpg"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://www.skimble.com/exercises/44209-quadruped-hip-car-how-to-do-exercise",
    "fallback": [
      "./assets/exercises/58.webp"
    ],
    "note": "Suk visą ratą, ne tik kelk kelį į šoną."
  },
  "Prone Thoracic Extension": {
    "images": [
      "https://fs-thb03.getcourse.ru/fileservice/file/thumbnail/h/ad451b780dc7f05b42ecaafd131ff7d7.jpg/s/s1200x/a/75350/sc/376"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://theprehabguys.com/vimeo-video/prone-thoracic-extension-hands-behind-head/",
    "fallback": []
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
      "https://images.squarespace-cdn.com/content/v1/670dbf05046f4e0324f0553e/f9a8d4d0-ec6a-4af2-a1b9-c495ef91fe7b/hamstring-stretch.png?format=750w"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://www.duckerphysio.com.au/blog/stretching-exercises-for-hamstring-tightness",
    "fallback": [
      "./assets/exercises/30.webp"
    ],
    "note": "Galvą palik ant kilimėlio."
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
      "./assets/exercises/32.webp"
    ],
    "source": "Exercise Images (CC0)",
    "ref": "https://github.com/MarvinNazari/exercise-images/tree/main/images/doorway-chest-stretch"
  },
  "Child’s Pose with Side Reach": {
    "images": [
      "https://images.squarespace-cdn.com/content/v1/5e1de9bd85d6d83067c217ae/1629733630387-5RS7HCQS6PMFGJ1YVA82/2.png"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://www.bfreeyogaaustin.com/blog/69dyu9m9dtsgxuliffy5qsfajj1287",
    "fallback": [
      "./assets/exercises/v12/childs-pose-main.webp"
    ],
    "note": "Abi rankas perkelk į tą pačią pusę."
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
      "https://tommorrison.uk/storage/HOgc2n4IeZ9bT62DKEyJWhUTa3lPtnMG3HorSHE5.jpeg"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://tommorrison.uk/blog/the-best-way-to-increase-your-flexibility",
    "fallback": [
      "./assets/exercises/v12/cossack-squat-peak.webp"
    ],
    "note": "Laikykis stabilios atramos."
  },
  "Hamstring Sweeps": {
    "images": [
      "./assets/exercises/36.webp"
    ],
    "source": "Workout App",
    "ref": "https://github.com/mikula8989/workout-app/blob/main/assets/exercises/hamstring_sweeps.webp"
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
      "https://images.squarespace-cdn.com/content/v1/57e06e9ce4fcb52ffb9fb035/13d45019-071e-42cd-840f-7d052d0b4797/FRC-Stretch.jpg"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://www.thegapphysio.com.au/cars-blog",
    "fallback": []
  },
  "Downward Dog to Upward Dog Flow": {
    "images": [
      "./assets/exercises/v12/downward-dog-to-upward-dog-start.webp",
      "./assets/exercises/39.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/downward-dog-to-upward-dog/"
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
      "https://gomarathon.ru/images/sport/core-exercises-3-1.webp"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://physiowinnipeg.com/exercise-library/",
    "fallback": [
      "./assets/exercises/v12/bear-plank-hold-main.webp"
    ],
    "note": "Pakaitomis ranka paliesk priešingą petį."
  },
  "Supported Hip Airplane": {
    "images": [
      "./assets/exercises/42.webp"
    ],
    "source": "Workout App",
    "ref": "https://github.com/mikula8989/workout-app/blob/main/assets/exercises/hip_airplanes.webp"
  },
  "Pilates Swimming": {
    "images": [
      "https://suckhoedoisong.qltns.mediacdn.vn/324455921873985536/2024/8/19/boi-tai-cho-17240396121441902694519.jpg"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://suckhoedoisong.vn/bai-tap-pilates-tieu-mo-va-giup-vong-2-thon-gon-169240819110016669.htm",
    "fallback": []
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
      "./assets/exercises/48.webp"
    ],
    "source": "Exercise Images (CC0)",
    "ref": "https://github.com/MarvinNazari/exercise-images/tree/main/images/wall-calf-stretch"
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
      "./assets/exercises/50.webp"
    ],
    "source": "Workout App",
    "ref": "https://github.com/mikula8989/workout-app/blob/main/assets/exercises/breathing.webp"
  },
  "Supine Windshield Wipers": {
    "images": [
      "https://centenoschultz.com/wp-content/uploads/degenerative-disc-disease-exercises-lower-trunk-rotation-exercise.png"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://centenoschultz.com/degenerative-disc-disease-exercises/",
    "fallback": []
  },
  "Supine Figure Four Stretch": {
    "images": [
      "./assets/exercises/52.webp"
    ],
    "source": "Exercise Images (CC0)",
    "ref": "https://github.com/MarvinNazari/exercise-images/tree/main/images/figure-four-stretch"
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
      "https://photos.cdn-outlet.com/yo-images/userfiles/guide/image/yogapose.jpg"
    ],
    "source": "Internetinis atlikimo pavyzdys",
    "ref": "https://www.everydayyoga.com/blogs/guides/how-to-do-legs-up-the-wall-in-yoga",
    "fallback": [
      "./assets/exercises/56.webp"
    ]
  },
  "Kardio": {
    "images": [
      "./assets/exercises/v12/stationary-bike-main.webp"
    ],
    "source": "RepDB",
    "ref": "https://exercise-dataset.com/exercise/stationary-bike/"
  }
};
