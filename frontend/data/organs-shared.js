// BODY QUEST — shared config
// Edit content for this level here.

const GAME_DATA_ROOT = {
  "patient": {
    "name": "Rohan",
    "age": 12,
    "genericSymptoms": [
      "feels unwell with several body systems affected",
      "needs a doctor to investigate organ by organ",
      "shows signs of multiple nutrient deficiencies"
    ]
  }
};

const ORGAN_HOTSPOTS = {
  "brain": {
    "top": 8,
    "left": 48,
    "side": "right"
  },
  "eyes": {
    "top": 14,
    "left": 42,
    "side": "right"
  },
  "blood": {
    "top": 22,
    "left": 55,
    "side": "right"
  },
  "lungs": {
    "top": 32,
    "left": 38,
    "side": "left"
  },
  "heart": {
    "top": 36,
    "left": 52,
    "side": "right"
  },
  "stomach": {
    "top": 48,
    "left": 48,
    "side": "right"
  },
  "small_intestine": {
    "top": 58,
    "left": 44,
    "side": "left"
  },
  "large_intestine": {
    "top": 65,
    "left": 50,
    "side": "right"
  },
  "bones": {
    "top": 72,
    "left": 35,
    "side": "left"
  },
  "skin": {
    "top": 40,
    "left": 72,
    "side": "right"
  }
};

const LEVELS_CONFIG = {
  "1": {
    "id": 1,
    "title": "Organ Identification",
    "description": "Match symptoms to organs on the body map.",
    "mode": "identify",
    "organIds": [
      "blood",
      "eyes",
      "bones",
      "lungs",
      "stomach",
      "brain",
      "skin",
      "heart",
      "small_intestine",
      "large_intestine"
    ]
  },
  "2": {
    "id": 2,
    "title": "Organ Investigation",
    "description": "Heal all 10 organs through 5-step diagnosis.",
    "mode": "investigate",
    "organIds": [
      "blood",
      "eyes",
      "bones",
      "lungs",
      "stomach",
      "brain",
      "skin",
      "heart",
      "small_intestine",
      "large_intestine"
    ]
  },
  "3": {
    "id": 3,
    "title": "Advanced Diagnosis",
    "description": "Harder mixed-concept scenarios for all organs.",
    "mode": "advanced",
    "organIds": [
      "blood",
      "eyes",
      "bones",
      "lungs",
      "stomach",
      "brain",
      "skin",
      "heart",
      "small_intestine",
      "large_intestine"
    ]
  }
};

const ALL_ORGAN_IDS = [
  "blood",
  "eyes",
  "bones",
  "lungs",
  "stomach",
  "brain",
  "skin",
  "heart",
  "small_intestine",
  "large_intestine"
];

const ORGANS_CORE = {
  "blood": {
    "id": "blood",
    "name": "Blood",
    "icon": "🩸",
    "disease": "Anemia",
    "nutrient": "Iron",
    "color": "#c0392b",
    "description": "Your blood does not have enough iron to carry oxygen to all parts of your body.",
    "image": "images/blood_cells.png"
  },
  "eyes": {
    "id": "eyes",
    "name": "Eyes",
    "icon": "👁️",
    "disease": "Night Blindness",
    "nutrient": "Vitamin A",
    "color": "#f39c12",
    "description": "Without enough Vitamin A, your eyes cannot adjust to see in dim or dark places.",
    "image": "images/eye.png"
  },
  "bones": {
    "id": "bones",
    "name": "Bones",
    "icon": "🦴",
    "disease": "Rickets",
    "nutrient": "Vitamin D",
    "color": "#bdc3c7",
    "description": "Without enough Vitamin D, bones become soft and weak, causing pain and deformity in children.",
    "image": "images/bones.png"
  },
  "lungs": {
    "id": "lungs",
    "name": "Lungs",
    "icon": "🫁",
    "disease": "Breathing Issues",
    "nutrient": "Vitamin C",
    "color": "#3498db",
    "description": "Low Vitamin C weakens the lungs and makes it harder to breathe during exercise or illness.",
    "image": "images/lungs.png"
  },
  "stomach": {
    "id": "stomach",
    "name": "Stomach",
    "icon": "🫃",
    "disease": "Indigestion",
    "nutrient": "Fiber",
    "color": "#8e44ad",
    "description": "Without enough dietary fiber, digestion slows down, causing stomach pain, bloating, and discomfort.",
    "image": "images/stomach.png"
  },
  "brain": {
    "id": "brain",
    "name": "Brain",
    "icon": "🧠",
    "disease": "Lack of Concentration / Cognitive Weakness",
    "nutrient": "Omega-3 + B Vitamins",
    "color": "#e67e22",
    "description": "The brain needs Omega-3 fatty acids to build nerve connections and focus properly.",
    "image": "images/human_body_3d.png"
  },
  "skin": {
    "id": "skin",
    "name": "Skin",
    "icon": "🧴",
    "disease": "Dermatitis / Dry Skin",
    "nutrient": "Vitamin E + Zinc",
    "color": "#e91e8c",
    "description": "Without enough Vitamin E, skin becomes dry, itchy, and inflamed.",
    "image": "images/human_body_3d.png"
  },
  "heart": {
    "id": "heart",
    "name": "Heart",
    "icon": "❤️",
    "disease": "Poor Cardiovascular Health",
    "nutrient": "Omega-3 + Potassium",
    "color": "#e74c3c",
    "description": "Low potassium can cause irregular heartbeat and weaken the heart muscles over time.",
    "image": "images/human_body.png"
  },
  "small_intestine": {
    "id": "small_intestine",
    "name": "Small Intestine",
    "icon": "🌀",
    "disease": "Malabsorption Syndrome",
    "nutrient": "Probiotics + Fiber",
    "color": "#27ae60",
    "description": "Without enough zinc, the small intestine cannot properly absorb nutrients from food.",
    "image": "images/stomach.png"
  },
  "large_intestine": {
    "id": "large_intestine",
    "name": "Large Intestine",
    "icon": "🔄",
    "disease": "Constipation / IBS",
    "nutrient": "Fiber + Water",
    "color": "#16a085",
    "description": "Without enough dietary fiber, the large intestine moves waste too slowly, causing constipation.",
    "image": "images/whole_grains.png"
  }
};
