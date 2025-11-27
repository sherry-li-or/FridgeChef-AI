import React, { useState, KeyboardEvent, useRef } from 'react';
import { Ingredient, Seasoning } from '../types';

interface IngredientInputProps {
  ingredients: Ingredient[];
  seasonings: Seasoning[];
  recentIngredients: string[];
  portionSize: number;
  otherRequirements: string;
  onAddIngredient: (name: string) => void;
  onRemoveIngredient: (id: string) => void;
  onToggleSeasoning: (id: string) => void;
  onAddSeasoning: (name: string) => void;
  onPortionChange: (size: number) => void;
  onOtherRequirementsChange: (req: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const STYLE_TAGS = [
  "清淡健康", "日式風味", "台式家常", "減脂高蛋白", 
  "感冒食療", "快速料理", "素食/蔬食", "重口味下飯"
];

export const IngredientInput: React.FC<IngredientInputProps> = ({
  ingredients,
  seasonings,
  recentIngredients,
  portionSize,
  otherRequirements,
  onAddIngredient,
  onRemoveIngredient,
  onToggleSeasoning,
  onAddSeasoning,
  onPortionChange,
  onOtherRequirementsChange,
  onGenerate,
  isLoading
}) => {
  const [inputValue, setInputValue] = useState('');
  const [seasoningInputValue, setSeasoningInputValue] = useState('');
  
  const isComposing = useRef(false);
  const isSeasoningComposing = useRef(false);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim() && !isComposing.current) {
      e.preventDefault();
      onAddIngredient(inputValue.trim());
      setInputValue('');
    } else if (e.key === 'Backspace' && !inputValue && ingredients.length > 0 && !isComposing.current) {
      onRemoveIngredient(ingredients[ingredients.length - 1].id);
    }
  };

  const handleSeasoningKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && seasoningInputValue.trim() && !isSeasoningComposing.current) {
      e.preventDefault();
      onAddSeasoning(seasoningInputValue.trim());
      setSeasoningInputValue('');
    }
  };

  const handleAddClick = () => {
    if (inputValue.trim()) {
      onAddIngredient(inputValue.trim());
      setInputValue('');
    }
  };

  const handleRecentClick = (name: string) => {
    onAddIngredient(name);
  };

  const handleStyleTagClick = (tag: string) => {
    if (!otherRequirements.includes(tag)) {
      const newValue = otherRequirements 
        ? `${otherRequirements}, ${tag}` 
        : tag;
      onOtherRequirementsChange(newValue);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
      {/* Ingredient Input Area */}
      <div className="mb-6">
        <label htmlFor="ingredient-input" className="block text-gray-700 font-bold mb-2 text-lg">
          你的冰箱裡有什麼？
        </label>
        <p className="text-gray-500 text-sm mb-4">
          輸入食材名稱並按下 Enter (例如：雞蛋、洋蔥、番茄)
        </p>
        
        <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-chef-400 focus-within:border-transparent transition-all min-h-[60px]">
          {ingredients.map((ing) => (
            <span 
              key={ing.id} 
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-chef-100 text-chef-800 animate-fadeIn"
            >
              {ing.name}
              <button
                onClick={() => onRemoveIngredient(ing.id)}
                className="ml-2 text-chef-600 hover:text-chef-900 focus:outline-none"
                aria-label={`Remove ${ing.name}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          ))}
          
          <input
            id="ingredient-input"
            type="text"
            className="flex-grow bg-transparent outline-none min-w-[120px] text-gray-700 placeholder-gray-400 h-8"
            placeholder={ingredients.length === 0 ? "輸入食材..." : ""}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onCompositionStart={() => { isComposing.current = true; }}
            onCompositionEnd={() => { isComposing.current = false; }}
            disabled={isLoading}
            autoComplete="off"
          />
        </div>

        {/* Recent Ingredients */}
        {recentIngredients.length > 0 && (
          <div className="mt-3">
            <span className="text-xs text-gray-400 uppercase font-semibold tracking-wider mr-2">上次使用：</span>
            <div className="inline-flex flex-wrap gap-2">
              {recentIngredients.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRecentClick(item)}
                  className="text-xs px-2 py-1 bg-gray-100 hover:bg-chef-50 text-gray-600 hover:text-chef-600 rounded-md transition-colors border border-gray-200"
                >
                  + {item}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Seasonings Section */}
      <div className="mb-6 pt-4 border-t border-gray-100">
        <label className="block text-gray-700 font-bold mb-3 text-sm">
          廚房現有調味料：
        </label>
        <div className="flex flex-wrap gap-2 items-center">
          {seasonings.map((seasoning) => (
            <button
              key={seasoning.id}
              onClick={() => onToggleSeasoning(seasoning.id)}
              className={`
                px-3 py-1.5 rounded-lg text-sm font-medium transition-all border
                ${seasoning.isAvailable 
                  ? 'bg-chef-50 border-chef-300 text-chef-700 shadow-sm' 
                  : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'}
              `}
            >
              {seasoning.isAvailable ? '✓ ' : '+ '}
              {seasoning.name}
            </button>
          ))}
          
          <div className="relative flex items-center">
            <input 
              type="text" 
              placeholder="新增調料..." 
              className="px-3 py-1.5 rounded-lg text-sm border border-dashed border-gray-300 text-gray-600 bg-gray-50 focus:bg-white focus:border-chef-400 focus:ring-1 focus:ring-chef-400 outline-none w-28 transition-all"
              value={seasoningInputValue}
              onChange={(e) => setSeasoningInputValue(e.target.value)}
              onKeyDown={handleSeasoningKeyDown}
              onCompositionStart={() => { isSeasoningComposing.current = true; }}
              onCompositionEnd={() => { isSeasoningComposing.current = false; }}
            />
            {seasoningInputValue && (
              <button 
                onClick={() => {
                  onAddSeasoning(seasoningInputValue);
                  setSeasoningInputValue('');
                }}
                className="absolute right-2 text-chef-500 hover:text-chef-700"
              >
                ↵
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="mb-6 pt-4 border-t border-gray-100">
        <label className="block text-gray-700 font-bold mb-3 text-sm flex justify-between">
          <span>料理風格與需求 (選填)：</span>
          <span className="text-xs text-gray-400 font-normal">例如：生病想吃清淡、日式風格...</span>
        </label>
        
        {/* Style Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {STYLE_TAGS.map(tag => (
            <button
              key={tag}
              onClick={() => handleStyleTagClick(tag)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                otherRequirements.includes(tag)
                  ? 'bg-blue-50 border-blue-200 text-blue-600'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={otherRequirements}
          onChange={(e) => onOtherRequirementsChange(e.target.value)}
          placeholder="在此輸入其他需求..."
          className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-chef-400 focus:border-transparent outline-none text-gray-700 placeholder-gray-400 transition-all"
        />
      </div>

      {/* Portion and Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-4 pt-4 border-t border-gray-100">
        
        {/* Portion Selector */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="text-gray-700 font-bold text-sm">用餐人數：</span>
          <div className="flex items-center bg-gray-50 rounded-lg p-1 border border-gray-200">
            <button 
              onClick={() => onPortionChange(Math.max(1, portionSize - 1))}
              disabled={portionSize <= 1 || isLoading}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-white hover:text-chef-600 hover:shadow-sm rounded-md transition-all disabled:opacity-30 disabled:hover:bg-transparent"
            >
              -
            </button>
            <span className="w-12 text-center font-bold text-chef-700">{portionSize} 人</span>
            <button 
              onClick={() => onPortionChange(Math.min(10, portionSize + 1))}
              disabled={portionSize >= 10 || isLoading}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-white hover:text-chef-600 hover:shadow-sm rounded-md transition-all disabled:opacity-30 disabled:hover:bg-transparent"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={handleAddClick}
            disabled={!inputValue.trim() || isLoading}
            className="px-4 py-2 text-chef-600 bg-white border border-chef-200 hover:bg-chef-50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed hidden sm:block"
          >
            加入列表
          </button>
          <button
            onClick={onGenerate}
            disabled={ingredients.length === 0 || isLoading}
            className={`
              flex-grow sm:flex-grow-0 px-6 py-2 rounded-lg text-white font-semibold shadow-sm transition-all flex items-center justify-center gap-2
              ${ingredients.length === 0 || isLoading 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-chef-600 hover:bg-chef-700 hover:shadow-lg active:transform active:scale-95'}
            `}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                思考食譜中...
              </>
            ) : (
              <>
                <span className="text-xl">🍳</span>
                生成 {portionSize} 人份食譜
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};