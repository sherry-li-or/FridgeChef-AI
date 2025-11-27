import React from 'react';
import { GeneratedRecipe } from '../types';

interface RecipeCardProps {
  recipe: GeneratedRecipe;
  isSaved?: boolean;
  onToggleSave?: (recipe: GeneratedRecipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, isSaved = false, onToggleSave }) => {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const translateDifficulty = (diff: string) => {
    switch (diff) {
      case 'Easy': return '簡單';
      case 'Medium': return '中等';
      case 'Hard': return '困難';
      default: return diff;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 hover:shadow-xl transition-shadow duration-300 flex flex-col h-full relative group">
      <div className="bg-gradient-to-r from-chef-50 to-white p-6 border-b border-gray-100 relative">
        <div className="flex justify-between items-start mb-3 pr-8">
          <h3 className="text-2xl font-bold text-gray-900 leading-tight">{recipe.title}</h3>
          <div className="flex gap-2 ml-2">
            {recipe.servings && (
               <span className="px-2 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600 whitespace-nowrap flex items-center">
                 👤 {recipe.servings}
               </span>
            )}
            <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getDifficultyColor(recipe.difficulty)} whitespace-nowrap`}>
              {translateDifficulty(recipe.difficulty)}
            </span>
          </div>
        </div>

        {/* Save Button */}
        {onToggleSave && (
          <button
            onClick={() => onToggleSave(recipe)}
            className={`absolute top-6 right-6 p-2 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-chef-400
              ${isSaved 
                ? 'bg-red-50 text-red-500 hover:bg-red-100' 
                : 'bg-gray-50 text-gray-400 hover:text-red-400 hover:bg-red-50'
              }`}
            title={isSaved ? "取消收藏" : "收藏食譜"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-transform duration-200 ${isSaved ? 'scale-110' : 'scale-100'}`} viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
          </button>
        )}

        <p className="text-gray-600 italic text-sm mb-4 line-clamp-3">{recipe.description}</p>
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {recipe.cookingTime}
          </div>
        </div>

        {/* Nutrition Info Block */}
        {recipe.nutrition && (
          <div className="bg-white/60 rounded-xl p-3 border border-gray-100">
            <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">營養成分估算 ({recipe.servings || '每份'})</h5>
            <div className="grid grid-cols-5 gap-2 text-center divide-x divide-gray-200">
              <div>
                <span className="block text-[10px] text-gray-400">熱量</span>
                <span className="text-xs font-bold text-gray-700">{recipe.nutrition.calories.replace(/[^\d]/g, '')} <span className="text-[9px] font-normal">kcal</span></span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">蛋白質</span>
                <span className="text-xs font-bold text-gray-700">{recipe.nutrition.protein.replace(/[^\d\.]/g, '')}<span className="text-[9px] font-normal">g</span></span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">脂肪</span>
                <span className="text-xs font-bold text-gray-700">{recipe.nutrition.fat.replace(/[^\d\.]/g, '')}<span className="text-[9px] font-normal">g</span></span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">碳水</span>
                <span className="text-xs font-bold text-gray-700">{recipe.nutrition.carbs.replace(/[^\d\.]/g, '')}<span className="text-[9px] font-normal">g</span></span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">纖維</span>
                <span className="text-xs font-bold text-gray-700">{recipe.nutrition.fiber.replace(/[^\d\.]/g, '')}<span className="text-[9px] font-normal">g</span></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 flex-grow flex flex-col md:flex-row gap-6">
        {/* Ingredients Section */}
        <div className="md:w-1/3 flex-shrink-0">
          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2 border-b pb-2 border-gray-100">
            <span className="text-chef-500">🛒</span> 食材
          </h4>
          <ul className="space-y-2">
            {recipe.ingredients.map((ing, idx) => (
              <li key={idx} className="text-sm text-gray-700 flex items-start">
                <span className="mr-2 text-chef-300">•</span>
                {ing}
              </li>
            ))}
          </ul>
        </div>

        {/* Steps Section */}
        <div className="md:w-2/3">
          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2 border-b pb-2 border-gray-100">
            <span className="text-chef-500">👨‍🍳</span> 步驟
          </h4>
          <div className="space-y-4">
            {recipe.steps.map((step) => (
              <div key={step.stepNumber} className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-chef-100 text-chef-600 font-bold text-xs flex items-center justify-center mt-0.5">
                  {step.stepNumber}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {step.instruction}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {isSaved && (
        <div className="bg-chef-50 text-chef-600 text-xs text-center py-1 font-medium">
          已儲存於您的食譜本
        </div>
      )}
    </div>
  );
};