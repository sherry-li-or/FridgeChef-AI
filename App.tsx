import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { IngredientInput } from './components/IngredientInput';
import { RecipeCard } from './components/RecipeCard';
import { generateRecipesFromIngredients } from './services/geminiService';
import { Ingredient, GeneratedRecipe, Seasoning } from './types';

// Default Seasonings list
const DEFAULT_SEASONINGS: Seasoning[] = [
  { id: 'salt', name: '鹽', isAvailable: true },
  { id: 'sugar', name: '糖', isAvailable: true },
  { id: 'oil', name: '油', isAvailable: true },
  { id: 'soysauce', name: '醬油', isAvailable: true },
  { id: 'vinegar', name: '醋', isAvailable: false },
  { id: 'pepper', name: '胡椒', isAvailable: false },
  { id: 'garlic', name: '蒜頭', isAvailable: false },
  { id: 'ginger', name: '薑', isAvailable: false },
  { id: 'green_onion', name: '蔥', isAvailable: false },
  { id: 'wine', name: '米酒', isAvailable: false },
];

type Tab = 'generate' | 'saved';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('generate');
  
  // State for Generation
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [generatedRecipes, setGeneratedRecipes] = useState<GeneratedRecipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  
  // New state for additional requirements
  const [otherRequirements, setOtherRequirements] = useState('');

  // Persistent State (Initialize from localStorage)
  const [seasonings, setSeasonings] = useState<Seasoning[]>(() => {
    const saved = localStorage.getItem('fc_seasonings');
    return saved ? JSON.parse(saved) : DEFAULT_SEASONINGS;
  });

  const [recentIngredients, setRecentIngredients] = useState<string[]>(() => {
    const saved = localStorage.getItem('fc_recent_ingredients');
    return saved ? JSON.parse(saved) : [];
  });

  const [savedRecipes, setSavedRecipes] = useState<GeneratedRecipe[]>(() => {
    const saved = localStorage.getItem('fc_saved_recipes');
    return saved ? JSON.parse(saved) : [];
  });

  const [portionSize, setPortionSize] = useState<number>(() => {
    const saved = localStorage.getItem('fc_portion_size');
    return saved ? parseInt(saved, 10) : 1;
  });

  // Effects to save state changes to localStorage
  useEffect(() => {
    localStorage.setItem('fc_seasonings', JSON.stringify(seasonings));
  }, [seasonings]);

  useEffect(() => {
    localStorage.setItem('fc_recent_ingredients', JSON.stringify(recentIngredients));
  }, [recentIngredients]);

  useEffect(() => {
    localStorage.setItem('fc_saved_recipes', JSON.stringify(savedRecipes));
  }, [savedRecipes]);

  useEffect(() => {
    localStorage.setItem('fc_portion_size', portionSize.toString());
  }, [portionSize]);

  // Handlers
  const addIngredient = useCallback((name: string) => {
    // Prevent duplicates in current list
    if (ingredients.some(i => i.name.toLowerCase() === name.toLowerCase())) {
      return;
    }
    const newIngredient: Ingredient = {
      id: uuidv4(),
      name: name,
    };
    setIngredients(prev => [...prev, newIngredient]);
  }, [ingredients]);

  const removeIngredient = useCallback((id: string) => {
    setIngredients(prev => prev.filter(i => i.id !== id));
  }, []);

  const toggleSeasoning = useCallback((id: string) => {
    setSeasonings(prev => prev.map(s => 
      s.id === id ? { ...s, isAvailable: !s.isAvailable } : s
    ));
  }, []);

  const addSeasoning = useCallback((name: string) => {
    if (!name.trim()) return;
    
    setSeasonings(prev => {
      // Check if already exists
      if (prev.some(s => s.name === name.trim())) {
        return prev.map(s => s.name === name.trim() ? { ...s, isAvailable: true } : s);
      }
      return [...prev, { id: uuidv4(), name: name.trim(), isAvailable: true }];
    });
  }, []);

  const toggleSaveRecipe = useCallback((recipe: GeneratedRecipe) => {
    setSavedRecipes(prev => {
      const isAlreadySaved = prev.some(r => r.id === recipe.id);
      if (isAlreadySaved) {
        return prev.filter(r => r.id !== recipe.id);
      } else {
        return [{ ...recipe, savedAt: Date.now() }, ...prev];
      }
    });
  }, []);

  const handleGenerate = async () => {
    if (ingredients.length === 0) return;

    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    setGeneratedRecipes([]);

    // Update recent ingredients history
    const currentNames = ingredients.map(i => i.name);
    setRecentIngredients(prev => {
      // Create a Set to remove duplicates, combine new and old, keep top 10
      const newHistory = Array.from(new Set([...currentNames, ...prev])).slice(0, 10);
      return newHistory;
    });

    try {
      const ingredientNames = ingredients.map(i => i.name);
      const availableSeasonings = seasonings.filter(s => s.isAvailable).map(s => s.name);
      
      const recipes = await generateRecipesFromIngredients(
        ingredientNames, 
        availableSeasonings, 
        portionSize,
        otherRequirements
      );
      setGeneratedRecipes(recipes);
    } catch (err) {
      setError("抱歉，生成食譜時發生錯誤，請稍後再試。");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('generate')}>
            <span className="text-2xl">👨‍🍳</span>
            <h1 className="text-xl font-bold bg-gradient-to-r from-chef-600 to-chef-400 bg-clip-text text-transparent">
              FridgeChef AI
            </h1>
          </div>
          
          <nav className="flex space-x-1 sm:space-x-4">
            <button
              onClick={() => setActiveTab('generate')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'generate' 
                  ? 'bg-chef-50 text-chef-600' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              食譜生成
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 ${
                activeTab === 'saved' 
                  ? 'bg-chef-50 text-chef-600' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              我的食譜本 ({savedRecipes.length})
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* VIEW: GENERATOR */}
        {activeTab === 'generate' && (
          <div className="animate-fadeIn">
            {/* Hero Section */}
            {!hasSearched && !isLoading && (
              <div className="text-center mb-10 animate-fade-in-down">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                  不知道今天煮什麼？
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  輸入冰箱食材 + 勾選現有調味料，讓 AI 為你變出美味家常菜。
                </p>
              </div>
            )}

            {/* Input Section */}
            <section className="mb-8 relative z-10">
              <IngredientInput
                ingredients={ingredients}
                seasonings={seasonings}
                recentIngredients={recentIngredients}
                portionSize={portionSize}
                otherRequirements={otherRequirements}
                onAddIngredient={addIngredient}
                onRemoveIngredient={removeIngredient}
                onToggleSeasoning={toggleSeasoning}
                onAddSeasoning={addSeasoning}
                onPortionChange={setPortionSize}
                onOtherRequirementsChange={setOtherRequirements}
                onGenerate={handleGenerate}
                isLoading={isLoading}
              />
            </section>

            {/* Error Message */}
            {error && (
              <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2 animate-bounce-in">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            {/* Empty State after search */}
            {hasSearched && !isLoading && generatedRecipes.length === 0 && !error && (
              <div className="text-center text-gray-500 py-12">
                <span className="text-4xl block mb-2">🤔</span>
                <p>找不到適合的食譜，試試看加入更多常見食材？</p>
              </div>
            )}

            {/* Generated Recipes Grid */}
            {generatedRecipes.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-8 pb-12">
                {generatedRecipes.map((recipe, index) => (
                  <div key={recipe.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 150}ms` }}>
                    <RecipeCard 
                      recipe={recipe} 
                      isSaved={savedRecipes.some(r => r.id === recipe.id)}
                      onToggleSave={toggleSaveRecipe}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW: SAVED RECIPES */}
        {activeTab === 'saved' && (
          <div className="animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="text-red-500">❤️</span> 我的收藏食譜
            </h2>
            
            {savedRecipes.length === 0 ? (
              <div className="text-center text-gray-500 py-20 bg-white rounded-2xl border border-gray-100 border-dashed">
                <span className="text-4xl block mb-4 opacity-50">📂</span>
                <p className="text-lg mb-4">還沒有收藏任何食譜喔</p>
                <button 
                  onClick={() => setActiveTab('generate')}
                  className="text-chef-600 hover:text-chef-800 font-medium underline"
                >
                  去生成一些食譜吧！
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
                {savedRecipes.map((recipe) => (
                  <RecipeCard 
                    key={recipe.id} 
                    recipe={recipe} 
                    isSaved={true}
                    onToggleSave={toggleSaveRecipe}
                  />
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} FridgeChef AI. Powered by Google Gemini.</p>
        </div>
      </footer>
      
      {/* Custom Styles for Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
}

export default App;