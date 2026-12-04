package seeder

import "github.com/kaszta1274/macrorecipe/internal/database"

const (
	TestUser1Email    = "alice@example.com"
	TestUser1Username = "alice"
	TestUser2Email    = "bob@example.com"
	TestUser2Username = "bob"
	TestUserPassword  = "password123"
)

type seedUser struct {
	email    string
	username string
	password string
}

type seedRecipeIngredient struct {
	ingredientName string
	amount         float32
}

type seedRecipe struct {
	ownerIndex   int
	name         string
	description  string
	instructions string
	portions     int16
	ingredients  []seedRecipeIngredient
}

type seedLike struct {
	userIndex   int
	recipeIndex int
}

type seedComment struct {
	userIndex   int
	recipeIndex int
	body        string
}

type seedFollow struct {
	followerIndex  int
	followingIndex int
}

// Per-100g macros for starter ingredients seeded in prod and dev modes.
var starterIngredients = []database.CreateIngredientParams{
	{Name: "Chicken Breast", Protein: 31.0, Fat: 3.6, Carbohydrates: 0.0},
	{Name: "White Rice", Protein: 7.1, Fat: 0.7, Carbohydrates: 80.0},
	{Name: "Rolled Oats", Protein: 13.2, Fat: 6.5, Carbohydrates: 67.7},
	{Name: "Whole Eggs", Protein: 12.6, Fat: 9.5, Carbohydrates: 0.7},
	{Name: "Olive Oil", Protein: 0.0, Fat: 100.0, Carbohydrates: 0.0},
	{Name: "Greek Yogurt", Protein: 10.0, Fat: 0.4, Carbohydrates: 3.6},
	{Name: "Broccoli", Protein: 2.8, Fat: 0.4, Carbohydrates: 6.6},
	{Name: "Salmon Fillet", Protein: 20.4, Fat: 13.4, Carbohydrates: 0.0},
	{Name: "Sweet Potato", Protein: 1.6, Fat: 0.1, Carbohydrates: 20.1},
	{Name: "Whey Protein", Protein: 80.0, Fat: 5.0, Carbohydrates: 6.0},
	{Name: "Banana", Protein: 1.1, Fat: 0.3, Carbohydrates: 22.8},
	{Name: "Peanut Butter", Protein: 25.0, Fat: 50.0, Carbohydrates: 20.0},
}

var testUsers = []seedUser{
	{email: TestUser1Email, username: TestUser1Username, password: TestUserPassword},
	{email: TestUser2Email, username: TestUser2Username, password: TestUserPassword},
}

var testRecipes = []seedRecipe{
	{
		ownerIndex:   0,
		name:         "Chicken and Rice Bowl",
		description:  "Simple high-protein chicken, rice, and steamed broccoli bowl.",
		instructions: "Cook rice, pan-sear chicken in olive oil, steam broccoli, and combine.",
		portions:     2,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Chicken Breast", amount: 200},
			{ingredientName: "White Rice", amount: 100},
			{ingredientName: "Broccoli", amount: 150},
			{ingredientName: "Olive Oil", amount: 10},
		},
	},
	{
		ownerIndex:   0,
		name:         "Protein Oatmeal",
		description:  "Quick breakfast oats mixed with whey protein, banana, and peanut butter.",
		instructions: "Simmer oats in water, stir in whey protein off heat, top with sliced banana and peanut butter.",
		portions:     1,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Rolled Oats", amount: 80},
			{ingredientName: "Whey Protein", amount: 30},
			{ingredientName: "Banana", amount: 100},
			{ingredientName: "Peanut Butter", amount: 15},
		},
	},
	{
		ownerIndex:   1,
		name:         "Baked Salmon with Sweet Potato",
		description:  "Oven-roasted salmon fillet served with crispy sweet potato wedges.",
		instructions: "Toss sweet potato wedges in olive oil, roast at 200C for 25 minutes, bake salmon for last 12 minutes.",
		portions:     1,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Salmon Fillet", amount: 180},
			{ingredientName: "Sweet Potato", amount: 250},
			{ingredientName: "Olive Oil", amount: 10},
		},
	},
}

var testLikes = []seedLike{
	{userIndex: 0, recipeIndex: 2}, // alice likes bob's Baked Salmon with Sweet Potato
	{userIndex: 1, recipeIndex: 0}, // bob likes alice's Chicken and Rice Bowl
}

var testComments = []seedComment{
	{userIndex: 0, recipeIndex: 0, body: "Great for weekly meal prep."},
	{userIndex: 1, recipeIndex: 0, body: "Tried this with brown rice and it turned out awesome!"},
	{userIndex: 0, recipeIndex: 2, body: "Crispy sweet potatoes make this recipe."},
}

var testFollows = []seedFollow{
	{followerIndex: 0, followingIndex: 1}, // alice follows bob
}

// Extra per-100g macros seeded only by SeedDevData (-mode=dev).
var devExtraIngredients = []database.CreateIngredientParams{
	{Name: "Turkey Breast", Protein: 29.0, Fat: 1.5, Carbohydrates: 0.0},
	{Name: "Lean Ground Beef", Protein: 26.0, Fat: 10.0, Carbohydrates: 0.0},
	{Name: "Firm Tofu", Protein: 15.8, Fat: 8.7, Carbohydrates: 1.9},
	{Name: "Cottage Cheese", Protein: 11.1, Fat: 4.3, Carbohydrates: 3.4},
	{Name: "Brown Rice", Protein: 7.5, Fat: 2.7, Carbohydrates: 76.2},
	{Name: "Quinoa", Protein: 14.1, Fat: 6.1, Carbohydrates: 64.2},
	{Name: "Whole Wheat Pasta", Protein: 13.0, Fat: 2.5, Carbohydrates: 71.0},
	{Name: "Avocado", Protein: 2.0, Fat: 14.7, Carbohydrates: 8.5},
	{Name: "Spinach", Protein: 2.9, Fat: 0.4, Carbohydrates: 3.6},
	{Name: "Tomatoes", Protein: 0.9, Fat: 0.2, Carbohydrates: 3.9},
	{Name: "Bell Pepper", Protein: 1.0, Fat: 0.3, Carbohydrates: 6.0},
	{Name: "Blueberries", Protein: 0.7, Fat: 0.3, Carbohydrates: 14.5},
	{Name: "Almonds", Protein: 21.2, Fat: 49.9, Carbohydrates: 21.6},
	{Name: "Honey", Protein: 0.3, Fat: 0.0, Carbohydrates: 82.4},
}

// Appended after testUsers (indices 2..5).
var devExtraUsers = []seedUser{
	{email: "charlie@example.com", username: "charlie", password: TestUserPassword},
	{email: "diana@example.com", username: "diana", password: TestUserPassword},
	{email: "evan@example.com", username: "evan", password: TestUserPassword},
	{email: "fiona@example.com", username: "fiona", password: TestUserPassword},
}

// Appended after testRecipes (indices 3..15) so Explore (limit=12) spans multiple pages.
var devExtraRecipes = []seedRecipe{
	{
		ownerIndex:   2,
		name:         "Turkey Quinoa Power Bowl",
		description:  "Lean grilled turkey breast over fluffy quinoa with roasted bell pepper and spinach.",
		instructions: "Simmer quinoa until tender. Pan-sear diced turkey with olive oil, wilt spinach and bell pepper, and assemble.",
		portions:     2,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Turkey Breast", amount: 250},
			{ingredientName: "Quinoa", amount: 120},
			{ingredientName: "Bell Pepper", amount: 120},
			{ingredientName: "Spinach", amount: 60},
			{ingredientName: "Olive Oil", amount: 10},
		},
	},
	{
		ownerIndex:   2,
		name:         "Beef and Brown Rice Skillet",
		description:  "One-pan lean ground beef cooked with tomatoes, bell pepper, and brown rice.",
		instructions: "Brown the ground beef in a skillet, add chopped tomatoes and bell pepper, simmer 10 minutes, and serve over cooked brown rice.",
		portions:     3,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Lean Ground Beef", amount: 350},
			{ingredientName: "Brown Rice", amount: 180},
			{ingredientName: "Tomatoes", amount: 200},
			{ingredientName: "Bell Pepper", amount: 100},
		},
	},
	{
		ownerIndex:   3,
		name:         "Crispy Tofu Veggie Stir Fry",
		description:  "Plant-based stir fry with pan-crisped tofu, broccoli, bell pepper, and white rice.",
		instructions: "Press and cube tofu, pan-fry in olive oil until golden, toss in broccoli and bell pepper, and serve with steamed white rice.",
		portions:     2,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Firm Tofu", amount: 300},
			{ingredientName: "White Rice", amount: 140},
			{ingredientName: "Broccoli", amount: 180},
			{ingredientName: "Bell Pepper", amount: 100},
			{ingredientName: "Olive Oil", amount: 15},
		},
	},
	{
		ownerIndex:   3,
		name:         "Greek Yogurt Blueberry Parfait",
		description:  "Chilled high-protein yogurt layered with fresh blueberries, crunchy almonds, and honey.",
		instructions: "Spoon Greek yogurt into a glass, layer with blueberries and chopped almonds, and drizzle honey on top.",
		portions:     1,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Greek Yogurt", amount: 250},
			{ingredientName: "Blueberries", amount: 80},
			{ingredientName: "Almonds", amount: 20},
			{ingredientName: "Honey", amount: 15},
		},
	},
	{
		ownerIndex:   4,
		name:         "Spinach Cottage Cheese Scramble",
		description:  "Creamy high-protein scrambled eggs folded with cottage cheese, spinach, and tomatoes.",
		instructions: "Whisk whole eggs with cottage cheese, cook gently in olive oil with spinach and diced tomatoes until softly set.",
		portions:     1,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Whole Eggs", amount: 180},
			{ingredientName: "Cottage Cheese", amount: 100},
			{ingredientName: "Spinach", amount: 60},
			{ingredientName: "Tomatoes", amount: 80},
			{ingredientName: "Olive Oil", amount: 5},
		},
	},
	{
		ownerIndex:   4,
		name:         "High-Protein Beef Bolognese",
		description:  "Hearty whole wheat pasta topped with a rich lean beef and fresh tomato sauce.",
		instructions: "Boil whole wheat pasta until al dente. Brown lean ground beef with olive oil, simmer with diced tomatoes for 15 minutes, and toss together.",
		portions:     4,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Whole Wheat Pasta", amount: 320},
			{ingredientName: "Lean Ground Beef", amount: 450},
			{ingredientName: "Tomatoes", amount: 400},
			{ingredientName: "Olive Oil", amount: 15},
		},
	},
	{
		ownerIndex:   5,
		name:         "Creamy Avocado Egg Bowl",
		description:  "Nutrient-dense breakfast bowl combining soft-boiled eggs, sliced avocado, spinach, and quinoa.",
		instructions: "Cook quinoa, arrange fresh spinach in a bowl, top with warm quinoa, halved boiled eggs, and sliced avocado.",
		portions:     1,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Whole Eggs", amount: 120},
			{ingredientName: "Avocado", amount: 100},
			{ingredientName: "Quinoa", amount: 60},
			{ingredientName: "Spinach", amount: 50},
		},
	},
	{
		ownerIndex:   5,
		name:         "Peanut Butter Banana Protein Shake",
		description:  "Post-workout recovery shake blending whey protein, oats, banana, and peanut butter.",
		instructions: "Blend whey protein, rolled oats, banana, peanut butter, and cold water or ice until completely smooth.",
		portions:     1,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Whey Protein", amount: 35},
			{ingredientName: "Banana", amount: 120},
			{ingredientName: "Peanut Butter", amount: 20},
			{ingredientName: "Rolled Oats", amount: 40},
		},
	},
	{
		ownerIndex:   1,
		name:         "Honey Glazed Salmon Quinoa Plate",
		description:  "Pan-seared salmon with a light honey glaze served alongside quinoa and steamed broccoli.",
		instructions: "Sear salmon fillet in olive oil, brush with honey in the last minute, and plate with cooked quinoa and broccoli.",
		portions:     2,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Salmon Fillet", amount: 300},
			{ingredientName: "Quinoa", amount: 130},
			{ingredientName: "Broccoli", amount: 200},
			{ingredientName: "Honey", amount: 15},
			{ingredientName: "Olive Oil", amount: 10},
		},
	},
	{
		ownerIndex:   2,
		name:         "Turkey Sweet Potato Mash",
		description:  "Comforting post-training meal of seasoned turkey breast over mashed sweet potato and spinach.",
		instructions: "Boil and mash sweet potatoes with a touch of olive oil, sear turkey strips, and wilt spinach on the side.",
		portions:     2,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Turkey Breast", amount: 300},
			{ingredientName: "Sweet Potato", amount: 400},
			{ingredientName: "Spinach", amount: 80},
			{ingredientName: "Olive Oil", amount: 10},
		},
	},
	{
		ownerIndex:   3,
		name:         "Cottage Cheese Berry Oat Pancakes",
		description:  "Fluffy blender pancakes packed with cottage cheese, rolled oats, eggs, and blueberries.",
		instructions: "Blend oats, cottage cheese, and eggs into a batter, fold in blueberries, cook on a nonstick skillet, and finish with honey.",
		portions:     2,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Cottage Cheese", amount: 200},
			{ingredientName: "Rolled Oats", amount: 100},
			{ingredientName: "Whole Eggs", amount: 120},
			{ingredientName: "Blueberries", amount: 80},
			{ingredientName: "Honey", amount: 20},
		},
	},
	{
		ownerIndex:   4,
		name:         "Mediterranean Chicken Pasta Salad",
		description:  "Chilled whole wheat pasta tossed with grilled chicken, tomatoes, spinach, and olive oil.",
		instructions: "Cook and cool whole wheat pasta, slice grilled chicken breast, toss with diced tomatoes, spinach, and olive oil.",
		portions:     3,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Chicken Breast", amount: 320},
			{ingredientName: "Whole Wheat Pasta", amount: 210},
			{ingredientName: "Tomatoes", amount: 200},
			{ingredientName: "Spinach", amount: 80},
			{ingredientName: "Olive Oil", amount: 20},
		},
	},
	{
		ownerIndex:   5,
		name:         "Roasted Broccoli Tofu Quinoa Bowl",
		description:  "High-fiber vegan bowl with roasted broccoli, baked firm tofu, avocado, and quinoa.",
		instructions: "Roast broccoli florets and cubed tofu with olive oil at 200C for 20 minutes, serve over quinoa with sliced avocado.",
		portions:     2,
		ingredients: []seedRecipeIngredient{
			{ingredientName: "Firm Tofu", amount: 280},
			{ingredientName: "Quinoa", amount: 120},
			{ingredientName: "Broccoli", amount: 220},
			{ingredientName: "Avocado", amount: 100},
			{ingredientName: "Olive Oil", amount: 10},
		},
	},
}

var devExtraLikes = []seedLike{
	{userIndex: 0, recipeIndex: 3},
	{userIndex: 0, recipeIndex: 6},
	{userIndex: 0, recipeIndex: 8},
	{userIndex: 1, recipeIndex: 4},
	{userIndex: 1, recipeIndex: 10},
	{userIndex: 2, recipeIndex: 0},
	{userIndex: 2, recipeIndex: 2},
	{userIndex: 2, recipeIndex: 8},
	{userIndex: 3, recipeIndex: 1},
	{userIndex: 3, recipeIndex: 9},
	{userIndex: 4, recipeIndex: 3},
	{userIndex: 4, recipeIndex: 11},
	{userIndex: 5, recipeIndex: 5},
	{userIndex: 5, recipeIndex: 13},
}

var devExtraComments = []seedComment{
	{userIndex: 0, recipeIndex: 3, body: "Super filling lunch and reheats great!"},
	{userIndex: 1, recipeIndex: 3, body: "Added a squeeze of lemon at the end, 10/10."},
	{userIndex: 3, recipeIndex: 4, body: "Love one-pan dinners with solid protein."},
	{userIndex: 5, recipeIndex: 5, body: "Pressing the tofu for 15 minutes makes it extra crispy."},
	{userIndex: 0, recipeIndex: 6, body: "My go-to afternoon snack."},
	{userIndex: 2, recipeIndex: 7, body: "Cottage cheese in scrambled eggs is a game changer."},
	{userIndex: 1, recipeIndex: 8, body: "Made 4 portions on Sunday, lasted the whole work week."},
	{userIndex: 3, recipeIndex: 9, body: "Great balance of healthy fats and protein."},
	{userIndex: 4, recipeIndex: 10, body: "Blends super smooth with a few ice cubes."},
	{userIndex: 0, recipeIndex: 11, body: "That honey glaze caramelizes so nicely on salmon."},
	{userIndex: 5, recipeIndex: 13, body: "Made these pancakes twice this week already!"},
	{userIndex: 2, recipeIndex: 14, body: "Awesome cold lunch to bring to the office."},
}

var devExtraFollows = []seedFollow{
	{followerIndex: 0, followingIndex: 2}, // alice -> charlie
	{followerIndex: 0, followingIndex: 3}, // alice -> diana
	{followerIndex: 0, followingIndex: 4}, // alice -> evan
	{followerIndex: 1, followingIndex: 0}, // bob -> alice
	{followerIndex: 1, followingIndex: 2}, // bob -> charlie
	{followerIndex: 1, followingIndex: 5}, // bob -> fiona
	{followerIndex: 2, followingIndex: 0}, // charlie -> alice
	{followerIndex: 2, followingIndex: 4}, // charlie -> evan
	{followerIndex: 3, followingIndex: 0}, // diana -> alice
	{followerIndex: 3, followingIndex: 5}, // diana -> fiona
	{followerIndex: 4, followingIndex: 1}, // evan -> bob
	{followerIndex: 5, followingIndex: 3}, // fiona -> diana
}
