
import {
  createCharacterEvaluation as evaluate,
} from '../createCharacterEvaluation'

// Attribute order:
// Strength, Speed, Endurance, Intelligence,
// Combat, Quirk, Quirk Control.

export const INDEPENDENT_EVALUATIONS = [
  evaluate(
    'gentle-criminal',
    [54, 81, 72, 79, 84, 90, 96],
    [
      'Good physical conditioning and elastic-assisted attacks.',
      'Excellent mobility using elastic surfaces and air.',
      'Strong stamina during sustained elastic manipulation.',
      'Creative reasoning and environmental awareness.',
      'Advanced mobility-based combat and defensive techniques.',
      'Highly versatile manipulation of elasticity.',
      'Exceptional precision and creative elastic applications.',
    ],
  ),

  evaluate(
    'la-brava',
    [15, 26, 30, 97, 18, 83, 83],
    [
      'Limited demonstrated physical strength.',
      'Limited demonstrated movement specialization.',
      'Limited evidence of physical durability.',
      'Exceptional computer programming and hacking expertise.',
      'Minimal demonstrated direct combat proficiency.',
      'Powerful emotional enhancement of another individual.',
      'Effective activation with limited versatility and frequency.',
    ],
  ),

  evaluate(
    'lady-nagant',
    [62, 82, 80, 87, 97, 91, 99],
    [
      'Strong professional physical conditioning.',
      'Excellent reactions and mobility supported by Air Walk.',
      'Strong injury tolerance and sustained combat performance.',
      'Advanced tactical reasoning and trajectory calculation.',
      'Exceptional long-range combat precision and experience.',
      'Powerful Rifle ability combined with aerial positioning.',
      'Exceptional precision in projectile creation and trajectory control.',
    ],
  ),
]

export const OTHER_CHARACTER_EVALUATIONS = [
  evaluate(
    'mei-hatsume',
    [28, 40, 46, 98, 32, 56, 90],
    [
      'Limited demonstrated conventional physical strength.',
      'Moderate movement without inherent speed enhancement.',
      'Moderate tolerance of accidents during equipment testing.',
      'Exceptional engineering creativity and invention capabilities.',
      'Limited direct combat proficiency.',
      'Useful long-distance vision through Zoom.',
      'Advanced practical application of enhanced vision.',
    ],
  ),

  evaluate(
    'nezu',
    [12, 30, 35, 100, 35, 88, 98],
    [
      'Limited demonstrated direct physical strength.',
      'Limited demonstrated movement specialization.',
      'Limited direct physical endurance evidence.',
      'Exceptional reasoning, planning and problem-solving through High Specs.',
      'Excellent strategic preparation but limited direct combat evidence.',
      'High Specs grants extraordinary intellectual capabilities.',
      'Consistent and highly effective application of enhanced intelligence.',
    ],
  ),

  evaluate(
    'eri',
    [5, 12, 15, 25, 0, 98, 20],
    [
      'Very limited demonstrated physical strength.',
      'Limited movement speed and physical conditioning.',
      'Very limited demonstrated physical endurance.',
      'Developing intellectual capabilities with limited experience.',
      'No demonstrated trained combat proficiency.',
      'Rewind provides extraordinary biological reversal capabilities.',
      'Limited demonstrated control with significant activation risks.',
    ],
  ),

  evaluate(
    'yoichi-shigaraki',
    [18, 25, 20, 73, 15, 48, 25],
    [
      'Limited physical strength without accumulated successor power.',
      'Limited demonstrated movement speed.',
      'Physically fragile with limited endurance evidence.',
      'Strong moral reasoning and understanding of his circumstances.',
      'Very limited demonstrated combat proficiency.',
      'Original One For All before substantial power accumulation.',
      'Limited demonstrated active mastery of the original ability.',
    ],
  ),
]
