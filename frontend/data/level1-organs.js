
// BODY QUEST — Level 1 — symptoms, challenge clues & hover info
// Edit content for this level here.

const ORGANS_LEVEL1 = {
  "blood": {
    "symptoms": [
      "feels tired and weak easily",
      "skin looks pale",
      "gets dizzy sometimes"
    ],
    "hoverInfo": {
      "definition": "Blood is a fluid connective tissue that carries oxygen, nutrients, and waste through the body.",
      "location": "Located throughout the body, flowing through blood vessels to every organ",
      "functions": [
        "Transports oxygen from lungs to tissues",
        "Carries nutrients from digested food",
        "Removes carbon dioxide and waste"
      ],
      "nutrientDisplay": "🥬 Iron — Hemoglobin, Red blood cell formation",
      "funFact": "Your body makes about 2 million new red blood cells every second!",
      "ncertChapter": "📘 Ch 6 — Life Processes"
    },
    "challengeSymptoms": [
      "Rohan feels tired and weak, and his skin looks pale — signs linked to anemia.",
      "He gets dizzy when he stands up quickly — a clue pointing to the blood.",
      "His doctor says his blood may not be carrying enough oxygen.",
      "His lips look pale and he gets headaches when he runs — his blood may lack healthy red cells.",
      "The nurse notes he is always exhausted after school, even when he sleeps well."
    ]
  },
  "eyes": {
    "symptoms": [
      "cannot see well at night",
      "eyes feel dry and scratchy",
      "trouble seeing in dim light"
    ],
    "hoverInfo": {
      "definition": "The eye is a sense organ that detects light and helps us see the world around us.",
      "location": "Located in the eye sockets of the skull, protected by eyelids",
      "functions": [
        "Detects light and forms images",
        "Helps see in bright and dim conditions",
        "Sends signals to the brain for vision"
      ],
      "nutrientDisplay": "🥕 Vitamin A — Rhodopsin, Night vision",
      "funFact": "Your eyes blink about 15–20 times per minute to stay moist!",
      "ncertChapter": "📘 Ch 6 — Control & Coordination"
    },
    "challengeSymptoms": [
      "Rohan bumps into things in dim light — a symptom of night blindness.",
      "His eyes feel dry and scratchy, especially at night.",
      "He struggles to read in a room with low lighting.",
      "Bright lights bother him and colours look dull — early signs of vision trouble.",
      "He squints at the board and complains his eyes burn after reading."
    ]
  },
  "bones": {
    "symptoms": [
      "bones hurt when walking",
      "legs look slightly bent",
      "feels weak and tired"
    ],
    "hoverInfo": {
      "definition": "Bones form the skeleton that supports the body and protects internal organs.",
      "location": "Located throughout the body — skull, spine, ribs, arms, and legs",
      "functions": [
        "Give shape and support to the body",
        "Protect vital organs like brain and heart",
        "Store calcium and help in movement"
      ],
      "nutrientDisplay": "🥛 Vitamin D + Calcium — Bone mineralization",
      "funFact": "Babies are born with about 300 bones; adults have 206 as some fuse!",
      "ncertChapter": "📘 Ch 6 — Life Processes"
    },
    "challengeSymptoms": [
      "Rohan's legs hurt when he walks and his bones feel soft — signs of rickets.",
      "His legs look slightly bent when he stands — a bone growth problem.",
      "He feels weak and his bones ache after little exercise.",
      "His knees knock together when he walks and he avoids jumping — his bones may be soft.",
      "He fractures easily during sports and healing takes longer than his friends."
    ]
  },
  "lungs": {
    "symptoms": [
      "gets out of breath quickly",
      "gets colds and infections often",
      "chest feels tight sometimes"
    ],
    "hoverInfo": {
      "definition": "The lungs are respiratory organs where gas exchange takes place.",
      "location": "Located in the chest cavity, protected by the rib cage",
      "functions": [
        "Take in oxygen when we breathe in",
        "Remove carbon dioxide when we breathe out",
        "Help the blood get oxygen-rich"
      ],
      "nutrientDisplay": "🍊 Vitamin C — Immunity, Lung tissue protection",
      "funFact": "If spread flat, your lungs would cover a tennis court!",
      "ncertChapter": "📘 Ch 6 — Life Processes"
    },
    "challengeSymptoms": [
      "Rohan gets out of breath climbing stairs — his lungs may be weak.",
      "He catches colds very often and his chest feels tight.",
      "He cannot run far without gasping for air.",
      "He wheezes at night and needs to sit up to breathe comfortably.",
      "His breathing is fast and shallow even when he is sitting still."
    ]
  },
  "stomach": {
    "symptoms": [
      "stomach hurts after eating",
      "feels bloated and heavy",
      "bowel movements are irregular"
    ],
    "hoverInfo": {
      "definition": "The stomach is a muscular bag that stores and begins digesting food.",
      "location": "Located in the upper abdomen, below the rib cage",
      "functions": [
        "Stores food after eating",
        "Secretes acid and enzymes to digest food",
        "Churns food into a semi-liquid mixture"
      ],
      "nutrientDisplay": "🌾 Fiber — Digestion, Gut motility",
      "funFact": "The stomach lining renews itself every few days!",
      "ncertChapter": "📘 Ch 9 — Why Do We Fall Ill?"
    },
    "challengeSymptoms": [
      "Rohan's stomach hurts after greasy meals and he feels bloated — indigestion.",
      "He feels heavy and uncomfortable after eating lunch.",
      "His digestion is slow and his belly feels full for hours.",
      "He burps often and has a bitter taste after meals — stomach acid may be off.",
      "He skips meals because eating makes his upper belly ache."
    ]
  },
  "brain": {
    "symptoms": [
      "finds it hard to focus or study",
      "forgets things easily",
      "feels mentally tired quickly"
    ],
    "hoverInfo": {
      "definition": "The brain is the control centre of the body that coordinates all activities.",
      "location": "Located inside the skull, protected by the cranium",
      "functions": [
        "Controls thinking, memory, and learning",
        "Coordinates movement and balance",
        "Processes signals from all sense organs"
      ],
      "nutrientDisplay": "🥜 Omega-3 + B Vitamins — Nerve health, Focus",
      "funFact": "The brain uses about 20% of the body's energy even at rest!",
      "ncertChapter": "📘 Ch 7 — Control & Coordination"
    },
    "challengeSymptoms": [
      "Rohan cannot focus in class and forgets his homework — his brain needs help.",
      "He feels mentally tired quickly when studying.",
      "He has trouble remembering what he learned yesterday.",
      "He mixes up simple instructions and feels dizzy when concentrating hard.",
      "His friends notice he zones out mid-conversation and cannot finish tasks."
    ]
  },
  "skin": {
    "symptoms": [
      "skin feels dry and itchy",
      "has red patches on skin",
      "small rashes appear on arms or face"
    ],
    "hoverInfo": {
      "definition": "Skin is the largest organ of the body and acts as a protective barrier.",
      "location": "Located on the entire outer surface of the body as the largest organ",
      "functions": [
        "Protects against germs and injury",
        "Helps regulate body temperature",
        "Contains nerve endings for touch"
      ],
      "nutrientDisplay": "🌰 Vitamin E + Zinc — Skin repair, Immunity",
      "funFact": "You shed about 30,000 skin cells every minute!",
      "ncertChapter": "📘 Ch 6 — Life Processes"
    },
    "challengeSymptoms": [
      "Rohan's skin is dry, itchy, and has red patches — dermatitis signs.",
      "Red rashes appear on his arms and his skin feels rough.",
      "His skin cracks easily and feels irritated.",
      "Small blisters appear on his hands after washing often — his skin barrier is weak.",
      "His lips crack in winter and his scalp flakes — signs of poor skin nutrition."
    ]
  },
  "heart": {
    "symptoms": [
      "feels tired quickly during activity",
      "sometimes feels heart beating irregularly",
      "has high blood pressure"
    ],
    "hoverInfo": {
      "definition": "The heart is a muscular pump that circulates blood throughout the body.",
      "location": "Located in the chest, slightly left of centre, behind the rib cage",
      "functions": [
        "Pumps blood to lungs and whole body",
        "Beats about 70–100 times per minute at rest",
        "Keeps blood flowing through vessels"
      ],
      "nutrientDisplay": "🍌 Omega-3 + Potassium — Heart rhythm, Blood pressure",
      "funFact": "Your heart beats over 100,000 times every day!",
      "ncertChapter": "📘 Ch 6 — Life Processes"
    },
    "challengeSymptoms": [
      "Rohan's heartbeat sometimes skips and he tires quickly — heart health concern.",
      "He feels his heart beating irregularly after playing.",
      "He gets tired fast during sports and feels pressure in his chest.",
      "His ankles swell by evening and he feels dizzy when standing up.",
      "He avoids exercise because his chest feels tight and his pulse races."
    ]
  },
  "small_intestine": {
    "symptoms": [
      "feels weak even after eating well",
      "gets diarrhea often",
      "grows and heals slowly"
    ],
    "hoverInfo": {
      "definition": "The small intestine is a long coiled tube where most digestion and absorption happen.",
      "location": "Located in the abdomen between the stomach and large intestine",
      "functions": [
        "Completes digestion of food",
        "Absorbs nutrients into the blood",
        "Works with pancreas and liver enzymes"
      ],
      "nutrientDisplay": "🎃 Probiotics + Fiber — Nutrient absorption, Gut health",
      "funFact": "The small intestine is about 6–7 metres long!",
      "ncertChapter": "📘 Ch 6 — Life Processes"
    },
    "challengeSymptoms": [
      "Rohan eats enough but still feels weak — his small intestine may not absorb nutrients.",
      "He often has loose stools even when he eats well.",
      "He does not grow or heal as fast as his friends.",
      "He feels gassy after bread and dairy — nutrients may not be absorbed well.",
      "Blood tests show low iron even though he eats spinach daily."
    ]
  },
  "large_intestine": {
    "symptoms": [
      "cannot go to the bathroom easily",
      "stomach feels hard and bloated",
      "stomach cramps and discomfort"
    ],
    "hoverInfo": {
      "definition": "The large intestine absorbs water and forms solid waste from undigested food.",
      "location": "Located in the lower abdomen, framing the small intestine",
      "functions": [
        "Absorbs water from undigested material",
        "Forms and stores solid waste",
        "Hosts helpful bacteria for health"
      ],
      "nutrientDisplay": "🍞 Fiber + Water — Bowel movement, Hydration",
      "funFact": "The large intestine is only about 1.5 metres but wider than the small intestine!",
      "ncertChapter": "📘 Ch 6 — Life Processes"
    },
    "challengeSymptoms": [
      "Rohan has not had a comfortable bowel movement in days — constipation.",
      "His stomach feels hard and he has painful cramps.",
      "He drinks little water and rarely eats whole grains.",
      "He strains on the toilet and feels uncomfortable for days at a time.",
      "His belly looks swollen and he passes hard, dry stools."
    ]
  }
};
