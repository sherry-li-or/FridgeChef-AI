export interface Ingredient {
  id: string;
  name: string;
}

export interface RecipeStep {
  stepNumber: number;
  instruction: string;
}

export interface Nutrition {
  calories: string;
  protein: string;
  fat: string;
  carbs: string;
  fiber: string;
}

export interface GeneratedRecipe {
  id: string;
  title: string;
  description: string;
  cookingTime: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings?: string; // Added servings field
  ingredients: string[];
  steps: RecipeStep[];
  nutrition?: Nutrition;
  calories?: string;
  savedAt?: number;
}

export interface RecipeResponse {
  recipes: Omit<GeneratedRecipe, 'id'>[];
}

export interface Seasoning {
  id: string;
  name: string;
  isAvailable: boolean;
}