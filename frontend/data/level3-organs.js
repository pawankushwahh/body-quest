// BODY QUEST — Level 3 — scenarios & advanced Q&A
// Edit content for this level here.

const ORGANS_LEVEL3 = {
  "blood": {
    "level3Scenario": {
      "text": "Rohan feels dizzy and very pale after playing. His blood test shows low hemoglobin. He eats mostly junk food with little green vegetables.",
      "hint": "Think about which mineral helps red blood cells carry oxygen."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Low hemoglobin, dizziness, pale skin, and a junk-food diet with few greens — which diagnosis best explains Rohan's blood problem?",
        "options": [
          "Anemia",
          "Rickets",
          "Night Blindness",
          "Malabsorption Syndrome"
        ],
        "correct": 0,
        "explanation": "Low hemoglobin with pallor and fatigue point to anemia — often linked to poor iron intake from avoiding leafy vegetables."
      },
      {
        "type": "food",
        "question": "Which food will give Rohan the iron he needs to feel better?",
        "options": [
          {
            "name": "Spinach",
            "emoji": "🥬",
            "image": "images/spinach.png",
            "correct": true
          },
          {
            "name": "Burger",
            "emoji": "🍔",
            "image": "images/burger.png",
            "correct": false
          },
          {
            "name": "Soda",
            "emoji": "🥤",
            "image": "images/soda.png",
            "correct": false
          },
          {
            "name": "Candy",
            "emoji": "🍬",
            "image": "images/candy.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Spinach is one of the best plant sources of iron. Eating it regularly helps your blood carry oxygen properly."
      },
      {
        "type": "reason",
        "question": "Why does spinach help someone with anemia?",
        "options": [
          "It is rich in iron which helps make red blood cells",
          "It has lots of sugar for energy",
          "It makes your hair grow faster",
          "It has Vitamin D for strong bones"
        ],
        "correct": 0,
        "explanation": "Spinach contains iron, which is used by your body to make hemoglobin — the part of red blood cells that carries oxygen."
      },
      {
        "type": "prevent",
        "question": "How can you prevent anemia?",
        "options": [
          "Eat iron-rich foods like spinach, lentils, and beans every day",
          "Sleep more than 12 hours a day",
          "Drink more soda and sweet juices",
          "Avoid eating green vegetables"
        ],
        "correct": 0,
        "explanation": "Eating iron-rich foods daily keeps your blood healthy. Lentils, beans, leafy greens, and fortified cereals are all great sources of iron."
      },
      {
        "type": "concept",
        "question": "What is the job of hemoglobin in the blood?",
        "options": [
          "It carries oxygen from the lungs to all body parts",
          "It digests the food we eat",
          "It helps us see in the dark",
          "It makes our bones strong"
        ],
        "correct": 0,
        "explanation": "Hemoglobin is a special protein found in red blood cells. It picks up oxygen in the lungs and delivers it to every part of the body."
      }
    ]
  },
  "eyes": {
    "level3Scenario": {
      "text": "Rohan bumps into furniture at night and his eyes feel dry. He rarely eats orange or yellow vegetables. His friend says carrots might help — but why?",
      "hint": "This vitamin is also made from beta-carotene in plants."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Night-time bumps, dry eyes, and almost no orange vegetables — which condition matches Rohan's eye problem?",
        "options": [
          "Night Blindness",
          "Anemia",
          "Dermatitis / Dry Skin",
          "Indigestion"
        ],
        "correct": 0,
        "explanation": "Poor night vision and dry eyes with low Vitamin A intake (beta-carotene from carrots, papaya) indicate night blindness."
      },
      {
        "type": "food",
        "question": "Which food will help Rohan's eyes see better in the dark?",
        "options": [
          {
            "name": "Carrots",
            "emoji": "🥕",
            "image": "images/carrots.png",
            "correct": true
          },
          {
            "name": "Chips",
            "emoji": "🍟",
            "image": "images/chips.png",
            "correct": false
          },
          {
            "name": "Ice Cream",
            "emoji": "🍦",
            "image": "images/icecream.png",
            "correct": false
          },
          {
            "name": "Pizza",
            "emoji": "🍕",
            "image": "images/pizza.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Carrots are packed with beta-carotene, which your body turns into Vitamin A. Vitamin A keeps your eyes healthy and helps you see in low light."
      },
      {
        "type": "reason",
        "question": "Why do carrots help with night blindness?",
        "options": [
          "They contain beta-carotene which becomes Vitamin A in the body",
          "They make your eyes turn orange",
          "They have calcium for strong teeth",
          "They taste sweet so they give energy"
        ],
        "correct": 0,
        "explanation": "Carrots contain beta-carotene, a pigment that the body converts into Vitamin A. Vitamin A is essential for making rhodopsin, the eye pigment needed for night vision."
      },
      {
        "type": "prevent",
        "question": "How can you prevent night blindness?",
        "options": [
          "Eat Vitamin A rich foods like carrots, sweet potato, and leafy greens",
          "Wear sunglasses at all times",
          "Avoid looking at lights",
          "Eat more sweets and chocolates"
        ],
        "correct": 0,
        "explanation": "Eating Vitamin A rich foods every day keeps your eyes healthy. Good sources include carrots, sweet potato, mango, and dark leafy vegetables."
      },
      {
        "type": "concept",
        "question": "Which part of the eye is responsible for seeing in dim light?",
        "options": [
          "Rod cells in the retina",
          "Cone cells in the cornea",
          "The lens of the eye",
          "The iris of the eye"
        ],
        "correct": 0,
        "explanation": "Rod cells are special light-sensitive cells in the retina. They need Vitamin A to work properly and help us see in low light conditions."
      }
    ]
  },
  "bones": {
    "level3Scenario": {
      "text": "Rohan's legs ache when he runs and look slightly bent. He stays indoors studying and rarely drinks milk or plays outside in the sun.",
      "hint": "Two nutrients work together — one from food and one from sunlight."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Bowed legs, leg pain on running, little milk, and almost no sun exposure — which bone disease fits Rohan?",
        "options": [
          "Rickets",
          "Anemia",
          "Breathing Issues",
          "Constipation / IBS"
        ],
        "correct": 0,
        "explanation": "Rickets results from Vitamin D and calcium deficiency — common when children stay indoors and skip milk."
      },
      {
        "type": "food",
        "question": "Which food will give Rohan Vitamin D to strengthen his bones?",
        "options": [
          {
            "name": "Milk",
            "emoji": "🥛",
            "image": "images/milk.png",
            "correct": true
          },
          {
            "name": "Fried Chicken",
            "emoji": "🍗",
            "image": "images/friedchicken.png",
            "correct": false
          },
          {
            "name": "Chocolate Bar",
            "emoji": "🍫",
            "image": "images/chocolate.png",
            "correct": false
          },
          {
            "name": "Crisps",
            "emoji": "🍿",
            "image": "images/crisps.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Milk is fortified with Vitamin D and also contains calcium. Together they make bones strong and healthy."
      },
      {
        "type": "reason",
        "question": "Why does drinking milk help prevent Rickets?",
        "options": [
          "Milk has Vitamin D and calcium which work together to build strong bones",
          "Milk makes you taller faster",
          "Milk contains iron for healthy blood",
          "Milk has sugar that gives you energy"
        ],
        "correct": 0,
        "explanation": "Milk provides both Vitamin D and calcium. Vitamin D helps the intestines absorb calcium, and calcium is the main mineral that makes bones hard and strong."
      },
      {
        "type": "prevent",
        "question": "What is the best way to prevent Rickets in children?",
        "options": [
          "Drink milk, eat fish, and spend some time in sunlight every day",
          "Eat lots of sugar and sweets",
          "Stay indoors and rest all day",
          "Drink cold drinks instead of milk"
        ],
        "correct": 0,
        "explanation": "Sunlight helps your skin make Vitamin D naturally. Eating dairy, fish, and eggs also provides Vitamin D. All of these together keep bones strong."
      },
      {
        "type": "concept",
        "question": "Which mineral makes up most of the hard structure of bones?",
        "options": [
          "Calcium",
          "Iron",
          "Sodium",
          "Potassium"
        ],
        "correct": 0,
        "explanation": "Calcium is the most important mineral in bones. It is stored in bones and gives them their hardness and strength. Vitamin D helps the body absorb calcium from food."
      }
    ]
  },
  "lungs": {
    "level3Scenario": {
      "text": "Rohan catches colds often and gets breathless climbing stairs. He eats few fruits and his friend with the same diet also has weak immunity.",
      "hint": "An antioxidant vitamin protects cells in the airways."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Frequent colds, breathlessness on stairs, and very few fruits — which lung-related problem is Rohan facing?",
        "options": [
          "Breathing Issues",
          "Night Blindness",
          "Poor Cardiovascular Health",
          "Indigestion"
        ],
        "correct": 0,
        "explanation": "Weak immunity and airway irritation often link to low Vitamin C — an antioxidant that protects lung tissue."
      },
      {
        "type": "food",
        "question": "Which food will give Rohan Vitamin C to help his lungs and immune system?",
        "options": [
          {
            "name": "Orange",
            "emoji": "🍊",
            "image": "images/orange.png",
            "correct": true
          },
          {
            "name": "White Bread",
            "emoji": "🍞",
            "image": "images/bread.png",
            "correct": false
          },
          {
            "name": "Butter",
            "emoji": "🧈",
            "image": "images/butter.png",
            "correct": false
          },
          {
            "name": "Noodles",
            "emoji": "🍜",
            "image": "images/noodles.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Oranges are one of the richest sources of Vitamin C. Eating one orange a day can boost your immune system and protect your lungs."
      },
      {
        "type": "reason",
        "question": "Why do oranges help keep your lungs healthy?",
        "options": [
          "Oranges have Vitamin C which acts as an antioxidant protecting lung tissue",
          "Oranges are yellow and make you happy",
          "Oranges have iron to boost energy",
          "Oranges contain fat which coats the lungs"
        ],
        "correct": 0,
        "explanation": "Vitamin C in oranges is an antioxidant that protects lung cells from damage. It also helps the body fight infections and reduces inflammation in the airways."
      },
      {
        "type": "prevent",
        "question": "How can you keep your lungs healthy and prevent breathing problems?",
        "options": [
          "Eat Vitamin C rich fruits, exercise regularly, and avoid smoke",
          "Stay in bed and avoid all physical activity",
          "Eat more oily and fatty snacks",
          "Breathe through your mouth only"
        ],
        "correct": 0,
        "explanation": "A combination of Vitamin C rich foods (like citrus fruits, amla, guava), regular exercise, and clean air keeps the lungs strong and healthy."
      },
      {
        "type": "concept",
        "question": "What happens in the lungs when we breathe in?",
        "options": [
          "Oxygen enters the blood and carbon dioxide leaves the body",
          "Food gets digested and turned into energy",
          "Blood cells are made from the air",
          "Calcium is absorbed to strengthen bones"
        ],
        "correct": 0,
        "explanation": "The lungs are responsible for gas exchange. When we breathe in, oxygen passes into the blood through tiny air sacs called alveoli. When we breathe out, carbon dioxide (a waste gas) leaves the body."
      }
    ]
  },
  "stomach": {
    "level3Scenario": {
      "text": "After greasy meals Rohan's stomach bloats and he feels heavy for hours. He eats white bread and chips but avoids fruits and oats.",
      "hint": "Bulk in food helps the digestive tract move smoothly."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Greasy meals, long bloating, white bread and chips but no oats or fruit — which stomach condition does Rohan have?",
        "options": [
          "Indigestion",
          "Constipation / IBS",
          "Malabsorption Syndrome",
          "Anemia"
        ],
        "correct": 0,
        "explanation": "Heavy, slow digestion after fatty, low-fiber meals is typical indigestion — fiber helps move food through the stomach and gut."
      },
      {
        "type": "food",
        "question": "Which food will give Rohan the fiber he needs for good digestion?",
        "options": [
          {
            "name": "Oats",
            "emoji": "🌾",
            "image": "images/oats.png",
            "correct": true
          },
          {
            "name": "White Rice",
            "emoji": "🍚",
            "image": "images/rice.png",
            "correct": false
          },
          {
            "name": "Soft Drink",
            "emoji": "🧃",
            "image": "images/softdrink.png",
            "correct": false
          },
          {
            "name": "Cake",
            "emoji": "🎂",
            "image": "images/cake.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Oats are an excellent source of soluble fiber. Fiber helps food move through the intestines and keeps your digestion working well."
      },
      {
        "type": "reason",
        "question": "Why do oats help with indigestion and stomach problems?",
        "options": [
          "Oats have lots of fiber that helps food move through the digestive tract",
          "Oats are soft so they are easy to eat",
          "Oats have Vitamin C which kills stomach bacteria",
          "Oats have sugar which gives fast energy"
        ],
        "correct": 0,
        "explanation": "Oats contain both soluble and insoluble fiber. Soluble fiber forms a gel-like substance that slows digestion in a good way, while insoluble fiber adds bulk to help food move through the intestines."
      },
      {
        "type": "prevent",
        "question": "What is the best way to prevent indigestion and keep your stomach healthy?",
        "options": [
          "Eat lots of fruits, vegetables, and whole grains every day and drink plenty of water",
          "Eat fast food and fried snacks every meal",
          "Skip meals to give your stomach a rest",
          "Drink more soda to help with digestion"
        ],
        "correct": 0,
        "explanation": "Eating fiber-rich foods like fruits, vegetables, legumes, and whole grains, along with drinking plenty of water, keeps the digestive system healthy and prevents indigestion."
      },
      {
        "type": "concept",
        "question": "Where does most chemical digestion of food happen in the human body?",
        "options": [
          "In the small intestine",
          "In the mouth",
          "In the large intestine",
          "In the liver"
        ],
        "correct": 0,
        "explanation": "Most chemical digestion and nutrient absorption happens in the small intestine. Digestive enzymes from the pancreas and bile from the liver break down food into small molecules that are absorbed into the blood."
      }
    ]
  },
  "brain": {
    "level3Scenario": {
      "text": "Rohan forgets homework and cannot focus in class. He sleeps late, skips breakfast, and never eats nuts or fish. His grandmother says walnuts are 'brain food'.",
      "hint": "Fatty acids and B vitamins support nerve cell membranes."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Forgetfulness, poor focus, skipped breakfast, no fish or nuts — which brain-related condition affects Rohan?",
        "options": [
          "Lack of Concentration",
          "Night Blindness",
          "Breathing Issues",
          "Rickets"
        ],
        "correct": 0,
        "explanation": "The brain needs Omega-3 fatty acids and B vitamins for memory and focus — missing in Rohan's diet of junk food and no walnuts or fish."
      },
      {
        "type": "food",
        "question": "Which food is the best source of Omega-3 to help Rohan's brain?",
        "options": [
          {
            "name": "Walnuts",
            "emoji": "🥜",
            "image": "images/walnuts.png",
            "correct": true
          },
          {
            "name": "French Fries",
            "emoji": "🍟",
            "image": "images/fries.png",
            "correct": false
          },
          {
            "name": "Cookies",
            "emoji": "🍪",
            "image": "images/cookies.png",
            "correct": false
          },
          {
            "name": "Candy Floss",
            "emoji": "🍭",
            "image": "images/candyfloss.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Walnuts are one of the best plant sources of Omega-3 fatty acids. They even look like a tiny brain, which is a good reminder to eat them for brain health!"
      },
      {
        "type": "reason",
        "question": "Why do walnuts help improve concentration and memory?",
        "options": [
          "They contain Omega-3 fatty acids that build and repair brain cells",
          "They are crunchy so they wake you up",
          "They have Vitamin C for energy",
          "They contain iron for healthy blood"
        ],
        "correct": 0,
        "explanation": "Walnuts are rich in ALA, a type of Omega-3 fatty acid. Omega-3s are a key building block of the brain and help nerve cells communicate better, improving focus and memory."
      },
      {
        "type": "prevent",
        "question": "How can you keep your brain sharp and improve concentration?",
        "options": [
          "Eat Omega-3 rich foods, sleep well, exercise, and read regularly",
          "Play video games all night instead of sleeping",
          "Eat lots of sugary snacks for quick brain energy",
          "Avoid all physical activity to save brain energy"
        ],
        "correct": 0,
        "explanation": "Eating Omega-3 rich foods like walnuts, flaxseeds, and fish, combined with good sleep, exercise, and mental activities like reading, keeps the brain healthy and focused."
      },
      {
        "type": "concept",
        "question": "What is the name of the long thread-like part of a nerve cell that carries messages?",
        "options": [
          "Axon",
          "Nucleus",
          "Dendrite",
          "Cell membrane"
        ],
        "correct": 0,
        "explanation": "The axon is the long, thread-like part of a neuron (nerve cell) that transmits electrical signals away from the cell body to other neurons or muscles. Omega-3 fatty acids help maintain the myelin sheath that covers and protects axons."
      }
    ]
  },
  "skin": {
    "level3Scenario": {
      "text": "Rohan has itchy red patches on his arms and very dry skin. He eats few nuts or seeds and does not drink enough water.",
      "hint": "An antioxidant vitamin and a mineral both protect skin cells."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Itchy red patches, very dry skin, few nuts or seeds, and low water intake — which skin condition does Rohan have?",
        "options": [
          "Dermatitis / Dry Skin",
          "Anemia",
          "Indigestion",
          "Poor Cardiovascular Health"
        ],
        "correct": 0,
        "explanation": "Dry, inflamed skin with low Vitamin E and zinc intake matches dermatitis — antioxidants and minerals protect skin cell membranes."
      },
      {
        "type": "food",
        "question": "Which food will give Rohan Vitamin E to heal his skin?",
        "options": [
          {
            "name": "Almonds",
            "emoji": "🌰",
            "image": "images/almonds.png",
            "correct": true
          },
          {
            "name": "Samosa",
            "emoji": "🥟",
            "image": "images/samosa.png",
            "correct": false
          },
          {
            "name": "Lollipop",
            "emoji": "🍭",
            "image": "images/lollipop.png",
            "correct": false
          },
          {
            "name": "Instant Noodles",
            "emoji": "🍜",
            "image": "images/instantnoodles.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Almonds are one of the richest sources of Vitamin E. Just a small handful provides a good amount of this skin-protecting vitamin."
      },
      {
        "type": "reason",
        "question": "How do almonds help someone with dry, itchy skin?",
        "options": [
          "Almonds are rich in Vitamin E which protects and moisturizes skin cells",
          "Almonds are hard and scratching with them relieves the itch",
          "Almonds contain calcium which makes skin firm",
          "Almonds have iron which makes skin look red and healthy"
        ],
        "correct": 0,
        "explanation": "Vitamin E in almonds is a powerful antioxidant that protects skin cell membranes from damage. It also helps the skin retain moisture and reduces inflammation."
      },
      {
        "type": "prevent",
        "question": "How can you keep your skin healthy and prevent dermatitis?",
        "options": [
          "Eat Vitamin E rich foods, drink plenty of water, and protect skin from harsh sun",
          "Apply cooking oil directly to the skin every day",
          "Eat lots of fried and junk food for oily skin",
          "Avoid bathing to keep skin's natural oils"
        ],
        "correct": 0,
        "explanation": "Eating foods rich in Vitamin E (almonds, sunflower seeds, spinach), staying hydrated, and protecting skin from sun damage all help maintain healthy, smooth skin."
      },
      {
        "type": "concept",
        "question": "What is the outermost layer of the skin called?",
        "options": [
          "Epidermis",
          "Dermis",
          "Hypodermis",
          "Cortex"
        ],
        "correct": 0,
        "explanation": "The epidermis is the outermost layer of the skin. It acts as a protective barrier against the environment and is the layer most affected by Vitamin E deficiency and dermatitis."
      }
    ]
  },
  "heart": {
    "level3Scenario": {
      "text": "Rohan feels his heartbeat skip sometimes and gets tired quickly. He loves salty chips but rarely eats bananas or leafy greens.",
      "hint": "A mineral balances sodium and steadies the heartbeat."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Skipped heartbeats, quick fatigue, salty chips but no bananas or greens — which heart problem fits Rohan?",
        "options": [
          "Poor Cardiovascular Health",
          "Anemia",
          "Breathing Issues",
          "Malabsorption Syndrome"
        ],
        "correct": 0,
        "explanation": "Irregular heartbeat and tiredness with high sodium and low potassium suggest poor cardiovascular health — potassium balances sodium for steady heart rhythm."
      },
      {
        "type": "food",
        "question": "Which food is the best source of potassium for a healthy heart?",
        "options": [
          {
            "name": "Banana",
            "emoji": "🍌",
            "image": "images/banana.png",
            "correct": true
          },
          {
            "name": "Fried Fish",
            "emoji": "🐟",
            "image": "images/friedfish.png",
            "correct": false
          },
          {
            "name": "White Bread",
            "emoji": "🍞",
            "image": "images/whitebread.png",
            "correct": false
          },
          {
            "name": "Soft Drink",
            "emoji": "🥤",
            "image": "images/softdrink2.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Bananas are famous for being high in potassium. They help keep the heart beating regularly and blood pressure in check."
      },
      {
        "type": "reason",
        "question": "Why do bananas help keep the heart healthy?",
        "options": [
          "They are rich in potassium which regulates heartbeat and blood pressure",
          "They are sweet which gives the heart energy to pump",
          "They contain Vitamin D which strengthens heart muscle",
          "They have fiber which cleans the blood"
        ],
        "correct": 0,
        "explanation": "Potassium in bananas helps control the electrical signals that make the heart beat. It also balances sodium levels, which helps keep blood pressure normal and reduces strain on the heart."
      },
      {
        "type": "prevent",
        "question": "How can you keep your heart healthy and prevent cardiovascular problems?",
        "options": [
          "Eat potassium-rich fruits and vegetables, exercise regularly, and avoid too much salt",
          "Eat salty snacks and fried food every day",
          "Avoid all exercise to protect the heart",
          "Drink lots of energy drinks for a strong heartbeat"
        ],
        "correct": 0,
        "explanation": "Regular exercise strengthens the heart muscle. Eating potassium-rich foods (bananas, sweet potato, tomatoes) and reducing salt intake helps maintain healthy blood pressure and protects the heart."
      },
      {
        "type": "concept",
        "question": "How many chambers does the human heart have?",
        "options": [
          "4 chambers (2 atria and 2 ventricles)",
          "2 chambers (1 atrium and 1 ventricle)",
          "3 chambers (1 atrium and 2 ventricles)",
          "6 chambers (3 atria and 3 ventricles)"
        ],
        "correct": 0,
        "explanation": "The human heart has 4 chambers: the right atrium and right ventricle (which pump blood to the lungs) and the left atrium and left ventricle (which pump blood to the rest of the body)."
      }
    ]
  },
  "small_intestine": {
    "level3Scenario": {
      "text": "Rohan eats enough food but still feels weak and has loose stools often. Junk food upset his stomach bacteria balance.",
      "hint": "Good bacteria and a mineral help the gut absorb nutrients."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Enough calories but weakness, loose stools, and junk food harming gut bacteria — which small intestine disorder is this?",
        "options": [
          "Malabsorption Syndrome",
          "Indigestion",
          "Constipation / IBS",
          "Anemia"
        ],
        "correct": 0,
        "explanation": "Eating plenty yet staying weak with diarrhea suggests malabsorption — the small intestine fails to absorb nutrients when gut flora and zinc are depleted."
      },
      {
        "type": "food",
        "question": "Which food will give Rohan the zinc he needs?",
        "options": [
          {
            "name": "Pumpkin Seeds",
            "emoji": "🎃",
            "image": "images/pumpkinseeds.png",
            "correct": true
          },
          {
            "name": "White Sugar",
            "emoji": "🍚",
            "image": "images/sugar.png",
            "correct": false
          },
          {
            "name": "Butter Cookies",
            "emoji": "🍪",
            "image": "images/buttercookies.png",
            "correct": false
          },
          {
            "name": "Popcorn",
            "emoji": "🍿",
            "image": "images/popcorn.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Pumpkin seeds are an excellent plant-based source of zinc. They are easy to eat as a snack and provide a good amount of this important mineral."
      },
      {
        "type": "reason",
        "question": "Why do pumpkin seeds help with malabsorption syndrome?",
        "options": [
          "They contain zinc which helps the intestine absorb nutrients and supports immunity",
          "They are crunchy and help clean the intestines like a brush",
          "They have calcium which strengthens the intestine walls",
          "They have Vitamin A which improves eyesight"
        ],
        "correct": 0,
        "explanation": "Zinc in pumpkin seeds is essential for healthy gut function. It helps the cells in the small intestine work properly so that nutrients from food can be absorbed into the body."
      },
      {
        "type": "prevent",
        "question": "How can you prevent malabsorption and keep your small intestine healthy?",
        "options": [
          "Eat a balanced diet with zinc-rich foods, avoid junk food, and drink clean water",
          "Eat only one big meal a day",
          "Drink lots of soft drinks with meals",
          "Avoid legumes and nuts completely"
        ],
        "correct": 0,
        "explanation": "A balanced diet including zinc-rich foods (seeds, legumes, nuts), clean drinking water, and avoiding processed junk food helps the small intestine stay healthy and absorb nutrients properly."
      },
      {
        "type": "concept",
        "question": "What are the tiny finger-like projections in the small intestine that help absorb nutrients?",
        "options": [
          "Villi",
          "Cilia",
          "Nephrons",
          "Alveoli"
        ],
        "correct": 0,
        "explanation": "Villi are tiny finger-like projections that cover the inner wall of the small intestine. They increase the surface area of the intestine, helping it absorb as many nutrients as possible from digested food."
      }
    ]
  },
  "large_intestine": {
    "level3Scenario": {
      "text": "Rohan has stomach cramps and has not had a comfortable bathroom visit in days. He drinks little water and eats no whole grains.",
      "hint": "Bulk and hydration help waste move through the lower gut."
    },
    "steps": [
      {
        "type": "identify",
        "question": "Stomach cramps, no comfortable bowel movement for days, little water, no whole grains — which large intestine problem is it?",
        "options": [
          "Constipation / IBS",
          "Indigestion",
          "Malabsorption Syndrome",
          "Rickets"
        ],
        "correct": 0,
        "explanation": "Hard stool and cramps with low fiber and dehydration are classic constipation — the large intestine needs bulk and water to move waste."
      },
      {
        "type": "food",
        "question": "Which food will give Rohan the fiber he needs to prevent constipation?",
        "options": [
          {
            "name": "Whole Wheat Bread",
            "emoji": "🍞",
            "image": "images/wheatbread.png",
            "correct": true
          },
          {
            "name": "White Rice",
            "emoji": "🍚",
            "image": "images/whiterice.png",
            "correct": false
          },
          {
            "name": "Cheese",
            "emoji": "🧀",
            "image": "images/cheese.png",
            "correct": false
          },
          {
            "name": "Sweets",
            "emoji": "🍬",
            "image": "images/sweets.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Whole wheat bread is rich in insoluble fiber which adds bulk to stools and helps them move through the large intestine more easily."
      },
      {
        "type": "reason",
        "question": "Why does whole wheat bread help prevent constipation?",
        "options": [
          "It has insoluble fiber that adds bulk to waste and speeds up movement through the intestine",
          "It is soft and easy to digest so it does not stress the intestine",
          "It has Vitamin D which strengthens the intestine walls",
          "It has iron which cleans the intestine"
        ],
        "correct": 0,
        "explanation": "Whole wheat bread contains insoluble fiber, which does not dissolve in water. Instead, it adds bulk and roughage to the waste in your large intestine, helping it move through more quickly and easily."
      },
      {
        "type": "prevent",
        "question": "What is the best way to prevent constipation?",
        "options": [
          "Eat plenty of fiber-rich foods, drink 8 glasses of water daily, and exercise regularly",
          "Eat lots of cheese and dairy products every day",
          "Drink less water so the intestines do not have too much liquid",
          "Avoid fruits and vegetables and eat only cooked rice"
        ],
        "correct": 0,
        "explanation": "Fiber-rich foods (whole grains, fruits, vegetables, legumes), drinking enough water, and physical activity all work together to keep the large intestine healthy and prevent constipation."
      },
      {
        "type": "concept",
        "question": "What is the main job of the large intestine?",
        "options": [
          "Absorbs water from undigested food and forms solid waste",
          "Digests proteins from the food we eat",
          "Produces digestive enzymes to break down food",
          "Absorbs vitamins and minerals from digested food"
        ],
        "correct": 0,
        "explanation": "The main job of the large intestine is to absorb water and salts from the material that was not digested in the small intestine. It then forms this remaining material into solid waste (feces) which is stored until it leaves the body."
      }
    ]
  }
};
