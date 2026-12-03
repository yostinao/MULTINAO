
import {
  createCharacterEvaluation as evaluate,
} from '../createCharacterEvaluation'

// Attribute order:
// Strength, Speed, Endurance, Intelligence,
// Combat, Quirk, Quirk Control.

export const PRO_HERO_EVALUATIONS = [
  evaluate(
    'all-might',
    [100, 98, 98, 83, 99, 99, 99],
    [
      'Exceptional One For All physical output.',
      'Extremely fast movement and combat reactions.',
      'Continued fighting despite severe physical limitations.',
      'Strong judgment and extensive heroic experience.',
      'Exceptional combat instincts and professional experience.',
      'Extremely powerful accumulated physical enhancement.',
      'Outstanding mastery of One For All physical output.',
    ],
  ),

  evaluate(
    'endeavor',
    [76, 88, 92, 87, 98, 96, 99],
    [
      'Exceptional physical conditioning and powerful grappling.',
      'Rapid movement through flame propulsion.',
      'Extreme stamina and tolerance despite overheating.',
      'Advanced tactical reasoning and investigative ability.',
      'Outstanding professional combat experience.',
      'Extremely powerful and versatile Hellflame.',
      'Exceptional flame shaping and temperature regulation.',
    ],
  ),

  evaluate(
    'hawks',
    [45, 96, 70, 93, 93, 92, 98],
    [
      'Moderate direct physical strength.',
      'Exceptional aerial speed and rapid reactions.',
      'Good conditioning with vulnerable feathers.',
      'Outstanding intelligence gathering and strategic deception.',
      'Advanced aerial combat and multitarget coordination.',
      'Versatile flight, reconnaissance and feather manipulation.',
      'Exceptional independent control of individual feathers.',
    ],
  ),

  evaluate(
    'best-jeanist',
    [45, 61, 77, 88, 91, 91, 99],
    [
      'Moderate direct physical strength.',
      'Effective movement using controlled fibers.',
      'Strong determination and sustained battlefield performance.',
      'Excellent tactical coordination and restraint planning.',
      'Advanced capture and multitarget combat techniques.',
      'Powerful manipulation of available textile fibers.',
      'Exceptional precision in large-scale fiber manipulation.',
    ],
  ),

  evaluate(
    'edgeshot',
    [49, 96, 78, 85, 96, 89, 99],
    [
      'Moderate conventional physical strength.',
      'Exceptional transformation speed and infiltration mobility.',
      'Strong endurance despite demanding body transformations.',
      'Advanced infiltration planning and tactical awareness.',
      'Exceptional precision and specialized combat technique.',
      'Versatile body compression and infiltration abilities.',
      'Exceptional microscopic precision demonstrated through Zenith.',
    ],
  ),

  evaluate(
    'mirko',
    [93, 94, 95, 68, 98, 84, 97],
    [
      'Exceptional rabbit-enhanced kicking power.',
      'Extremely fast movement, jumping and reactions.',
      'Outstanding combat performance despite severe injuries.',
      'Strong practical instincts with limited analytical evidence.',
      'Exceptional close-quarters combat and aggressive adaptation.',
      'Powerful physical enhancement through Rabbit.',
      'Outstanding integration of biological abilities into combat.',
    ],
  ),

  evaluate(
    'crust',
    [65, 54, 85, 66, 83, 82, 90],
    [
      'Strong professional physical conditioning.',
      'Moderate demonstrated movement speed.',
      'High defensive durability through generated shields.',
      'Competent professional tactical judgment.',
      'Effective defensive combat against powerful enemies.',
      'Versatile offensive and defensive shield generation.',
      'Advanced shield placement and defensive coordination.',
    ],
  ),

  evaluate(
    'kamui-woods',
    [77, 65, 75, 74, 84, 83, 94],
    [
      'Considerable physical force through wooden extensions.',
      'Effective movement through extended wooden limbs.',
      'Strong conditioning with vulnerability to fire.',
      'Good capture planning and situational judgment.',
      'Advanced restraint and multitarget capture techniques.',
      'Versatile wooden limb generation and manipulation.',
      'Excellent precision in large-scale restraint techniques.',
    ],
  ),

  evaluate(
    'wash',
    [39, 50, 66, 65, 65, 79, 88],
    [
      'Limited demonstrated physical strength.',
      'Moderate mobility through bubble applications.',
      'Limited direct endurance evidence.',
      'Competent professional rescue judgment.',
      'Limited direct combat evidence and effective support.',
      'Useful bubble generation for protection and rescue.',
      'Precise bubble application during rescue operations.',
    ],
  ),

  evaluate(
    'ryukyu',
    [92, 83, 90, 76, 90, 89, 95],
    [
      'Exceptional physical power in dragon form.',
      'Rapid aerial movement through dragon transformation.',
      'High durability and sustained combat performance.',
      'Strong leadership and situational judgment.',
      'Advanced physical combat and team coordination.',
      'Powerful dragon transformation with multiple physical benefits.',
      'Excellent mastery of transformation and aerial movement.',
    ],
  ),

  // ==========================================
  // U.A. HIGH SCHOOL TEACHERS
  // ==========================================

  evaluate(
    'shota-aizawa',
    [66, 75, 86, 92, 99, 94, 98],
    [
      'Strong conditioning and effective capture weapon techniques.',
      'Excellent agility and rapid combat reactions.',
      'Exceptional determination despite serious injuries.',
      'Outstanding ability analysis and tactical judgment.',
      'Exceptional close-quarters combat and capture expertise.',
      'Erasure neutralizes many opposing abilities with limitations.',
      'Exceptional target selection and management of activation.',
    ],
  ),

  evaluate(
    'present-mic',
    [43, 48, 62, 73, 80, 88, 95],
    [
      'Moderate conventional physical strength.',
      'Moderate movement without specialized speed enhancement.',
      'Good professional conditioning.',
      'Competent situational awareness and communication skills.',
      'Effective ranged and area-based combat.',
      'Extremely powerful sound generation.',
      'Excellent control of vocal output and directional equipment.',
    ],
  ),

  evaluate(
    'midnight',
    [44, 52, 64, 76, 82, 83, 93],
    [
      'Moderate trained physical strength.',
      'Good agility and professional reactions.',
      'Good conditioning and demonstrated injury tolerance.',
      'Strong psychological understanding and tactical judgment.',
      'Advanced restraint and incapacitation techniques.',
      'Powerful sleep-inducing ability with delivery limitations.',
      'Excellent regulation and application of Somnambulist.',
    ],
  ),

  evaluate(
    'cementoss',
    [53, 42, 73, 83, 84, 91, 95],
    [
      'Moderate conventional physical strength.',
      'Limited demonstrated high-speed movement.',
      'Strong defensive capabilities and sustained output.',
      'Advanced environmental and structural reasoning.',
      'Effective battlefield division and defensive coordination.',
      'Large-scale manipulation of cement-based structures.',
      'Excellent precision in complex structural manipulation.',
    ],
  ),

  evaluate(
    'ectoplasm',
    [55, 59, 74, 86, 88, 87, 95],
    [
      'Good physical conditioning and effective kicks.',
      'Good agility and combat reactions.',
      'Strong professional conditioning and sustained clone use.',
      'Advanced mathematical and tactical reasoning.',
      'Excellent multitarget combat and clone coordination.',
      'Versatile clone generation with substantial numerical utility.',
      'Excellent control of multiple simultaneous clones.',
    ],
  ),

  evaluate(
    'snipe',
    [45, 57, 62, 75, 89, 79, 96],
    [
      'Moderate conventional physical strength.',
      'Good reaction speed and targeting awareness.',
      'Good professional conditioning.',
      'Strong positioning and target assessment.',
      'Exceptional ranged combat and shooting technique.',
      'Effective projectile homing with inherent targeting limits.',
      'Advanced integration of Homing with shooting equipment.',
    ],
  ),

  evaluate(
    'thirteen',
    [35, 40, 58, 79, 69, 94, 91],
    [
      'Limited demonstrated conventional physical strength.',
      'Moderate mobility without specialized acceleration.',
      'Limited demonstrated direct combat durability.',
      'Excellent rescue knowledge and hazard assessment.',
      'Effective environmental control with limited combat evidence.',
      'Extremely destructive Black Hole ability.',
      'Advanced controlled application with considerable safety risks.',
    ],
  ),

  evaluate(
    'vlad-king',
    [76, 62, 77, 75, 86, 82, 94],
    [
      'Strong physical conditioning and blood-assisted restraint.',
      'Good athletic mobility and reactions.',
      'Strong professional physical endurance.',
      'Good leadership and tactical judgment.',
      'Advanced capture and close-range combat.',
      'Versatile manipulation and solidification of personal blood.',
      'Excellent precision in blood-based restraint techniques.',
    ],
  ),

  evaluate(
    'power-loader',
    [62, 43, 66, 94, 64, 63, 90],
    [
      'Strong digging capabilities and physical conditioning.',
      'Moderate underground and surface mobility.',
      'Good conditioning supported by specialized equipment.',
      'Exceptional engineering knowledge and technical expertise.',
      'Limited direct combat evidence and useful support skills.',
      'Useful digging enhancement through Iron Claws.',
      'Advanced integration of his abilities with support equipment.',
    ],
  ),

  // ==========================================
  // OTHER PRO HEROES
  // ==========================================

  evaluate(
    'gran-torino',
    [69, 96, 76, 86, 97, 81, 99],
    [
      'Powerful high-speed physical strikes.',
      'Exceptional acceleration and rapid directional changes.',
      'Strong conditioning despite advanced age.',
      'Excellent combat analysis and extensive teaching experience.',
      'Exceptional high-speed combat and practical experience.',
      'Jet provides outstanding acceleration and mobility.',
      'Exceptional precision in propulsion and repositioning.',
    ],
  ),

  evaluate(
    'sir-nighteye',
    [65, 72, 68, 97, 93, 92, 96],
    [
      'Strong physical conditioning and projectile handling.',
      'Excellent evasive reactions supported by prediction.',
      'Good professional conditioning with ordinary durability limits.',
      'Exceptional planning, analysis and investigative reasoning.',
      'Advanced predictive combat and precision techniques.',
      'Powerful future prediction with activation restrictions.',
      'Excellent interpretation and application of Foresight.',
    ],
  ),

  evaluate(
    'fat-gum',
    [88, 51, 97, 76, 89, 88, 96],
    [
      'Exceptional physical output through accumulated impact energy.',
      'Moderate mobility limited by his defensive body mass.',
      'Exceptional impact absorption and defensive endurance.',
      'Good tactical judgment and professional leadership.',
      'Advanced defensive combat and counterattack techniques.',
      'Powerful absorption and conversion of received impacts.',
      'Excellent management of defensive reserves and counterattacks.',
    ],
  ),

  evaluate(
    'gang-orca',
    [89, 76, 90, 82, 94, 88, 95],
    [
      'Exceptional orca-enhanced physical strength.',
      'Excellent mobility and rapid physical reactions.',
      'High durability with dehydration-related limitations.',
      'Advanced tactical judgment and leadership.',
      'Outstanding close-range and ranged combat coordination.',
      'Powerful biological enhancement and ultrasonic attacks.',
      'Excellent regulation of ultrasonic and physical abilities.',
    ],
  ),

  evaluate(
    'mt-lady',
    [95, 65, 90, 61, 84, 88, 89],
    [
      'Exceptional physical force through gigantification.',
      'Large strides with reduced maneuverability.',
      'Outstanding endurance during large-scale confrontations.',
      'Competent practical judgment and growing experience.',
      'Effective large-scale physical combat and restraint.',
      'Powerful gigantification with spatial restrictions.',
      'Advanced transformation timing and environmental adaptation.',
    ],
  ),

  evaluate(
    'death-arms',
    [79, 48, 75, 59, 76, 70, 82],
    [
      'Significant demonstrated superhuman physical strength.',
      'Moderate demonstrated movement speed.',
      'Strong professional physical conditioning.',
      'Competent judgment with limited analytical evidence.',
      'Effective straightforward physical combat.',
      'Useful strength enhancement with limited demonstrated versatility.',
      'Competent application of enhanced physical strength.',
    ],
  ),

  evaluate(
    'manual',
    [43, 47, 61, 76, 70, 66, 94],
    [
      'Moderate conventional physical strength.',
      'Moderate demonstrated movement speed.',
      'Good stamina during sustained support operations.',
      'Strong practical judgment and support coordination.',
      'Effective support with limited direct combat evidence.',
      'Useful manipulation of available water.',
      'Excellent sustained precision during coordinated operations.',
    ],
  ),

  evaluate(
    'rock-lock',
    [47, 50, 65, 79, 76, 83, 91],
    [
      'Moderate trained physical strength.',
      'Good professional reactions and mobility.',
      'Good conditioning and demonstrated injury tolerance.',
      'Strong tactical judgment and situational awareness.',
      'Effective defensive positioning and battlefield support.',
      'Powerful spatial fixation of nonliving objects.',
      'Advanced placement and activation of Lock Down.',
    ],
  ),

  evaluate(
    'ms-joke',
    [54, 58, 65, 77, 82, 80, 92],
    [
      'Good professional physical conditioning.',
      'Good agility and combat reactions.',
      'Moderate demonstrated physical endurance.',
      'Strong psychological and interpersonal understanding.',
      'Effective incapacitation combined with physical combat.',
      'Useful laughter induction with situational limitations.',
      'Advanced application of Outburst in combat scenarios.',
    ],
  ),

  // ==========================================
  // WILD WILD PUSSYCATS
  // ==========================================

  evaluate(
    'pixie-bob',
    [46, 53, 67, 76, 83, 90, 94],
    [
      'Moderate direct physical strength.',
      'Good terrain-assisted mobility.',
      'Good conditioning with demonstrated injury tolerance.',
      'Strong environmental understanding and practical judgment.',
      'Effective large-scale terrain and creature manipulation.',
      'Powerful earth manipulation with extensive area utility.',
      'Excellent simultaneous control of complex earth structures.',
    ],
  ),

  evaluate(
    'mandalay',
    [52, 57, 68, 84, 78, 75, 94],
    [
      'Good professional physical conditioning.',
      'Good athletic mobility and reactions.',
      'Strong conditioning from mountain rescue operations.',
      'Excellent leadership and multitarget communication.',
      'Effective physical combat and team support.',
      'Versatile mental communication with limited direct offense.',
      'Excellent precision in simultaneous telepathic messaging.',
    ],
  ),

  evaluate(
    'tiger',
    [80, 71, 82, 74, 92, 70, 95],
    [
      'Significant physical strength and athletic conditioning.',
      'Excellent flexibility and close-range agility.',
      'Strong physical endurance and flexible body mechanics.',
      'Good professional judgment and training expertise.',
      'Advanced hand-to-hand combat and physical instruction.',
      'Useful body flexibility for mobility and evasion.',
      'Excellent integration of Pliabody into physical techniques.',
    ],
  ),

  // ==========================================
  // INTERNATIONAL HEROES
  // ==========================================

  evaluate(
    'star-and-stripe',
    [97, 86, 93, 88, 96, 100, 97],
    [
      'Exceptional physical strength enhanced through New Order.',
      'Strong combat reactions and demonstrated aerial maneuvering.',
      'Exceptional durability through demonstrated self-enhancement.',
      'Excellent tactical reasoning and creative rule formulation.',
      'Outstanding combat adaptation against powerful enemies.',
      'Extremely versatile reality-altering rules with defined limits.',
      'Exceptional creative application of complex New Order rules.',
    ],
  ),

  // ==========================================
  // ADDITIONAL HEROES
  // ==========================================

  evaluate(
    'ragdoll',
    [34, 48, 50, 81, 65, 88, 88],
    [
      'Limited demonstrated physical strength.',
      'Moderate professional mobility.',
      'Limited direct physical endurance evidence.',
      'Strong reconnaissance and information analysis.',
      'Effective intelligence support with limited direct combat.',
      'Search provides exceptional tracking and weakness detection.',
      'Competent demonstrated application of Search before its loss.',
    ],
  ),

  evaluate(
    'recovery-girl',
    [12, 15, 30, 93, 25, 88, 96],
    [
      'Low demonstrated physical strength.',
      'Limited movement speed due to age.',
      'Limited direct physical endurance.',
      'Exceptional medical knowledge and professional experience.',
      'Very limited demonstrated combat proficiency.',
      'Powerful accelerated healing limited by patient stamina.',
      'Excellent medical judgment and controlled healing application.',
    ],
  ),

  evaluate(
    'burnin',
    [48, 72, 69, 66, 79, 82, 90],
    [
      'Good professional physical conditioning.',
      'Effective flame-assisted aerial movement.',
      'Good stamina during sustained hero operations.',
      'Competent practical and tactical judgment.',
      'Effective ranged attacks and coordinated combat.',
      'Versatile flame generation and manipulation.',
      'Advanced control of flame-based movement and attacks.',
    ],
  ),

  evaluate(
    'hound-dog',
    [80, 74, 78, 65, 85, 73, 90],
    [
      'Significant canine-enhanced physical strength.',
      'Excellent tracking mobility and physical reactions.',
      'Strong conditioning and enhanced biological capabilities.',
      'Professional counseling skills with limited analytical evidence.',
      'Strong physical combat potential with limited direct feats.',
      'Useful canine enhancement and advanced sensory abilities.',
      'Effective use of enhanced senses and physical capabilities.',
    ],
  ),

  evaluate(
    'nana-shimura',
    [87, 86, 79, 78, 85, 94, 86],
    [
      'High physical capability supported by demonstrated One For All.',
      'Effective aerial mobility through Float.',
      'Limited direct evidence of maximum physical endurance.',
      'Strong heroic judgment and mentoring ability.',
      'Professional experience with limited on-screen combat evidence.',
      'Powerful inherited One For All combined with Float.',
      'Demonstrated proficiency with limited evidence of maximum mastery.',
    ],
  ),
]
