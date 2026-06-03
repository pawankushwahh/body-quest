const GAME_DATA = {
  patient: {
    name: "Rohan",
    age: 12,
    symptoms: ["Fatigue & weakness", "Pale skin", "Poor vision at night", "Bone pain", "Breathing difficulty", "Indigestion"]
  },
  organs: [
    {
      id: "blood",
      name: "Blood",
      icon: "🩸",
      disease: "Anemia",
      description: "Low hemoglobin. Not enough red blood cells to carry oxygen.",
      nutrient: "Iron",
      color: "#e74c3c",
      healedColor: "#27ae60",
      steps: [
        {
          type: "identify",
          question: "What disease is the patient suffering from?",
          options: ["Diabetes", "Anemia", "Asthma", "Fever"],
          correct: 1,
          explanation: "The patient has Anemia — low hemoglobin means red blood cells can't carry enough oxygen to the body."
        },
        {
          type: "food",
          question: "Select the food that helps increase hemoglobin.",
          options: [
          { name: "Spinach",     emoji: "🥬", image: "images/spinach.png",      correct: true  },
          { name: "Iron Cereals",emoji: "🌾", image: "images/iron_cereals.png", correct: true  },
          { name: "Burger",      emoji: "🍔", image: "images/burger.png",       correct: false },
          { name: "Chocolate",   emoji: "🍫", image: "images/chocolate.png",    correct: false }
          ],
          correct: 0,
          explanation: "Spinach and iron-rich cereals are the best choices as they are high in iron."
        },
        {
          type: "reason",
          question: "You selected Spinach. Why is it good for this problem?",
          options: [
            "It contains Iron which helps in making hemoglobin",
            "It has lots of fats",
            "It increases sugar in the blood",
            "It makes bones stronger"
          ],
          correct: 0,
          explanation: "Spinach contains iron — a key component in making hemoglobin, the protein in red blood cells."
        },
        {
          type: "prevent",
          question: "How can we prevent Anemia?",
          options: [
            "Eat iron-rich food regularly",
            "Drink more cold drinks",
            "Avoid green vegetables",
            "Sleep less"
          ],
          correct: 0,
          explanation: "Eating iron-rich foods like spinach, lentils, and fortified cereals regularly prevents anemia."
        },
        {
          type: "concept",
          question: "What is the main function of hemoglobin in our body?",
          options: ["To fight germs", "To carry oxygen", "To digest food", "To pump blood"],
          correct: 1,
          explanation: "Hemoglobin is a protein in red blood cells that carries oxygen from the lungs to all parts of the body."
        }
      ]
    },
    {
      id: "eyes",
      name: "Eyes",
      icon: "👁️",
      disease: "Night Blindness",
      description: "Vitamin A deficiency causing weak vision, especially at night.",
      nutrient: "Vitamin A",
      color: "#3498db",
      healedColor: "#27ae60",
      steps: [
        {
          type: "identify",
          question: "What condition is affecting the patient's eyes?",
          options: ["Glaucoma", "Cataracts", "Night Blindness", "Conjunctivitis"],
          correct: 2,
          explanation: "Night Blindness is caused by Vitamin A deficiency, making it hard to see in low light."
        },
        {
          type: "food",
          question: "Select the food that helps improve vision.",
          options: [
            { name: "Carrot", emoji: "🥕", image: "images/carrot.png", correct: true  },
            { name: "Papaya", emoji: "🍈", image: "images/papaya.png", correct: true  },
            { name: "Chips",  emoji: "🍟", image: "images/chips.png",  correct: false },
            { name: "Candy",  emoji: "🍬", image: "images/candy.png",  correct: false }

          ],
          correct: 0,
          explanation: "Carrots and papaya are rich in beta-carotene which converts to Vitamin A in the body."
        },
        {
          type: "reason",
          question: "You selected Carrot. Why is it good for the eyes?",
          options: [
            "It contains Vitamin A which helps improve vision",
            "It contains sugar that energizes the eyes",
            "It strengthens the eye muscles with protein",
            "It has water that keeps eyes moist"
          ],
          correct: 0,
          explanation: "Carrots contain beta-carotene, which the body converts into Vitamin A — essential for good vision."
        },
        {
          type: "prevent",
          question: "How can we prevent Night Blindness?",
          options: [
            "Eat Vitamin A rich foods daily",
            "Avoid looking at screens",
            "Sleep with lights on",
            "Drink more water"
          ],
          correct: 0,
          explanation: "Consuming Vitamin A rich foods like carrots, sweet potatoes, and dairy products prevents night blindness."
        },
        {
          type: "concept",
          question: "Which vitamin deficiency causes Night Blindness?",
          options: ["Vitamin B", "Vitamin C", "Vitamin D", "Vitamin A"],
          correct: 3,
          explanation: "Vitamin A is essential for producing rhodopsin — a pigment in the eye needed for low-light vision."
        }
      ]
    },
    {
      id: "bones",
      name: "Bones",
      icon: "🦴",
      disease: "Rickets",
      description: "Calcium and Vitamin D deficiency causing weak, soft bones.",
      nutrient: "Calcium + Vitamin D",
      color: "#f39c12",
      healedColor: "#27ae60",
      steps: [
        {
          type: "identify",
          question: "What disease is causing the weak bones?",
          options: ["Arthritis", "Rickets", "Osteoporosis", "Fracture"],
          correct: 1,
          explanation: "Rickets is a bone disease caused by Vitamin D and Calcium deficiency, leading to soft and weak bones."
        },
        {
          type: "food",
          question: "Select the food that strengthens bones.",
          options: [
            { name: "Milk",  emoji: "🥛", image: "images/milk.png",  correct: true  },
            { name: "Eggs",  emoji: "🥚", image: "images/eggs.png",  correct: true  },
            { name: "Soda",  emoji: "🥤", image: "images/soda.png",  correct: false },
            { name: "Fries", emoji: "🍟", image: "images/fries.png", correct: false }
          ],
          correct: 0,
          explanation: "Milk and eggs are excellent sources of calcium and Vitamin D needed for strong bones."
        },
        {
          type: "reason",
          question: "You selected Milk. Why is it good for bones?",
          options: [
            "It contains Calcium and Vitamin D which build strong bones",
            "It contains protein that builds muscles",
            "It has sugar that gives energy to bones",
            "It has water that keeps bones hydrated"
          ],
          correct: 0,
          explanation: "Milk is rich in calcium and Vitamin D — both essential for building and maintaining strong, healthy bones."
        },
        {
          type: "prevent",
          question: "How can we prevent Rickets?",
          options: [
            "Sunlight exposure + dairy intake regularly",
            "Avoid all sports and exercise",
            "Eat more sweets and candies",
            "Drink less water"
          ],
          correct: 0,
          explanation: "Regular sunlight helps the body produce Vitamin D, and dairy products provide calcium — both prevent rickets."
        },
        {
          type: "concept",
          question: "Which mineral is most important for bone strength?",
          options: ["Iron", "Zinc", "Calcium", "Potassium"],
          correct: 2,
          explanation: "Calcium is the primary mineral that makes bones hard and strong. 99% of the body's calcium is stored in bones."
        }
      ]
    },
    {
      id: "lungs",
      name: "Lungs",
      icon: "🫁",
      disease: "Breathing Issues",
      description: "Pollution and antioxidant deficiency causing breathing difficulty.",
      nutrient: "Antioxidants",
      color: "#9b59b6",
      healedColor: "#27ae60",
      steps: [
        {
          type: "identify",
          question: "What is affecting the patient's lungs?",
          options: ["Asthma attack", "Antioxidant deficiency + pollution effects", "Common cold", "Fever"],
          correct: 1,
          explanation: "Poor diet lacking antioxidants combined with pollution exposure causes oxidative stress in the lungs."
        },
        {
          type: "food",
          question: "Select foods that help improve lung health.",
          options: [
            { name: "Broccoli",    emoji: "🥦", image: "images/broccoli.png",    correct: true  },
            { name: "Berries",     emoji: "🫐", image: "images/berries.png",     correct: true  },
            { name: "Fried Snacks",emoji: "🍿", image: "images/fried_snacks.png",correct: false },
            { name: "Soda",        emoji: "🥤", image: "images/soda.png",        correct: false }
          ],
          correct: 0,
          explanation: "Broccoli and berries are rich in antioxidants that protect lung tissue from damage."
        },
        {
          type: "reason",
          question: "You selected Broccoli. Why is it good for lungs?",
          options: [
            "It is rich in antioxidants that protect lung tissue from damage",
            "It has water that cools down the lungs",
            "It contains calcium that strengthens lung walls",
            "It has sugar that gives energy to breathe"
          ],
          correct: 0,
          explanation: "Broccoli contains powerful antioxidants like Vitamin C and sulforaphane that reduce inflammation in the lungs."
        },
        {
          type: "prevent",
          question: "How can we keep lungs healthy?",
          options: [
            "Clean environment + regular exercise + antioxidant diet",
            "Stay indoors always and avoid movement",
            "Eat only cooked food",
            "Drink cold water frequently"
          ],
          correct: 0,
          explanation: "Avoiding pollution, regular deep breathing exercises, and eating antioxidant-rich foods keeps lungs healthy."
        },
        {
          type: "concept",
          question: "What is the main function of lungs in our body?",
          options: ["To pump blood", "To digest food", "To exchange oxygen and carbon dioxide", "To filter waste"],
          correct: 2,
          explanation: "Lungs perform gas exchange — oxygen from inhaled air enters the blood, and carbon dioxide from the blood is exhaled."
        }
      ]
    },
    {
      id: "stomach",
      name: "Stomach",
      icon: "🫃",
      disease: "Indigestion",
      description: "Poor fiber and water intake causing digestive problems.",
      nutrient: "Fiber + Water",
      color: "#1abc9c",
      healedColor: "#27ae60",
      steps: [
        {
          type: "identify",
          question: "What is causing the patient's stomach problems?",
          options: ["Food poisoning", "Indigestion due to low fiber", "Stomach ulcer", "Appendicitis"],
          correct: 1,
          explanation: "Indigestion caused by insufficient fiber and water makes digestion slow and uncomfortable."
        },
        {
          type: "food",
          question: "Select foods that improve digestion.",
          options: [
            { name: "Whole Grains", emoji: "🌾", image: "images/whole_grains.png", correct: true  },
            { name: "Fruits",       emoji: "🍎", image: "images/fruits.png",       correct: true  },
            { name: "Junk Food",    emoji: "🍕", image: "images/junk_food.png",    correct: false },
            { name: "Soda",         emoji: "🥤", image: "images/soda.png",         correct: false }
          ],
          correct: 0,
          explanation: "Whole grains and fruits are high in dietary fiber that aids smooth digestion."
        },
        {
          type: "reason",
          question: "You selected Whole Grains. Why are they good for the stomach?",
          options: [
            "They are rich in fiber that aids smooth digestion and gut health",
            "They contain vitamins that kill stomach bacteria",
            "They have sugar that speeds up digestion",
            "They contain iron that strengthens stomach walls"
          ],
          correct: 0,
          explanation: "Whole grains contain dietary fiber that adds bulk to stool, promotes regular bowel movements, and feeds good gut bacteria."
        },
        {
          type: "prevent",
          question: "How can we prevent indigestion?",
          options: [
            "Balanced diet with fiber + proper hydration",
            "Skip meals regularly",
            "Eat very fast without chewing",
            "Avoid all vegetables"
          ],
          correct: 0,
          explanation: "Eating a balanced diet rich in fiber, staying hydrated, chewing food properly, and eating at regular times prevents indigestion."
        },
        {
          type: "concept",
          question: "Which acid is present in the stomach for digestion?",
          options: ["Citric acid", "Hydrochloric acid", "Acetic acid", "Lactic acid"],
          correct: 1,
          explanation: "The stomach produces Hydrochloric acid (HCl) which kills harmful bacteria and activates digestive enzymes."
        }
      ]
    }
  ]
};

const SCORING = {
  correctAnswer: 100,
  reasoningBonus: 50,
  conceptBonus: 50,
  firstAttemptBonus: 50,
  organHealed: 200,
  allOrgansHealed: 500
};

const HEALTH_BAR = {
  initial: 40,
  incrementPerOrgan: 12
};
