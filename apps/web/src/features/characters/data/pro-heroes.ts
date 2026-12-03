
import { createCharacter } from './createCharacter'

export const PRO_HEROES = [
  createCharacter({
    id: 'all-might',
    name: 'All Might',
    aliases: ['Toshinori Yagi'],
    category: 'pro-hero',
    quirks: ['One For All'],
  }),

  createCharacter({
    id: 'endeavor',
    name: 'Endeavor',
    aliases: ['Enji Todoroki'],
    category: 'pro-hero',
    quirks: ['Hellflame'],
  }),

  createCharacter({
    id: 'hawks',
    name: 'Hawks',
    aliases: ['Keigo Takami'],
    category: 'pro-hero',
    quirks: ['Fierce Wings'],
  }),

  createCharacter({
    id: 'best-jeanist',
    name: 'Best Jeanist',
    aliases: ['Tsunagu Hakamada'],
    category: 'pro-hero',
    quirks: ['Fiber Master'],
  }),

  createCharacter({
    id: 'edgeshot',
    name: 'Edgeshot',
    aliases: ['Shinya Kamihara'],
    category: 'pro-hero',
    quirks: ['Foldabody'],
  }),

  createCharacter({
    id: 'mirko',
    name: 'Mirko',
    aliases: ['Rumi Usagiyama', 'Miruko'],
    category: 'pro-hero',
    quirks: ['Rabbit'],
  }),

  createCharacter({
    id: 'crust',
    name: 'Crust',
    category: 'pro-hero',
    quirks: ['Shield'],
  }),

  createCharacter({
    id: 'kamui-woods',
    name: 'Kamui Woods',
    aliases: ['Shinji Nishiya'],
    category: 'pro-hero',
    quirks: ['Arbor'],
  }),

  createCharacter({
    id: 'wash',
    name: 'Wash',
    aliases: ['Susugu Mitarai'],
    category: 'pro-hero',
    quirks: ['Clean Bubbler'],
  }),

  createCharacter({
    id: 'ryukyu',
    name: 'Ryukyu',
    aliases: ['Ryuko Tatsuma'],
    category: 'pro-hero',
    quirks: ['Dragon'],
  }),

  // ==========================================
  // U.A. HIGH SCHOOL - TEACHERS
  // ==========================================

  createCharacter({
    id: 'shota-aizawa',
    name: 'Eraser Head',
    aliases: ['Shota Aizawa', 'Aizawa', 'Eraserhead'],
    category: 'pro-hero',
    quirks: ['Erasure'],
  }),

  createCharacter({
    id: 'present-mic',
    name: 'Present Mic',
    aliases: ['Hizashi Yamada'],
    category: 'pro-hero',
    quirks: ['Voice'],
  }),

  createCharacter({
    id: 'midnight',
    name: 'Midnight',
    aliases: ['Nemuri Kayama'],
    category: 'pro-hero',
    quirks: ['Somnambulist'],
  }),

  createCharacter({
    id: 'cementoss',
    name: 'Cementoss',
    aliases: ['Ken Ishiyama'],
    category: 'pro-hero',
    quirks: ['Cement'],
  }),

  createCharacter({
    id: 'ectoplasm',
    name: 'Ectoplasm',
    category: 'pro-hero',
    quirks: ['Clones'],
  }),

  createCharacter({
    id: 'snipe',
    name: 'Snipe',
    category: 'pro-hero',
    quirks: ['Homing'],
  }),

  createCharacter({
    id: 'thirteen',
    name: 'Thirteen',
    aliases: ['Anan Kurose', '13'],
    category: 'pro-hero',
    quirks: ['Black Hole'],
  }),

  createCharacter({
    id: 'vlad-king',
    name: 'Vlad King',
    aliases: ['Sekijiro Kan'],
    category: 'pro-hero',
    quirks: ['Blood Control'],
  }),

  createCharacter({
    id: 'power-loader',
    name: 'Power Loader',
    aliases: ['Higari Maijima'],
    category: 'pro-hero',
    quirks: ['Iron Claws'],
  }),

  // ==========================================
  // OTHER PRO HEROES
  // ==========================================

  createCharacter({
    id: 'gran-torino',
    name: 'Gran Torino',
    aliases: ['Sorahiko Torino'],
    category: 'pro-hero',
    quirks: ['Jet'],
  }),

  createCharacter({
    id: 'sir-nighteye',
    name: 'Sir Nighteye',
    aliases: ['Mirai Sasaki', 'Nighteye'],
    category: 'pro-hero',
    quirks: ['Foresight'],
  }),

  createCharacter({
    id: 'fat-gum',
    name: 'Fat Gum',
    aliases: ['Taishiro Toyomitsu'],
    category: 'pro-hero',
    quirks: ['Fat Absorption'],
  }),

  createCharacter({
    id: 'gang-orca',
    name: 'Gang Orca',
    aliases: ['Kugo Sakamata'],
    category: 'pro-hero',
    quirks: ['Orcinus'],
  }),

  createCharacter({
    id: 'mt-lady',
    name: 'Mt. Lady',
    aliases: ['Yu Takeyama', 'Mount Lady'],
    category: 'pro-hero',
    quirks: ['Gigantification'],
  }),

  createCharacter({
    id: 'death-arms',
    name: 'Death Arms',
    category: 'pro-hero',
    quirks: ['Unnamed Strength Quirk'],
  }),

  createCharacter({
    id: 'manual',
    name: 'Manual',
    aliases: ['Masaki Mizushima'],
    category: 'pro-hero',
    quirks: ['Water Pump'],
  }),

  createCharacter({
    id: 'rock-lock',
    name: 'Rock Lock',
    aliases: ['Ken Takagi'],
    category: 'pro-hero',
    quirks: ['Lock Down'],
  }),

  createCharacter({
    id: 'ms-joke',
    name: 'Ms. Joke',
    aliases: ['Emi Fukukado', 'Miss Joke'],
    category: 'pro-hero',
    quirks: ['Outburst'],
  }),

  // ==========================================
  // WILD WILD PUSSYCATS
  // ==========================================

  createCharacter({
    id: 'pixie-bob',
    name: 'Pixie-Bob',
    aliases: ['Ryuko Tsuchikawa'],
    category: 'pro-hero',
    quirks: ['Earth Flow'],
  }),

  createCharacter({
    id: 'mandalay',
    name: 'Mandalay',
    aliases: ['Shino Sosaki'],
    category: 'pro-hero',
    quirks: ['Telepath'],
  }),

  createCharacter({
    id: 'tiger',
    name: 'Tiger',
    aliases: ['Yawara Chatora'],
    category: 'pro-hero',
    quirks: ['Pliabody'],
  }),

  // ==========================================
  // INTERNATIONAL PRO HEROES
  // ==========================================

  createCharacter({
    id: 'star-and-stripe',
    name: 'Star and Stripe',
    aliases: ['Cathleen Bate'],
    category: 'pro-hero',
    quirks: ['New Order'],
  }),

  // ==========================================
  // ADDITIONAL PRO HEROES
  // ==========================================

  createCharacter({
    id: 'ragdoll',
    name: 'Ragdoll',
    aliases: ['Tomoko Shiretoko'],
    category: 'pro-hero',
    quirks: ['Search'],
  }),

  createCharacter({
    id: 'recovery-girl',
    name: 'Recovery Girl',
    aliases: ['Chiyo Shuzenji'],
    category: 'pro-hero',
    quirks: ['Heal'],
  }),

  createCharacter({
    id: 'burnin',
    name: 'Burnin',
    aliases: ['Moe Kamiji'],
    category: 'pro-hero',
    quirks: ['Blazing Hair'],
  }),

  createCharacter({
    id: 'hound-dog',
    name: 'Hound Dog',
    aliases: ['Ryo Inui'],
    category: 'pro-hero',
    quirks: ['Dog'],
  }),

  createCharacter({
    id: 'nana-shimura',
    name: 'Nana Shimura',
    category: 'pro-hero',
    quirks: ['One For All', 'Float'],
  }),
]
