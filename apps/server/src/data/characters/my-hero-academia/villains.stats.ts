
import {
  createCharacterEvaluation as evaluate,
} from '../createCharacterEvaluation'

// Attribute order:
// Strength, Speed, Endurance, Intelligence,
// Combat, Quirk, Quirk Control.

export const VILLAIN_EVALUATIONS = [
  evaluate(
    'all-for-one',
    [99, 98, 98, 99, 99, 100, 100],
    [
      'Exceptional physical output through compatible enhancement quirks.',
      'Outstanding acceleration and combat reactions.',
      'Extreme damage tolerance and physical enhancement.',
      'Exceptional long-term planning and quirk analysis.',
      'Extensive experience and advanced combat adaptation.',
      'Exceptional ability acquisition and combination potential.',
      'Outstanding mastery of multiple acquired abilities.',
    ],
  ),

  evaluate(
    'tomura-shigaraki',
    [100, 99, 100, 81, 96, 100, 95],
    [
      'Exceptional physical strength after bodily modification.',
      'Outstanding movement and reaction speed.',
      'Extreme physical durability and regeneration.',
      'Advanced strategic development and tactical reasoning.',
      'Exceptional adaptation against powerful opponents.',
      'Awakened Decay and acquired All For One abilities.',
      'Advanced control with remaining integration limitations.',
    ],
  ),

  evaluate(
    'dabi',
    [49, 65, 87, 79, 83, 96, 78],
    [
      'Moderate conventional physical strength.',
      'Effective movement and combat reactions.',
      'Exceptional pain tolerance despite severe bodily damage.',
      'Strong planning and psychological manipulation.',
      'Effective ranged combat and large-scale offense.',
      'Extremely powerful flames with severe physical drawbacks.',
      'Advanced flame manipulation limited by bodily incompatibility.',
    ],
  ),

  evaluate(
    'himiko-toga',
    [43, 86, 74, 82, 91, 94, 89],
    [
      'Good conventional physical conditioning.',
      'Exceptional agility and evasive movement.',
      'Strong injury tolerance and sustained combat performance.',
      'Advanced deception and behavioral observation.',
      'Exceptional stealth and close-range combat techniques.',
      'Transform enables impersonation and conditional quirk usage.',
      'Advanced transformation with emotional and biological restrictions.',
    ],
  ),

  evaluate(
    'twice',
    [45, 56, 65, 71, 75, 97, 90],
    [
      'Moderate conventional physical strength.',
      'Good mobility and trained combat reactions.',
      'Strong determination and moderate physical durability.',
      'Creative application of duplication mechanics.',
      'Effective numerical advantage and coordinated attacks.',
      'Double provides exceptional duplication potential.',
      'Advanced mass duplication after overcoming psychological restrictions.',
    ],
  ),

  evaluate(
    'spinner',
    [89, 55, 86, 45, 69, 78, 51],
    [
      'Exceptional physical enhancement through Body Bulk.',
      'Moderate movement with limitations from enlarged body size.',
      'High durability through acquired physical enhancements.',
      'Significant cognitive limitations during enhanced transformation.',
      'Effective physical offense with limited technical proficiency.',
      'Multiple biological enhancements and defensive abilities.',
      'Limited ability to manage newly acquired quirks.',
    ],
  ),

  evaluate(
    'mr-compress',
    [43, 65, 71, 83, 85, 91, 94],
    [
      'Moderate conventional physical strength.',
      'Excellent agility and escape-oriented movement.',
      'Strong determination and demonstrated injury tolerance.',
      'Advanced deception and creative escape planning.',
      'Effective restraint and surprise-based combat.',
      'Powerful compression with contact-based activation.',
      'Exceptional precision in compression and release techniques.',
    ],
  ),

  evaluate(
    'kurogiri',
    [30, 58, 68, 80, 76, 95, 95],
    [
      'Limited demonstrated conventional physical strength.',
      'Moderate direct movement with exceptional portal utility.',
      'Unusual body composition with specific vulnerabilities.',
      'Strong coordination and situational judgment.',
      'Effective defensive redirection and battlefield support.',
      'Exceptional spatial transportation through Warp Gate.',
      'Excellent precision and simultaneous portal management.',
    ],
  ),

  evaluate(
    'magne',
    [71, 53, 65, 62, 76, 78, 85],
    [
      'Strong physical conditioning and heavy equipment handling.',
      'Good movement and combat reactions.',
      'Moderate demonstrated physical endurance.',
      'Competent practical judgment and coordination.',
      'Effective close-range combat and positional manipulation.',
      'Useful attraction and repulsion of affected targets.',
      'Advanced control of magnetic interactions.',
    ],
  ),

  evaluate(
    'muscular',
    [96, 86, 94, 35, 83, 90, 92],
    [
      'Exceptional physical strength through Muscle Augmentation.',
      'Rapid movement through enhanced muscular output.',
      'Exceptional durability provided by reinforced muscle layers.',
      'Limited planning and analytical combat reasoning.',
      'Powerful aggressive combat with straightforward techniques.',
      'Extremely effective muscular enhancement.',
      'Advanced manipulation of additional muscle fibers.',
    ],
  ),

  evaluate(
    'moonfish',
    [62, 74, 70, 29, 80, 84, 87],
    [
      'Considerable applied force through extended teeth.',
      'Rapid movement using tooth-based propulsion.',
      'Strong sustained combat performance.',
      'Limited demonstrated rational and analytical judgment.',
      'Effective multidirectional offensive techniques.',
      'Versatile extension and manipulation of sharpened teeth.',
      'Advanced simultaneous control of multiple extensions.',
    ],
  ),

  evaluate(
    'mustard',
    [24, 35, 37, 67, 48, 81, 74],
    [
      'Limited demonstrated physical strength.',
      'Limited demonstrated movement speed.',
      'Low demonstrated physical durability.',
      'Effective environmental awareness and tactical preparation.',
      'Useful ranged pressure with limited direct combat proficiency.',
      'Powerful incapacitating gas with personal exposure limitations.',
      'Competent gas generation and detection of disturbances.',
    ],
  ),

  evaluate(
    'gigantomachia',
    [100, 89, 100, 28, 86, 96, 90],
    [
      'Exceptional large-scale physical strength.',
      'Extremely fast large-scale movement despite enormous size.',
      'Outstanding stamina, durability and pain resistance.',
      'Limited independent strategic and analytical reasoning.',
      'Powerful physical combat against multiple opponents.',
      'Multiple complementary physical enhancement abilities.',
      'Effective integration of multiple biological enhancements.',
    ],
  ),

  evaluate(
    'dr-garaki',
    [10, 15, 26, 99, 12, 61, 85],
    [
      'Very limited demonstrated physical strength.',
      'Low demonstrated movement speed.',
      'Limited physical durability despite extended lifespan.',
      'Exceptional scientific knowledge and biological engineering.',
      'Minimal demonstrated direct combat proficiency.',
      'Life Force provides exceptional longevity with physical limitations.',
      'Consistent use of longevity with limited active control evidence.',
    ],
  ),

  // ==========================================
  // NOMU
  // ==========================================

  evaluate(
    'usj-nomu',
    [99, 93, 99, 12, 75, 94, 85],
    [
      'Exceptional engineered physical strength.',
      'Extremely rapid movement and physical reactions.',
      'Exceptional shock absorption and regeneration.',
      'Minimal demonstrated independent cognitive ability.',
      'Effective physical offense with limited tactical independence.',
      'Powerful combination of defensive abilities.',
      'Effective automatic use of engineered abilities.',
    ],
  ),

  evaluate(
    'hood',
    [95, 93, 98, 61, 89, 95, 94],
    [
      'Exceptional engineered physical power.',
      'Extremely fast flight and combat movement.',
      'Outstanding regeneration and physical durability.',
      'Demonstrated independent reasoning and target assessment.',
      'Advanced adaptation and offensive coordination.',
      'Multiple complementary offensive and regenerative abilities.',
      'Excellent simultaneous use of multiple quirks.',
    ],
  ),

  // ==========================================
  // SHIE HASSAIKAI
  // ==========================================

  evaluate(
    'overhaul',
    [94, 81, 94, 92, 90, 98, 96],
    [
      'Exceptional physical force in demonstrated fusion forms.',
      'Rapid attacks and movement during enhanced transformations.',
      'Powerful reconstruction and enhanced physical durability.',
      'Exceptional planning and scientific understanding.',
      'Advanced battlefield manipulation and combat adaptation.',
      'Extremely versatile disassembly and reconstruction ability.',
      'Exceptional precision in complex reconstruction techniques.',
    ],
  ),

  evaluate(
    'rappa',
    [86, 79, 88, 42, 92, 77, 91],
    [
      'Exceptional repeated physical striking power.',
      'Extremely fast arm movements and attack execution.',
      'Outstanding close-range combat endurance.',
      'Limited demonstrated strategic and analytical specialization.',
      'Exceptional direct combat technique and experience.',
      'Powerful acceleration of repeated arm movements.',
      'Excellent sustained application of Strongarm.',
    ],
  ),

  evaluate(
    'tengai',
    [32, 37, 78, 71, 68, 84, 92],
    [
      'Limited demonstrated conventional physical strength.',
      'Limited demonstrated high-speed movement.',
      'Strong effective protection through defensive barriers.',
      'Good tactical judgment and defensive coordination.',
      'Effective defensive support with limited direct offense.',
      'Powerful barrier generation with demonstrated limits.',
      'Excellent defensive placement and barrier maintenance.',
    ],
  ),

  // ==========================================
  // META LIBERATION ARMY
  // ==========================================

  evaluate(
    're-destro',
    [96, 83, 94, 90, 89, 94, 91],
    [
      'Exceptional physical enhancement through accumulated stress.',
      'Rapid movement despite increased body size.',
      'Exceptional durability in enhanced transformations.',
      'Advanced organizational leadership and strategic planning.',
      'Effective large-scale physical combat and adaptation.',
      'Extremely powerful stress-based physical enhancement.',
      'Advanced regulation of accumulated stress and transformations.',
    ],
  ),

  evaluate(
    'geten',
    [37, 77, 68, 72, 87, 92, 98],
    [
      'Moderate conventional physical strength.',
      'Effective movement using manipulated ice.',
      'Strong sustained output with limited direct durability.',
      'Good battlefield awareness and environmental reasoning.',
      'Advanced large-scale ranged combat.',
      'Exceptional manipulation of existing ice and temperature.',
      'Outstanding mastery of extensive ice structures.',
    ],
  ),

  evaluate(
    'skeptic',
    [27, 35, 39, 96, 60, 84, 90],
    [
      'Limited demonstrated conventional physical strength.',
      'Limited demonstrated movement specialization.',
      'Low demonstrated physical durability.',
      'Exceptional technological expertise and information analysis.',
      'Effective indirect combat through controlled constructs.',
      'Versatile humanoid construct creation and manipulation.',
      'Advanced coordination of multiple controlled constructs.',
    ],
  ),

  // ==========================================
  // OTHER VILLAINS
  // ==========================================

  evaluate(
    'stain',
    [67, 85, 86, 84, 98, 81, 96],
    [
      'Strong physical conditioning and trained striking power.',
      'Exceptional agility and evasive combat movement.',
      'Outstanding pain tolerance and sustained combat performance.',
      'Advanced opponent analysis and tactical awareness.',
      'Exceptional weapon proficiency and close-range combat.',
      'Powerful temporary paralysis with activation restrictions.',
      'Exceptional timing and precise application of Bloodcurdle.',
    ],
  ),
]
