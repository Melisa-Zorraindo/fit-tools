# Fitness tools

A lightweight TypeScript library for common strength training and nutrition calculations.
It provides formulas for energy expenditure, macronutrients, and one-rep max estimations, designed for use in Node.js and modern frontend frameworks.

## Features

**Energy & nutrition**
- BMR (Basal Metabolic Rate):
  - using the Harris–Benedict equation
  - using the Mifflin-StJeor equation
- TDEE (Total Daily Energy Expenditure) with activity level and goal adjustments
- Daily macronutrient distribution calculator
- Body fat calculator:
  - using the U.S. Navy formula
  - using the American Diabetes Association formula
- BMI (Body Mass Index) calculator

**Strength training**
- One-rep max (1RM) estimation formulas:
  - Brzycki
  - Epley
  - Lombardi
  - O’Conner
  - Tuchscherer (RPE-based)
- Weight-to-lift calculator based on target reps, RPE, and 1RM

## Installation

```bash
npm install fit-tools
```

## Usage

This package works in Node.js (Node 20+) and in modern frontend frameworks such as React, Vue, and Svelte.

### Importing

**Using EMS**

```typescript
import { calculateBmrHarrisBenedict, calculateTdee, calculateMacros } from 'fit-tools';
```

**Importing types**

```typescript
import type { ActivityLevel, Goal } from 'fit-tools';
```

**Using CommonJS**

```javascript
const { calculateBmrHarrisBenedict, calculateTdee, calculateMacros } = require('fit-tools');
```

### Calculations

#### Basal Metabolic Rate (BMR - Harris-Benedict formula)

Calculates daily calories burned at rest using the Harris-Benedict equation.

*Parameters*

- gender: 'male' | 'female'
- age: integer
- weight: integer | float - in kilograms
- height: integer - in centimeters

*Returns*
- bmr: integer - in calories. Rounded down

*Example*
```typescript
const bmr = calculateBmrHarrisBenedict('female', 30, 65, 170);

console.log(bmr);
// 1443
```

#### Basal Metabolic Rate (BMR - Mifflin-St Jeor formula)

Calculates daily calories burned at rest using the Mifflin-St Jeor equation.

*Parameters*

- gender: 'male' | 'female'
- age: integer
- weight: integer | float - in kilograms
- height: integer - in centimeters

> If gender is anything other than 'female' or 'male', it assumes 'male' instead
> of throwing.

*Returns*
- bmr: integer - in calories. Rounded down

*Example*
```typescript
const bmr = calculateBmrMifflinStJeor('male', 53, 90.5, 175);

console.log(bmr);
// 1401
```

#### Total Daily Energy Expenditure (TDEE)

Calculates daily calorie needs based on BMR, activity level, and goal.

*Parameters*

- bmr: integer - in calories
- activityLevel: 'sedentary' | 'light' | 'moderate' | 'heavy' | 'veryHeavy'
- goal: 'moderateLose' | 'mildLose' | 'maintain' | 'mildGain' | 'moderateGain'

*Returns*

- tdee: integer - in calories. Rounded down

*Example*
```typescript
const tdee = calculateTdee(1401, 'moderate', 'maintain');

console.log(tdee);
// 2171
```

##### About `activityLevel`:

| Label | Training | Daily life |
| --- | --- | --- |
| `sedentary` | Little to no exercise | Desk job, mostly sitting |
| `light` | 1-3 sessions per week | Moderate daily walking |
| `moderate` | 3-5 sessions per week | Semi-active job (e.g. teacher, retail) |
| `heavy` | 6-7 sessions per week | Physically demanding job (e.g. construction, nursing) |
| `veryHeavy` | 2 sessions per day | Very high overall activity |

##### About `goal`:

| Label | Meaning | Effect on calories |
| --- | --- | --- |
| `moderateLose` | Faster, more aggressive fat loss | Larger deficit, 15% below maintenance |
| `mildLose` | Slow, sustainable fat loss | Small deficit, 10% below maintenance |
| `maintain` | Keep current weight | No adjustment (TDEE = maintenance) |
| `mildGain` | Slow, lean weight gain | Small surplus, 10% above maintenance |
| `moderateGain` | Faster weight gain | Larger surplus, 15% above maintenance |

#### Macronutrients (Daily macronutrient distribution)

Calculates daily grams of carbohydrates, fat, and protein from a given TDEE.

*Parameters*

- tdee: integer - in calories
- carbs?: integer - percentage of calories from carbs (0-100)
- fat?: integer - percentage of calories from fat (0-100)
- protein?: integer - percentage of calories from protein (0-100). Must be provided if weight is not provided
- weight?: integer | float - in kilograms. Must be provided if protein is not provided

> Macronutrient percentages must total 100 when all are provided. If protein is omitted, protein is calculated from body weight at 2 g per kg (`protein grams = weight * 2`). Carbs and fat then share the remaining calories: if both are provided, they are scaled proportionally (keeping their ratio) to fill those calories.

*Returns*

- macros: { carbs: integer, fat: integer, protein: integer} - grams of each macro per day

*Examples*

Using protein percentage:
```typescript
const macros = calculateMacros(2171, 40, 30, 30);

console.log(macros);
// { carbs: 217, fat: 72, protein: 162 }
```
Using body weight:
```typescript
const macros = calculateMacros(2171, 40, 30, undefined, 65);

console.log(macros)
// { carbs: 235, fat: 78, protein: 130 }
```

#### Body fat percentage (U.S. Navy formula)

Calculates the estimated body fat percentage using the U.S Navy method.

*Parameters*

- gender: 'male' | 'female'
- waist: integer - in centimeters. Waist circumference measured at navel level
- neck: integer - in centimeters. Neck circumference measured below the Adam's apple
- height: integer - in centimeters
- hip?: integer - in centimeters. Hip circumference measured at the widest point of the glutes.

> It is recommended to provide hip circumference with gender 'female' to obtain a closer estimate to reality. Providing hip circumference with gender 'male' has no effect in the calculation.

*Returns*
- body fat percentage: float

*Example*
```typescript
const bodyFat = calculateBodyFatPercentage('female', 80, 27, 163, 100);

console.log(bodyFat);
// 35.32
```

#### Body fat percentage (American Diabetes Association formula)

Calculates the estimated body fat percentage using the American Diabetes Association formula.

*Parameters*

- age: integer
- gender: 'male' | 'female'
- weight: integer | float - in kilograms
- height: integer - in centimeters

*Returns*
- body fat percentage: float

*Example*
```typescript
const bodyFat = calculateBodyFatPercentageAda(42, 'female', 58, 163);

console.log(bodyFat);
// 31.12
```

#### BMI (Body Mass Idex)

Calculates the estimated body mass index.

*Parameters*

- weight: integer | float - in kilograms
- height: integer - in centimeters

*Returns*
- BMI: { index: integer | float, category: BmiCategory } - an object containing the index and the category.

> BmiCategory is an enum with the following values: 'underweight' | 'healthy' | 'overweight' | 'class 1 obesity' |'class 2 obesity' | 'class 3 obesity';

> `index` is purposefully not rounded down to avoid rounding that would cause the category to be under or above the real category.

*Example*
```typescript
const bmi = calculateBmi(60, 163);

console.log(bmi);
// { index: 22.582709172343712, category: "healthy" }
```

#### One-Rep Max (1RM) estimation

##### Brzycki formula

*Parameters*

- liftedReps: integer - repetitions performed
- liftedWeight: integer | float - lifted weight in kilograms

*Returns*
- 1RM: integer | float - in kg. Rounded down to one decimal place

*Example*
```typescript
const orm = calculateOneRepMaxBrzycki(5, 100);

console.log(orm);
// 112.5
```

##### Epley formula

*Parameters*

- liftedReps: integer - repetitions performed
- liftedWeight: integer | float - lifted weight in kilograms

*Returns*
- 1RM: float - in kg. Rounded down to one decimal place

*Example*
```typescript
const orm = calculateOneRepMaxEpley(5, 100);

console.log(orm);
// 116.7
```

##### Lombardi formula

*Parameters*

- liftedReps: integer - repetitions performed
- liftedWeight: integer | float - lifted weight in kilograms

*Returns*
- 1RM: float - in kg. Rounded down to one decimal place

*Example*
```typescript
const orm = calculateOneRepMaxLombardi(5, 100);

console.log(orm);
// 117.5
```

##### O'Conner formula

*Parameters*

- liftedReps: integer - repetitions performed
- liftedWeight: integer | float - lifted weight in kilograms

*Returns*
- 1RM: float - in kg. Rounded down to one decimal place

*Example*
```typescript
const orm = calculateOneRepMaxOConner(5, 100);

console.log(orm);
// 112.5
```

##### Tuchscherer formula

Estimates one-rep max using reps, RPE (rate of perceived exertion), and lifted weight.

*Parameters*

- liftedReps: integer - repetitions performed
- liftedRpe: integer | float - rate of perceived exertion. Valid range: 6.5 to 10, in increments of 0.5
- liftedWeight: integer | float - lifted weight in kilograms

*Returns*
- 1RM: float - in kg. Rounded down to one decimal place

*Example*
```typescript
const orm = calculateOneRepMaxTuchscherer(5, 8.5, 100);

console.log(orm);
// 121.4
```

#### Estimated weight to lift

Calculates the recommended training weight, given a known one-rep max.

> Although it uses similar inputs to the Tuchscherer formula, this function does not estimate 1RM - it derives a working weight from an existing 1RM.

*Parameters*

- desiredReps: integer - repetitions to perform
- desiredRpe: integer | float - desired rate of perceived exertion. Valid range: 6.5 to 10, in increments of 0.5
- oneRepMax: integer | float - in kilograms

*Returns*
- estimated weigth to lift: float - in kg. Rounded down to one decimal place

*Example*
```typescript
const weight = calculateWeightToLift(5, 8, 100);

console.log(weight);
// 81.1
```

## Important Note

This library does not perform input validation in order to remain lightweight and focused on calculations. Make sure all inputs are validated in your application to avoid unreliable results.

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add some new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

Please ensure your PR:
- Follows the existing code style
- Includes appropriate tests if adding new features
- Updates documentation as needed

## License

This project is licensed under the Unlicense License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions, please:
- Check existing [issues](https://github.com/Melisa-Zorraindo/fitness-calculators-package/issues)
- Open a new issue if needed

## Authors

- Melisa Zorraindo - [Website](https://melisazor.com)
