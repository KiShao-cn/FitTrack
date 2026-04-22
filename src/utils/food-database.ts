import type { FoodTemplate } from '@/types'

/** 内置 20 种常见食物库（每 100g 营养数据） */
export const foodDatabase: FoodTemplate[] = [
  { id: 'chicken-breast', name: '鸡胸肉', caloriesPer100g: 165, proteinPer100g: 31, carbsPer100g: 0, fatPer100g: 3.6, defaultAmount: 150 },
  { id: 'rice', name: '白米饭', caloriesPer100g: 130, proteinPer100g: 2.7, carbsPer100g: 28, fatPer100g: 0.3, defaultAmount: 200 },
  { id: 'banana', name: '香蕉', caloriesPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 23, fatPer100g: 0.3, defaultAmount: 120 },
  { id: 'egg', name: '鸡蛋', caloriesPer100g: 155, proteinPer100g: 13, carbsPer100g: 1.1, fatPer100g: 11, defaultAmount: 50 },
  { id: 'milk', name: '牛奶', caloriesPer100g: 42, proteinPer100g: 3.4, carbsPer100g: 5, fatPer100g: 1, defaultAmount: 250 },
  { id: 'oats', name: '燕麦', caloriesPer100g: 389, proteinPer100g: 17, carbsPer100g: 66, fatPer100g: 7, defaultAmount: 50 },
  { id: 'sweet-potato', name: '红薯', caloriesPer100g: 86, proteinPer100g: 1.6, carbsPer100g: 20, fatPer100g: 0.1, defaultAmount: 200 },
  { id: 'broccoli', name: '西兰花', caloriesPer100g: 34, proteinPer100g: 2.8, carbsPer100g: 7, fatPer100g: 0.4, defaultAmount: 150 },
  { id: 'beef', name: '牛肉（瘦）', caloriesPer100g: 250, proteinPer100g: 26, carbsPer100g: 0, fatPer100g: 15, defaultAmount: 150 },
  { id: 'salmon', name: '三文鱼', caloriesPer100g: 208, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 13, defaultAmount: 150 },
  { id: 'tofu', name: '豆腐', caloriesPer100g: 76, proteinPer100g: 8, carbsPer100g: 1.9, fatPer100g: 4.8, defaultAmount: 200 },
  { id: 'bread', name: '全麦面包', caloriesPer100g: 247, proteinPer100g: 13, carbsPer100g: 41, fatPer100g: 3.4, defaultAmount: 60 },
  { id: 'apple', name: '苹果', caloriesPer100g: 52, proteinPer100g: 0.3, carbsPer100g: 14, fatPer100g: 0.2, defaultAmount: 180 },
  { id: 'peanut-butter', name: '花生酱', caloriesPer100g: 588, proteinPer100g: 25, carbsPer100g: 20, fatPer100g: 50, defaultAmount: 30 },
  { id: 'yogurt', name: '希腊酸奶', caloriesPer100g: 59, proteinPer100g: 10, carbsPer100g: 3.6, fatPer100g: 0.7, defaultAmount: 200 },
  { id: 'avocado', name: '牛油果', caloriesPer100g: 160, proteinPer100g: 2, carbsPer100g: 9, fatPer100g: 15, defaultAmount: 100 },
  { id: 'shrimp', name: '虾仁', caloriesPer100g: 99, proteinPer100g: 24, carbsPer100g: 0.2, fatPer100g: 0.3, defaultAmount: 150 },
  { id: 'noodles', name: '面条', caloriesPer100g: 138, proteinPer100g: 5, carbsPer100g: 25, fatPer100g: 2, defaultAmount: 200 },
  { id: 'corn', name: '玉米', caloriesPer100g: 86, proteinPer100g: 3.2, carbsPer100g: 19, fatPer100g: 1.2, defaultAmount: 200 },
  { id: 'whey-protein', name: '蛋白粉（一勺）', caloriesPer100g: 400, proteinPer100g: 80, carbsPer100g: 10, fatPer100g: 5, defaultAmount: 30 },
]

/** 搜索食物 */
export function searchFoods(keyword: string): FoodTemplate[] {
  if (!keyword.trim()) return foodDatabase
  return foodDatabase.filter((f) => f.name.includes(keyword))
}

/** 按 ID 查找食物 */
export function getFoodById(id: string): FoodTemplate | undefined {
  return foodDatabase.find((f) => f.id === id)
}

/** 计算某食物指定克数的营养 */
export function calcNutrition(food: FoodTemplate, grams: number) {
  const ratio = grams / 100
  return {
    calories: Math.round(food.caloriesPer100g * ratio),
    protein: Math.round(food.proteinPer100g * ratio * 10) / 10,
    carbs: Math.round(food.carbsPer100g * ratio * 10) / 10,
    fat: Math.round(food.fatPer100g * ratio * 10) / 10,
  }
}
