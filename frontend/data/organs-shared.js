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

const ORGAN_HOTSPOT_SIDES = {
  left:  { iconLeft: 8.5, bendX: 30, mobileIconLeft: 13, mobileBendX: 31 },
  right: { iconLeft: 91.5, bendX: 70, mobileIconLeft: 87, mobileBendX: 69 }
};

/** Tighter vertical slots for phone — avoids icon cluster overlap */
const ORGAN_HOTSPOT_MOBILE_TOP = {
  "brain": 9,
  "eyes": 26,
  "lungs": 43,
  "stomach": 60,
  "small_intestine": 77,
  "skin": 9,
  "blood": 26,
  "heart": 43,
  "large_intestine": 60,
  "bones": 77
};

/** Level 1 body map: icon columns (left/right) + anatomical anchor on the body silhouette */
const ORGAN_HOTSPOTS = {
  "brain": {
    "side": "left",
    "iconTop": 10,
    "anchorTop": 7,
    "anchorLeft": 50
  },
  "eyes": {
    "side": "left",
    "iconTop": 26,
    "anchorTop": 14,
    "anchorLeft": 49
  },
  "lungs": {
    "side": "left",
    "iconTop": 42,
    "anchorTop": 31,
    "anchorLeft": 40
  },
  "stomach": {
    "side": "left",
    "iconTop": 58,
    "anchorTop": 43,
    "anchorLeft": 47
  },
  "small_intestine": {
    "side": "left",
    "iconTop": 74,
    "anchorTop": 52,
    "anchorLeft": 45
  },
  "skin": {
    "side": "right",
    "iconTop": 10,
    "anchorTop": 20,
    "anchorLeft": 60
  },
  "blood": {
    "side": "right",
    "iconTop": 26,
    "anchorTop": 27,
    "anchorLeft": 57
  },
  "heart": {
    "side": "right",
    "iconTop": 42,
    "anchorTop": 36,
    "anchorLeft": 54
  },
  "large_intestine": {
    "side": "right",
    "iconTop": 58,
    "anchorTop": 52,
    "anchorLeft": 58
  },
  "bones": {
    "side": "right",
    "iconTop": 74,
    "anchorTop": 68,
    "anchorLeft": 51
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
    "image": "images/smallintestine.png"
  },
  "large_intestine": {
    "id": "large_intestine",
    "name": "Large Intestine",
    "icon": "🔄",
    "disease": "Constipation / IBS",
    "nutrient": "Fiber + Water",
    "color": "#16a085",
    "description": "Without enough dietary fiber, the large intestine moves waste too slowly, causing constipation.",
    "image": "images/largeIntestine.png"
  }
};