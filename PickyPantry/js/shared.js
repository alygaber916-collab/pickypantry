/**
 * PickyPantry - Shared Utilities, Layout, Toast & Add-Recipe Modal
 * Works seamlessly BOTH with a PHP/SQLite server AND without PHP
 * (on mobile devices, GitHub Pages, static hosts, or file://) using
 * data/recipes.json + localStorage automatic fallback.
 */

const STORAGE_RECIPES_KEY = "pickypantry_user_recipes";
const STORAGE_MESSAGES_KEY = "pickypantry_messages";
const DEFAULT_RECIPE_IMAGE = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80";

const SEED_RECIPES_FALLBACK = [
    {
        id: 1,
        title: "Authentic Egyptian Koshari",
        category: "Main Course",
        difficulty: "Medium",
        prepTime: "45 mins",
        servings: 4,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
        description: "Egypt's beloved national dish featuring layers of rice, brown lentils, pasta, crispy fried onions, chickpeas, and spicy tomato-vinegar sauce.",
        ingredients: [
            "1 cup brown lentils",
            "1 cup short-grain rice",
            "1 cup elbow macaroni",
            "1 can (15 oz) chickpeas, drained",
            "2 large onions, thinly sliced",
            "1 can (14 oz) crushed tomatoes",
            "4 cloves garlic, minced",
            "2 tbsp white vinegar",
            "1 tsp cumin, 1/2 tsp chili flakes",
            "Salt, pepper, and vegetable oil"
        ],
        instructions: [
            "Fry thinly sliced onions in vegetable oil until deep golden brown and crispy. Drain on paper towels.",
            "Boil brown lentils in salted water for 15 minutes until tender, then drain.",
            "Cook rice using a little of the reserved onion oil, adding lentils halfway through to steam together.",
            "Boil elbow macaroni until al dente and drain.",
            "For the sauce, sauté minced garlic in oil, add cumin, chili flakes, vinegar, and crushed tomatoes. Simmer for 15 minutes.",
            "Assemble layers: rice & lentils, macaroni, chickpeas, spiced tomato sauce, and top generously with crispy onions."
        ],
        isUserAdded: false
    },
    {
        id: 2,
        title: "Creamy Garlic Tuscan Chicken",
        category: "Main Course",
        difficulty: "Easy",
        prepTime: "30 mins",
        servings: 4,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80",
        description: "Golden pan-seared chicken breasts simmered in a rich parmesan cream sauce with sun-dried tomatoes and fresh baby spinach.",
        ingredients: [
            "4 boneless skinless chicken breasts",
            "2 tbsp olive oil",
            "1 cup heavy cream",
            "1/2 cup chicken broth",
            "1/2 cup grated Parmesan cheese",
            "1/2 cup sun-dried tomatoes, chopped",
            "2 cups fresh baby spinach",
            "3 cloves garlic, minced",
            "1 tsp Italian seasoning"
        ],
        instructions: [
            "Season chicken breasts with salt, pepper, and Italian seasoning. Sear in olive oil until golden and cooked through. Set aside.",
            "In the same skillet, sauté minced garlic and sun-dried tomatoes for 1 minute.",
            "Pour in heavy cream and chicken broth, scraping up browned bits from the pan.",
            "Stir in Parmesan cheese until melted and smooth.",
            "Add baby spinach and cook until just wilted.",
            "Return chicken to the skillet, spoon sauce over top, and simmer for 3 minutes before serving."
        ],
        isUserAdded: false
    },
    {
        id: 3,
        title: "Mediterranean Quinoa Bowl",
        category: "Healthy",
        difficulty: "Easy",
        prepTime: "20 mins",
        servings: 2,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
        description: "A refreshing, protein-packed bowl with fluffy quinoa, cucumber, cherry tomatoes, kalamata olives, feta, and lemon-herb dressing.",
        ingredients: [
            "1 cup cooked quinoa",
            "1/2 cup cherry tomatoes, halved",
            "1/2 cucumber, diced",
            "1/4 cup Kalamata olives, sliced",
            "1/4 cup crumbled feta cheese",
            "1/4 red onion, finely diced",
            "2 tbsp extra virgin olive oil",
            "1 tbsp fresh lemon juice",
            "1 tsp dried oregano"
        ],
        instructions: [
            "Cook quinoa according to package directions and let cool slightly.",
            "Whisk together olive oil, lemon juice, dried oregano, salt, and pepper.",
            "Combine quinoa, tomatoes, cucumber, olives, and red onion in a large bowl.",
            "Drizzle with dressing and toss gently.",
            "Top with crumbled feta cheese and serve immediately."
        ],
        isUserAdded: false
    },
    {
        id: 4,
        title: "Classic Margherita Pizza",
        category: "Main Course",
        difficulty: "Medium",
        prepTime: "35 mins",
        servings: 2,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
        description: "Authentic Neapolitan-style pizza with a crisp golden crust, San Marzano tomato sauce, fresh mozzarella, and sweet basil leaves.",
        ingredients: [
            "1 ball fresh pizza dough",
            "1/2 cup crushed San Marzano tomatoes",
            "8 oz fresh mozzarella, sliced",
            "Fresh basil leaves",
            "1 tbsp extra virgin olive oil",
            "1 clove garlic, minced",
            "Pinch of sea salt"
        ],
        instructions: [
            "Preheat oven to its highest setting (475–500°F / 245–260°C) with a baking sheet inside.",
            "Mix crushed tomatoes with minced garlic, olive oil, and a pinch of salt.",
            "Stretch pizza dough into a 12-inch round on parchment paper.",
            "Spread tomato sauce evenly and arrange fresh mozzarella slices on top.",
            "Bake for 10–12 minutes until the crust is blistered and cheese is bubbly.",
            "Garnish with fresh basil leaves and a drizzle of olive oil."
        ],
        isUserAdded: false
    },
    {
        id: 5,
        title: "Spicy Thai Peanut Noodles",
        category: "Quick & Easy",
        difficulty: "Easy",
        prepTime: "15 mins",
        servings: 2,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80",
        description: "Chewy rice noodles tossed in a velvety, sweet-and-spicy peanut sauce with crunchy bell peppers, carrots, and roasted peanuts.",
        ingredients: [
            "6 oz rice noodles",
            "3 tbsp creamy peanut butter",
            "2 tbsp soy sauce",
            "1 tbsp lime juice",
            "1 tbsp honey or maple syrup",
            "1 tsp sriracha (adjust to taste)",
            "1/2 cup shredded carrots",
            "1/2 red bell pepper, sliced",
            "2 tbsp crushed roasted peanuts"
        ],
        instructions: [
            "Cook rice noodles according to package instructions, then drain and rinse under cool water.",
            "Whisk peanut butter, soy sauce, lime juice, honey, sriracha, and 2 tbsp warm water until smooth.",
            "Toss noodles with the peanut sauce, shredded carrots, and sliced bell pepper.",
            "Top with crushed roasted peanuts and serve warm or chilled."
        ],
        isUserAdded: false
    },
    {
        id: 6,
        title: "Berry Overnight Oats",
        category: "Breakfast",
        difficulty: "Easy",
        prepTime: "5 mins",
        servings: 1,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=80",
        description: "No-cook creamy rolled oats soaked overnight with Greek yogurt, chia seeds, honey, and fresh mixed berries.",
        ingredients: [
            "1/2 cup old-fashioned rolled oats",
            "1/2 cup milk of choice",
            "1/4 cup plain Greek yogurt",
            "1 tbsp chia seeds",
            "1 tbsp honey",
            "1/2 tsp vanilla extract",
            "1/2 cup mixed fresh berries"
        ],
        instructions: [
            "In a jar or container, combine oats, milk, Greek yogurt, chia seeds, honey, and vanilla extract.",
            "Stir well until no dry oats remain.",
            "Fold in half of the mixed berries.",
            "Cover and refrigerate overnight (or at least 4 hours).",
            "Top with the remaining fresh berries before enjoying."
        ],
        isUserAdded: false
    },
    {
        id: 7,
        title: "Crispy Honey Garlic Salmon",
        category: "Healthy",
        difficulty: "Medium",
        prepTime: "25 mins",
        servings: 2,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80",
        description: "Pan-seared salmon fillets with crisp skin glazed in a sticky, savory honey-garlic soy reduction.",
        ingredients: [
            "2 salmon fillets (6 oz each)",
            "3 tbsp honey",
            "2 tbsp soy sauce",
            "3 cloves garlic, minced",
            "1 tbsp butter",
            "1 tbsp olive oil",
            "1/2 lemon, juiced",
            "Salt, pepper, and sesame seeds"
        ],
        instructions: [
            "Pat salmon dry and season with salt and pepper.",
            "Heat olive oil in a skillet over medium-high heat. Sear salmon skin-side down for 4–5 minutes until crispy.",
            "Flip salmon and add butter, garlic, honey, soy sauce, and lemon juice.",
            "Baste the salmon with the bubbling glaze for 2–3 minutes until cooked through.",
            "Garnish with sesame seeds and serve immediately."
        ],
        isUserAdded: false
    },
    {
        id: 8,
        title: "Vegetable Stir-Fry with Tofu",
        category: "Quick & Easy",
        difficulty: "Easy",
        prepTime: "20 mins",
        servings: 3,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
        description: "Golden crispy tofu cubes stir-fried with broccoli, snap peas, and carrots in a glossy ginger-soy sauce.",
        ingredients: [
            "14 oz extra-firm tofu, cubed",
            "2 cups broccoli florets",
            "1 cup snap peas",
            "1 carrot, sliced thinly",
            "3 tbsp soy sauce",
            "1 tbsp sesame oil",
            "1 tsp grated fresh ginger",
            "1 tbsp cornstarch mixed with 2 tbsp water"
        ],
        instructions: [
            "Press tofu and cut into cubes. Pan-fry in sesame oil until golden on all sides. Remove from pan.",
            "Stir-fry broccoli, snap peas, and carrots for 4–5 minutes until tender-crisp.",
            "Add grated ginger, soy sauce, and cornstarch slurry to the pan.",
            "Stir until the sauce thickens and becomes glossy.",
            "Return tofu to the pan, toss to coat, and serve over steamed rice."
        ],
        isUserAdded: false
    },
    {
        id: 9,
        title: "Chocolate Lava Cake",
        category: "Dessert",
        difficulty: "Hard",
        prepTime: "25 mins",
        servings: 2,
        rating: 5.0,
        image: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80",
        description: "Decadent individual dark chocolate cakes with lightly baked edges and a warm, gooey molten center.",
        ingredients: [
            "4 oz bittersweet dark chocolate",
            "1/2 cup unsalted butter",
            "1 cup powdered sugar",
            "2 whole eggs + 2 egg yolks",
            "6 tbsp all-purpose flour",
            "1 tsp vanilla extract",
            "Pinch of salt"
        ],
        instructions: [
            "Preheat oven to 425°F (220°C). Grease two ramekins and dust lightly with cocoa powder.",
            "Melt chocolate and butter together in a heatproof bowl over simmering water.",
            "Stir in powdered sugar until smooth.",
            "Whisk in whole eggs, egg yolks, vanilla extract, and salt.",
            "Gently fold in flour until just combined.",
            "Divide batter between ramekins and bake for 12–14 minutes until edges are firm and centers are soft. Let rest 1 minute, invert onto plates, and serve."
        ],
        isUserAdded: false
    },
    {
        id: 10,
        title: "Classic Beef Tacos",
        category: "Main Course",
        difficulty: "Easy",
        prepTime: "20 mins",
        servings: 4,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=800&q=80",
        description: "Seasoned ground beef stuffed into warm taco shells with shredded lettuce, diced tomatoes, cheddar cheese, and lime crema.",
        ingredients: [
            "1 lb ground beef",
            "8 taco shells or small flour tortillas",
            "1 tbsp chili powder",
            "1 tsp cumin",
            "1/2 tsp paprika and garlic powder",
            "1 cup shredded lettuce",
            "1 cup diced tomatoes",
            "1 cup shredded cheddar cheese",
            "1/2 cup sour cream"
        ],
        instructions: [
            "Brown ground beef in a skillet over medium heat; drain excess grease.",
            "Stir in chili powder, cumin, paprika, garlic powder, salt, and 1/4 cup water. Simmer 5 minutes.",
            "Warm taco shells in the oven for 3–4 minutes.",
            "Fill each shell with seasoned beef and top with lettuce, tomatoes, cheddar cheese, and sour cream."
        ],
        isUserAdded: false
    },
    {
        id: 11,
        title: "Egyptian Shakshouka",
        category: "Breakfast",
        difficulty: "Easy",
        prepTime: "25 mins",
        servings: 3,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=800&q=80",
        description: "Poached eggs nestled in a warmly spiced tomato, bell pepper, and garlic sauce topped with fresh herbs and warm flatbread.",
        ingredients: [
            "6 large eggs",
            "1 can (14 oz) crushed tomatoes",
            "1 red bell pepper, diced",
            "1 medium onion, finely chopped",
            "3 cloves garlic, minced",
            "2 tbsp olive oil",
            "1 tsp ground cumin",
            "1 tsp smoked paprika",
            "1/2 tsp chili flakes",
            "Fresh parsley, salt, and black pepper"
        ],
        instructions: [
            "Heat olive oil in a wide skillet over medium heat and sauté chopped onion and bell pepper until soft.",
            "Stir in minced garlic, cumin, paprika, and chili flakes and cook for 1 minute until fragrant.",
            "Pour in crushed tomatoes, season with salt and pepper, and simmer for 10 minutes until slightly thickened.",
            "Make 6 small wells in the sauce and carefully crack one egg into each well.",
            "Cover the skillet and cook on low heat for 6–8 minutes until egg whites are set and yolks remain tender.",
            "Garnish with fresh parsley and serve straight from the pan with warm baladi bread."
        ],
        isUserAdded: false
    },
    {
        id: 12,
        title: "Crispy Chicken Shawarma Wrap",
        category: "Main Course",
        difficulty: "Medium",
        prepTime: "35 mins",
        servings: 4,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80",
        description: "Juicy marinated chicken strips seared until golden and wrapped in toasted flatbread with garlic sauce, pickles, and fresh tomatoes.",
        ingredients: [
            "1.5 lb boneless chicken thighs, thinly sliced",
            "4 large flatbreads or saj wraps",
            "2 tbsp olive oil",
            "2 tbsp plain yogurt",
            "1 tbsp lemon juice",
            "1 tsp cumin, 1 tsp paprika, 1/2 tsp turmeric",
            "1/2 tsp cinnamon and garlic powder",
            "1/2 cup garlic sauce (toum)",
            "Sliced pickled turnips and cucumbers",
            "1 tomato, thinly sliced"
        ],
        instructions: [
            "Toss chicken strips with olive oil, yogurt, lemon juice, cumin, paprika, turmeric, cinnamon, garlic powder, salt, and pepper.",
            "Marinate for at least 15 minutes (or overnight in the fridge for deeper flavor).",
            "Sear marinated chicken in a hot skillet over medium-high heat for 8–10 minutes until browned at the edges and cooked through.",
            "Spread garlic sauce down the center of each flatbread and layer with chicken, pickles, and tomatoes.",
            "Roll tightly and toast the wraps seam-side down in a dry skillet until crisp and golden."
        ],
        isUserAdded: false
    },
    {
        id: 13,
        title: "Classic Ful Medames Bowl",
        category: "Breakfast",
        difficulty: "Easy",
        prepTime: "15 mins",
        servings: 2,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
        description: "Traditional Egyptian breakfast stew of slow-simmered fava beans mashed with olive oil, lemon juice, cumin, and fresh chopped veggies.",
        ingredients: [
            "2 cans (15 oz each) fava beans",
            "3 tbsp extra virgin olive oil",
            "2 tbsp fresh lemon juice",
            "2 cloves garlic, finely minced",
            "1 tsp ground cumin",
            "1 small tomato, diced",
            "1/4 cup fresh parsley, chopped",
            "Salt, pepper, and chili flakes"
        ],
        instructions: [
            "Warm fava beans with a splash of their liquid in a small saucepan over medium heat.",
            "Gently mash half the beans with a fork or potato masher so the texture stays chunky and creamy.",
            "Stir in minced garlic, cumin, lemon juice, salt, and pepper.",
            "Transfer to a shallow serving bowl and drizzle generously with extra virgin olive oil.",
            "Top with diced tomato, fresh parsley, and a pinch of chili flakes before serving with pita bread."
        ],
        isUserAdded: false
    },
    {
        id: 14,
        title: "Grilled Halloumi & Avocado Salad",
        category: "Healthy",
        difficulty: "Easy",
        prepTime: "15 mins",
        servings: 2,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
        description: "Warm golden slices of grilled halloumi cheese paired with creamy avocado, crisp mixed greens, cherry tomatoes, and honey-lemon dressing.",
        ingredients: [
            "8 oz halloumi cheese, sliced 1/2-inch thick",
            "4 cups mixed salad greens",
            "1 ripe avocado, sliced",
            "1 cup cherry tomatoes, halved",
            "1/2 cucumber, thinly sliced",
            "2 tbsp extra virgin olive oil",
            "1 tbsp fresh lemon juice",
            "1 tsp honey",
            "Pinch of salt and black pepper"
        ],
        instructions: [
            "Whisk together olive oil, lemon juice, honey, salt, and pepper in a small bowl.",
            "Heat a non-stick skillet or grill pan over medium-high heat.",
            "Cook halloumi slices for 2 minutes per side until deeply golden with crisp edges.",
            "Arrange mixed greens, cherry tomatoes, cucumber, and sliced avocado in bowls.",
            "Top with warm grilled halloumi, drizzle with dressing, and serve immediately."
        ],
        isUserAdded: false
    },
    {
        id: 15,
        title: "One-Pan Garlic Butter Shrimp Pasta",
        category: "Quick & Easy",
        difficulty: "Easy",
        prepTime: "20 mins",
        servings: 3,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80",
        description: "Succulent garlic-butter shrimp tossed with al dente linguine, bright lemon zest, red chili flakes, and fresh parsley in under 20 minutes.",
        ingredients: [
            "10 oz linguine or spaghetti",
            "1 lb raw shrimp, peeled and deveined",
            "3 tbsp unsalted butter",
            "1 tbsp olive oil",
            "4 cloves garlic, minced",
            "1/2 tsp red chili flakes",
            "1 lemon (zest and juice)",
            "1/4 cup fresh parsley, chopped",
            "1/4 cup grated Parmesan cheese"
        ],
        instructions: [
            "Boil pasta in salted water until al dente, reserving 1/2 cup of pasta cooking water before draining.",
            "In a large skillet, melt butter with olive oil over medium-high heat.",
            "Add shrimp seasoned with salt and pepper and sear for 2 minutes per side until pink; remove temporarily.",
            "Sauté minced garlic and chili flakes for 30 seconds until aromatic.",
            "Toss in cooked pasta, lemon juice, lemon zest, and a splash of reserved pasta water.",
            "Return shrimp to the pan, sprinkle with Parmesan and fresh parsley, and serve hot."
        ],
        isUserAdded: false
    },
    {
        id: 16,
        title: "Egyptian Molokhia with Chicken & Rice",
        category: "Main Course",
        difficulty: "Medium",
        prepTime: "50 mins",
        servings: 4,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80",
        description: "Comforting Egyptian green soup simmered in rich chicken broth and finished with a sizzling garlic-coriander tasha, served beside fluffy rice.",
        ingredients: [
            "14 oz finely chopped molokhia leaves (fresh or frozen)",
            "4 cups seasoned chicken broth",
            "1/2 cup cooked shredded chicken",
            "2 tbsp ghee or unsalted butter",
            "6 cloves garlic, minced",
            "1.5 tsp ground coriander",
            "2 cups cooked white rice",
            "Salt and black pepper"
        ],
        instructions: [
            "Bring chicken broth to a gentle simmer in a medium pot and season to taste.",
            "Stir in finely chopped molokhia leaves and whisk steadily until smooth. Do not let it boil vigorously.",
            "Reduce heat to very low while preparing the garlic tasha.",
            "In a small skillet, melt ghee over medium heat and sauté minced garlic with ground coriander until golden and fragrant.",
            "Pour the sizzling garlic-coriander mixture straight into the molokhia pot and gently swirl to combine.",
            "Serve hot alongside bowls of fluffy white rice and tender chicken."
        ],
        isUserAdded: false
    },
    {
        id: 17,
        title: "Greek Chickpea & Lemon Soup",
        category: "Healthy",
        difficulty: "Medium",
        prepTime: "30 mins",
        servings: 4,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80",
        description: "Velvety, protein-rich chickpea soup simmered with carrots, rosemary, garlic, olive oil, and a bright finish of fresh lemon juice.",
        ingredients: [
            "2 cans (15 oz each) chickpeas, drained",
            "4 cups vegetable broth",
            "1 large onion, chopped",
            "2 carrots, diced",
            "3 cloves garlic, minced",
            "2 tbsp extra virgin olive oil",
            "1 tsp dried rosemary or oregano",
            "3 tbsp fresh lemon juice",
            "Salt and freshly cracked black pepper"
        ],
        instructions: [
            "Heat olive oil in a soup pot over medium heat and sauté onion and carrots for 6 minutes until softened.",
            "Add minced garlic and rosemary and cook for 1 minute.",
            "Stir in chickpeas and vegetable broth, bring to a boil, then simmer uncovered for 18 minutes.",
            "Lightly blend about one-third of the soup with an immersion blender (or mash with a spoon) for a creamy broth.",
            "Remove from heat, stir in fresh lemon juice, adjust seasoning, and serve warm."
        ],
        isUserAdded: false
    },
    {
        id: 18,
        title: "Fluffy Banana Cinnamon Pancakes",
        category: "Breakfast",
        difficulty: "Easy",
        prepTime: "20 mins",
        servings: 3,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=80",
        description: "Light, golden buttermilk-style pancakes naturally sweetened with mashed ripe banana, warm cinnamon, and a drizzle of maple syrup.",
        ingredients: [
            "1.5 cups all-purpose flour",
            "2 ripe bananas, mashed",
            "1 cup milk",
            "1 large egg",
            "2 tbsp melted butter",
            "2 tsp baking powder",
            "1 tsp ground cinnamon",
            "1 tsp vanilla extract",
            "Pinch of salt and maple syrup for serving"
        ],
        instructions: [
            "In a large bowl, whisk together flour, baking powder, cinnamon, and salt.",
            "In another bowl, mix mashed bananas, milk, egg, melted butter, and vanilla extract until smooth.",
            "Pour wet ingredients into dry ingredients and gently fold until just combined (a few small lumps are fine).",
            "Heat a lightly greased skillet over medium heat and ladle 1/4 cup batter per pancake.",
            "Cook until bubbles form on the surface, flip, and cook 1–2 minutes more until golden.",
            "Stack warm pancakes and serve with extra banana slices and maple syrup."
        ],
        isUserAdded: false
    },
    {
        id: 19,
        title: "Creamy Classic Tiramisu",
        category: "Dessert",
        difficulty: "Medium",
        prepTime: "30 mins",
        servings: 6,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
        description: "Layered no-bake Italian dessert featuring espresso-dipped ladyfingers, silky mascarpone cream, and a rich dusting of unsweetened cocoa.",
        ingredients: [
            "16 oz mascarpone cheese, softened",
            "1 cup heavy whipping cream, chilled",
            "1/2 cup granulated sugar",
            "1 tsp vanilla extract",
            "1 cup strong brewed espresso, cooled",
            "24 ladyfinger biscuits (savoiardi)",
            "2 tbsp unsweetened cocoa powder"
        ],
        instructions: [
            "Whip chilled heavy cream with half of the sugar until soft peaks form.",
            "In a separate bowl, beat mascarpone cheese with the remaining sugar and vanilla extract until smooth.",
            "Gently fold the whipped cream into the mascarpone mixture.",
            "Quickly dip each ladyfinger into cooled espresso (about 1 second per side) and arrange a single layer in a dish.",
            "Spread half the mascarpone cream over the biscuits, repeat with a second layer of dipped ladyfingers, and top with the remaining cream.",
            "Dust generously with cocoa powder and chill for at least 4 hours before slicing."
        ],
        isUserAdded: false
    },
    {
        id: 20,
        title: "Pistachio Rose Kunafa",
        category: "Dessert",
        difficulty: "Hard",
        prepTime: "45 mins",
        servings: 6,
        rating: 5.0,
        image: "https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=800&q=80",
        description: "Golden crispy shredded kataifi pastry baked with molten sweet cheese, soaked in rosewater sugar syrup, and crowned with crushed pistachios.",
        ingredients: [
            "1 lb shredded kataifi (kunafa) pastry",
            "1 cup unsalted butter or ghee, melted",
            "12 oz sweet ricotta or mozzarella cheese",
            "1 cup granulated sugar",
            "3/4 cup water",
            "1 tbsp lemon juice",
            "1 tsp rosewater",
            "1/2 cup finely crushed pistachios"
        ],
        instructions: [
            "Simmer sugar, water, and lemon juice for 10 minutes to make the syrup. Stir in rosewater and let cool completely.",
            "Pull apart the shredded kunafa pastry and coat thoroughly with melted butter or ghee.",
            "Press half the buttered pastry firmly into a greased 9-inch round baking pan.",
            "Spread the cheese evenly across the pastry, leaving a small border around the edge.",
            "Cover with the remaining pastry, press down gently, and bake at 375°F (190°C) for 25–30 minutes until deeply golden and crisp.",
            "Invert onto a serving platter, drizzle immediately with cooled rosewater syrup, and scatter generously with crushed pistachios."
        ],
        isUserAdded: false
    }
];

let recipeList = [];
let phpBackendAvailable = false;
let pendingDeleteId = null;

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}

function escapeXML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function isHttpProtocol() {
    return window.location.protocol === "http:" || window.location.protocol === "https:";
}

function readLocalRecipes() {
    try {
        const raw = localStorage.getItem(STORAGE_RECIPES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function writeLocalRecipes(list) {
    try {
        localStorage.setItem(STORAGE_RECIPES_KEY, JSON.stringify(list));
    } catch (e) {
        // Ignore storage quota errors gracefully
    }
}

function sortRecipes(list) {
    return [...list].sort((a, b) => {
        const aUser = a.isUserAdded ? 1 : 0;
        const bUser = b.isUserAdded ? 1 : 0;
        if (aUser !== bUser) return bUser - aUser;
        if (aUser === 1) return b.id - a.id;
        return a.id - b.id;
    });
}

function isPhpAvailable() {
    return phpBackendAvailable;
}

async function api(url, options) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3000) : null;
    try {
        const res = await fetch(url, {
            ...options,
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                ...((options && options.headers) || {})
            },
            signal: controller ? controller.signal : undefined
        });
        const text = await res.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            throw new Error("Non-JSON response from server");
        }
        if (!res.ok) throw new Error(data.error || "Request failed");
        return data;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

async function loadSeedRecipesLocal() {
    if (isHttpProtocol()) {
        try {
            const res = await fetch("data/recipes.json");
            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json) && json.length > 0) {
                    return json.map(r => ({ ...r, isUserAdded: Boolean(r.isUserAdded) }));
                }
            }
        } catch (e) {
            // Fall through to embedded seed data
        }
    }
    return SEED_RECIPES_FALLBACK.map(r => ({ ...r, isUserAdded: false }));
}

async function loadRecipes() {
    if (isHttpProtocol()) {
        try {
            const data = await api("api/recipes.php");
            if (Array.isArray(data)) {
                phpBackendAvailable = true;
                recipeList = data;
                return recipeList;
            }
        } catch (e) {
            phpBackendAvailable = false;
        }
    } else {
        phpBackendAvailable = false;
    }

    const seed = await loadSeedRecipesLocal();
    const userRecipes = readLocalRecipes().map(r => ({ ...r, isUserAdded: true }));
    recipeList = sortRecipes([...userRecipes, ...seed]);
    return recipeList;
}

function getAllRecipes() {
    return recipeList;
}

function recipesToXML(recipes) {
    const lines = ['<?xml version="1.0" encoding="UTF-8"?>', "<recipes>"];
    recipes.forEach(r => {
        lines.push("  <recipe>");
        Object.keys(r).forEach(k => {
            const v = r[k];
            if (Array.isArray(v)) {
                const itemTag = k === "ingredients" ? "ingredient" : "step";
                lines.push(`    <${k}>`);
                v.forEach(item => {
                    lines.push(`      <${itemTag}>${escapeXML(item)}</${itemTag}>`);
                });
                lines.push(`    </${k}>`);
            } else {
                lines.push(`    <${k}>${escapeXML(v)}</${k}>`);
            }
        });
        lines.push("  </recipe>");
    });
    lines.push("</recipes>");
    return lines.join("\n");
}

function saveContactMessageLocally(msg) {
    try {
        const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
        const list = raw ? JSON.parse(raw) : [];
        list.push({ ...msg, created: new Date().toISOString() });
        localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(list));
    } catch (e) {
        // Ignore storage errors gracefully
    }
}

function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

function renderHeader(activePage) {
    const header = document.getElementById("site-header");
    if (!header) return;
    header.innerHTML = `
        <div class="container nav-wrapper">
            <a href="index.html" class="brand">🍲 Picky<span>Pantry</span></a>
            <button type="button" class="nav-toggle" id="nav-toggle-btn" aria-label="Toggle navigation" aria-expanded="false">&#9776;</button>
            <nav aria-label="Main Navigation">
                <ul id="nav-links">
                    <li><a href="index.html" class="${activePage === "home" ? "active" : ""}">Home</a></li>
                    <li><a href="recipe.html" class="${activePage === "recipes" ? "active" : ""}">Browse Recipes</a></li>
                    <li><a href="data_view.html" class="${activePage === "data" ? "active" : ""}">JSON &amp; XML</a></li>
                    <li><a href="about.html" class="${activePage === "about" ? "active" : ""}">About</a></li>
                    <li><a href="contact.html" class="${activePage === "contact" ? "active" : ""}">Contact</a></li>
                    <li><button type="button" class="btn btn-primary" onclick="openAddRecipeModal()">+ Add Recipe</button></li>
                </ul>
            </nav>
        </div>
    `;

    const toggleBtn = document.getElementById("nav-toggle-btn");
    const navLinks = document.getElementById("nav-links");
    if (toggleBtn && navLinks) {
        toggleBtn.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("nav-open");
            toggleBtn.setAttribute("aria-expanded", String(isOpen));
            toggleBtn.innerHTML = isOpen ? "&times;" : "&#9776;";
        });
    }
}

function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.innerHTML = `
        <div class="container">
            <p>&copy; 2026 PickyPantry &mdash; E-JUST University | CNC111 Network and Web Programming Project (Phase II)</p>
        </div>
    `;
}

function injectAddRecipeModal() {
    if (document.getElementById("add-recipe-modal")) return;
    const modal = document.createElement("div");
    modal.id = "add-recipe-modal";
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content">
            <button type="button" class="modal-close" onclick="closeAddRecipeModal()" aria-label="Close modal">&times;</button>
            <h2 style="margin-bottom: 1rem; color: var(--secondary);">Add a New Recipe</h2>
            <form id="add-recipe-form" novalidate="novalidate">
                <div class="form-group">
                    <label for="rec-title">Recipe Title *</label>
                    <input type="text" id="rec-title" placeholder="e.g. Garlic Butter Pasta" />
                    <span class="error-msg" id="err-rec-title">Title must be at least 3 characters (letters, numbers, spaces).</span>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="rec-category">Category *</label>
                        <select id="rec-category">
                            <option value="Main Course">Main Course</option>
                            <option value="Healthy">Healthy</option>
                            <option value="Quick &amp; Easy">Quick &amp; Easy</option>
                            <option value="Breakfast">Breakfast</option>
                            <option value="Dessert">Dessert</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="rec-difficulty">Difficulty *</label>
                        <select id="rec-difficulty">
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="rec-time">Prep Time *</label>
                        <input type="text" id="rec-time" placeholder="e.g. 25 mins" />
                        <span class="error-msg" id="err-rec-time">Enter prep time like "25 mins" or "1 hour".</span>
                    </div>
                    <div class="form-group">
                        <label for="rec-servings">Servings *</label>
                        <input type="number" id="rec-servings" min="1" max="50" value="2" />
                        <span class="error-msg" id="err-rec-servings">Servings must be between 1 and 50.</span>
                    </div>
                </div>
                <div class="form-group">
                    <label for="rec-image">Image URL (optional)</label>
                    <input type="url" id="rec-image" placeholder="https://example.com/photo.jpg" />
                    <span class="error-msg" id="err-rec-image">Please enter a valid http/https image URL.</span>
                </div>
                <div class="form-group">
                    <label for="rec-desc">Short Description *</label>
                    <textarea id="rec-desc" rows="2" placeholder="Describe your dish..."></textarea>
                    <span class="error-msg" id="err-rec-desc">Description must be at least 10 characters.</span>
                </div>
                <div class="form-group">
                    <label for="rec-ingredients">Ingredients (one per line) *</label>
                    <textarea id="rec-ingredients" rows="4" placeholder="2 cups pasta&#10;3 cloves garlic&#10;2 tbsp butter"></textarea>
                    <span class="error-msg" id="err-rec-ingredients">Please list at least 2 ingredients.</span>
                </div>
                <div class="form-group">
                    <label for="rec-instructions">Instructions (one step per line) *</label>
                    <textarea id="rec-instructions" rows="4" placeholder="Boil pasta in salted water.&#10;Melt butter and sauté garlic."></textarea>
                    <span class="error-msg" id="err-rec-instructions">Please provide at least 2 instruction steps.</span>
                </div>
                <div style="display: flex; gap: 0.75rem; justify-content: flex-end; flex-wrap: wrap;">
                    <button type="button" class="btn btn-outline" onclick="closeAddRecipeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Save Recipe</button>
                </div>
            </form>
        </div>
    `;
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeAddRecipeModal();
    });
    document.body.appendChild(modal);

    document.getElementById("add-recipe-form").addEventListener("submit", handleAddRecipeSubmit);
}

function injectConfirmDeleteModal() {
    if (document.getElementById("confirm-delete-modal")) return;
    const modal = document.createElement("div");
    modal.id = "confirm-delete-modal";
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content confirm-modal-content">
            <h2 style="margin-bottom: 0.75rem; color: var(--secondary);">Delete Recipe?</h2>
            <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Are you sure you want to remove this recipe? This action cannot be undone.</p>
            <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
                <button type="button" class="btn btn-outline" id="confirm-delete-cancel">Cancel</button>
                <button type="button" class="btn btn-danger" id="confirm-delete-ok">Delete</button>
            </div>
        </div>
    `;
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeConfirmDeleteModal();
    });
    document.body.appendChild(modal);
    document.getElementById("confirm-delete-cancel").addEventListener("click", closeConfirmDeleteModal);
    document.getElementById("confirm-delete-ok").addEventListener("click", performConfirmedDelete);
}

function openAddRecipeModal() {
    const navLinks = document.getElementById("nav-links");
    if (navLinks) navLinks.classList.remove("nav-open");
    injectAddRecipeModal();
    document.getElementById("add-recipe-modal").classList.add("open");
}

function closeAddRecipeModal() {
    const modal = document.getElementById("add-recipe-modal");
    if (modal) modal.classList.remove("open");
}

function closeConfirmDeleteModal() {
    pendingDeleteId = null;
    const modal = document.getElementById("confirm-delete-modal");
    if (modal) modal.classList.remove("open");
}

function toggleError(id, show) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("show", show);
}

async function handleAddRecipeSubmit(e) {
    e.preventDefault();
    const title = document.getElementById("rec-title").value.trim();
    const category = document.getElementById("rec-category").value;
    const difficulty = document.getElementById("rec-difficulty").value;
    const prepTime = document.getElementById("rec-time").value.trim();
    const servings = parseInt(document.getElementById("rec-servings").value, 10);
    const image = document.getElementById("rec-image").value.trim();
    const desc = document.getElementById("rec-desc").value.trim();
    const ingredientsRaw = document.getElementById("rec-ingredients").value.split("\n").map(s => s.trim()).filter(Boolean);
    const instructionsRaw = document.getElementById("rec-instructions").value.split("\n").map(s => s.trim()).filter(Boolean);

    const titleRegex = /^[a-zA-Z0-9\s,&'\-]{3,80}$/;
    const timeRegex = /^\d+\s*(min|mins|minute|minutes|hr|hrs|hour|hours)$/i;
    const urlRegex = /^https?:\/\/.+/i;

    const titleBad = !titleRegex.test(title);
    const timeBad = !timeRegex.test(prepTime);
    const servingsBad = isNaN(servings) || servings < 1 || servings > 50;
    const urlBad = image !== "" && !urlRegex.test(image);
    const descBad = desc.length < 10;
    const ingBad = ingredientsRaw.length < 2;
    const instBad = instructionsRaw.length < 2;

    toggleError("err-rec-title", titleBad);
    toggleError("err-rec-time", timeBad);
    toggleError("err-rec-servings", servingsBad);
    toggleError("err-rec-image", urlBad);
    toggleError("err-rec-desc", descBad);
    toggleError("err-rec-ingredients", ingBad);
    toggleError("err-rec-instructions", instBad);

    if (titleBad || timeBad || servingsBad || urlBad || descBad || ingBad || instBad) {
        showToast("Please fix the highlighted validation errors.", "error");
        return;
    }

    const payload = {
        title,
        category,
        difficulty,
        prepTime,
        servings,
        image: image || DEFAULT_RECIPE_IMAGE,
        description: desc,
        ingredients: ingredientsRaw,
        instructions: instructionsRaw
    };

    let savedViaPhp = false;
    if (phpBackendAvailable) {
        try {
            await api("api/recipes.php", {
                method: "POST",
                body: JSON.stringify({ ...payload, image })
            });
            savedViaPhp = true;
        } catch (err) {
            // If PHP server returned a validation error, show it; otherwise fall back locally
            if (err && /Invalid|short|least|Servings/i.test(err.message)) {
                showToast(err.message, "error");
                return;
            }
            phpBackendAvailable = false;
        }
    }

    if (!savedViaPhp) {
        const local = readLocalRecipes();
        const maxId = Math.max(
            100,
            ...recipeList.map(r => Number(r.id) || 0),
            ...local.map(r => Number(r.id) || 0)
        );
        local.push({
            id: maxId + 1,
            ...payload,
            rating: 5.0,
            isUserAdded: true
        });
        writeLocalRecipes(local);
    }

    await loadRecipes();

    document.getElementById("add-recipe-form").reset();
    closeAddRecipeModal();
    showToast(`"${title}" added successfully!`);

    if (typeof window.onRecipeAdded === "function") {
        window.onRecipeAdded();
    }
}

function createRecipeCardHTML(recipe) {
    const deleteBtn = recipe.isUserAdded
        ? `<button type="button" class="btn btn-danger" onclick="deleteUserRecipe(${recipe.id})">Delete</button>`
        : "";
    return `
        <article class="recipe-card">
            <img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.title)}" loading="lazy" />
            <div class="recipe-body">
                <div class="recipe-meta">
                    <span class="badge ${recipe.isUserAdded ? "user-badge" : ""}">${recipe.isUserAdded ? "User Added" : escapeHTML(recipe.category)}</span>
                    <span>⏱ ${escapeHTML(recipe.prepTime)} &bull; ${escapeHTML(recipe.difficulty)}</span>
                </div>
                <h3>${escapeHTML(recipe.title)}</h3>
                <p>${escapeHTML(recipe.description)}</p>
                <div class="card-actions">
                    <a href="recipe.html?id=${recipe.id}" class="btn btn-primary" style="flex:1;">View Recipe</a>
                    ${deleteBtn}
                </div>
            </div>
        </article>
    `;
}

function deleteUserRecipe(id) {
    pendingDeleteId = id;
    injectConfirmDeleteModal();
    document.getElementById("confirm-delete-modal").classList.add("open");
}

async function performConfirmedDelete() {
    const id = pendingDeleteId;
    closeConfirmDeleteModal();
    if (id === null) return;

    let deletedViaPhp = false;
    if (phpBackendAvailable) {
        try {
            await api(`api/recipes.php?id=${id}`, { method: "DELETE" });
            deletedViaPhp = true;
        } catch (err) {
            phpBackendAvailable = false;
        }
    }

    if (!deletedViaPhp) {
        const local = readLocalRecipes().filter(r => Number(r.id) !== Number(id));
        writeLocalRecipes(local);
    }

    await loadRecipes();
    showToast("Recipe removed.");
    if (window.onRecipeAdded) window.onRecipeAdded();
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeAddRecipeModal();
        closeConfirmDeleteModal();
        if (typeof closeDetailModal === "function") closeDetailModal();
    }
});
