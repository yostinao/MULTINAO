
import {
  createCharacterEvaluation as evaluate,
} from '../createCharacterEvaluation'

// Attribute order:
// Strength, Speed, Endurance, Intelligence,
// Combat, Quirk, Quirk Control.

export const CLASS_1A_EVALUATIONS = [
  evaluate(
    'izuku-midoriya',
    [100, 100, 96, 87, 94, 100, 93],
    [
      'Maximum demonstrated One For All physical output.',
      'Exceptional acceleration using Gearshift and Fa Jin.',
      'Extreme damage tolerance despite physical backlash.',
      'Advanced analytical and tactical reasoning.',
      'Highly adaptive combat using multiple abilities.',
      'One For All combined with inherited abilities.',
      'Advanced mastery with remaining physical limitations.',
    ],
  ),

  evaluate(
    'katsuki-bakugo',
    [84, 97, 91, 88, 95, 94, 97],
    [
      'Powerful physical attacks and enhanced explosive propulsion.',
      'Exceptional mobility and awakened Explosion acceleration.',
      'Continued fighting through severe injuries.',
      'Excellent academic performance and tactical reasoning.',
      'Outstanding improvisation, precision and combat instincts.',
      'Highly destructive and versatile Explosion quirk.',
      'Exceptional precision and creative explosive techniques.',
    ],
  ),

  evaluate(
    'shoto-todoroki',
    [65, 84, 88, 78, 85, 96, 92],
    [
      'Above-average physical strength and trained conditioning.',
      'Fast movement using ice and fire propulsion.',
      'Strong thermal tolerance and demonstrated stamina.',
      'Good academic and tactical performance.',
      'Effective area control and adaptation against opponents.',
      'Large-scale fire and ice generation.',
      'Advanced temperature regulation and Phosphor technique.',
    ],
  ),

  evaluate(
    'ochaco-uraraka',
    [40, 55, 65, 72, 76, 91, 85],
    [
      'Trained physical ability without major strength enhancement.',
      'Agile movement and gravity-assisted mobility.',
      'Continued fighting despite injuries and exhaustion.',
      'Creative application of gravity and tactical reasoning.',
      'Close-quarters training and practical combat experience.',
      'Awakened Zero Gravity with large-scale applications.',
      'Improved precision with some remaining limitations.',
    ],
  ),

  evaluate(
    'tenya-iida',
    [70, 94, 76, 80, 78, 78, 94],
    [
      'Powerful engine-assisted physical kicks.',
      'Exceptional running speed through Recipro Turbo.',
      'Strong conditioning with engine overheating limitations.',
      'Excellent discipline and academic performance.',
      'Effective high-speed attacks and rescue maneuvers.',
      'Engine provides exceptional mobility and offensive utility.',
      'Excellent mastery of engine output and acceleration.',
    ],
  ),

  evaluate(
    'eijiro-kirishima',
    [79, 49, 92, 48, 75, 79, 91],
    [
      'Strong physical attacks enhanced by Hardening.',
      'Moderate movement speed without speed specialization.',
      'Unbreakable provides exceptional damage resistance.',
      'Limited demonstrated analytical specialization.',
      'Strong close-range defensive combat.',
      'Powerful defensive and offensive hardening.',
      'Excellent control of advanced hardening forms.',
    ],
  ),

  evaluate(
    'denki-kaminari',
    [35, 45, 48, 48, 49, 83, 65],
    [
      'Ordinary trained physical strength.',
      'Moderate mobility without speed enhancement.',
      'Average physical durability with electrical overload risks.',
      'Uneven academic performance and tactical reasoning.',
      'Effective ranged support but limited close combat.',
      'High-output electricity with significant offensive utility.',
      'Improved targeting but persistent overload limitations.',
    ],
  ),

  evaluate(
    'momo-yaoyorozu',
    [37, 43, 49, 95, 66, 91, 90],
    [
      'Trained physical strength without enhancement.',
      'Limited demonstrated movement specialization.',
      'Moderate endurance with lipid consumption limitations.',
      'Exceptional scientific knowledge and strategic planning.',
      'Strong preparation and equipment-based combat.',
      'Creation offers exceptional versatility and utility.',
      'Advanced knowledge and precise object creation.',
    ],
  ),

  evaluate(
    'fumikage-tokoyami',
    [94, 83, 76, 73, 85, 96, 86],
    [
      'Dark Shadow demonstrates tremendous applied physical force.',
      'Aerial mobility through Dark Shadow.',
      'Strong defensive coverage with light-related limitations.',
      'Good tactical judgment and situational awareness.',
      'Effective offensive and defensive Dark Shadow techniques.',
      'Exceptional power under favorable darkness conditions.',
      'Advanced mastery with environmental control limitations.',
    ],
  ),

  evaluate(
    'tsuyu-asui',
    [61, 72, 65, 82, 77, 69, 93],
    [
      'Enhanced jumping and tongue-based physical strength.',
      'Excellent swimming and agile movement.',
      'Good conditioning with sensitivity to cold.',
      'Strong situational analysis and practical judgment.',
      'Versatile rescue and close-range combat techniques.',
      'Multiple useful frog-related biological abilities.',
      'Highly consistent and precise use of her abilities.',
    ],
  ),

  evaluate(
    'mina-ashido',
    [43, 69, 65, 58, 72, 83, 89],
    [
      'Moderate physical strength and athletic conditioning.',
      'Agile movement using acid-assisted sliding.',
      'Good stamina with limits from high acid output.',
      'Creative practical thinking and moderate academics.',
      'Effective mobility and acid-based combat.',
      'Powerful corrosive effects and defensive applications.',
      'Advanced control of acidity and viscosity.',
    ],
  ),

  evaluate(
    'kyoka-jiro',
    [35, 46, 60, 74, 66, 74, 88],
    [
      'Ordinary trained physical strength.',
      'Moderate movement speed without enhancement.',
      'Demonstrated courage and injury tolerance in battle.',
      'Good analytical ability and reconnaissance skills.',
      'Effective sound-based attacks and team support.',
      'Useful reconnaissance and destructive sound amplification.',
      'Precise sound manipulation and equipment coordination.',
    ],
  ),

  evaluate(
    'hanta-sero',
    [44, 73, 55, 66, 67, 65, 89],
    [
      'Moderate physical strength and tape-assisted pulling.',
      'Fast aerial movement using tape.',
      'Average durability with tape production limitations.',
      'Good practical and spatial reasoning.',
      'Effective restraint and mobility-based combat.',
      'Versatile tape with movement and capture utility.',
      'Consistent and creative tape application.',
    ],
  ),

  evaluate(
    'mezo-shoji',
    [77, 59, 78, 73, 77, 72, 91],
    [
      'Considerable physical strength from multiple arms.',
      'Good mobility despite a large body.',
      'Strong conditioning and demonstrated injury tolerance.',
      'Good observation, judgment and reconnaissance.',
      'Effective multi-limb combat and defensive techniques.',
      'Versatile sensory and limb replication abilities.',
      'Excellent coordination of replicated body parts.',
    ],
  ),

  evaluate(
    'mashirao-ojiro',
    [65, 66, 65, 59, 83, 49, 94],
    [
      'Strong muscular tail and trained physical attacks.',
      'Good agility through tail-assisted movement.',
      'Strong martial arts conditioning.',
      'Competent judgment without exceptional intellectual feats.',
      'Advanced martial arts and close-quarters technique.',
      'Useful but relatively limited Tail quirk.',
      'Highly refined integration of Tail into martial arts.',
    ],
  ),

  evaluate(
    'yuga-aoyama',
    [30, 42, 45, 58, 54, 69, 58],
    [
      'Limited demonstrated physical strength.',
      'Moderate laser-assisted mobility.',
      'Physical discomfort restricts sustained quirk usage.',
      'Moderate tactical and practical reasoning.',
      'Useful ranged attacks with limited combat versatility.',
      'Powerful laser with significant bodily limitations.',
      'Improved precision but persistent physical incompatibility.',
    ],
  ),

  evaluate(
    'toru-hagakure',
    [29, 47, 43, 58, 52, 77, 78],
    [
      'Limited demonstrated physical strength.',
      'Ordinary mobility with stealth advantages.',
      'Limited demonstrated physical durability.',
      'Competent practical and cooperative reasoning.',
      'Effective stealth and light-based support.',
      'Permanent invisibility and light refraction abilities.',
      'Improved manipulation of refracted light.',
    ],
  ),

  evaluate(
    'minoru-mineta',
    [27, 48, 43, 79, 61, 55, 84],
    [
      'Low demonstrated physical strength.',
      'Useful bouncing mobility through Pop Off.',
      'Limited durability with production-related bleeding.',
      'Strong academic and creative tactical performance.',
      'Effective traps and restraint despite physical limitations.',
      'Adhesive projectiles with strong capture utility.',
      'Creative and precise use of adhesive spheres.',
    ],
  ),

  evaluate(
    'koji-koda',
    [53, 34, 54, 56, 42, 73, 77],
    [
      'Moderate strength associated with his physical build.',
      'Limited demonstrated movement speed.',
      'Moderate durability and limited combat evidence.',
      'Competent judgment and animal-related understanding.',
      'Limited direct combat with useful support capabilities.',
      'Animal communication with expanded demonstrated range.',
      'Improved communication and command of animals.',
    ],
  ),

  evaluate(
    'rikido-sato',
    [79, 43, 66, 44, 58, 61, 72],
    [
      'Significant sugar-enhanced physical strength.',
      'Moderate speed without specialized mobility.',
      'Good physical conditioning with temporary enhancement.',
      'Sugar Rush temporarily reduces cognitive performance.',
      'Effective straightforward close-range attacks.',
      'Useful physical enhancement with duration limitations.',
      'Competent regulation of sugar intake and output.',
    ],
  ),
]
