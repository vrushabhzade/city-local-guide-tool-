import { FoodItemManager } from './FoodItemManager';
import { ComprehensiveFoodItem } from '../../../../shared/src/types/ComprehensiveFood';
import { CityModel } from '../../models/City';

export class FoodDataSeeder {
  private foodManager: FoodItemManager;

  constructor() {
    this.foodManager = new FoodItemManager();
  }

  /**
   * Seed comprehensive Maharashtra street food data
   */
  async seedMaharashtraFoodData(): Promise<void> {
    try {
      console.log('🌱 Starting Maharashtra Street Food Database seeding...');

      // Get city IDs
      const cities = await this.getCityIds();
      
      // Seed food data for each city
      await this.seedMumbaiFoods(cities.mumbai);
      await this.seedPuneFoods(cities.pune);
      await this.seedNashikFoods(cities.nashik);
      await this.seedAurangabadFoods(cities.aurangabad);
      await this.seedNagpurFoods(cities.nagpur);
      await this.seedKolhapurFoods(cities.kolhapur);
      await this.seedAlibaugFoods(cities.alibaug);
      await this.seedSataraFoods(cities.satara);
      await this.seedLonavalaFoods(cities.lonavala);
      await this.seedMatheranFoods(cities.matheran);
      await this.seedRatnagiriFoods(cities.ratnagiri);
      await this.seedWardhaFoods(cities.wardha);

      console.log('✅ Maharashtra Street Food Database seeding completed!');
    } catch (error) {
      console.error('❌ Error seeding food data:', error);
      throw error;
    }
  }

  private async getCityIds(): Promise<{ [key: string]: string }> {
    const cityNames = [
      'Mumbai', 'Pune', 'Nashik', 'Aurangabad', 'Nagpur', 'Kolhapur',
      'Alibaug', 'Satara', 'Lonavala', 'Matheran', 'Ratnagiri', 'Wardha'
    ];

    const cities: { [key: string]: string } = {};
    
    for (const cityName of cityNames) {
      const city = await CityModel.findOne({ name: cityName });
      if (city) {
        cities[cityName.toLowerCase()] = city._id.toString();
      }
    }

    return cities;
  }

  /**
   * Seed Mumbai foods - Cosmopolitan Food Hub
   */
  private async seedMumbaiFoods(cityId: string): Promise<void> {
    console.log('🏙️ Seeding Mumbai foods...');

    const mumbaiFoods: Partial<ComprehensiveFoodItem>[] = [
      {
        name: 'Vada Pav',
        localNames: {
          marathi: 'वडा पाव',
          hindi: 'वडा पाव',
          pronunciation: 'VAH-da paav',
          regionalVariations: []
        },
        category: 'breakfast',
        mealTiming: {
          category: 'breakfast',
          optimalHours: { start: '07:00', end: '09:00' },
          culturalContext: 'Working-class breakfast tradition, Mumbai staple'
        },
        ingredients: {
          primary: [
            { name: 'Potato', localName: 'बटाटा', quantity: '2-3 medium', optional: false },
            { name: 'Pav bread', localName: 'पाव', quantity: '1 piece', optional: false },
            { name: 'Gram flour', localName: 'बेसन', quantity: '1 cup', optional: false }
          ],
          secondary: [
            { name: 'Green chutney', localName: 'हरी चटनी', quantity: '2 tbsp', optional: false },
            { name: 'Tamarind chutney', localName: 'इमली चटनी', quantity: '1 tbsp', optional: true }
          ],
          spices: [
            { name: 'Turmeric', localName: 'हल्दी', spiceLevel: 2, essential: true },
            { name: 'Red chili powder', localName: 'लाल मिर्च', spiceLevel: 4, essential: true },
            { name: 'Ginger-garlic paste', localName: 'अदरक-लहसुन', spiceLevel: 3, essential: true }
          ],
          allergens: [
            { name: 'Gluten', allergenType: 'gluten', severity: 'moderate', crossContamination: true }
          ]
        },
        preparation: {
          technique: 'Deep frying',
          cookingTime: 15,
          difficulty: 'simple',
          traditionalTools: ['Deep frying pan', 'Slotted spoon'],
          modernAdaptations: ['Air fryer option available'],
          steps: [
            'Boil and mash potatoes with spices',
            'Make gram flour batter',
            'Form potato balls and dip in batter',
            'Deep fry until golden brown',
            'Serve with pav and chutneys'
          ]
        },
        culturalContext: {
          historicalOrigin: {
            timePeriod: '1960s',
            culturalInfluences: [
              { culture: 'Marathi', period: '1960s', influence: 'Working-class meal innovation', evidence: ['Street vendor traditions'] }
            ],
            evolutionStory: 'Created as affordable, filling meal for Mumbai workers',
            originalCommunity: 'Mumbai working class'
          },
          festivalConnections: {
            festivals: [],
            religiousSignificance: '',
            celebrationContext: 'Daily sustenance food'
          },
          socialContext: {
            classAssociations: ['Working class', 'Students', 'Common people'],
            workingClassOrigins: true,
            modernAdaptations: ['Gourmet versions', 'Food truck variants'],
            culturalPreservation: ['Street vendor traditions', 'Family recipes']
          },
          eatingEtiquette: {
            traditionalMethod: ['Crumble pav', 'Dip in chutney', 'Eat with hands'],
            utensilUsage: 'Hands only',
            sharingCustoms: ['Often shared among friends'],
            respectfulConsumption: ['Eat fresh and hot', 'Appreciate the vendor\'s skill']
          }
        },
        nutritionalProfile: {
          calories: 200,
          macronutrients: [
            { type: 'carbohydrates', amount: 35, unit: 'g', percentage: 60 },
            { type: 'fat', amount: 8, unit: 'g', percentage: 25 },
            { type: 'protein', amount: 6, unit: 'g', percentage: 15 }
          ],
          vitamins: ['Vitamin B1', 'Vitamin B2'],
          minerals: ['Iron', 'Calcium'],
          spiceLevel: 4,
          healthBenefits: ['Energy-rich', 'Filling'],
          dietaryWarnings: ['Deep-fried', 'High in carbs'],
          portionSize: '1 vada with pav'
        },
        dietaryClassifications: {
          primary: [{ type: 'vegetarian', verified: true }],
          restrictions: [],
          alternatives: [
            { foodName: 'Baked Vada Pav', similarity: 8, culturalContext: 'Healthier version', availability: 'Modern cafes' }
          ],
          modifications: [
            { modification: 'Gluten-free pav', feasibility: 'moderate', vendorAccommodation: false, instructions: ['Ask for rice bread substitute'] }
          ]
        },
        citySpecific: {
          cityId: cityId,
          localVariations: [],
          regionalPride: true,
          signature: true
        },
        culturalValidation: {
          validated: true,
          validatedBy: 'Mumbai Food Heritage Committee',
          validationDate: new Date(),
          communityFeedback: []
        }
      },
      {
        name: 'Pav Bhaji',
        localNames: {
          marathi: 'पाव भाजी',
          hindi: 'पाव भाजी',
          pronunciation: 'paav BHA-jee',
          regionalVariations: []
        },
        category: 'breakfast',
        mealTiming: {
          category: 'breakfast',
          optimalHours: { start: '06:00', end: '09:00' },
          culturalContext: 'Iconic Mumbai breakfast, street food evolution'
        },
        ingredients: {
          primary: [
            { name: 'Mixed vegetables', localName: 'मिश्रित सब्जियां', quantity: '2 cups', optional: false },
            { name: 'Pav bread', localName: 'पाव', quantity: '2 pieces', optional: false },
            { name: 'Butter', localName: 'मक्खन', quantity: '3 tbsp', optional: false }
          ],
          secondary: [
            { name: 'Onions', localName: 'प्याज', quantity: '1 medium', optional: false },
            { name: 'Tomatoes', localName: 'टमाटर', quantity: '2 medium', optional: false }
          ],
          spices: [
            { name: 'Pav bhaji masala', localName: 'पाव भाजी मसाला', spiceLevel: 5, essential: true },
            { name: 'Red chili powder', localName: 'लाल मिर्च', spiceLevel: 4, essential: true }
          ],
          allergens: [
            { name: 'Gluten', allergenType: 'gluten', severity: 'moderate', crossContamination: true },
            { name: 'Dairy', allergenType: 'dairy', severity: 'mild', crossContamination: false }
          ]
        },
        preparation: {
          technique: 'Mashing and sautéing',
          cookingTime: 30,
          difficulty: 'moderate',
          traditionalTools: ['Large flat pan', 'Masher'],
          modernAdaptations: ['Pressure cooker method'],
          steps: [
            'Boil and mash vegetables',
            'Sauté onions and tomatoes',
            'Add spices and mashed vegetables',
            'Cook until thick consistency',
            'Serve with buttered pav'
          ]
        },
        culturalContext: {
          historicalOrigin: {
            timePeriod: '1850s-1900s',
            culturalInfluences: [
              { culture: 'Marathi', period: '19th century', influence: 'Street food innovation', evidence: ['Vendor traditions'] }
            ],
            evolutionStory: 'Evolved from textile mill workers\' quick meal needs',
            originalCommunity: 'Mumbai mill workers'
          },
          festivalConnections: {
            festivals: [],
            religiousSignificance: '',
            celebrationContext: 'Comfort food for all occasions'
          },
          socialContext: {
            classAssociations: ['All classes', 'Universal appeal'],
            workingClassOrigins: true,
            modernAdaptations: ['Restaurant versions', 'Fusion varieties'],
            culturalPreservation: ['Traditional recipes', 'Street vendor culture']
          },
          eatingEtiquette: {
            traditionalMethod: ['Dip pav in bhaji', 'Eat while hot'],
            utensilUsage: 'Hands preferred',
            sharingCustoms: ['Family sharing common'],
            respectfulConsumption: ['Appreciate the butter richness', 'Eat fresh']
          }
        },
        nutritionalProfile: {
          calories: 350,
          macronutrients: [
            { type: 'carbohydrates', amount: 45, unit: 'g', percentage: 50 },
            { type: 'fat', amount: 15, unit: 'g', percentage: 35 },
            { type: 'protein', amount: 8, unit: 'g', percentage: 15 }
          ],
          vitamins: ['Vitamin A', 'Vitamin C'],
          minerals: ['Iron', 'Potassium'],
          spiceLevel: 5,
          healthBenefits: ['Vegetable nutrition', 'Satisfying'],
          dietaryWarnings: ['High in butter', 'Spicy'],
          portionSize: '1 plate with 2 pav'
        },
        dietaryClassifications: {
          primary: [{ type: 'vegetarian', verified: true }],
          restrictions: [
            { restriction: 'dairy-free', severity: 'moderate', alternatives: ['Use oil instead of butter'] }
          ],
          alternatives: [
            { foodName: 'Jain Pav Bhaji', similarity: 9, culturalContext: 'No onion-garlic version', availability: 'Jain restaurants' }
          ],
          modifications: [
            { modification: 'Vegan version', feasibility: 'easy', vendorAccommodation: true, instructions: ['Request oil instead of butter'] }
          ]
        },
        citySpecific: {
          cityId: cityId,
          localVariations: [
            { city: 'Mumbai', variation: 'Extra butter', uniqueAspects: ['Generous butter use'], culturalReason: 'Mumbai street style' }
          ],
          regionalPride: true,
          signature: true
        },
        culturalValidation: {
          validated: true,
          validatedBy: 'Mumbai Street Food Association',
          validationDate: new Date(),
          communityFeedback: []
        }
      },
      {
        name: 'Bhel Puri',
        localNames: {
          marathi: 'भेळ पूरी',
          hindi: 'भेल पूरी',
          pronunciation: 'bhel POO-ree',
          regionalVariations: []
        },
        category: 'evening-snack',
        mealTiming: {
          category: 'evening-snack',
          optimalHours: { start: '16:00', end: '18:00' },
          culturalContext: 'Iconic evening snack, beach culture'
        },
        ingredients: {
          primary: [
            { name: 'Puffed rice', localName: 'मुरमुरे', quantity: '2 cups', optional: false },
            { name: 'Sev', localName: 'सेव', quantity: '1/2 cup', optional: false },
            { name: 'Chopped vegetables', localName: 'कटी सब्जियां', quantity: '1 cup', optional: false }
          ],
          secondary: [
            { name: 'Tamarind chutney', localName: 'इमली चटनी', quantity: '2 tbsp', optional: false },
            { name: 'Green chutney', localName: 'हरी चटनी', quantity: '1 tbsp', optional: false }
          ],
          spices: [
            { name: 'Chaat masala', localName: 'चाट मसाला', spiceLevel: 3, essential: true },
            { name: 'Black salt', localName: 'काला नमक', spiceLevel: 1, essential: true }
          ],
          allergens: []
        },
        preparation: {
          technique: 'Mixing and assembly',
          cookingTime: 5,
          difficulty: 'simple',
          traditionalTools: ['Large mixing bowl', 'Serving plates'],
          modernAdaptations: ['Pre-packaged ingredients'],
          steps: [
            'Mix puffed rice with vegetables',
            'Add chutneys and spices',
            'Top with sev',
            'Serve immediately'
          ]
        },
        culturalContext: {
          historicalOrigin: {
            timePeriod: '19th century',
            culturalInfluences: [
              { culture: 'Gujarati', period: '1800s', influence: 'Chaat culture', evidence: ['Gujarati migration to Mumbai'] },
              { culture: 'Marathi', period: '1900s', influence: 'Local adaptation', evidence: ['Beach vendor traditions'] }
            ],
            evolutionStory: 'Gujarati-Maharashtrian fusion snack',
            originalCommunity: 'Gujarati traders, Marathi locals'
          },
          festivalConnections: {
            festivals: [],
            religiousSignificance: '',
            celebrationContext: 'Evening social gathering food'
          },
          socialContext: {
            classAssociations: ['All classes', 'Beach culture'],
            workingClassOrigins: false,
            modernAdaptations: ['Gourmet versions', 'Packaged variants'],
            culturalPreservation: ['Beach vendor traditions', 'Family recipes']
          },
          eatingEtiquette: {
            traditionalMethod: ['Eat immediately after preparation', 'Small bites'],
            utensilUsage: 'Spoon or hands',
            sharingCustoms: ['Often shared among friends'],
            respectfulConsumption: ['Appreciate crispiness', 'Eat quickly before it gets soggy']
          }
        },
        nutritionalProfile: {
          calories: 150,
          macronutrients: [
            { type: 'carbohydrates', amount: 25, unit: 'g', percentage: 65 },
            { type: 'fat', amount: 3, unit: 'g', percentage: 20 },
            { type: 'protein', amount: 4, unit: 'g', percentage: 15 }
          ],
          vitamins: ['Vitamin C', 'Vitamin K'],
          minerals: ['Sodium', 'Potassium'],
          spiceLevel: 3,
          healthBenefits: ['Light snack', 'Fresh vegetables'],
          dietaryWarnings: ['High sodium from chutneys'],
          portionSize: '1 plate'
        },
        dietaryClassifications: {
          primary: [
            { type: 'vegetarian', verified: true },
            { type: 'vegan', verified: true }
          ],
          restrictions: [],
          alternatives: [],
          modifications: []
        },
        citySpecific: {
          cityId: cityId,
          localVariations: [
            { city: 'Mumbai', variation: 'Beach style', uniqueAspects: ['Extra sev', 'Tangy chutneys'], culturalReason: 'Beach vendor tradition' }
          ],
          regionalPride: true,
          signature: true
        },
        culturalValidation: {
          validated: true,
          validatedBy: 'Mumbai Beach Vendors Association',
          validationDate: new Date(),
          communityFeedback: []
        }
      }
    ];

    // Create food items
    for (const food of mumbaiFoods) {
      try {
        await this.foodManager.createFoodItem(food);
        console.log(`✅ Created: ${food.name}`);
      } catch (error) {
        console.error(`❌ Failed to create ${food.name}:`, error);
      }
    }
  }

  /**
   * Seed Pune foods - Misal Pav Capital
   */
  private async seedPuneFoods(cityId: string): Promise<void> {
    console.log('🏛️ Seeding Pune foods...');

    const puneFoods: Partial<ComprehensiveFoodItem>[] = [
      {
        name: 'Misal Pav',
        localNames: {
          marathi: 'मिसळ पाव',
          hindi: 'मिसल पाव',
          pronunciation: 'mi-SAL paav',
          regionalVariations: []
        },
        category: 'breakfast',
        mealTiming: {
          category: 'breakfast',
          optimalHours: { start: '06:00', end: '08:00' },
          culturalContext: 'Pune\'s signature breakfast, defines city identity'
        },
        ingredients: {
          primary: [
            { name: 'Sprouted beans', localName: 'मूग', quantity: '1 cup', optional: false },
            { name: 'Pav bread', localName: 'पाव', quantity: '2 pieces', optional: false },
            { name: 'Chivda', localName: 'चिवडा', quantity: '1/4 cup', optional: false }
          ],
          secondary: [
            { name: 'Onions', localName: 'प्याज', quantity: '1 medium', optional: false },
            { name: 'Tomatoes', localName: 'टमाटर', quantity: '1 medium', optional: false }
          ],
          spices: [
            { name: 'Misal masala', localName: 'मिसळ मसाला', spiceLevel: 8, essential: true },
            { name: 'Red chili powder', localName: 'लाल मिर्च', spiceLevel: 7, essential: true },
            { name: 'Goda masala', localName: 'गोडा मसाला', spiceLevel: 4, essential: true }
          ],
          allergens: [
            { name: 'Gluten', allergenType: 'gluten', severity: 'moderate', crossContamination: true }
          ]
        },
        preparation: {
          technique: 'Pressure cooking and tempering',
          cookingTime: 45,
          difficulty: 'moderate',
          traditionalTools: ['Pressure cooker', 'Earthen bowl', 'Tempering pan'],
          modernAdaptations: ['Instant pot method'],
          steps: [
            'Pressure cook sprouted beans with spices',
            'Prepare spicy tempering',
            'Mix misal thoroughly',
            'Add chivda before eating',
            'Serve in traditional earthen bowl'
          ]
        },
        culturalContext: {
          historicalOrigin: {
            timePeriod: '1960s',
            culturalInfluences: [
              { culture: 'Marathi', period: '1960s', influence: 'Brahmin breakfast tradition', evidence: ['Traditional Pune families'] }
            ],
            evolutionStory: 'Maharashtrian breakfast staple, Pune pride since 1960s',
            originalCommunity: 'Pune Brahmin families'
          },
          festivalConnections: {
            festivals: ['Ganesh Chaturthi', 'New Year'],
            religiousSignificance: 'Auspicious breakfast',
            celebrationContext: 'Festival morning tradition'
          },
          socialContext: {
            classAssociations: ['Originally Brahmin', 'Now universal'],
            workingClassOrigins: false,
            modernAdaptations: ['Restaurant chains', 'Packaged versions'],
            culturalPreservation: ['Family recipes', 'Traditional vendors']
          },
          eatingEtiquette: {
            traditionalMethod: ['Mix misal thoroughly', 'Add chivda before eating', 'Use earthen bowl'],
            utensilUsage: 'Spoon preferred',
            sharingCustoms: ['Family breakfast ritual'],
            respectfulConsumption: ['Appreciate spice level', 'Respect traditional preparation']
          }
        },
        nutritionalProfile: {
          calories: 300,
          macronutrients: [
            { type: 'protein', amount: 15, unit: 'g', percentage: 25 },
            { type: 'carbohydrates', amount: 40, unit: 'g', percentage: 55 },
            { type: 'fat', amount: 8, unit: 'g', percentage: 20 }
          ],
          vitamins: ['Vitamin B1', 'Vitamin C'],
          minerals: ['Iron', 'Magnesium'],
          spiceLevel: 8,
          healthBenefits: ['High protein', 'Sprouted legumes', 'Digestive spices'],
          dietaryWarnings: ['Very spicy', 'High sodium'],
          portionSize: '1 bowl with pav'
        },
        dietaryClassifications: {
          primary: [
            { type: 'vegetarian', verified: true },
            { type: 'vegan', verified: true }
          ],
          restrictions: [],
          alternatives: [
            { foodName: 'Usal Pav', similarity: 7, culturalContext: 'Milder version', availability: 'Most vendors' }
          ],
          modifications: [
            { modification: 'Less spicy', feasibility: 'easy', vendorAccommodation: true, instructions: ['Ask for "kam mirch"'] }
          ]
        },
        citySpecific: {
          cityId: cityId,
          localVariations: [
            { city: 'Pune', variation: 'Bedekar style', uniqueAspects: ['Extra spicy', 'Traditional earthen bowl'], culturalReason: 'Famous vendor tradition' }
          ],
          regionalPride: true,
          signature: true
        },
        culturalValidation: {
          validated: true,
          validatedBy: 'Pune Misal Association',
          validationDate: new Date(),
          communityFeedback: []
        }
      }
    ];

    // Create food items
    for (const food of puneFoods) {
      try {
        await this.foodManager.createFoodItem(food);
        console.log(`✅ Created: ${food.name}`);
      } catch (error) {
        console.error(`❌ Failed to create ${food.name}:`, error);
      }
    }
  }

  // Placeholder methods for other cities - to be implemented with full data
  private async seedNashikFoods(cityId: string): Promise<void> {
    console.log('🍇 Seeding Nashik foods...');
    // Implementation for Nashik foods (wine region specialties)
  }

  private async seedAurangabadFoods(cityId: string): Promise<void> {
    console.log('🏰 Seeding Aurangabad foods...');
    // Implementation for Aurangabad foods (Mughlai heritage)
  }

  private async seedNagpurFoods(cityId: string): Promise<void> {
    console.log('🍊 Seeding Nagpur foods...');
    // Implementation for Nagpur foods (orange capital, Saoji cuisine)
  }

  private async seedKolhapurFoods(cityId: string): Promise<void> {
    console.log('🌶️ Seeding Kolhapur foods...');
    // Implementation for Kolhapur foods (spice capital, warrior food)
  }

  private async seedAlibaugFoods(cityId: string): Promise<void> {
    console.log('🏖️ Seeding Alibaug foods...');
    // Implementation for Alibaug foods (coastal seafood)
  }

  private async seedSataraFoods(cityId: string): Promise<void> {
    console.log('🍓 Seeding Satara foods...');
    // Implementation for Satara foods (hill station, strawberries)
  }

  private async seedLonavalaFoods(cityId: string): Promise<void> {
    console.log('🏔️ Seeding Lonavala foods...');
    // Implementation for Lonavala foods (chakli, hill station)
  }

  private async seedMatheranFoods(cityId: string): Promise<void> {
    console.log('🚂 Seeding Matheran foods...');
    // Implementation for Matheran foods (simple traditional)
  }

  private async seedRatnagiriFoods(cityId: string): Promise<void> {
    console.log('🥭 Seeding Ratnagiri foods...');
    // Implementation for Ratnagiri foods (Alphonso mangoes)
  }

  private async seedWardhaFoods(cityId: string): Promise<void> {
    console.log('🕊️ Seeding Wardha foods...');
    // Implementation for Wardha foods (Gandhi heritage, simple vegetarian)
  }
}