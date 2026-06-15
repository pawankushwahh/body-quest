// BODY QUEST — Level 3 — Advanced Diagnosis (Mixed Concepts)
// All questions are NEW — no overlap with Level 2.
// Harder distractors, scenario-based reasoning, NCERT Grade 9–10 Step 5 concepts.
// challengeFoodPrompts: Level 3 map-click clues (food + organ-related hint, no organ name).

const ORGANS_LEVEL3 = {
  "blood": {
    "level3Scenario": {
      "text": "Rohan, 14, visits the school clinic after fainting during morning assembly. The nurse notes his conjunctiva (inner eyelid) is pale white instead of pink, his nails have a concave (spoon-shaped) curve, and his heart rate is faster than normal. His diet log shows he eats mostly white rice, bread, and tea — and his mother mentions he rarely eats dal, leafy greens, or citrus fruits.",
      "hint": "Spoon-shaped nails and pale conjunctiva are clinical markers — think about what the blood is missing and why tea might make it worse."
    },
    "challengeFoodPrompts": [
      { "food": "Spinach + lemon juice", "emoji": "🥬", "hint": "Plant iron paired with Vitamin C helps rebuild the oxygen-carrying protein in red blood cells." },
      { "food": "Spinach + lemon juice", "emoji": "🥬", "hint": "This combo converts non-heme iron to an absorbable form — key when hemoglobin is low and conjunctiva looks pale." },
      { "food": "Spinach + lemon juice", "emoji": "🥬", "hint": "Leafy greens with citrus restore the mineral shortage behind spoon-shaped nails and fainting." },
      { "food": "Spinach + lemon juice", "emoji": "🥬", "hint": "Delivers iron plus an absorption booster — the pairing tea at mealtimes tends to block." },
      { "food": "Spinach + lemon juice", "emoji": "🥬", "hint": "Fixes the Fe²⁺ absorption problem that leaves red cells unable to carry enough oxygen." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Fainting, spoon-shaped nails, pale conjunctiva, fast heart rate, and a diet of white rice with no dal or greens — which condition best explains Rohan's blood problem?",
        "options": [
          "Iron-deficiency Anemia",
          "Vitamin B12 Deficiency",
          "Polycythemia",
          "Thalassemia"
        ],
        "correct": 0,
        "explanation": "Spoon-shaped nails (koilonychia) and pale conjunctiva are classic clinical signs of iron-deficiency anemia. The fast heart rate is the body compensating for reduced oxygen delivery. B12 deficiency is different (causes nerve issues), and polycythemia is the opposite — too many red cells."
      },
      {
        "type": "food",
        "question": "Rohan's doctor says he needs non-heme iron from plant sources AND a vitamin that doubles iron absorption. Which food provides the best combination?",
        "options": [
          {
            "name": "Spinach + lemon juice",
            "emoji": "🥬",
            "image": "images/spinachlemon.png",
            "correct": true
          },
          {
            "name": "White bread + butter",
            "emoji": "🍞",
            "image": "images/whitebreadbutter.png",
            "correct": false
          },
          {
            "name": "Banana + milk",
            "emoji": "🍌",
            "image": "images/bananamilk.png",
            "correct": false
          },
          {
            "name": "Brown rice + curd",
            "emoji": "🍚",
            "image": "images/brownricecurd.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Spinach provides non-heme iron, and lemon juice provides Vitamin C which converts iron from Fe³⁺ to Fe²⁺ — the form the small intestine can actually absorb. The other options lack this iron + Vitamin C combination."
      },
      {
        "type": "reason",
        "question": "Rohan's mother reads that drinking tea with meals blocks iron absorption. Why does this happen?",
        "options": [
          "Tannins in tea bind to iron and form insoluble compounds the gut cannot absorb",
          "Tea is acidic and destroys iron in the stomach before absorption",
          "Caffeine in tea speeds up digestion so iron passes through before it can be absorbed",
          "Tea dilutes stomach acid, which is needed to dissolve iron tablets"
        ],
        "correct": 0,
        "explanation": "Tea contains tannins — polyphenol compounds that chemically bind to non-heme iron, forming insoluble iron-tannin complexes. These cannot be absorbed through the intestinal wall. This is why iron-rich meals should not be paired with tea or coffee."
      },
      {
        "type": "prevent",
        "question": "Which combination of habits would most effectively prevent iron-deficiency anemia in a teenager?",
        "options": [
          "Eat dal/lentils and leafy greens daily, always pair with Vitamin C, avoid tea with meals",
          "Take a calcium supplement daily and eat more dairy products",
          "Drink more water and sleep at least 10 hours to let the body make blood cells",
          "Eat red meat every day and avoid all plant foods"
        ],
        "correct": 0,
        "explanation": "Preventing anemia requires consistent non-heme iron intake (dal, greens, beans) paired with Vitamin C for absorption, while avoiding absorption inhibitors like tea at mealtimes. Calcium supplements can actually compete with iron for absorption."
      },
      {
        "type": "concept",
        "question": "Hemoglobin is made of four protein chains, each carrying a heme group. What is the role of the iron atom at the centre of each heme group?",
        "options": [
          "It reversibly binds oxygen in the lungs and releases it in body tissues based on partial pressure differences",
          "It permanently stores oxygen inside red blood cells until the cell breaks down",
          "It reacts with carbon dioxide to produce water, keeping blood pH stable",
          "It acts as a signal molecule that tells bone marrow to produce more red blood cells"
        ],
        "correct": 0,
        "explanation": "Each iron atom in the heme group can bind one oxygen molecule (O₂). In the lungs where O₂ partial pressure is high, iron binds oxygen (forming oxyhemoglobin). In body tissues where O₂ partial pressure is low, it releases oxygen. This reversible binding based on partial pressure is the entire basis of oxygen transport in blood."
      }
    ]
  },

  "eyes": {
    "level3Scenario": {
      "text": "During a school eye check-up, Rohan struggles to read a chart in the dimly lit room but reads it perfectly when the lights are turned up. The doctor examines his eye and notes that the surface of his eye (cornea) looks slightly dull and dry — a condition called xerophthalmia. Rohan's diet consists mainly of rice, roti, and tea; he never eats eggs, liver, or orange-yellow vegetables.",
      "hint": "Xerophthalmia is a progressive condition — the same deficiency that causes night blindness can eventually lead to corneal damage."
    },
    "challengeFoodPrompts": [
      { "food": "Egg yolk", "emoji": "🥚", "hint": "Preformed retinol — the most bioavailable Vitamin A for making rhodopsin in dim-light vision." },
      { "food": "Egg yolk", "emoji": "🥚", "hint": "Animal-source Vitamin A the body uses directly, without converting beta-carotene from plants." },
      { "food": "Egg yolk", "emoji": "🥚", "hint": "Restores the nutrient shortage behind dry cornea and trouble reading in low light." },
      { "food": "Egg yolk", "emoji": "🥚", "hint": "Fat-soluble Vitamin A that rod cells depend on when rhodopsin must regenerate after light exposure." },
      { "food": "Egg yolk", "emoji": "🥚", "hint": "Best source of ready-to-use retinol when a diet skips eggs, liver, and orange-yellow vegetables." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Difficulty seeing in dim light, dry cornea (xerophthalmia), and a diet with zero eggs or orange vegetables — which deficiency disease is progressing in Rohan's eyes?",
        "options": [
          "Vitamin A Deficiency progressing from Night Blindness to Xerophthalmia",
          "Vitamin C Deficiency causing corneal inflammation",
          "Zinc Deficiency impairing tear production",
          "Omega-3 Deficiency causing dry eye syndrome"
        ],
        "correct": 0,
        "explanation": "Vitamin A deficiency follows a progression: first night blindness (rod cells fail), then xerophthalmia (corneal dryness due to loss of goblet cells), and finally keratomalacia (corneal softening and blindness). Zinc and Omega-3 can affect eyes but don't cause xerophthalmia. The dry cornea here is specifically a Vitamin A sign."
      },
      {
        "type": "food",
        "question": "Which food is the most bioavailable source of preformed Vitamin A (retinol) — directly usable by the body without any conversion?",
        "options": [
          {
            "name": "Egg yolk",
            "emoji": "🥚",
            "image": "images/eggyolk.png",
            "correct": true
          },
          {
            "name": "Carrots",
            "emoji": "🥕",
            "image": "images/carrots.png",
            "correct": false
          },
          {
            "name": "Sweet potato",
            "emoji": "🍠",
            "image": "images/sweetpotato.png",
            "correct": false
          },
          {
            "name": "Papaya",
            "emoji": "🥭",
            "image": "images/papaya.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Egg yolk contains retinol — preformed Vitamin A that the body absorbs and uses directly. Carrots, sweet potato, and papaya contain beta-carotene (provitamin A) which must first be converted to retinol in the intestinal wall. This conversion is inefficient (roughly 12:1 ratio), making animal sources far more bioavailable."
      },
      {
        "type": "reason",
        "question": "Why does Vitamin A deficiency specifically damage rod cells in the retina, leading to night blindness?",
        "options": [
          "Vitamin A (retinal) is a component of rhodopsin — the light-sensitive pigment in rod cells that cannot be synthesised without it",
          "Vitamin A controls blood flow to the retina; its absence starves rod cells of glucose",
          "Vitamin A is needed to produce tears that clean the retina surface",
          "Vitamin A helps cone cells transfer signals to rod cells at the optic nerve"
        ],
        "correct": 0,
        "explanation": "Vitamin A is chemically converted to retinal, which combines with the protein opsin to form rhodopsin in rod cells. Rhodopsin is the pigment that captures photons in dim light and triggers nerve signals. Without Vitamin A, rhodopsin cannot be regenerated after light bleaches it, so rod cells stop working — causing night blindness."
      },
      {
        "type": "prevent",
        "question": "A nutritionist advises Rohan to add fat to his Vitamin A-rich meals. Why is this important?",
        "options": [
          "Vitamin A is a fat-soluble vitamin — it is absorbed from the gut along with dietary fat and cannot be absorbed from a fat-free meal",
          "Fat provides energy that the intestinal cells need to actively transport Vitamin A into the blood",
          "Fat slows digestion, giving Vitamin A more time to be absorbed in the stomach",
          "Fat acts as a preservative that protects Vitamin A from being destroyed by stomach acid"
        ],
        "correct": 0,
        "explanation": "Vitamin A (along with D, E, and K) is fat-soluble. It is packaged into micelles with dietary fat and bile, absorbed by intestinal cells, and transported via the lymphatic system. Without fat in the same meal, absorption drops dramatically. This is why low-fat diets can cause Vitamin A deficiency even when intake seems adequate."
      },
      {
        "type": "concept",
        "question": "The human retina has two types of photoreceptor cells. Which statement correctly compares their function and the nutrient each depends on?",
        "options": [
          "Rod cells detect light and dark in dim conditions using rhodopsin (needs Vitamin A); cone cells detect colour in bright light using iodopsin (needs Vitamin A and Zinc)",
          "Rod cells detect colour using retinal pigments; cone cells detect brightness using rhodopsin — both need equal amounts of Vitamin A",
          "Rod cells work only in complete darkness; cone cells work only in daylight — Vitamin A is needed only by cone cells",
          "Both rods and cones use the same pigment (rhodopsin) but rods are concentrated at the centre (fovea) and cones at the edges of the retina"
        ],
        "correct": 0,
        "explanation": "Rods (about 120 million per eye) are concentrated in the peripheral retina and are extremely sensitive to low light — they use rhodopsin which requires Vitamin A. Cones (about 6 million) are concentrated at the fovea (centre) and detect colour in bright light using iodopsin pigments, which also have a Vitamin A component. This is why Vitamin A deficiency first causes night blindness (rod failure) and later affects all vision."
      }
    ]
  },

  "bones": {
    "level3Scenario": {
      "text": "A doctor examines Rohan and notices a slight bowing of his legs, a visible swelling at the wrists where growth plates are, and small bumps along his ribs (called 'rachitic rosary'). Blood tests show low serum calcium and high PTH (parathyroid hormone). Rohan lives in a high-rise apartment and goes to school before sunrise and returns after sunset, meaning he gets almost no sunlight exposure. He also avoids milk and fish.",
      "hint": "PTH rises when blood calcium falls — the body is trying to compensate by pulling calcium from somewhere else."
    },
    "challengeFoodPrompts": [
      { "food": "Fortified milk", "emoji": "🥛", "hint": "Delivers both the sunshine vitamin and the mineral that hardens growing bone matrix." },
      { "food": "Fortified milk", "emoji": "🥛", "hint": "Calcium plus Vitamin D — the pair that prevents bowed legs and growth-plate swelling." },
      { "food": "Fortified milk", "emoji": "🥛", "hint": "When PTH is high from low blood calcium, this food restores what the skeleton needs to mineralise." },
      { "food": "Fortified milk", "emoji": "🥛", "hint": "Without sunlight, dietary Vitamin D from this source helps the gut absorb bone-building minerals." },
      { "food": "Fortified milk", "emoji": "🥛", "hint": "Doubly effective against rachitic rosary — provides both structural calcium and the vitamin that unlocks its absorption." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Bowed legs, rachitic rosary on ribs, wrist swelling at growth plates, low blood calcium, and zero sun exposure — which disease is causing Rohan's bone problem?",
        "options": [
          "Rickets due to Vitamin D and calcium deficiency",
          "Osteoporosis due to excessive calcium loss",
          "Scurvy causing weak bone connective tissue",
          "Fluorosis from excessive fluoride intake"
        ],
        "correct": 0,
        "explanation": "The triad of rachitic rosary, bowed legs, and growth-plate swelling is pathognomonic (uniquely identifying) for rickets. Osteoporosis affects bone density in adults, not growth plates. Scurvy weakens collagen. Fluorosis causes mottled teeth, not bone deformity in growing children. Rickets results from Vitamin D deficiency which prevents calcium absorption."
      },
      {
        "type": "food",
        "question": "Which food provides both Vitamin D AND the calcium that Vitamin D helps absorb — making it doubly effective against rickets?",
        "options": [
          {
            "name": "Fortified milk",
            "emoji": "🥛",
            "image": "images/milk.png",
            "correct": true
          },
          {
            "name": "Almonds",
            "emoji": "🌰",
            "image": "images/almonds.png",
            "correct": false
          },
          {
            "name": "Oranges",
            "emoji": "🍊",
            "image": "images/orange.png",
            "correct": false
          },
          {
            "name": "Whole wheat bread",
            "emoji": "🍞",
            "image": "images/wheatbread.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Fortified milk provides both calcium (the main structural mineral in bone) and added Vitamin D (which enables calcium absorption in the small intestine). Almonds have calcium but very little Vitamin D. Oranges have Vitamin C. Whole wheat bread has neither in significant amounts."
      },
      {
        "type": "reason",
        "question": "Rohan's PTH (parathyroid hormone) is elevated because his blood calcium is low. What is PTH doing to his bones as a result?",
        "options": [
          "PTH activates osteoclasts to break down bone tissue and release calcium into the blood, weakening the skeleton",
          "PTH signals osteoblasts to deposit more calcium into bones, making them denser",
          "PTH prevents the kidneys from filtering out calcium, so it accumulates in soft tissues",
          "PTH blocks Vitamin D production so the body stops trying to absorb calcium"
        ],
        "correct": 0,
        "explanation": "When blood calcium falls, the parathyroid glands release PTH. PTH activates osteoclasts — cells that resorb (break down) bone — releasing stored calcium into the bloodstream to maintain blood calcium levels. This is the body's emergency mechanism, but it progressively weakens the skeleton, especially growing bones in children — explaining the deformities in rickets."
      },
      {
        "type": "prevent",
        "question": "Why does just eating calcium-rich food NOT fully prevent rickets in a child who never goes in sunlight?",
        "options": [
          "Without Vitamin D (made by sunlight in skin), calcium cannot be absorbed from the small intestine — dietary calcium is simply excreted",
          "Calcium from food must be activated by sunlight before it can be used by bones",
          "Sunlight destroys compounds that block calcium from entering bone cells",
          "The kidneys only retain calcium when blood Vitamin K levels are high from sun exposure"
        ],
        "correct": 0,
        "explanation": "Vitamin D (specifically calcitriol, its active form) is essential for calcium absorption. It stimulates the production of calcium-binding proteins in the intestinal lining. Without Vitamin D, only about 10–15% of dietary calcium is absorbed. With sufficient Vitamin D, absorption rises to 30–40%. This is why a child eating calcium but getting no sunlight (and no dietary Vitamin D) can still develop rickets."
      },
      {
        "type": "concept",
        "question": "Bone tissue undergoes continuous remodelling throughout life. Which two types of cells are responsible for this process, and what does each do?",
        "options": [
          "Osteoblasts deposit new bone matrix (build bone); osteoclasts resorb old bone (break it down) — their balance determines bone density",
          "Osteocytes produce calcium; chondrocytes remove old calcium — their ratio determines flexibility vs hardness of bone",
          "Osteoblasts produce collagen only; osteoclasts deposit calcium only — they work in sequence, not together",
          "Periosteal cells build the outer bone layer; endosteal cells maintain the marrow cavity — neither affects calcium content"
        ],
        "correct": 0,
        "explanation": "Bone remodelling is a continuous process: osteoclasts resorb old or damaged bone (releasing calcium and phosphate), and osteoblasts synthesise new bone matrix (osteoid) which then mineralises with calcium. This balance — regulated by PTH, calcitonin, Vitamin D, and mechanical stress — determines bone density and strength throughout life. In rickets, mineralisation of the osteoid fails due to low calcium."
      }
    ]
  },

  "lungs": {
    "level3Scenario": {
      "text": "Rohan's PE teacher notices he is always the last to finish the 400m run and frequently stops to cough. At the clinic, the doctor measures his peak expiratory flow (how hard he can blow air out) and finds it reduced. Rohan lives near a busy road, smokes passive cigarette smoke at home, and has eaten almost no citrus fruits or amla for months. His airway lining shows early signs of inflammation.",
      "hint": "The airways are lined with cells vulnerable to oxidative damage — one vitamin protects these cells directly."
    },
    "challengeFoodPrompts": [
      { "food": "Amla (Indian gooseberry)", "emoji": "🫐", "hint": "Far more Vitamin C per gram than oranges — neutralises free radicals from smoke in airway cells." },
      { "food": "Amla (Indian gooseberry)", "emoji": "🫐", "hint": "This antioxidant protects cilia and the lining that sweeps mucus out of inflamed airways." },
      { "food": "Amla (Indian gooseberry)", "emoji": "🫐", "hint": "When peak expiratory flow is low and cough persists, this fruit restores the vitamin the respiratory tract lacks." },
      { "food": "Amla (Indian gooseberry)", "emoji": "🫐", "hint": "Water-soluble antioxidant that donates electrons before smoke damages cell membranes in the breathing passages." },
      { "food": "Amla (Indian gooseberry)", "emoji": "🫐", "hint": "The densest natural Vitamin C source in an Indian diet for oxidative stress in gas-exchange tissue." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Reduced peak flow, persistent cough, inflamed airways, passive smoke exposure, and no Vitamin C intake — which lung condition is developing?",
        "options": [
          "Chronic airway inflammation and impaired lung function due to Vitamin C deficiency and oxidative stress",
          "Pneumonia caused by bacterial infection from low immunity",
          "Pulmonary fibrosis from long-term smoke exposure alone",
          "Exercise-induced bronchospasm unrelated to diet"
        ],
        "correct": 0,
        "explanation": "The combination of reduced peak flow, cough, airway inflammation, smoke exposure, and zero antioxidant intake points to oxidative-stress-driven airway inflammation — the kind that Vitamin C specifically protects against. Pneumonia would show fever. Fibrosis develops over decades. The dietary link (no citrus/amla) makes the nutritional cause clear."
      },
      {
        "type": "food",
        "question": "Rohan needs the highest possible Vitamin C per serving from an Indian diet. Which option beats even oranges in Vitamin C content?",
        "options": [
          {
            "name": "Amla (Indian gooseberry)",
            "emoji": "🫐",
            "image": "images/amla.png",
            "correct": true
          },
          {
            "name": "Orange",
            "emoji": "🍊",
            "image": "images/orange.png",
            "correct": false
          },
          {
            "name": "Guava",
            "emoji": "🍐",
            "image": "images/guava.png",
            "correct": false
          },
          {
            "name": "Lemon",
            "emoji": "🍋",
            "image": "images/lemon.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Amla contains approximately 600–700mg of Vitamin C per 100g — nearly 20 times more than an orange (50mg/100g). It is also one of the most heat-stable natural Vitamin C sources. While guava (~230mg) and lemon (~53mg) are also good, amla is the highest-density Vitamin C food accessible in an Indian diet."
      },
      {
        "type": "reason",
        "question": "Free radicals from cigarette smoke damage the cells lining Rohan's airways. Exactly how does Vitamin C protect these cells?",
        "options": [
          "Vitamin C donates electrons to neutralise free radicals before they can oxidise and damage cell membranes and DNA",
          "Vitamin C coats the airway lining with a protective mucus layer that blocks smoke particles",
          "Vitamin C increases the production of white blood cells that engulf smoke particles in the lungs",
          "Vitamin C tightens the junctions between airway cells so smoke particles cannot penetrate the tissue"
        ],
        "correct": 0,
        "explanation": "Vitamin C (ascorbic acid) is a potent water-soluble antioxidant. It works by donating a hydrogen atom (electron) to free radicals — unstable molecules generated by cigarette smoke and pollution — converting them to stable, harmless molecules. This neutralisation happens before the free radicals can attack cell membrane lipids or DNA, preventing the oxidative damage that triggers inflammation in the airways."
      },
      {
        "type": "prevent",
        "question": "The doctor tells Rohan that Vitamin C alone won't protect his lungs if he remains in a smoke-filled environment. Why is removing the source of harm more important than adding the protective nutrient?",
        "options": [
          "The rate of free radical generation from passive smoke exceeds what any dietary amount of Vitamin C can neutralise — prevention requires both eliminating the source AND boosting antioxidant intake",
          "Vitamin C is destroyed by smoke particles before it reaches the lungs, making it useless unless smoke is removed first",
          "Passive smoke permanently damages Vitamin C receptors in lung cells, so supplementation has no effect once exposure begins",
          "Smoke causes scarring that blocks Vitamin C from entering lung tissue through the bloodstream"
        ],
        "correct": 0,
        "explanation": "Antioxidants work by neutralising free radicals in a 1:1 (or small ratio) manner. Continuous smoke exposure generates millions of free radicals per breath — a rate far exceeding what dietary Vitamin C can counter. The most effective strategy is always to eliminate the oxidative source (remove smoke exposure) AND supplement the antioxidant defence (eat Vitamin C foods). One alone is insufficient under heavy oxidative load."
      },
      {
        "type": "concept",
        "question": "What is the name of the tiny hair-like structures lining the airways, and what happens to them when the airway lining is inflamed or damaged by oxidative stress?",
        "options": [
          "Cilia — they sweep mucus and trapped particles out of the airways; inflammation paralyses or destroys them, allowing pathogens and particles to accumulate",
          "Microvilli — they absorb oxygen directly from inhaled air; inflammation reduces oxygen intake",
          "Villi — they increase the surface area of the airway for gas exchange; inflammation flattens them causing breathlessness",
          "Alveoli — they are destroyed by inflammation and replaced with scar tissue that cannot exchange gas"
        ],
        "correct": 0,
        "explanation": "The trachea and bronchi are lined with ciliated epithelium — cells bearing cilia that beat rhythmically (mucociliary escalator) to sweep mucus containing trapped dust, bacteria, and pollutants upward toward the throat where it is swallowed. Oxidative stress and inflammation from smoke damage or paralyse these cilia. This is why smokers develop a chronic 'smoker's cough' — the cilia fail and coughing becomes the only mechanism to clear the airways."
      }
    ]
  },

  "stomach": {
    "level3Scenario": {
      "text": "Rohan visits the doctor after weeks of a burning sensation in his upper stomach after meals, nausea, and occasional vomiting. The doctor notes he skips breakfast, eats large meals twice a day, drinks cola with every meal, and regularly uses pain-relief tablets (NSAIDs) for sports injuries. An endoscopy shows mild erosion of the stomach lining. His diet has almost no whole grains, fruits, or fibrous vegetables.",
      "hint": "The stomach lining has a protective mucus barrier — certain habits and substances break this barrier down."
    },
    "challengeFoodPrompts": [
      { "food": "Oats", "emoji": "🌾", "hint": "Beta-glucan soluble fiber forms a gel that coats and protects an eroded stomach lining." },
      { "food": "Oats", "emoji": "🌾", "hint": "Slows gastric emptying so acid pulses stay manageable when the mucosal barrier is weakened." },
      { "food": "Oats", "emoji": "🌾", "hint": "Viscous fiber that reduces direct acid contact after NSAIDs and cola damage the digestive lining." },
      { "food": "Oats", "emoji": "🌾", "hint": "Feeds beneficial gut bacteria that produce short-chain fatty acids to repair the gut epithelium." },
      { "food": "Oats", "emoji": "🌾", "hint": "Best choice when endoscopy shows stomach lining erosion from large infrequent meals and low fiber." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Burning pain after meals, stomach lining erosion, NSAID use, cola with every meal, and no dietary fiber — which stomach condition is Rohan developing?",
        "options": [
          "Gastritis and early peptic ulcer formation due to a weakened mucosal barrier",
          "Indigestion from overeating without enzyme deficiency",
          "Appendicitis triggered by dietary irritants",
          "Gastroenteritis from food contamination"
        ],
        "correct": 0,
        "explanation": "The combination of NSAID use (which directly suppresses prostaglandins that protect the stomach lining), cola (which is acidic and irritating), large infrequent meals, and low fiber creates conditions for gastritis and peptic ulcer formation. Simple indigestion doesn't cause visible erosions on endoscopy. Appendicitis is lower abdominal pain. Gastroenteritis involves infection."
      },
      {
        "type": "food",
        "question": "Which food contains a soluble fiber (beta-glucan) that coats the stomach lining and slows the release of acids — making it one of the best choices for healing a damaged stomach?",
        "options": [
          {
            "name": "Oats",
            "emoji": "🌾",
            "image": "images/oats.png",
            "correct": true
          },
          {
            "name": "Brown rice",
            "emoji": "🍚",
            "image": "images/rice.png",
            "correct": false
          },
          {
            "name": "Whole wheat roti",
            "emoji": "🫓",
            "image": "images/wheatroti.png",
            "correct": false
          },
          {
            "name": "Boiled lentils",
            "emoji": "🥣",
            "image": "images/lentils.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Oats contain beta-glucan, a soluble fiber that dissolves into a viscous gel in the stomach. This gel physically coats the stomach lining, reducing direct acid contact and slowing gastric emptying (so acid secretion is more controlled). Brown rice and roti have insoluble fiber but lack the protective gel-forming beta-glucan that oats provide."
      },
      {
        "type": "reason",
        "question": "Why does eating large meals twice a day (instead of smaller, more frequent meals) make Rohan's gastritis worse?",
        "options": [
          "Large meals trigger excessive stomach acid secretion and distend the stomach wall, overwhelming the mucosal barrier and increasing reflux",
          "Large meals require more digestive enzymes which are acidic and erode the stomach lining",
          "The stomach only produces protective mucus after small meals — large meals switch off mucus production",
          "Eating twice a day means the stomach has more fasting time, during which it becomes too alkaline and loses its lining"
        ],
        "correct": 0,
        "explanation": "Large meals stimulate a proportionally larger acid secretion response. The excess acid and physical distension of the stomach (stretching the wall) both increase the risk of acid breaching the mucus barrier, causing erosion. Smaller, more frequent meals generate lower, more manageable acid pulses and reduce gastric distension — a standard recommendation for peptic ulcer and gastritis management."
      },
      {
        "type": "prevent",
        "question": "Rohan's doctor advises him to stop NSAIDs, switch to small frequent meals, and eat high-fiber foods. How does dietary fiber help protect the stomach lining specifically?",
        "options": [
          "Soluble fiber forms a protective gel layer over the stomach mucosa and promotes mucus secretion, while also feeding beneficial gut bacteria that produce short-chain fatty acids which repair the epithelium",
          "Fiber acts as a physical buffer that neutralises stomach acid directly, reducing its corrosive effect on the lining",
          "Fiber speeds up gastric emptying, reducing the total time acid is in contact with the stomach wall",
          "Fiber binds to NSAIDs and removes them from the stomach before they can damage the lining"
        ],
        "correct": 0,
        "explanation": "Soluble fiber creates a viscous gel that reduces direct acid contact with the stomach wall and stimulates mucus production. Beyond the stomach, fiber is fermented by colonic bacteria into short-chain fatty acids (SCFAs like butyrate) which nourish and repair epithelial cells throughout the gut lining. This dual action — physical protection and microbiome-mediated repair — makes fiber essential for gut health."
      },
      {
        "type": "concept",
        "question": "The stomach produces hydrochloric acid (HCl) to digest food, yet the stomach itself is not digested. Which of the following correctly explains the stomach's self-protection mechanism?",
        "options": [
          "Mucous neck cells secrete a thick bicarbonate-rich mucus layer that forms a pH gradient — the stomach wall stays near pH 7 even when the lumen is pH 2",
          "The stomach lining is made of a special acid-resistant protein called gastrin that does not react with HCl",
          "Chief cells secrete pepsinogen only in inactive form, so the stomach is never exposed to active digestive enzymes",
          "The stomach replaces its entire lining every 24 hours, so any acid damage is continuously repaired before it penetrates deeply"
        ],
        "correct": 0,
        "explanation": "The stomach protects itself with a multi-layer mucus barrier. Mucous neck cells and surface mucous cells secrete a thick gel layer of mucus and bicarbonate (HCO₃⁻). The bicarbonate neutralises acid within the mucus layer, creating a pH gradient: the stomach lumen is pH 1–2, but the cell surface under the mucus is pH 6–7. Prostaglandins stimulate this mucus/bicarbonate secretion — which is why NSAIDs (which block prostaglandin synthesis) are so damaging to the stomach lining."
      }
    ]
  },

  "brain": {
    "level3Scenario": {
      "text": "Rohan's class teacher calls his parents after he scores poorly on three consecutive tests despite studying. His parents note he sleeps less than 6 hours, skips breakfast almost daily, and has recently switched to a diet of instant noodles, chips, and energy drinks. A paediatrician notes he has mild tingling in his fingertips (peripheral neuropathy) — a sign that something is affecting his nerve cells. His blood test shows low levels of B12 and folate.",
      "hint": "Nerve cell function and myelin maintenance depend on specific B vitamins — and energy drinks don't provide them."
    },
    "challengeFoodPrompts": [
      { "food": "Walnuts + dal", "emoji": "🥜", "hint": "Plant Omega-3 plus B vitamins — the pair needed for myelin and neurotransmitter synthesis." },
      { "food": "Walnuts + dal", "emoji": "🥜", "hint": "ALA for neuronal membranes combined with folate for DNA in rapidly dividing nerve cells." },
      { "food": "Walnuts + dal", "emoji": "🥜", "hint": "When tingling fingers signal peripheral neuropathy, this combo supplies what instant noodles lack." },
      { "food": "Walnuts + dal", "emoji": "🥜", "hint": "Supports the fatty sheath around axons and the chemical messengers released at synapses." },
      { "food": "Walnuts + dal", "emoji": "🥜", "hint": "Replaces energy drinks with nutrients for memory consolidation and nerve signal conduction speed." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Poor memory, low test scores, tingling fingers (peripheral neuropathy), low B12 and folate, and a diet of instant noodles and energy drinks — which brain and nerve condition is developing?",
        "options": [
          "B12 and Folate deficiency causing impaired myelin synthesis and neurotransmitter production",
          "Omega-3 deficiency from avoiding fish leading to reduced neuronal membrane fluidity",
          "Iron deficiency anemia reducing oxygen supply to brain cells",
          "Excess sugar from energy drinks causing neuroinflammation"
        ],
        "correct": 0,
        "explanation": "Tingling fingers (peripheral neuropathy) is a specific clinical sign of B12 deficiency — it indicates demyelination of peripheral nerves. Combined with low folate, both critical for DNA synthesis in rapidly dividing brain cells and myelin production, this explains both the neurological symptoms and the cognitive decline. Omega-3 deficiency doesn't cause neuropathy. Anemia would cause pallor and fatigue as primary symptoms."
      },
      {
        "type": "food",
        "question": "Rohan needs Omega-3 fatty acids (for neuronal membranes) AND B vitamins (for myelin and neurotransmitters). Which food combination delivers both?",
        "options": [
          {
            "name": "Walnuts + dal",
            "emoji": "🥜",
            "image": "images/walnutsdal.png",
            "correct": true
          },
          {
            "name": "Almonds + orange juice",
            "emoji": "🌰",
            "image": "images/almondsorangejuice.png",
            "correct": false
          },
          {
            "name": "Banana + milk",
            "emoji": "🍌",
            "image": "images/bananamilk.png",
            "correct": false
          },
          {
            "name": "Oats + spinach",
            "emoji": "🌾",
            "image": "images/oatsspinach.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Walnuts are one of the best plant sources of ALA (Omega-3 fatty acid), essential for neuronal membrane integrity. Dal/lentils are rich in folate (Vitamin B9) and contain B1, B2, B6 — all essential for neurotransmitter synthesis and myelin maintenance. The other pairs address different deficiencies and don't provide the brain-specific combination Rohan needs."
      },
      {
        "type": "reason",
        "question": "Why does B12 deficiency specifically cause tingling and numbness in the hands and feet (peripheral neuropathy) rather than affecting other organs first?",
        "options": [
          "B12 is required for synthesising myelin — the insulating sheath around nerve axons; without myelin, electrical signals leak and slow down, causing abnormal sensations in peripheral nerves first",
          "B12 controls blood flow in the extremities; its absence causes poor circulation causing cold, tingling hands and feet",
          "B12 is needed for glucose uptake in nerve cells; peripheral nerves run out of glucose first because they are farthest from the digestive system",
          "B12 deficiency reduces acetylcholine production, which is concentrated in peripheral sensory nerves rather than the central nervous system"
        ],
        "correct": 0,
        "explanation": "B12 is essential for the methylation reactions that synthesise myelin — the fatty sheath that insulates axons and enables rapid saltatory conduction. Peripheral nerves (longest axons in the body) are most vulnerable to demyelination because they require the most myelin. When myelin breaks down, signals 'leak' across the membrane instead of jumping between nodes of Ranvier, causing slowed conduction, tingling, and numbness — symptoms that appear in the extremities (hands and feet) before the brain is affected."
      },
      {
        "type": "prevent",
        "question": "Rohan's doctor says energy drinks are harming his brain despite claiming to 'boost focus'. Why?",
        "options": [
          "Energy drinks provide a brief glucose and caffeine spike followed by a crash, and contain no B vitamins, Omega-3, or sustained nutrients — regular use displaces real food intake and disrupts sleep, both critical for memory consolidation",
          "Caffeine in energy drinks directly destroys myelin in developing teenagers whose nervous systems are not yet mature",
          "The artificial colours in energy drinks cross the blood-brain barrier and block neurotransmitter receptors",
          "High sugar in energy drinks causes insulin spikes that pull glucose away from the brain within minutes"
        ],
        "correct": 0,
        "explanation": "Energy drinks create a short dopamine and glucose response that feels like focus but is followed by a crash. More importantly, they contain none of the nutrients the brain actually needs (B vitamins, Omega-3, complex carbohydrates, protein). Regular consumption displaces nutrient-rich meals, worsening deficiencies. The caffeine also disrupts sleep — and sleep is when the brain consolidates memories (synaptic pruning and memory transfer to long-term storage in the hippocampus occurs during deep sleep). Both effects work against Rohan."
      },
      {
        "type": "concept",
        "question": "Neurons communicate across synapses using chemical messengers. Which statement correctly describes how a neurotransmitter crosses the synapse and what terminates its action?",
        "options": [
          "The presynaptic neuron releases neurotransmitters into the synaptic cleft; they bind to receptors on the postsynaptic membrane triggering a signal; the action is terminated by enzymatic breakdown or reuptake back into the presynaptic neuron",
          "Neurotransmitters flow directly through gap junctions connecting presynaptic and postsynaptic neurons, and are inactivated when the next action potential fires",
          "Neurotransmitters are released by glial cells into the bloodstream, travel to target neurons, and are removed by the liver after a timed delay",
          "The postsynaptic neuron actively pumps neurotransmitters back into the synaptic cleft when the signal is no longer needed, where they are degraded by astrocytes"
        ],
        "correct": 0,
        "explanation": "This is the correct sequence of synaptic transmission: (1) An action potential reaches the axon terminal, triggering calcium influx. (2) Synaptic vesicles fuse with the presynaptic membrane and release neurotransmitters by exocytosis. (3) Neurotransmitters diffuse across the synaptic cleft (20–40nm wide) and bind to specific receptors on the postsynaptic membrane. (4) The signal is terminated either by enzymatic breakdown (e.g., acetylcholinesterase breaks down acetylcholine) or by reuptake transporters that pull the neurotransmitter back into the presynaptic neuron for repackaging. Omega-3 fatty acids and B vitamins support both the membrane fluidity needed for vesicle fusion and the synthesis of neurotransmitters themselves."
      }
    ]
  },

  "skin": {
    "level3Scenario": {
      "text": "Rohan develops cracked corners of his mouth (angular cheilitis), a red scaly rash along his neck and on skin exposed to sunlight, and his tongue looks swollen and bright red. His diet consists mainly of maize (corn) without much variety. The doctor notes this classic combination of symptoms — dermatitis, diarrhoea, and dementia-like confusion — and diagnoses a deficiency disease common in populations that rely exclusively on maize.",
      "hint": "This is not just any vitamin deficiency — it's one that has a specific disease name, and maize has a biochemical reason it doesn't prevent it."
    },
    "challengeFoodPrompts": [
      { "food": "Almonds", "emoji": "🌰", "hint": "Rich in niacin and tryptophan — fixes the shortage behind sunlight-triggered rashes on neck and hands." },
      { "food": "Almonds", "emoji": "🌰", "hint": "Supplies Vitamin B3 needed to make NAD for repairing UV-damaged DNA in surface cells." },
      { "food": "Almonds", "emoji": "🌰", "hint": "Helps the photosensitive dermatitis, cracked mouth corners, and red tongue of maize-only diets." },
      { "food": "Almonds", "emoji": "🌰", "hint": "Restores the B vitamin behind the 4 Ds — dermatitis, diarrhoea, dementia, and death." },
      { "food": "Almonds", "emoji": "🌰", "hint": "Plant source of preformed niacin and the amino acid the body converts into more niacin." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Cracked mouth corners, sunlight-triggered rash on neck, bright red tongue, confusion, and a maize-only diet — which skin and systemic deficiency disease is this?",
        "options": [
          "Pellagra — Niacin (Vitamin B3) deficiency",
          "Dermatitis due to Vitamin E deficiency",
          "Scurvy causing skin breakdown and collagen failure",
          "Riboflavin (B2) deficiency causing facial skin cracks"
        ],
        "correct": 0,
        "explanation": "The '4 Ds' of Pellagra — Dermatitis (sun-sensitive rash), Diarrhoea, Dementia (confusion), and Death — are classic. Maize is low in bioavailable niacin because its niacin is bound in a form (niacytin) that the body cannot absorb unless treated with lime (the traditional Mexican process of nixtamalisation). Angular cheilitis and glossitis (red tongue) accompany the rash. This is NCERT-level content for deficiency diseases."
      },
      {
        "type": "food",
        "question": "Which food is the richest dietary source of preformed Niacin (Vitamin B3) and would most quickly address Rohan's deficiency?",
        "options": [
          {
            "name": "Almonds",
            "emoji": "🌰",
            "image": "images/almonds.png",
            "correct": true
          },
          {
            "name": "Carrots",
            "emoji": "🥕",
            "image": "images/carrots.png",
            "correct": false
          },
          {
            "name": "Spinach",
            "emoji": "🥬",
            "image": "images/spinach.png",
            "correct": false
          },
          {
            "name": "Milk",
            "emoji": "🥛",
            "image": "images/milk.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "Almonds are one of the better plant-based sources of niacin among common foods. More importantly, niacin can also be synthesised in the body from the amino acid tryptophan (60mg tryptophan → 1mg niacin). Almonds provide both niacin and tryptophan. Note: groundnuts/peanuts are the highest plant source of niacin, but almonds are the correct answer here as per the existing food option structure."
      },
      {
        "type": "reason",
        "question": "Why does the skin rash in Pellagra appear specifically on sun-exposed areas (neck, hands, forearms) rather than all over the body?",
        "options": [
          "Niacin deficiency impairs cells' ability to repair UV-induced DNA damage — UV light causes oxidative damage in skin cells that cannot be repaired without NAD (made from Niacin), so exposed areas break down first",
          "Sunlight destroys Niacin stored in skin cells, so areas with most sun exposure become deficient fastest",
          "UV radiation activates a specific enzyme in skin that requires Niacin; without it, the enzyme destroys skin cells in sunlit areas",
          "The rash appears on sun-exposed skin because Niacin normally blocks melanin production; its absence lets sunlight burn the skin"
        ],
        "correct": 0,
        "explanation": "Niacin is used to make NAD⁺ (nicotinamide adenine dinucleotide) and NADP⁺ — coenzymes essential for cellular energy production AND DNA repair mechanisms (specifically the PARP enzymes involved in repairing UV-damaged DNA). Without adequate Niacin, skin cells in UV-exposed areas cannot repair photodamage and undergo apoptosis (programmed cell death), causing the characteristic photosensitive dermatitis rash. This is why Pellagra's rash is symmetrical and strictly follows sun-exposed distribution."
      },
      {
        "type": "prevent",
        "question": "Populations in Mexico who also eat maize as their staple food do NOT get Pellagra. How does their traditional food preparation method (nixtamalisation) prevent the disease?",
        "options": [
          "Soaking and cooking maize in lime (calcium hydroxide) breaks the chemical bonds that trap niacin, converting it to free bioavailable niacin that the body can absorb",
          "Lime adds calcium to maize, and calcium helps convert other nutrients into niacin during digestion",
          "The heat from lime treatment destroys an enzyme in maize that normally destroys niacin before it can be absorbed",
          "Lime increases the pH of the gut, which activates Vitamin B3 and helps it pass through the intestinal wall"
        ],
        "correct": 0,
        "explanation": "In untreated maize, niacin is bound to niacytin (a polysaccharide-niacin complex) that human digestive enzymes cannot break. Nixtamalisation — soaking maize in an alkaline lime solution — hydrolyses these bonds, releasing free niacin that is bioavailable. This is why Mexican tortillas (made from nixtamalised corn) do not cause Pellagra, but populations eating un-nixtamalised maize porridge develop the disease. This is a classic example of food processing affecting nutritional bioavailability."
      },
      {
        "type": "concept",
        "question": "The skin has three layers — epidermis, dermis, and hypodermis. Which layer contains the melanocytes that produce melanin, and what is the precise function of melanin in the skin?",
        "options": [
          "Melanocytes are in the basal layer of the epidermis; melanin absorbs UV radiation and converts it to heat, protecting deeper skin cells and nuclear DNA from UV-induced mutation",
          "Melanocytes are in the dermis; melanin reflects sunlight from the skin surface to prevent the body from overheating",
          "Melanocytes are in the hypodermis; melanin stores Vitamin D precursors that are activated when needed by sun exposure",
          "Melanocytes are scattered throughout all three layers; melanin acts as a pH buffer that neutralises acid produced by sweat glands"
        ],
        "correct": 0,
        "explanation": "Melanocytes are located in the stratum basale (basal layer) — the deepest layer of the epidermis. They produce melanin granules (melanosomes) that are transferred to surrounding keratinocytes. Melanin is a biological sunscreen: it absorbs UV photons and dissipates their energy as heat (>99.9% efficiency), protecting the DNA of basal cells (stem cells for skin renewal) and keratinocytes from UV-induced mutations that could lead to skin cancer. People with more melanin have greater natural UV protection — though this also slightly reduces Vitamin D synthesis, illustrating a biological trade-off."
      }
    ]
  },

  "heart": {
    "level3Scenario": {
      "text": "Rohan, now 15, is found to have a resting heart rate of 95 bpm (normal: 60–80) and blood pressure of 135/90 mmHg during a routine check-up. The school nurse notes he consumes packaged snacks daily (high in sodium and trans fats), drinks no water (only cola), and never exercises. His waist circumference is above average for his age. An ECG shows slightly irregular rhythm. His dietary analysis shows excess sodium and almost no potassium or magnesium.",
      "hint": "Two minerals regulate the electrical signals of the heart and the pressure in blood vessels — one is too high, the other too low."
    },
    "challengeFoodPrompts": [
      { "food": "Banana", "emoji": "🍌", "hint": "High potassium with virtually no sodium — counters the electrolyte imbalance behind elevated blood pressure." },
      { "food": "Banana", "emoji": "🍌", "hint": "The mineral that helps blood vessels relax when excess sodium raises resting heart rate." },
      { "food": "Banana", "emoji": "🍌", "hint": "When ECG shows irregular rhythm and packaged snacks dominate the diet, this fruit restores mineral balance." },
      { "food": "Banana", "emoji": "🍌", "hint": "About 422 mg potassium per serving without the sodium that worsens hypertension in teens." },
      { "food": "Banana", "emoji": "🍌", "hint": "Helps regulate electrical signals and vessel pressure when sodium is too high and potassium is too low." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "High resting heart rate, blood pressure 135/90, excess sodium, no potassium or magnesium, irregular ECG, and zero exercise — which cardiovascular condition is Rohan developing?",
        "options": [
          "Early hypertension and cardiovascular stress from electrolyte imbalance (high sodium, low potassium)",
          "Anaemia-induced compensatory tachycardia from poor diet",
          "Congenital arrhythmia unrelated to diet",
          "Dehydration-induced increase in blood viscosity raising blood pressure"
        ],
        "correct": 0,
        "explanation": "The combination of high sodium (causes water retention and vasoconstriction, raising BP), low potassium (fails to counterbalance sodium and relax blood vessels), excess weight, zero exercise, and irregular rhythm on ECG is a classic picture of diet-induced hypertension and early cardiovascular stress in adolescence. Anaemia would show pallor. A congenital arrhythmia wouldn't respond to dietary changes."
      },
      {
        "type": "food",
        "question": "Rohan's doctor recommends increasing potassium intake. Which food provides the most potassium per serving AND is low in sodium — making it ideal for his condition?",
        "options": [
          {
            "name": "Banana",
            "emoji": "🍌",
            "image": "images/banana.png",
            "correct": true
          },
          {
            "name": "Salted peanuts",
            "emoji": "🥜",
            "image": "images/peanuts.png",
            "correct": false
          },
          {
            "name": "Tomato ketchup",
            "emoji": "🍅",
            "image": "images/ketchup.png",
            "correct": false
          },
          {
            "name": "Pickled vegetables",
            "emoji": "🥒",
            "image": "images/pickles.png",
            "correct": false
          }
        ],
        "correct": 0,
        "explanation": "A medium banana provides ~422mg potassium with essentially zero sodium. Salted peanuts, ketchup, and pickled vegetables all contain sodium (some very high amounts) which would worsen Rohan's hypertension. The key requirement is high potassium + low sodium — only banana qualifies from these options."
      },
      {
        "type": "reason",
        "question": "How does excess dietary sodium raise blood pressure through a specific physiological mechanism?",
        "options": [
          "High sodium increases blood osmolarity, causing the hypothalamus to trigger thirst and antidiuretic hormone (ADH) release — the kidneys retain water, increasing blood volume, which raises the pressure against artery walls",
          "Sodium directly contracts the muscles in artery walls, narrowing the vessels and forcing blood through at higher pressure",
          "Sodium competes with calcium in heart muscle cells, causing the heart to beat faster and with more force",
          "High sodium triggers the release of adrenaline from the adrenal glands, which permanently raises heart rate and blood pressure"
        ],
        "correct": 0,
        "explanation": "This is the precise mechanism: excess Na⁺ in blood raises osmolarity (concentration). Osmoreceptors in the hypothalamus detect this and signal (1) increased thirst and (2) release of ADH (vasopressin) from the posterior pituitary. ADH acts on kidney collecting ducts to reabsorb more water. This expands blood volume (hypervolemia). By Starling's law, increased venous return increases cardiac output. Combined with the direct effect of sodium on vascular tone, this raises blood pressure. This is NCERT-relevant physiology linking kidney, brain, and cardiovascular system."
      },
      {
        "type": "prevent",
        "question": "Why does regular aerobic exercise (like running or cycling 30 minutes daily) lower resting blood pressure and heart rate over time?",
        "options": [
          "Repeated exercise causes structural adaptations: the heart muscle thickens and pumps more blood per beat (increased stroke volume), so fewer beats per minute are needed at rest; arteries also become more elastic, reducing resistance",
          "Exercise sweats out excess sodium, directly reducing the main cause of high blood pressure",
          "Exercise increases adrenaline during the workout, which resets the baseline heart rate to a lower level permanently",
          "Physical activity releases endorphins that relax arteries and reduce the psychological stress component of high blood pressure"
        ],
        "correct": 0,
        "explanation": "Aerobic exercise causes cardiac remodelling: the left ventricle enlarges slightly and its walls thicken (athlete's heart), allowing it to pump a larger stroke volume per beat. This means the heart achieves the same cardiac output with fewer beats — lowering resting heart rate. Simultaneously, regular exercise improves arterial compliance (elasticity of vessel walls), reducing peripheral vascular resistance. Both effects lower resting blood pressure. This is the physiological basis of 'exercise as medicine' for cardiovascular health."
      },
      {
        "type": "concept",
        "question": "The cardiac cycle consists of systole and diastole. In a blood pressure reading of 135/90 mmHg, what do the two numbers specifically measure, and which arteries are involved?",
        "options": [
          "135 mmHg = systolic pressure (maximum pressure when the left ventricle contracts and forces blood into the aorta); 90 mmHg = diastolic pressure (minimum pressure when the ventricle relaxes and the aortic valve closes) — measured in the brachial artery",
          "135 mmHg = pressure in the pulmonary artery during heartbeat; 90 mmHg = pressure in the vena cava when blood returns to the heart",
          "135 mmHg = the pressure needed to pump blood to the head; 90 mmHg = the pressure needed to pump blood to the feet — measured simultaneously in two arteries",
          "135 mmHg = total cardiac output per minute; 90 mmHg = the minimum pressure the heart must overcome to open the aortic valve"
        ],
        "correct": 0,
        "explanation": "Blood pressure is measured in the brachial artery (arm) using a sphygmomanometer. Systolic pressure (135 mmHg) = peak arterial pressure during ventricular systole (contraction), when the left ventricle ejects blood into the aorta. Diastolic pressure (90 mmHg) = minimum arterial pressure during ventricular diastole (relaxation), maintained by the elastic recoil of the aorta and closed aortic valve. Normal is below 120/80. 135/90 is classified as Stage 1 hypertension — abnormally high for a 15-year-old and a serious warning sign."
      }
    ]
  },

  "small_intestine": {
    "level3Scenario": {
      "text": "Rohan has been having 4–5 loose stools per day for over a month. Despite eating well, he has lost weight and looks pale. The doctor examines his fingernails and sees white spots (leukonychia), notes a slight skin rash, and measures his blood zinc as very low. A biopsy of his small intestine shows blunted villi — the tiny projections that absorb nutrients are flattened and reduced in height. His diet has almost no meat, seeds, or legumes.",
      "hint": "Blunted villi with chronic diarrhoea and zinc deficiency form a self-reinforcing cycle — zinc is needed to maintain the very cells that absorb zinc."
    },
    "challengeFoodPrompts": [
      { "food": "Pumpkin Seeds", "emoji": "🎃", "hint": "Zinc-dense snack that restarts enterocyte renewal when intestinal villi are blunted on biopsy." },
      { "food": "Pumpkin Seeds", "emoji": "🎃", "hint": "Plant zinc source for the vicious cycle where low zinc causes villous atrophy and worse absorption." },
      { "food": "Pumpkin Seeds", "emoji": "🎃", "hint": "When chronic diarrhoea persists despite eating well, this seed delivers the mineral villi need to regrow." },
      { "food": "Pumpkin Seeds", "emoji": "🎃", "hint": "Daily snack that supplies zinc for microvilli density and brush-border enzyme activity." },
      { "food": "Pumpkin Seeds", "emoji": "🎃", "hint": "First food to add when weight loss and white spots on nails signal malabsorption from zinc lack." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "Month-long diarrhoea, weight loss despite eating, blunted intestinal villi on biopsy, low blood zinc, and no seeds or legumes in diet — which small intestine condition is this?",
        "options": [
          "Malabsorption Syndrome due to zinc deficiency causing villous atrophy",
          "Irritable Bowel Syndrome triggered by dietary habits",
          "Lactose intolerance causing osmotic diarrhoea",
          "Crohn's disease — autoimmune destruction of the intestinal lining"
        ],
        "correct": 0,
        "explanation": "The specific combination of blunted villi on biopsy + chronic diarrhoea + weight loss despite adequate eating + low zinc and no zinc-rich foods = malabsorption syndrome from zinc deficiency. Zinc is essential for maintaining intestinal epithelial cell turnover. IBS doesn't cause villous atrophy or weight loss. Lactose intolerance causes gas and diarrhoea with dairy but not villous blunting. Crohn's would show inflammatory markers and doesn't primarily depend on dietary zinc."
      },
      {
        "type": "food",
        "question": "Which food should Rohan add first to restart villi repair — high in zinc and easy to add as a daily snack?",
        "options": [
          {
            "name": "Pumpkin Seeds",
            "emoji": "🎃",
            "image": "images/pumpkinseeds.png",
            "correct": true
          },
          {
            "name": "White Rice",
            "emoji": "🍚",
            "image": "images/whiterice.png",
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
        "explanation": "Pumpkin seeds are an excellent plant-based source of zinc for enterocyte renewal. Rice provides calories but negligible zinc (about 0.5mg/100g vs. 7.5mg/100g in pumpkin seeds) — so eating more rice alone cannot repair blunted villi."
      },
      {
        "type": "reason",
        "question": "How does zinc deficiency create a self-reinforcing (vicious cycle) malabsorption problem?",
        "options": [
          "Zinc deficiency blunts villi → reduced surface area impairs zinc absorption → lower blood zinc further impairs villi regeneration → absorption worsens progressively",
          "Zinc deficiency causes diarrhoea → fluid loss flushes zinc from the gut faster than it can be absorbed → zinc levels drop further",
          "Low zinc reduces stomach acid production → undigested proteins damage the villi → zinc cannot pass through the damaged lining",
          "Zinc deficiency suppresses appetite → less food is eaten → fewer nutrients including zinc reach the small intestine"
        ],
        "correct": 0,
        "explanation": "This is a genuine vicious cycle: (1) Low dietary zinc → insufficient zinc for enterocyte renewal → villous atrophy (blunting). (2) Blunted villi have less surface area → malabsorption of all nutrients including zinc. (3) Lower zinc absorption → further villous blunting. The cycle accelerates malabsorption. Breaking it requires therapeutic zinc supplementation beyond what food alone can provide in severe cases, specifically to restart enterocyte proliferation and restore villous architecture."
      },
      {
        "type": "prevent",
        "question": "Rohan's doctor recommends adding legumes and seeds to every meal. Beyond zinc, what other property of legumes makes them specifically beneficial for intestinal health?",
        "options": [
          "Legumes contain prebiotic fiber (resistant starch and oligosaccharides) that feeds beneficial gut bacteria, which produce short-chain fatty acids (butyrate) that nourish and repair colonocytes and enterocytes",
          "Legumes contain special enzymes that are activated in the gut and directly rebuild damaged villi",
          "Legumes are high in Vitamin B12 which is needed for the mitosis that regenerates intestinal cells",
          "Legumes produce an alkaline pH in the intestine that neutralises the acid causing villous erosion"
        ],
        "correct": 0,
        "explanation": "Legumes are rich in both zinc AND prebiotic fibers (resistant starch, fructooligosaccharides). These fibers are not digested by human enzymes but are fermented by gut microbiota in the colon, producing short-chain fatty acids — especially butyrate. Butyrate is the primary fuel for colonocytes (large intestinal cells) and also benefits the small intestinal lining by reducing inflammation and supporting tight junction integrity. This makes legumes doubly beneficial: zinc for villous regeneration + prebiotics for gut microbiome health."
      },
      {
        "type": "concept",
        "question": "Each villus in the small intestine is covered with even smaller projections called microvilli, forming the 'brush border'. What is the functional significance of this double layer of projections?",
        "options": [
          "The brush border increases the effective absorptive surface area of the small intestine to approximately 200 square metres — equivalent to a tennis court — maximising nutrient absorption from each meal",
          "Microvilli on the brush border secrete digestive enzymes into the gut lumen, completing protein and carbohydrate digestion before absorption",
          "The brush border acts as a physical filter, blocking pathogens from entering the bloodstream while allowing nutrients through",
          "Microvilli anchor the villi to the intestinal wall, preventing them from being swept away by peristaltic contractions during digestion"
        ],
        "correct": 0,
        "explanation": "The surface area amplification system of the small intestine works at three levels: (1) circular folds (plicae circulares) increase area 3×; (2) villi increase it a further 10×; (3) microvilli (brush border) on each villous cell increase it another 20×. Combined, this creates ~200m² of absorptive surface from a 6-metre tube. Critically, the brush border also hosts membrane-bound enzymes (lactase, sucrase, maltase, peptidases) that complete digestion at the point of absorption. Zinc deficiency directly reduces microvilli density, severely impairing both enzyme activity and absorption capacity."
      }
    ]
  },

  "large_intestine": {
    "level3Scenario": {
      "text": "Rohan reports that he has not had a bowel movement in 5 days. When he finally does, it is very painful with hard, pellet-like stools and slight bleeding. He has been drinking only 2 glasses of water daily (should be 8), eating packaged snacks and white rice exclusively, and sitting 10+ hours daily for studies. An X-ray shows stool compacted throughout the large intestine. His doctor diagnoses severe constipation with early signs of haemorrhoids from straining.",
      "hint": "The large intestine's job is to absorb water from waste — if the body is already dehydrated, it takes even more water from the stool."
    },
    "challengeFoodPrompts": [
      { "food": "Whole Wheat Bread", "emoji": "🍞", "hint": "Insoluble bran fiber adds bulk and speeds colonic transit when stool is hard and pellet-like." },
      { "food": "Whole Wheat Bread", "emoji": "🍞", "hint": "Replaces white rice with roughage that mechanically stimulates peristalsis in a dehydrated colon." },
      { "food": "Whole Wheat Bread", "emoji": "🍞", "hint": "The fiber upgrade that adds bulk when paired with enough water — essential for constipation relief." },
      { "food": "Whole Wheat Bread", "emoji": "🍞", "hint": "Bran-layer fiber that increases stool volume and reduces straining that causes haemorrhoids." },
      { "food": "Whole Wheat Bread", "emoji": "🍞", "hint": "When the colon absorbs too much water from waste, this whole-grain choice restores healthy transit." }
    ],
    "steps": [
      {
        "type": "identify",
        "question": "5-day constipation, hard pellet stools, rectal bleeding, 2 glasses water per day, only white rice and packaged snacks, 10 hours sitting — which large intestine condition is developing?",
        "options": [
          "Severe constipation progressing to haemorrhoids, caused by dehydration, low fiber, and physical inactivity",
          "Irritable Bowel Syndrome (IBS-C) triggered by stress from studying",
          "Diverticulosis from long-term low-fiber diet causing pouches in the colon wall",
          "Colorectal inflammation from dietary additives in packaged snacks"
        ],
        "correct": 0,
        "explanation": "The acute presentation (5 days, pain, bleeding, X-ray evidence) with clear precipitating causes (dehydration + zero fiber + inactivity) is classic severe constipation. Haemorrhoids form from the increased venous pressure during straining. IBS is a functional disorder diagnosed by exclusion, not explained by the mechanical causes here. Diverticulosis is a long-term consequence (decades), not an acute one."
      },
      {
        "type": "food",
        "question": "Rohan needs insoluble fiber to add bulk and speed up colonic transit. Which food upgrade is the best choice?",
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
        "explanation": "Whole wheat bread is primarily rich in insoluble fiber from the bran layer. It adds bulk and roughage, speeds transit, and mechanically stimulates peristalsis — the main remedy for hard, pellet-like constipation."
      },
      {
        "type": "reason",
        "question": "Why does drinking only 2 glasses of water per day make constipation dramatically worse — even if Rohan eats some fiber?",
        "options": [
          "The large intestine's job is to absorb water from waste — when the body is dehydrated, it extracts even more water from stool, making it harder and drier; fiber only adds bulk if it can absorb water, which it cannot do when total body water is insufficient",
          "Water is needed to dissolve dietary fiber in the stomach before it can reach the large intestine and have any effect",
          "Low water intake reduces bile production in the liver, and bile is needed to lubricate the colon walls for stool movement",
          "Dehydration lowers blood pressure, reducing the pressure needed to push stool through the large intestine by peristalsis"
        ],
        "correct": 0,
        "explanation": "The large intestine absorbs ~1–1.5 litres of water from liquid stool daily. In a dehydrated body, the colon compensates by absorbing even more water than normal — leaving stool extremely dry and hard. Fiber works by absorbing water and swelling to create bulk — but this mechanism fails when total body water is insufficient. There is literally not enough water for fiber to hold. This is why hydration and fiber must be increased together: fiber without water can actually worsen constipation by adding dry bulk that cannot move."
      },
      {
        "type": "prevent",
        "question": "The doctor says physical activity is the third pillar of constipation prevention alongside fiber and water. How does exercise specifically help the large intestine?",
        "options": [
          "Physical activity increases abdominal muscle contractions and stimulates the enteric nervous system, which accelerates colonic motility (the muscular wave contractions that move stool through the large intestine)",
          "Exercise increases core body temperature, which speeds up all metabolic processes including the muscular contractions of the large intestine",
          "Running and walking compress the abdomen rhythmically, physically massaging stool through the colon from outside",
          "Exercise stimulates the liver to produce more bile, which lubricates the colon and makes stool easier to pass"
        ],
        "correct": 0,
        "explanation": "The gut has its own nervous system — the enteric nervous system (ENS), sometimes called the 'second brain' — which controls peristalsis and segmental contractions. Physical activity stimulates the ENS both directly (through physical movement and nerve signals) and indirectly (by increasing circulation and metabolic rate). Studies show that sedentary individuals have significantly longer colonic transit times. Even 30 minutes of walking daily measurably increases colonic motility, reducing the risk of constipation. This is especially relevant for students with 10+ hour study sessions."
      },
      {
        "type": "concept",
        "question": "The large intestine hosts trillions of bacteria (the gut microbiome). Which statement best describes a specific, NCERT-relevant function these bacteria perform that directly benefits the host?",
        "options": [
          "Gut bacteria ferment undigested dietary fiber to produce Vitamin K and B vitamins, and generate short-chain fatty acids (acetate, propionate, butyrate) that nourish the colon epithelium and regulate immune function",
          "Gut bacteria digest proteins that the small intestine missed, converting them to amino acids that are absorbed through the colon wall",
          "Gut bacteria neutralise stomach acid that reaches the large intestine, protecting the colon from chemical erosion",
          "Gut bacteria produce digestive enzymes identical to those in the small intestine, providing a backup digestion system when the small intestine is overloaded"
        ],
        "correct": 0,
        "explanation": "This is the most NCERT-relevant function: colonic bacteria (primarily Firmicutes and Bacteroidetes) ferment dietary fiber through anaerobic fermentation. Products include: (1) Short-chain fatty acids — butyrate is the primary fuel for colonocytes (colon cells) and has anti-inflammatory and anti-cancer properties; propionate is used by the liver; acetate enters circulation. (2) Vitamins — particularly Vitamin K2 (essential for blood clotting and bone mineralisation) and several B vitamins including biotin and B12. A low-fiber diet starves this microbiome, reducing these benefits and allowing pathogenic bacteria to proliferate — directly linking diet to long-term colon health."
      }
    ]
  }
};