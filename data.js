// Ingredient database: typical fridge shelf life (days after purchase/opening) and keywords
// used to recognise scanned products (Dutch and English, since products are often Dutch-labelled).
const INGREDIENTS = [
  // Dairy & eggs
  { id: "melk", name: "Milk", cat: "Dairy & eggs", days: 7, emoji: "🥛", syn: ["milk", "melk", "halfvolle", "volle melk", "lait"] },
  { id: "yoghurt", name: "Yoghurt", cat: "Dairy & eggs", days: 10, emoji: "🥣", syn: ["yoghurt", "yogurt", "kwark", "quark", "skyr", "greek"] },
  { id: "kaas", name: "Cheese", cat: "Dairy & eggs", days: 21, emoji: "🧀", syn: ["cheese", "kaas", "gouda", "cheddar", "parmesan", "parmezaan", "parmigiano", "goat cheese", "geitenkaas"] },
  { id: "feta", name: "Feta", cat: "Dairy & eggs", days: 10, emoji: "🧀", syn: ["feta", "witte kaas"] },
  { id: "mozzarella", name: "Mozzarella", cat: "Dairy & eggs", days: 5, emoji: "🧀", syn: ["mozzarella", "burrata"] },
  { id: "boter", name: "Butter", cat: "Dairy & eggs", days: 30, emoji: "🧈", syn: ["butter", "boter", "roomboter"] },
  { id: "room", name: "Cream", cat: "Dairy & eggs", days: 5, emoji: "🥛", syn: ["cream", "room", "kookroom", "slagroom", "creme fraiche", "crème fraîche", "sour cream", "zure room"] },
  { id: "eieren", name: "Eggs", cat: "Dairy & eggs", days: 21, emoji: "🥚", syn: ["egg", "eggs", "ei", "eieren", "scharrel"] },
  // Meat, fish, veggie protein
  { id: "kip", name: "Chicken", cat: "Meat & fish", days: 2, emoji: "🍗", syn: ["chicken", "kip", "kipfilet", "kippendij", "poulet"] },
  { id: "gehakt", name: "Minced meat", cat: "Meat & fish", days: 2, emoji: "🥩", syn: ["mince", "minced", "ground beef", "gehakt", "rundergehakt", "half-om-half"] },
  { id: "zalm", name: "Salmon", cat: "Meat & fish", days: 2, emoji: "🐟", syn: ["salmon", "zalm"] },
  { id: "witvis", name: "White fish", cat: "Meat & fish", days: 2, emoji: "🐟", syn: ["cod", "pollock", "haddock", "kabeljauw", "koolvis", "pangasius", "witvis", "tilapia", "white fish", "vis"] },
  { id: "tonijn", name: "Tuna (tinned)", cat: "Pantry", days: 365, emoji: "🐟", syn: ["tuna", "tonijn"] },
  { id: "tofu", name: "Tofu", cat: "Meat & fish", days: 5, emoji: "🧊", syn: ["tofu", "tempeh"] },
  { id: "spek", name: "Bacon", cat: "Meat & fish", days: 7, emoji: "🥓", syn: ["bacon", "spek", "spekjes", "pancetta", "lardons"] },
  // Vegetables
  { id: "tomaat", name: "Tomatoes", cat: "Vegetables", days: 7, emoji: "🍅", syn: ["tomato", "tomatoes", "tomaat", "tomaten", "cherry tomato", "cherrytomaat", "snoeptomaat"] },
  { id: "komkommer", name: "Cucumber", cat: "Vegetables", days: 7, emoji: "🥒", syn: ["cucumber", "komkommer"] },
  { id: "paprika", name: "Bell pepper", cat: "Vegetables", days: 7, emoji: "🫑", syn: ["bell pepper", "pepper", "peppers", "paprika"] },
  { id: "ui", name: "Onion", cat: "Vegetables", days: 30, emoji: "🧅", syn: ["onion", "onions", "shallot", "red onion", "ui", "uien", "sjalot", "rode ui"] },
  { id: "knoflook", name: "Garlic", cat: "Vegetables", days: 30, emoji: "🧄", syn: ["garlic", "knoflook"] },
  { id: "wortel", name: "Carrots", cat: "Vegetables", days: 14, emoji: "🥕", syn: ["carrot", "carrots", "wortel", "wortels", "winterpeen", "peen"] },
  { id: "broccoli", name: "Broccoli", cat: "Vegetables", days: 5, emoji: "🥦", syn: ["broccoli"] },
  { id: "spinazie", name: "Spinach / kale", cat: "Vegetables", days: 4, emoji: "🥬", syn: ["spinach", "kale", "spinazie", "andijvie", "boerenkool"] },
  { id: "sla", name: "Lettuce", cat: "Vegetables", days: 4, emoji: "🥬", syn: ["lettuce", "salad", "rocket", "arugula", "sla", "rucola", "veldsla", "ijsbergsla", "salade"] },
  { id: "courgette", name: "Courgette", cat: "Vegetables", days: 7, emoji: "🥒", syn: ["courgette", "zucchini"] },
  { id: "champignons", name: "Mushrooms", cat: "Vegetables", days: 4, emoji: "🍄", syn: ["mushroom", "mushrooms", "champignon", "champignons", "paddenstoel", "kastanjechampignon"] },
  { id: "aardappel", name: "Potatoes", cat: "Vegetables", days: 30, emoji: "🥔", syn: ["potato", "potatoes", "aardappel", "aardappels", "aardappelen", "krieltjes"] },
  { id: "zoeteaardappel", name: "Sweet potato", cat: "Vegetables", days: 21, emoji: "🍠", syn: ["sweet potato", "zoete aardappel", "bataat"] },
  { id: "prei", name: "Leek", cat: "Vegetables", days: 10, emoji: "🥬", syn: ["leek", "leeks", "prei"] },
  { id: "bloemkool", name: "Cauliflower", cat: "Vegetables", days: 7, emoji: "🥦", syn: ["cauliflower", "bloemkool"] },
  { id: "avocado", name: "Avocado", cat: "Vegetables", days: 4, emoji: "🥑", syn: ["avocado"] },
  { id: "sperziebonen", name: "Green beans", cat: "Vegetables", days: 5, emoji: "🫛", syn: ["green beans", "sperziebonen", "boontjes", "haricots"] },
  { id: "pompoen", name: "Pumpkin / squash", cat: "Vegetables", days: 30, emoji: "🎃", syn: ["pumpkin", "squash", "butternut", "pompoen", "flespompoen"] },
  { id: "kruiden", name: "Fresh herbs", cat: "Vegetables", days: 5, emoji: "🌿", syn: ["basil", "parsley", "coriander", "cilantro", "chives", "mint", "dill", "herbs", "basilicum", "peterselie", "koriander", "bieslook", "munt", "dille", "kruiden"] },
  { id: "gember", name: "Ginger", cat: "Vegetables", days: 21, emoji: "🫚", syn: ["ginger", "gember"] },
  // Fruit
  { id: "citroen", name: "Lemon / lime", cat: "Fruit", days: 21, emoji: "🍋", syn: ["lemon", "lime", "citroen", "limoen"] },
  { id: "appel", name: "Apples", cat: "Fruit", days: 21, emoji: "🍎", syn: ["apple", "apples", "appel", "appels", "elstar", "jonagold"] },
  { id: "banaan", name: "Bananas", cat: "Fruit", days: 5, emoji: "🍌", syn: ["banana", "bananas", "banaan", "bananen"] },
  { id: "bessen", name: "Berries", cat: "Fruit", days: 4, emoji: "🫐", syn: ["berries", "blueberry", "blueberries", "strawberry", "strawberries", "raspberry", "raspberries", "blauwe bes", "bessen", "aardbei", "aardbeien", "framboos", "frambozen"] },
  // Pantry
  { id: "pasta", name: "Pasta", cat: "Pantry", days: 365, emoji: "🍝", syn: ["pasta", "spaghetti", "penne", "fusilli", "macaroni", "tagliatelle"] },
  { id: "rijst", name: "Rice", cat: "Pantry", days: 365, emoji: "🍚", syn: ["rice", "rijst", "basmati", "zilvervliesrijst", "risotto", "arborio"] },
  { id: "noedels", name: "Noodles", cat: "Pantry", days: 365, emoji: "🍜", syn: ["noodles", "noedels", "mie", "udon", "ramen"] },
  { id: "couscous", name: "Couscous / quinoa", cat: "Pantry", days: 365, emoji: "🌾", syn: ["couscous", "quinoa", "bulgur"] },
  { id: "havermout", name: "Oats", cat: "Pantry", days: 365, emoji: "🌾", syn: ["oats", "oatmeal", "porridge", "havermout", "havervlokken", "muesli"] },
  { id: "brood", name: "Bread / wraps", cat: "Pantry", days: 4, emoji: "🍞", syn: ["bread", "wrap", "wraps", "tortilla", "brood", "volkoren"] },
  { id: "tomatenblik", name: "Tinned tomatoes", cat: "Pantry", days: 365, emoji: "🥫", syn: ["chopped tomatoes", "tinned tomatoes", "canned tomatoes", "passata", "tomato paste", "tomato puree", "tomatenblokjes", "gepelde tomaten", "tomatenpuree", "tomatensaus"] },
  { id: "kikkererwten", name: "Chickpeas", cat: "Pantry", days: 365, emoji: "🫘", syn: ["chickpeas", "chickpea", "kikkererwten"] },
  { id: "bonen", name: "Beans (tinned)", cat: "Pantry", days: 365, emoji: "🫘", syn: ["kidney beans", "black beans", "white beans", "beans", "kidneybonen", "zwarte bonen", "bruine bonen", "witte bonen"] },
  { id: "linzen", name: "Lentils", cat: "Pantry", days: 365, emoji: "🫘", syn: ["lentils", "linzen"] },
  { id: "kokosmelk", name: "Coconut milk", cat: "Pantry", days: 365, emoji: "🥥", syn: ["coconut milk", "coconut", "kokosmelk", "kokos"] },
  { id: "noten", name: "Nuts / seeds", cat: "Pantry", days: 180, emoji: "🥜", syn: ["nuts", "walnuts", "cashew", "almond", "almonds", "peanut", "seeds", "noten", "walnoten", "amandel", "pinda", "zaden", "pitten"] },
  { id: "pesto", name: "Pesto", cat: "Pantry", days: 14, emoji: "🌿", syn: ["pesto"] },
  { id: "currypasta", name: "Curry paste", cat: "Pantry", days: 60, emoji: "🌶️", syn: ["curry paste", "red curry", "green curry", "currypasta", "rode curry", "groene curry"] },
  { id: "sojasaus", name: "Soy sauce", cat: "Pantry", days: 365, emoji: "🍶", syn: ["soy sauce", "soy", "tamari", "sojasaus", "ketjap"] },
  { id: "bouillon", name: "Stock", cat: "Pantry", days: 365, emoji: "🥣", syn: ["stock", "broth", "bouillon", "stock cube", "bouillonblokje"] },
  { id: "mais", name: "Sweetcorn", cat: "Pantry", days: 365, emoji: "🌽", syn: ["sweetcorn", "corn", "mais", "maïs"] },
  { id: "doperwten", name: "Peas", cat: "Pantry", days: 180, emoji: "🫛", syn: ["peas", "garden peas", "doperwten", "erwten"] },
];

// Recipes. `needs` = main ingredients (ids from INGREDIENTS), `optional` = nice if you have them.
const RECIPES = [
  {
    id: "shakshuka", name: "Shakshuka with feta", time: 25, serves: 2, kcal: 420, protein: 24,
    tags: ["vegetarian", "high-protein"],
    needs: ["eieren", "tomatenblik", "ui", "paprika"], optional: ["feta", "knoflook", "kruiden", "brood", "spinazie"],
    steps: [
      "Chop the onion, slice the bell pepper into strips and finely chop the garlic, if using.",
      "Fry the onion and pepper for 5 minutes in a splash of oil in a frying pan with a lid. Add garlic, cumin and paprika powder if you have them.",
      "Add the tinned tomatoes, season with salt and pepper and simmer gently for 10 minutes. Stir in some spinach if you like.",
      "Make 4 wells in the sauce and crack an egg into each one. Cover and cook for 6–8 minutes until the whites are set.",
      "Crumble the feta on top, sprinkle with fresh herbs and serve with (toasted) bread."
    ]
  },
  {
    id: "groenteomelet", name: "Veggie omelette", time: 15, serves: 1, kcal: 380, protein: 26,
    tags: ["vegetarian", "quick", "leftovers"],
    needs: ["eieren"], optional: ["paprika", "champignons", "spinazie", "kaas", "ui", "tomaat", "kruiden", "courgette"],
    steps: [
      "Cut whatever vegetables you have (pepper, mushrooms, onion, courgette, tomato) into small pieces.",
      "Fry the vegetables for 4–5 minutes in a little oil until soft. Add spinach only at the end.",
      "Beat 3 eggs with a pinch of salt, pepper and an optional splash of milk.",
      "Pour the eggs over the vegetables, turn the heat down low and let it set. Sprinkle with grated cheese.",
      "Fold in half and serve. Lovely with a slice of wholegrain bread."
    ]
  },
  {
    id: "kipcurry", name: "Coconut curry with chicken and vegetables", time: 30, serves: 3, kcal: 560, protein: 35,
    tags: ["high-protein"],
    needs: ["kip", "kokosmelk", "rijst"], optional: ["currypasta", "paprika", "broccoli", "sperziebonen", "ui", "knoflook", "gember", "citroen", "kruiden", "spinazie"],
    steps: [
      "Cook the rice according to the packet.",
      "Dice the chicken and cut the vegetables into bite-sized pieces. Chop the onion and finely chop the garlic and ginger.",
      "Fry the onion, garlic and ginger in a wok or deep pan. Add 1–2 tablespoons of curry paste (or curry powder) and fry for 1 minute.",
      "Brown the chicken all over, then add the vegetables and coconut milk. Simmer gently for 10–12 minutes until the chicken is cooked.",
      "Season with lime juice and a splash of soy sauce. Serve with the rice and fresh coriander."
    ]
  },
  {
    id: "linzencurry", name: "Red lentil dal with spinach", time: 30, serves: 3, kcal: 450, protein: 22,
    tags: ["vegan", "high-fibre", "budget"],
    needs: ["linzen", "tomatenblik", "ui"], optional: ["kokosmelk", "spinazie", "knoflook", "gember", "rijst", "citroen", "wortel"],
    steps: [
      "Chop the onion and finely chop the garlic and ginger. Grate a carrot if you have one.",
      "Fry everything for 3 minutes in oil with 2 teaspoons of curry powder or garam masala.",
      "Add 250 g rinsed red lentils, the tinned tomatoes, 500 ml water (or stock) and coconut milk if using.",
      "Simmer gently for 20 minutes until the lentils fall apart. Stir regularly.",
      "Stir in the spinach until wilted and season with salt and lemon juice. Serve with rice or bread."
    ]
  },
  {
    id: "zalmovenschotel", name: "Oven-baked salmon with vegetables", time: 30, serves: 2, kcal: 520, protein: 36,
    tags: ["omega-3", "high-protein"],
    needs: ["zalm"], optional: ["broccoli", "aardappel", "zoeteaardappel", "citroen", "courgette", "paprika", "kruiden", "sperziebonen"],
    steps: [
      "Preheat the oven to 200 °C. Cut the potatoes or sweet potato into wedges.",
      "Spread the wedges on a baking tray with oil, salt and pepper and pre-bake for 10 minutes.",
      "Cut the other vegetables into pieces and add them to the tray together with the salmon. Drizzle with oil and lemon juice.",
      "Bake for another 12–15 minutes until the salmon is just cooked and the vegetables are tender-crisp.",
      "Sprinkle with fresh herbs and serve with a lemon wedge."
    ]
  },
  {
    id: "pastapesto", name: "Pesto pasta with broccoli and tomato", time: 20, serves: 2, kcal: 610, protein: 22,
    tags: ["vegetarian", "quick"],
    needs: ["pasta", "pesto"], optional: ["broccoli", "tomaat", "mozzarella", "kip", "noten", "spinazie", "courgette", "kaas"],
    steps: [
      "Cook the pasta in plenty of salted water. Add the broccoli florets to the same water for the last 4 minutes.",
      "Halve the tomatoes. Toast some nuts (pine nuts) in a dry frying pan if you like.",
      "Drain the pasta and broccoli, keeping a cup of the cooking water.",
      "Mix with the pesto and a splash of cooking water until glossy. Stir in the tomatoes (and spinach).",
      "Serve topped with mozzarella or grated cheese and the nuts."
    ]
  },
  {
    id: "bolognese", name: "Wholewheat bolognese with hidden veg", time: 35, serves: 4, kcal: 590, protein: 32,
    tags: ["high-protein", "kid-friendly"],
    needs: ["pasta", "gehakt", "tomatenblik"], optional: ["ui", "wortel", "courgette", "paprika", "champignons", "knoflook", "kaas"],
    steps: [
      "Chop the onion and garlic. Grate or very finely chop the carrot, courgette and mushrooms.",
      "Brown the mince in a large pan and push it to one side. Then fry the onion, garlic and vegetables for 5 minutes.",
      "Add the tinned tomatoes, a tablespoon of tomato paste and Italian herbs. Simmer gently for 15–20 minutes.",
      "Meanwhile cook the pasta until al dente.",
      "Season the sauce and serve with the pasta and some grated cheese."
    ]
  },
  {
    id: "wokgroenten", name: "Stir-fried noodles with vegetables and tofu", time: 20, serves: 2, kcal: 520, protein: 24,
    tags: ["vegan", "quick"],
    needs: ["noedels", "tofu", "sojasaus"], optional: ["paprika", "broccoli", "wortel", "champignons", "ui", "knoflook", "gember", "noten", "sperziebonen", "kip"],
    steps: [
      "Pat the tofu dry and cut into cubes. Slice the vegetables into strips.",
      "Fry the tofu in a hot wok with oil until golden and crispy. Remove from the pan.",
      "Stir-fry the garlic and ginger for 30 seconds, then the vegetables for 4–5 minutes on high heat.",
      "Meanwhile cook the noodles according to the packet and drain.",
      "Return the noodles and tofu to the wok with 3 tablespoons of soy sauce (and a little honey or chilli sauce). Toss and top with nuts."
    ]
  },
  {
    id: "minestrone", name: "Minestrone (leftover soup)", time: 35, serves: 4, kcal: 330, protein: 14,
    tags: ["vegan", "leftovers", "high-fibre"],
    needs: ["tomatenblik", "ui", "bouillon"], optional: ["wortel", "courgette", "prei", "bonen", "pasta", "sperziebonen", "aardappel", "knoflook", "spinazie", "kaas"],
    steps: [
      "Dice all the vegetables you have left over. The more kinds, the better.",
      "Fry the onion and garlic in oil, add the firm vegetables (carrot, potato) and cook for 5 minutes.",
      "Add the tinned tomatoes, 1 litre of stock and the softer vegetables. Simmer for 15 minutes.",
      "Add drained beans and a handful of small pasta and cook for another 8–10 minutes.",
      "Season, stir in some spinach if you like and serve with a little grated cheese."
    ]
  },
  {
    id: "overnightoats", name: "Overnight oats with fruit", time: 5, serves: 1, kcal: 380, protein: 16,
    tags: ["breakfast", "vegetarian", "quick"],
    needs: ["havermout", "yoghurt"], optional: ["melk", "bessen", "banaan", "appel", "noten"],
    steps: [
      "Mix 50 g oats with 150 g yoghurt and 50 ml milk in a jar or container.",
      "Stir in a teaspoon of honey and some cinnamon if you like.",
      "Leave in the fridge overnight (at least 4 hours).",
      "In the morning, top with fruit that needs using up (banana, berries, grated apple) and nuts."
    ]
  },
  {
    id: "bananenpannenkoek", name: "Banana oat pancakes", time: 15, serves: 2, kcal: 340, protein: 14,
    tags: ["breakfast", "leftovers", "vegetarian"],
    needs: ["banaan", "eieren"], optional: ["havermout", "bessen", "yoghurt", "noten"],
    steps: [
      "Mash 2 (overripe!) bananas with a fork.",
      "Beat in 2 eggs and, if you like, 4 tablespoons of oats and some cinnamon.",
      "Fry small pancakes in a frying pan with a little butter, about 2 minutes per side.",
      "Serve with yoghurt, berries and nuts."
    ]
  },
  {
    id: "buddhabowl", name: "Buddha bowl with chickpeas", time: 30, serves: 2, kcal: 560, protein: 20,
    tags: ["vegan", "high-fibre"],
    needs: ["kikkererwten", "couscous"], optional: ["zoeteaardappel", "avocado", "komkommer", "tomaat", "sla", "spinazie", "wortel", "citroen", "noten", "feta"],
    steps: [
      "Preheat the oven to 200 °C. Dice the sweet potato.",
      "Toss the sweet potato and drained chickpeas with oil, paprika powder and salt and roast for 25 minutes.",
      "Prepare the couscous or quinoa according to the packet.",
      "Slice the raw vegetables (cucumber, tomato, avocado, carrot).",
      "Divide everything between bowls and make a dressing of lemon juice, oil (or yoghurt) and a little honey. Top with nuts."
    ]
  },
  {
    id: "wraps", name: "Wholewheat wraps with chicken and vegetables", time: 20, serves: 2, kcal: 530, protein: 34,
    tags: ["quick", "high-protein"],
    needs: ["brood", "kip"], optional: ["paprika", "sla", "tomaat", "komkommer", "avocado", "mais", "kaas", "yoghurt", "ui", "bonen"],
    steps: [
      "Slice the chicken into strips and season with paprika powder, cumin, salt and pepper.",
      "Fry the chicken with strips of pepper and onion for 6–8 minutes until cooked.",
      "Make a quick sauce of yoghurt with garlic, lemon and salt.",
      "Warm the wraps briefly in a dry pan.",
      "Fill with lettuce, tomato, cucumber, avocado, sweetcorn, the chicken and the sauce. Roll up and enjoy."
    ]
  },
  {
    id: "tonijnsalade", name: "Salad with tuna, egg and beans", time: 15, serves: 2, kcal: 430, protein: 33,
    tags: ["quick", "high-protein"],
    needs: ["tonijn", "sla"], optional: ["eieren", "tomaat", "komkommer", "bonen", "sperziebonen", "ui", "citroen", "aardappel", "brood"],
    steps: [
      "Hard-boil the eggs for 8 minutes and cook the green beans for 5 minutes until tender-crisp. Rinse under cold water.",
      "Slice the tomato, cucumber and red onion.",
      "Mix the lettuce, vegetables, drained beans and tuna in a large bowl.",
      "Make a dressing of oil, lemon juice or vinegar, mustard, salt and pepper.",
      "Top with the halved eggs and serve with bread."
    ]
  },
  {
    id: "bloemkoolcurry", name: "Roasted cauliflower with chickpeas and yoghurt", time: 35, serves: 2, kcal: 470, protein: 21,
    tags: ["vegetarian", "high-fibre"],
    needs: ["bloemkool", "kikkererwten"], optional: ["yoghurt", "ui", "citroen", "kruiden", "spinazie", "couscous", "rijst", "noten"],
    steps: [
      "Preheat the oven to 210 °C. Cut the cauliflower into florets.",
      "Toss the cauliflower, chickpeas and wedges of red onion with oil, curry powder, cumin and salt.",
      "Roast for 25–30 minutes until the cauliflower has golden edges.",
      "Stir lemon juice, salt and a little garlic into the yoghurt.",
      "Serve with couscous or rice, the yoghurt sauce and fresh herbs."
    ]
  },
  {
    id: "risotto", name: "Mushroom risotto with spinach", time: 35, serves: 3, kcal: 510, protein: 15,
    tags: ["vegetarian"],
    needs: ["rijst", "champignons", "bouillon"], optional: ["ui", "knoflook", "spinazie", "kaas", "boter", "prei"],
    steps: [
      "Chop the onion and garlic and slice the mushrooms.",
      "Brown the mushrooms in a dry pan and set aside. Fry the onion and garlic in butter or oil.",
      "Add 250 g (risotto) rice and fry for 1 minute until translucent.",
      "Add a ladle of hot stock at a time (about 900 ml in total) and stir until absorbed. Repeat for about 18 minutes.",
      "Stir in the mushrooms, spinach, a knob of butter and grated cheese. Let it rest for 2 minutes."
    ]
  },
  {
    id: "stamppot", name: "Dutch stamppot with spinach or kale", time: 30, serves: 3, kcal: 480, protein: 18,
    tags: ["Dutch classic"],
    needs: ["aardappel", "spinazie"], optional: ["melk", "boter", "spek", "ui", "kaas"],
    steps: [
      "Peel the potatoes, cut into chunks and boil for 20 minutes until tender.",
      "Meanwhile fry the bacon (or onion for a veggie version) until crispy.",
      "Drain the potatoes and mash with a splash of warm milk and a knob of butter.",
      "Stir in the raw, finely chopped spinach or kale; the heat will wilt it.",
      "Mix in the bacon and season with salt, pepper and some mustard if you like."
    ]
  },
  {
    id: "frittata", name: "Oven frittata with leftover vegetables", time: 30, serves: 3, kcal: 390, protein: 25,
    tags: ["vegetarian", "leftovers"],
    needs: ["eieren", "aardappel"], optional: ["ui", "paprika", "courgette", "spinazie", "kaas", "feta", "spek", "broccoli", "tomaat"],
    steps: [
      "Preheat the oven to 190 °C. Pre-cook the potato slices by boiling or frying (leftovers are perfect).",
      "Fry the onion and other vegetables for 5 minutes in an ovenproof pan.",
      "Beat 6 eggs with a splash of milk, salt, pepper and grated cheese.",
      "Pour the egg mixture over the vegetables and potato and crumble feta on top.",
      "Bake for 15–18 minutes until the frittata is set and golden."
    ]
  },
  {
    id: "chili", name: "Chili sin carne", time: 35, serves: 4, kcal: 470, protein: 21,
    tags: ["vegan", "high-fibre"],
    needs: ["bonen", "tomatenblik", "ui"], optional: ["paprika", "mais", "rijst", "knoflook", "wortel", "avocado", "yoghurt", "gehakt", "zoeteaardappel"],
    steps: [
      "Chop the onion and garlic and dice the pepper (and sweet potato, if using).",
      "Fry the onion and garlic with chilli powder, cumin and paprika powder.",
      "Add the pepper, tinned tomatoes, drained beans and sweetcorn and simmer for 20 minutes.",
      "Meanwhile cook the rice.",
      "Serve with rice, avocado and a spoonful of yoghurt."
    ]
  },
  {
    id: "pompoensoep", name: "Pumpkin soup with ginger", time: 35, serves: 4, kcal: 250, protein: 6,
    tags: ["vegan", "leftovers"],
    needs: ["pompoen", "ui", "bouillon"], optional: ["wortel", "zoeteaardappel", "gember", "kokosmelk", "knoflook", "noten", "brood"],
    steps: [
      "Cut the pumpkin (butternut skin can stay on), onion and any carrots into chunks.",
      "Fry the onion, garlic and ginger in oil.",
      "Add the pumpkin and 1 litre of stock and simmer for 20 minutes until everything is soft.",
      "Blend with a hand blender and stir in a splash of coconut milk.",
      "Serve with toasted seeds or nuts and bread."
    ]
  },
  {
    id: "visparcel", name: "Oven-baked white fish with leek and tomato", time: 25, serves: 2, kcal: 390, protein: 34,
    tags: ["high-protein", "light"],
    needs: ["witvis", "prei"], optional: ["tomaat", "citroen", "aardappel", "kruiden", "room", "rijst", "courgette"],
    steps: [
      "Preheat the oven to 200 °C. Slice the leek into rings and the tomato into wedges.",
      "Soften the leek in oil for 4 minutes and place it in an oven dish.",
      "Lay the fish on top, add the tomato, and drizzle with lemon juice, oil, salt and pepper (and an optional splash of cream).",
      "Bake for 15 minutes until the fish flakes easily.",
      "Serve with new potatoes or rice and fresh herbs."
    ]
  },
  {
    id: "gebakkenrijst", name: "Fried rice with egg and vegetables", time: 20, serves: 2, kcal: 520, protein: 20,
    tags: ["leftovers", "quick"],
    needs: ["rijst", "eieren"], optional: ["prei", "wortel", "doperwten", "paprika", "kip", "sojasaus", "ui", "knoflook", "spinazie"],
    steps: [
      "Preferably use yesterday's rice; it fries best.",
      "Finely chop the leek, carrot and onion and stir-fry with garlic in a hot wok for 4 minutes.",
      "Add any (leftover) chicken and the peas and fry for 2 more minutes.",
      "Add the rice and fry on high heat until hot and slightly crispy. Push to one side, scramble 2 beaten eggs in the space and mix through.",
      "Season with soy sauce and chilli sauce."
    ]
  },
  {
    id: "smoothie", name: "Green smoothie", time: 5, serves: 1, kcal: 280, protein: 10,
    tags: ["breakfast", "leftovers", "quick"],
    needs: ["banaan", "spinazie"], optional: ["yoghurt", "melk", "bessen", "appel", "havermout", "gember", "avocado"],
    steps: [
      "Put a banana, a big handful of spinach and 200 ml milk or yoghurt in the blender.",
      "Add any fruit that needs using up, a spoonful of oats or a piece of ginger.",
      "Blend for 1 minute until smooth. Too thick? Add a little water."
    ]
  },
  {
    id: "caprese", name: "Caprese salad with wholegrain bread", time: 10, serves: 2, kcal: 420, protein: 19,
    tags: ["vegetarian", "quick"],
    needs: ["mozzarella", "tomaat"], optional: ["kruiden", "sla", "avocado", "brood", "pesto"],
    steps: [
      "Slice the tomato and mozzarella and arrange them alternately on a plate.",
      "Add basil leaves or a few spoonfuls of pesto, plus slices of avocado if you like.",
      "Drizzle with olive oil and balsamic vinegar and season with salt and pepper.",
      "Serve with (toasted) wholegrain bread."
    ]
  },
  {
    id: "gevuldepaprika", name: "Stuffed peppers with couscous and feta", time: 35, serves: 2, kcal: 480, protein: 19,
    tags: ["vegetarian"],
    needs: ["paprika", "couscous"], optional: ["feta", "tomaat", "ui", "kikkererwten", "gehakt", "courgette", "kruiden", "spinazie"],
    steps: [
      "Preheat the oven to 200 °C. Halve the peppers and remove the seeds.",
      "Prepare the couscous with hot stock (leave to soak for 5 minutes).",
      "Mix the couscous with chopped onion, diced tomato, chickpeas, herbs and crumbled feta.",
      "Fill the pepper halves and place them in an oven dish with a drizzle of oil.",
      "Bake for 20–25 minutes until the peppers are soft."
    ]
  },
  {
    id: "appelcrumble", name: "Apple oat crumble (fruit that needs using up)", time: 35, serves: 4, kcal: 310, protein: 6,
    tags: ["dessert", "leftovers"],
    needs: ["appel", "havermout", "boter"], optional: ["bessen", "banaan", "noten", "yoghurt"],
    steps: [
      "Preheat the oven to 190 °C. Dice the apples (and any other fruit that needs using up) and place in an oven dish with cinnamon.",
      "Rub together 75 g oats, 50 g flour, 50 g cold butter and 2 tablespoons of (brown) sugar into crumbs. Chopped nuts can go in too.",
      "Scatter the crumble over the fruit.",
      "Bake for 25 minutes until golden and the fruit is bubbling.",
      "Serve warm with a spoonful of yoghurt."
    ]
  },
];
