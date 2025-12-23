# nutrition_data.py

"""
This file contains nutrition information for various food items.
The data is stored in a dictionary where the keys are food labels (matching the model's output)
and the values are dictionaries containing nutritional details.
"""

NUTRITION_DB = {
    'apple_pie': {
        'calories': 410, 'protein': 4, 'fat': 19, 'carbs': 58,
        'good_aspects': 'Apples provide fiber and vitamin C.',
        'bad_aspects': 'Very high in sugar and refined carbs (crust); high in saturated fat.'
    },
    'baby_back_ribs': {
        'calories': 550, 'protein': 40, 'fat': 40, 'carbs': 8,
        'good_aspects': 'Excellent source of protein, iron, and vitamin B12.',
        'bad_aspects': 'Very high in saturated fat and sodium, especially from sugary BBQ sauce.'
    },
    'baklava': {
        'calories': 400, 'protein': 5, 'fat': 25, 'carbs': 40,
        'good_aspects': 'Nuts provide some healthy fats, fiber, and protein.',
        'bad_aspects': 'Extremely high in sugar (from syrup) and saturated fat (from butter/ghee).'
    },
    'beef_carpaccio': {
        'calories': 350, 'protein': 25, 'fat': 28, 'carbs': 1,
        'good_aspects': 'High in protein and iron. Minimal carbs.',
        'bad_aspects': 'Can be high in fat from olive oil and cheese; raw meat carries a risk of foodborne illness.'
    },
    'beef_tartare': {
        'calories': 450, 'protein': 25, 'fat': 38, 'carbs': 3,
        'good_aspects': 'High in protein, iron, and B vitamins. Often served with nutritious egg yolk.',
        'bad_aspects': 'Very high in fat; raw meat and egg carry a significant risk of foodborne illness.'
    },
    'beet_salad': {
        'calories': 250, 'protein': 5, 'fat': 18, 'carbs': 18,
        'good_aspects': 'Beets are rich in fiber, folate, and antioxidants. Often includes healthy fats from nuts or oil.',
        'bad_aspects': 'Dressings can add significant sugar, fat, and calories. Added cheese increases saturated fat.'
    },
    'beignets': {
        'calories': 380, 'protein': 5, 'fat': 22, 'carbs': 40,
        'good_aspects': 'Provides a quick source of energy.',
        'bad_aspects': 'Deep-fried, making it very high in unhealthy fats, refined carbs, and sugar.'
    },
    'bibimbap': {
        'calories': 560, 'protein': 25, 'fat': 18, 'carbs': 75,
        'good_aspects': 'Well-balanced with protein, carbs, and a variety of vegetables providing vitamins and fiber.',
        'bad_aspects': 'White rice is a refined carb. Gochujang sauce can be high in sodium and sugar.'
    },
    'bread_pudding': {
        'calories': 420, 'protein': 8, 'fat': 18, 'carbs': 58,
        'good_aspects': 'Source of calcium from milk/cream.',
        'bad_aspects': 'Very high in sugar, refined carbs (bread), and saturated fat.'
    },
    'breakfast_burrito': {
        'calories': 600, 'protein': 28, 'fat': 30, 'carbs': 55,
        'good_aspects': 'High in protein from eggs and beans/meat. Can include vegetables.',
        'bad_aspects': 'Often very high in calories, sodium, and saturated fat, especially with cheese, chorizo, and sour cream.'
    },
    'bruschetta': {
        'calories': 200, 'protein': 5, 'fat': 12, 'carbs': 20,
        'good_aspects': 'Tomatoes provide lycopene and vitamin C. Olive oil is a source of healthy monounsaturated fats.',
        'bad_aspects': 'White bread is a refined carbohydrate. Can be high in sodium.'
    },
    'caesar_salad': {
        'calories': 450, 'protein': 10, 'fat': 40, 'carbs': 15,
        'good_aspects': 'Romaine lettuce provides some vitamins A and K.',
        'bad_aspects': 'Dressing is typically very high in fat, calories, and sodium. Croutons add refined carbs.'
    },
    'cannoli': {
        'calories': 340, 'protein': 6, 'fat': 22, 'carbs': 28,
        'good_aspects': 'Ricotta filling provides some protein and calcium.',
        'bad_aspects': 'Shell is fried (high fat). Filling is very high in sugar and saturated fat.'
    },
    'caprese_salad': {
        'calories': 300, 'protein': 15, 'fat': 25, 'carbs': 4,
        'good_aspects': 'Good source of protein and calcium (mozzarella) and lycopene (tomatoes). Olive oil provides healthy fats.',
        'bad_aspects': 'Can be high in calories and saturated fat depending on the amount of cheese and oil.'
    },
    'carrot_cake': {
        'calories': 650, 'protein': 6, 'fat': 40, 'carbs': 70,
        'good_aspects': 'Carrots provide some Vitamin A and fiber. Nuts add healthy fats.',
        'bad_aspects': 'Extremely high in sugar, fat (from oil and cream cheese frosting), and calories.'
    },
    'ceviche': {
        'calories': 250, 'protein': 20, 'fat': 10, 'carbs': 20,
        'good_aspects': 'Excellent source of lean protein. Citrus provides vitamin C. Often includes healthy vegetables.',
        'bad_aspects': 'High acidity can be harsh on the stomach for some. Risk of parasites if fish is not handled properly.'
    },
    'cheesecake': {
        'calories': 500, 'protein': 8, 'fat': 35, 'carbs': 40,
        'good_aspects': 'Provides calcium from cream cheese.',
        'bad_aspects': 'Very high in saturated fat, sugar, and overall calories.'
    },
    'cheese_plate': {
        'calories': 600, 'protein': 30, 'fat': 45, 'carbs': 15,
        'good_aspects': 'Excellent source of protein and calcium.',
        'bad_aspects': 'Very high in saturated fat, sodium, and calories. Often served with refined-carb crackers.'
    },
    'chicken_curry': {
        'calories': 450, 'protein': 30, 'fat': 28, 'carbs': 20,
        'good_aspects': 'Good source of protein. Spices like turmeric have anti-inflammatory properties.',
        'bad_aspects': 'Often made with coconut milk, which is high in saturated fat. Can be high in sodium.'
    },
    'chicken_quesadilla': {
        'calories': 650, 'protein': 35, 'fat': 40, 'carbs': 38,
        'good_aspects': 'High in protein and calcium.',
        'bad_aspects': 'Very high in calories, saturated fat, and sodium, especially when served with sour cream and guacamole.'
    },
    'chicken_wings': {
        'calories': 500, 'protein': 30, 'fat': 40, 'carbs': 5,
        'good_aspects': 'Good source of protein.',
        'bad_aspects': 'Usually deep-fried and coated in high-sugar, high-sodium sauces. Very high in saturated fat.'
    },
    'chocolate_cake': {
        'calories': 480, 'protein': 5, 'fat': 25, 'carbs': 60,
        'good_aspects': 'Dark chocolate can provide antioxidants.',
        'bad_aspects': 'Very high in sugar, fat, and refined carbohydrates. Offers little nutritional value.'
    },
    'chocolate_mousse': {
        'calories': 350, 'protein': 6, 'fat': 25, 'carbs': 25,
        'good_aspects': 'Provides some antioxidants from cocoa.',
        'bad_aspects': 'Very high in sugar and saturated fat from cream and egg yolks.'
    },
    'churros': {
        'calories': 450, 'protein': 5, 'fat': 25, 'carbs': 50,
        'good_aspects': 'Provides quick energy.',
        'bad_aspects': 'Deep-fried, making it high in unhealthy fats. Coated in sugar, making it high in empty calories.'
    },
    'clam_chowder': {
        'calories': 350, 'protein': 12, 'fat': 22, 'carbs': 28,
        'good_aspects': 'Clams are a source of protein, iron, and B12.',
        'bad_aspects': 'Cream-based chowders are very high in saturated fat and sodium.'
    },
    'club_sandwich': {
        'calories': 700, 'protein': 40, 'fat': 40, 'carbs': 45,
        'good_aspects': 'High in protein from turkey/chicken and bacon.',
        'bad_aspects': 'Very high in sodium (from processed meats) and fat (from bacon and mayo). White bread is a refined carb.'
    },
    'crab_cakes': {
        'calories': 380, 'protein': 20, 'fat': 25, 'carbs': 18,
        'good_aspects': 'Good source of lean protein.',
        'bad_aspects': 'Often contains a lot of filler (bread crumbs) and is pan-fried, increasing fat content. Dipping sauces add calories and fat.'
    },
    'creme_brulee': {
        'calories': 450, 'protein': 7, 'fat': 35, 'carbs': 28,
        'good_aspects': 'Source of calcium from cream.',
        'bad_aspects': 'Extremely high in saturated fat and sugar.'
    },
    'croque_madame': {
        'calories': 750, 'protein': 35, 'fat': 50, 'carbs': 38,
        'good_aspects': 'Very high in protein and calcium.',
        'bad_aspects': 'Extremely high in saturated fat, sodium, and calories. White bread is a refined carb.'
    },
    'cup_cakes': {
        'calories': 350, 'protein': 3, 'fat': 18, 'carbs': 45,
        'good_aspects': 'Quick source of energy.',
        'bad_aspects': 'Very high in sugar, refined flour, and fat (especially from frosting).'
    },
    'deviled_eggs': {
        'calories': 150, 'protein': 12, 'fat': 10, 'carbs': 2,
        'good_aspects': 'Excellent source of protein.',
        'bad_aspects': 'Mayonnaise adds fat and calories. Can be high in sodium.'
    },
    'donuts': {
        'calories': 350, 'protein': 4, 'fat': 20, 'carbs': 40,
        'good_aspects': 'Provides quick energy.',
        'bad_aspects': 'Very high in sugar, refined flour, and unhealthy fats from frying. Minimal nutritional value.'
    },
    'dumplings': {
        'calories': 300, 'protein': 12, 'fat': 14, 'carbs': 30,
        'good_aspects': 'Filling can be a good source of protein and vegetables.',
        'bad_aspects': 'Wrapper is a refined carb. Often high in sodium, especially with dipping sauce. Can be high in fat if pan-fried.'
    },
    'edamame': {
        'calories': 150, 'protein': 12, 'fat': 6, 'carbs': 10,
        'good_aspects': 'Excellent source of plant-based protein, fiber, vitamins, and minerals.',
        'bad_aspects': 'Often served with a lot of salt, increasing sodium intake.'
    },
    'eggs_benedict': {
        'calories': 720, 'protein': 28, 'fat': 50, 'carbs': 35,
        'good_aspects': 'Eggs are a great source of protein.',
        'bad_aspects': 'Hollandaise sauce is extremely high in saturated fat and calories. English muffin is a refined carb.'
    },
    'escargots': {
        'calories': 250, 'protein': 15, 'fat': 20, 'carbs': 3,
        'good_aspects': 'Good source of protein and iron.',
        'bad_aspects': 'Typically prepared in a large amount of garlic butter, making it very high in saturated fat and sodium.'
    },
    'falafel': {
        'calories': 330, 'protein': 12, 'fat': 18, 'carbs': 30,
        'good_aspects': 'Good source of plant-based protein and fiber from chickpeas.',
        'bad_aspects': 'Almost always deep-fried, making it high in fat and calories. Often served with high-sodium sauces.'
    },
    'filet_mignon': {
        'calories': 450, 'protein': 40, 'fat': 30, 'carbs': 0,
        'good_aspects': 'Excellent source of high-quality protein, iron, and vitamin B12.',
        'bad_aspects': 'High in saturated fat. Often served with butter or rich sauces.'
    },
    'fish_and_chips': {
        'calories': 950, 'protein': 30, 'fat': 55, 'carbs': 80,
        'good_aspects': 'Fish provides protein and some omega-3s.',
        'bad_aspects': 'Extremely high in calories, fat (from deep frying), and sodium. Chips are often high in fat and refined carbs.'
    },
    'foie_gras': {
        'calories': 200, 'protein': 5, 'fat': 20, 'carbs': 2,
        'good_aspects': 'Rich in iron and vitamin A.',
        'bad_aspects': 'Extremely high in fat, particularly saturated fat, and cholesterol.'
    },
    'french_fries': {
        'calories': 400, 'protein': 4, 'fat': 20, 'carbs': 50,
        'good_aspects': 'Source of potassium from potatoes.',
        'bad_aspects': 'Deep-fried, making them very high in fat and calories. Usually heavily salted.'
    },
    'french_onion_soup': {
        'calories': 400, 'protein': 15, 'fat': 25, 'carbs': 30,
        'good_aspects': 'Onions provide some antioxidants. Broth can be hydrating.',
        'bad_aspects': 'Extremely high in sodium. Topped with refined bread and high-fat cheese.'
    },
    'french_toast': {
        'calories': 450, 'protein': 15, 'fat': 20, 'carbs': 50,
        'good_aspects': 'Eggs and milk provide protein and calcium.',
        'bad_aspects': 'Usually made with white bread (refined carb) and is very high in sugar from syrup.'
    },
    'fried_calamari': {
        'calories': 400, 'protein': 18, 'fat': 25, 'carbs': 25,
        'good_aspects': 'Good source of protein.',
        'bad_aspects': 'Deep-fried, making it high in fat and calories. Dipping sauces add more fat and sugar.'
    },
    'fried_rice': {
        'calories': 450, 'protein': 15, 'fat': 15, 'carbs': 65,
        'good_aspects': 'Can include protein and vegetables.',
        'bad_aspects': 'High in refined carbs (white rice) and sodium (from soy sauce). Can be greasy/high in fat.'
    },
    'frozen_yogurt': {
        'calories': 220, 'protein': 5, 'fat': 6, 'carbs': 38,
        'good_aspects': 'Lower in fat than ice cream. Can provide calcium.',
        'bad_aspects': 'Can be very high in sugar, especially with toppings.'
    },
    'garlic_bread': {
        'calories': 250, 'protein': 6, 'fat': 14, 'carbs': 25,
        'good_aspects': 'Garlic has potential health benefits.',
        'bad_aspects': 'Made with refined white bread and a large amount of butter, making it high in saturated fat and sodium.'
    },
    'gnocchi': {
        'calories': 400, 'protein': 10, 'fat': 18, 'carbs': 50,
        'good_aspects': 'Potato provides potassium.',
        'bad_aspects': 'Usually made with refined flour. Sauces can be very high in fat and calories.'
    },
    'greek_salad': {
        'calories': 350, 'protein': 8, 'fat': 30, 'carbs': 15,
        'good_aspects': 'Vegetables provide vitamins and fiber. Feta provides calcium. Olives and olive oil provide healthy fats.',
        'bad_aspects': 'Dressing and feta can be very high in sodium and calories.'
    },
    'grilled_cheese_sandwich': {
        'calories': 500, 'protein': 20, 'fat': 30, 'carbs': 35,
        'good_aspects': 'Good source of calcium and protein from cheese.',
        'bad_aspects': 'Very high in saturated fat and sodium. White bread is a refined carb.'
    },
    'grilled_salmon': {
        'calories': 400, 'protein': 40, 'fat': 25, 'carbs': 1,
        'good_aspects': 'Excellent source of protein and omega-3 fatty acids.',
        'bad_aspects': 'Can be high in calories depending on added oils or butter during cooking.'
    },
    'guacamole': {
        'calories': 250, 'protein': 3, 'fat': 22, 'carbs': 12,
        'good_aspects': 'Avocado is an excellent source of healthy monounsaturated fats and fiber.',
        'bad_aspects': 'Often served with salty tortilla chips, which are fried and high in sodium.'
    },
    'gyoza': {
        'calories': 350, 'protein': 15, 'fat': 18, 'carbs': 30,
        'good_aspects': 'Filling provides protein.',
        'bad_aspects': 'Wrapper is a refined carb. High in sodium, especially with dipping sauce. Pan-frying adds fat.'
    },
    'hamburger': {
        'calories': 550, 'protein': 25, 'fat': 30, 'carbs': 40,
        'good_aspects': 'Good source of protein, iron, and vitamin B12.',
        'bad_aspects': 'Often high in saturated fat and sodium. The white bun is a refined carbohydrate.'
    },
    'hot_and_sour_soup': {
        'calories': 150, 'protein': 8, 'fat': 6, 'carbs': 15,
        'good_aspects': 'Low in calories. Can contain vegetables and protein.',
        'bad_aspects': 'Can be extremely high in sodium.'
    },
    'hot_dog': {
        'calories': 350, 'protein': 10, 'fat': 20, 'carbs': 30,
        'good_aspects': 'Source of protein.',
        'bad_aspects': 'Highly processed meat, very high in sodium and nitrates. White bun is a refined carb.'
    },
    'huevos_rancheros': {
        'calories': 550, 'protein': 25, 'fat': 35, 'carbs': 35,
        'good_aspects': 'High in protein (eggs) and fiber (beans, salsa).',
        'bad_aspects': 'Often fried and served with cheese and sour cream, making it high in fat and calories.'
    },
    'hummus': {
        'calories': 200, 'protein': 8, 'fat': 14, 'carbs': 15,
        'good_aspects': 'Good source of plant-based protein, fiber, and healthy fats.',
        'bad_aspects': 'Often served with refined pita bread or oily chips. Can be high in sodium.'
    },
    'ice_cream': {
        'calories': 280, 'protein': 5, 'fat': 15, 'carbs': 30,
        'good_aspects': 'Source of calcium.',
        'bad_aspects': 'Very high in sugar and saturated fat.'
    },
    'lasagna': {
        'calories': 600, 'protein': 30, 'fat': 35, 'carbs': 40,
        'good_aspects': 'High in protein and calcium.',
        'bad_aspects': 'Very high in calories, saturated fat, and sodium.'
    },
    'lobster_bisque': {
        'calories': 400, 'protein': 10, 'fat': 35, 'carbs': 10,
        'good_aspects': 'Lobster provides some protein.',
        'bad_aspects': 'Extremely high in saturated fat and sodium due to cream and butter.'
    },
    'lobster_roll_sandwich': {
        'calories': 550, 'protein': 22, 'fat': 35, 'carbs': 35,
        'good_aspects': 'Lobster is a good source of lean protein.',
        'bad_aspects': 'Usually served with a large amount of mayonnaise or butter, making it very high in fat. The white bun is a refined carb.'
    },
    'macaroni_and_cheese': {
        'calories': 550, 'protein': 20, 'fat': 30, 'carbs': 50,
        'good_aspects': 'High in calcium from cheese and milk.',
        'bad_aspects': 'Very high in saturated fat, sodium, and refined carbs (pasta).'
    },
    'macarons': {
        'calories': 180, 'protein': 2, 'fat': 10, 'carbs': 20,
        'good_aspects': 'Small portion size.',
        'bad_aspects': 'Essentially pure sugar, refined almond flour, and fat. Offers no significant nutritional value.'
    },
    'miso_soup': {
        'calories': 80, 'protein': 5, 'fat': 3, 'carbs': 8,
        'good_aspects': 'Low in calories. Miso is a fermented food, which can be good for gut health.',
        'bad_aspects': 'Extremely high in sodium.'
    },
    'mussels': {
        'calories': 300, 'protein': 25, 'fat': 15, 'carbs': 15,
        'good_aspects': 'Excellent source of lean protein, iron, and vitamin B12.',
        'bad_aspects': 'Broth is often made with wine and butter, adding fat and calories. Can be high in sodium.'
    },
    'nachos': {
        'calories': 800, 'protein': 30, 'fat': 55, 'carbs': 50,
        'good_aspects': 'Can provide protein and fiber from beans and meat.',
        'bad_aspects': 'Extremely high in calories, saturated fat (from cheese, sour cream, meat), and sodium. Chips are fried.'
    },
    'omelette': {
        'calories': 350, 'protein': 20, 'fat': 28, 'carbs': 4,
        'good_aspects': 'Excellent source of protein. Can be a vehicle for nutritious vegetables.',
        'bad_aspects': 'Can be high in saturated fat if a lot of cheese and butter are used.'
    },
    'onion_rings': {
        'calories': 450, 'protein': 5, 'fat': 28, 'carbs': 45,
        'good_aspects': 'Onions have some health benefits.',
        'bad_aspects': 'Deep-fried batter makes them very high in fat and calories. High in sodium.'
    },
    'oysters': {
        'calories': 150, 'protein': 15, 'fat': 5, 'carbs': 8,
        'good_aspects': 'Excellent source of zinc, iron, and protein.',
        'bad_aspects': 'Often served with high-calorie, high-fat sauces. Raw oysters carry a risk of foodborne illness.'
    },
    'pad_thai': {
        'calories': 700, 'protein': 25, 'fat': 30, 'carbs': 85,
        'good_aspects': 'Contains protein and vegetables. Peanuts add healthy fats.',
        'bad_aspects': 'Very high in refined carbs (noodles) and sugar/sodium in the sauce.'
    },
    'paella': {
        'calories': 650, 'protein': 30, 'fat': 25, 'carbs': 75,
        'good_aspects': 'Good source of protein from seafood/meat. Saffron has antioxidants.',
        'bad_aspects': 'High in refined carbs (white rice) and can be very high in sodium.'
    },
    'pancakes': {
        'calories': 500, 'protein': 10, 'fat': 15, 'carbs': 80,
        'good_aspects': 'Milk and eggs provide some protein and calcium.',
        'bad_aspects': 'Made with refined flour and typically drowned in high-sugar syrup.'
    },
    'panna_cotta': {
        'calories': 350, 'protein': 4, 'fat': 28, 'carbs': 20,
        'good_aspects': 'Source of calcium from cream.',
        'bad_aspects': 'Very high in saturated fat and sugar.'
    },
    'peking_duck': {
        'calories': 600, 'protein': 35, 'fat': 45, 'carbs': 10,
        'good_aspects': 'Excellent source of protein.',
        'bad_aspects': 'Skin is extremely high in fat. Often served with sugary hoisin sauce and refined-carb pancakes.'
    },
    'pho': {
        'calories': 500, 'protein': 30, 'fat': 15, 'carbs': 60,
        'good_aspects': 'Broth is hydrating. Good source of lean protein. Includes herbs and vegetables.',
        'bad_aspects': 'Can be very high in sodium. Noodles are refined carbs.'
    },
    'pizza': {
        'calories': 600, 'protein': 25, 'fat': 28, 'carbs': 60,
        'good_aspects': 'Cheese provides calcium and protein. Tomato sauce has lycopene.',
        'bad_aspects': 'High in sodium, saturated fat, and calories. Crust is a refined carbohydrate.'
    },
    'pork_chop': {
        'calories': 450, 'protein': 40, 'fat': 30, 'carbs': 5,
        'good_aspects': 'Excellent source of protein.',
        'bad_aspects': 'Can be high in saturated fat, especially if not trimmed. Preparation method (frying vs. grilling) matters.'
    },
    'poutine': {
        'calories': 850, 'protein': 25, 'fat': 55, 'carbs': 60,
        'good_aspects': 'Cheese curds provide calcium and protein.',
        'bad_aspects': 'Extremely high in calories, saturated fat (from gravy and cheese), and sodium. French fries are fried.'
    },
    'prime_rib': {
        'calories': 700, 'protein': 50, 'fat': 55, 'carbs': 0,
        'good_aspects': 'Excellent source of protein, iron, and B12.',
        'bad_aspects': 'Very high in saturated fat and cholesterol.'
    },
    'pulled_pork_sandwich': {
        'calories': 650, 'protein': 30, 'fat': 35, 'carbs': 50,
        'good_aspects': 'Good source of protein.',
        'bad_aspects': 'Pork is often fatty, and BBQ sauce is very high in sugar and sodium. White bun is a refined carb.'
    },
    'ramen': {
        'calories': 600, 'protein': 20, 'fat': 25, 'carbs': 70,
        'good_aspects': 'Can include protein (egg, meat) and some vegetables.',
        'bad_aspects': 'Broth is extremely high in sodium. Noodles are fried, refined carbs.'
    },
    'ravioli': {
        'calories': 450, 'protein': 18, 'fat': 20, 'carbs': 50,
        'good_aspects': 'Filling can be a source of protein and calcium (cheese) or vitamins (vegetables).',
        'bad_aspects': 'Pasta is a refined carb. Sauces are often high in fat, sugar, and/or sodium.'
    },
    'red_velvet_cake': {
        'calories': 550, 'protein': 5, 'fat': 30, 'carbs': 65,
        'good_aspects': 'Minimal nutritional value.',
        'bad_aspects': 'Extremely high in sugar, fat (from oil and cream cheese frosting), and artificial food coloring.'
    },
    'risotto': {
        'calories': 500, 'protein': 15, 'fat': 20, 'carbs': 65,
        'good_aspects': 'Can include protein and vegetables.',
        'bad_aspects': 'Very high in refined carbs (Arborio rice) and saturated fat/sodium from butter, cheese, and broth.'
    },
    'samosa': {
        'calories': 320, 'protein': 5, 'fat': 18, 'carbs': 35,
        'good_aspects': 'Filling can contain nutritious vegetables and spices.',
        'bad_aspects': 'Deep-fried, making the pastry very high in fat. Potato filling is starchy.'
    },
    'sashimi': {
        'calories': 200, 'protein': 25, 'fat': 8, 'carbs': 0,
        'good_aspects': 'Excellent source of lean protein and omega-3 fatty acids. Very low carb.',
        'bad_aspects': 'Risk of parasites from raw fish. High mercury risk with some fish (e.g., tuna).'
    },
    'scallops': {
        'calories': 250, 'protein': 25, 'fat': 12, 'carbs': 8,
        'good_aspects': 'Excellent source of lean protein and vitamin B12.',
        'bad_aspects': 'Often seared in a large amount of butter, increasing saturated fat.'
    },
    'seaweed_salad': {
        'calories': 120, 'protein': 5, 'fat': 6, 'carbs': 15,
        'good_aspects': 'Excellent source of iodine and other minerals. Low in calories.',
        'bad_aspects': 'Dressing can be high in sugar and sodium.'
    },
    'shrimp_and_grits': {
        'calories': 550, 'protein': 25, 'fat': 30, 'carbs': 45,
        'good_aspects': 'Shrimp is an excellent source of lean protein.',
        'bad_aspects': 'Grits are often cooked with large amounts of butter and cheese, making the dish high in saturated fat and calories.'
    },
    'spaghetti_bolognese': {
        'calories': 600, 'protein': 28, 'fat': 25, 'carbs': 65,
        'good_aspects': 'Sauce contains protein and vegetables (tomatoes, onions).',
        'bad_aspects': 'High in refined carbs (pasta). Can be high in sodium and saturated fat.'
    },
    'spaghetti_carbonara': {
        'calories': 700, 'protein': 25, 'fat': 45, 'carbs': 50,
        'good_aspects': 'Eggs and cheese provide protein.',
        'bad_aspects': 'Extremely high in saturated fat and sodium from pancetta/bacon, cheese, and egg yolks.'
    },
    'spring_rolls': {
        'calories': 250, 'protein': 8, 'fat': 12, 'carbs': 25,
        'good_aspects': 'Can contain fresh vegetables.',
        'bad_aspects': 'Often deep-fried, making them high in fat. Dipping sauces are high in sugar and sodium.'
    },
    'steak': {
        'calories': 600, 'protein': 50, 'fat': 45, 'carbs': 0,
        'good_aspects': 'Excellent source of protein, iron, and vitamin B12.',
        'bad_aspects': 'High in saturated fat, depending on the cut and preparation.'
    },
    'strawberry_shortcake': {
        'calories': 480, 'protein': 4, 'fat': 22, 'carbs': 65,
        'good_aspects': 'Strawberries are a great source of Vitamin C.',
        'bad_aspects': 'Biscuit/cake and whipped cream are very high in refined carbs, sugar, and fat.'
    },
    'sushi': {
        'calories': 350, 'protein': 10, 'fat': 8, 'carbs': 55,
        'good_aspects': 'Fish provides protein and omega-3s. Seaweed contains minerals.',
        'bad_aspects': 'White rice is a refined carb. Rolls with tempura and mayo add significant fat and calories. High sodium from soy sauce.'
    },
    'tacos': {
        'calories': 450, 'protein': 20, 'fat': 25, 'carbs': 35,
        'good_aspects': 'Can be a good source of protein and vegetables.',
        'bad_aspects': 'Fried shells, fatty meats, cheese, and sour cream can make them very high in fat, calories, and sodium.'
    },
    'takoyaki': {
        'calories': 360, 'protein': 12, 'fat': 18, 'carbs': 35,
        'good_aspects': 'Octopus is a source of protein.',
        'bad_aspects': 'Batter is a refined carb. Often covered in high-fat (mayo) and high-sugar/sodium sauces.'
    },
    'tiramisu': {
        'calories': 550, 'protein': 8, 'fat': 40, 'carbs': 40,
        'good_aspects': 'Provides some calcium from mascarpone cheese.',
        'bad_aspects': 'Very high in saturated fat, sugar, and calories.'
    },
    'tuna_tartare': {
        'calories': 300, 'protein': 25, 'fat': 20, 'carbs': 5,
        'good_aspects': 'Excellent source of protein and omega-3s.',
        'bad_aspects': 'Sauces can add a lot of sodium. Raw fish carries risk of foodborne illness. Often served with fried wontons.'
    },
    'waffles': {
        'calories': 450, 'protein': 8, 'fat': 18, 'carbs': 65,
        'good_aspects': 'Can be a vehicle for fruit.',
        'bad_aspects': 'Made from refined flour and typically covered in high-sugar syrup and high-fat butter.'
    }
}

def get_food_info(label: str) -> dict:
    """
    Retrieves nutrition information for a given food label.

    Args:
        label: The food label (e.g., 'apple_pie').

    Returns:
        A dictionary with nutrition information, or an empty dictionary if not found.
    """
    return NUTRITION_DB.get(label, {})

