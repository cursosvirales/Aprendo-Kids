import type { AccessoryDefinition, LevelInfo, TableTheme, TrophyDefinition } from '../types';

export const APP_IMAGES = {
  logo: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_1.35.34_PM_a4e69167.jpeg',
  mascot: '/src/assets/images/multi_mascot_1796917455346.jpg',
  heroWorld: '/src/assets/images/hero_adventure_world_1796917386865.jpg',
  gameSpace: '/src/assets/images/game_space_adventure_1796917391421.jpg',
  gameTreasure: '/src/assets/images/game_math_treasure_1796917409910.jpg',
  diplomaMedal: '/src/assets/images/diploma_gold_medal_1796917390304.jpg',
} as const;

export const TABLE_THEMES: TableTheme[] = [
  {
    table: 1,
    name: 'Tabla del 1',
    objectSingular: 'manzana',
    objectPlural: 'manzanas',
    objectKey: 'apple',
    hex: '#E11D48',
    lightHex: '#FFF1F2',
    borderHex: '#FECDD3',
    textHex: '#9F1239',
    tip: 'Todo número multiplicado por 1 da siempre el mismo número.',
  },
  {
    table: 2,
    name: 'Tabla del 2',
    objectSingular: 'estrella',
    objectPlural: 'estrellas',
    objectKey: 'star',
    hex: '#EA580C',
    lightHex: '#FFF7ED',
    borderHex: '#FED7AA',
    textHex: '#9A3412',
    tip: 'Multiplicar por 2 es calcular el doble: ¡sumar el número dos veces!',
  },
  {
    table: 3,
    name: 'Tabla del 3',
    objectSingular: 'plátano',
    objectPlural: 'plátanos',
    objectKey: 'banana',
    hex: '#CA8A04',
    lightHex: '#FEFCE8',
    borderHex: '#FEF08A',
    textHex: '#854D0E',
    tip: 'Cuenta de 3 en 3: 3, 6, 9, 12, 15, 18, 21, 24, 27, 30.',
  },
  {
    table: 4,
    name: 'Tabla del 4',
    objectSingular: 'trébol',
    objectPlural: 'tréboles',
    objectKey: 'leaf',
    hex: '#16A34A',
    lightHex: '#F0FDF4',
    borderHex: '#BBF7D0',
    textHex: '#166534',
    tip: '¡Un truco genial! Multiplicar por 4 es hacer el doble del doble.',
  },
  {
    table: 5,
    name: 'Tabla del 5',
    objectSingular: 'pez',
    objectPlural: 'peces',
    objectKey: 'fish',
    hex: '#0D9488',
    lightHex: '#F0FDFA',
    borderHex: '#99F6E4',
    textHex: '#115E59',
    tip: 'Todos los resultados de la tabla del 5 terminan en 0 o en 5.',
  },
  {
    table: 6,
    name: 'Tabla del 6',
    objectSingular: 'globo',
    objectPlural: 'globos',
    objectKey: 'balloon',
    hex: '#0284C7',
    lightHex: '#F0F9FF',
    borderHex: '#BAE6FD',
    textHex: '#075985',
    tip: 'La tabla del 6 es el doble de la tabla del 3. ¡Compruébalo!',
  },
  {
    table: 7,
    name: 'Tabla del 7',
    objectSingular: 'cohete',
    objectPlural: 'cohetes',
    objectKey: 'rocket',
    hex: '#2563EB',
    lightHex: '#EFF6FF',
    borderHex: '#BFDBFE',
    textHex: '#1E40AF',
    tip: 'Si ya sabes las tablas del 1 al 6, ¡solo te faltan 7×7, 7×8, 7×9 y 7×10!',
  },
  {
    table: 8,
    name: 'Tabla del 8',
    objectSingular: 'mariposa',
    objectPlural: 'mariposas',
    objectKey: 'butterfly',
    hex: '#7C3AED',
    lightHex: '#F5F3FF',
    borderHex: '#DDD6FE',
    textHex: '#5B21B6',
    tip: 'Multiplicar por 8 es multiplicar por 4 y luego hacer el doble.',
  },
  {
    table: 9,
    name: 'Tabla del 9',
    objectSingular: 'flor',
    objectPlural: 'flores',
    objectKey: 'flower',
    hex: '#DB2777',
    lightHex: '#FDF2F8',
    borderHex: '#FBCFE8',
    textHex: '#9D174D',
    tip: 'Truco mágico: las cifras del resultado siempre suman 9 (ej. 9×4 = 36 y 3+6 = 9).',
  },
  {
    table: 10,
    name: 'Tabla del 10',
    objectSingular: 'moneda',
    objectPlural: 'monedas',
    objectKey: 'coin',
    hex: '#B45309',
    lightHex: '#FFFBEB',
    borderHex: '#FDE68A',
    textHex: '#78350F',
    tip: 'Para multiplicar por 10, solo agrega un cero al final del número.',
  },
];

export const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Explorador matemático', minPoints: 0, maxPoints: 150, color: '#0284C7', badgeBg: '#E0F2FE' },
  { level: 2, title: 'Aprendiz multiplicador', minPoints: 150, maxPoints: 400, color: '#16A34A', badgeBg: '#DCFCE7' },
  { level: 3, title: 'Aventurero de los números', minPoints: 400, maxPoints: 800, color: '#EA580C', badgeBg: '#FFEDD5' },
  { level: 4, title: 'Experto multiplicador', minPoints: 800, maxPoints: 1400, color: '#7C3AED', badgeBg: '#EDE9FE' },
  { level: 5, title: 'Superhéroe matemático', minPoints: 1400, maxPoints: 2200, color: '#DB2777', badgeBg: '#FCE7F3' },
  { level: 6, title: 'Maestro de las tablas', minPoints: 2200, maxPoints: 3000, color: '#B45309', badgeBg: '#FEF3C7' },
];

export function getLevelForProgress(points: number, masteredCount: number): LevelInfo {
  if (masteredCount >= 10) {
    return LEVELS[5];
  }
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (points >= lvl.minPoints) {
      current = lvl;
    }
  }
  return current;
}

export const POSITIVE_MESSAGES = [
  '¡Excelente trabajo!',
  '¡Lo estás haciendo genial!',
  '¡Una estrella más para ti!',
  '¡Fantástico! Multi está muy orgulloso de ti.',
  '¡Súper respuesta! Sigue así.',
  '¡Increíble velocidad y precisión!',
];

export const ENCOURAGING_MESSAGES = [
  '¡Inténtalo nuevamente!',
  '¡Cada intento te ayuda a aprender!',
  '¡Casi lo logras! Mira la pista visual.',
  '¡No te preocupes! Practicando lo dominarás.',
];

export const TROPHIES: TrophyDefinition[] = [
  {
    id: 'first-star',
    title: 'Primera Estrella',
    description: 'Consigue tu primera estrella completando una actividad.',
    icon: 'star',
    color: '#F59E0B',
  },
  {
    id: 'streak-10',
    title: 'Racha Imparable',
    description: 'Responde 10 multiplicaciones seguidas sin equivocarte.',
    icon: 'flame',
    color: '#EA580C',
  },
  {
    id: 'first-table-master',
    title: 'Primera Tabla Dominada',
    description: 'Domina cualquier tabla con 90% o más en dos evaluaciones.',
    icon: 'medal',
    color: '#16A34A',
  },
  {
    id: 'halfway-hero',
    title: 'Mitad del Camino',
    description: 'Domina 5 tablas de multiplicar diferentes.',
    icon: 'compass',
    color: '#0284C7',
  },
  {
    id: 'speed-champion',
    title: 'Rayo Matemático',
    description: 'Logra al menos 15 respuestas correctas en un Desafío contra reloj.',
    icon: 'zap',
    color: '#7C3AED',
  },
  {
    id: 'pythagorean-explorer',
    title: 'Sabio Pitagórico',
    description: 'Completa un reto en el Modo Desafío de la Tabla Pitagórica.',
    icon: 'grid',
    color: '#0D9488',
  },
  {
    id: 'all-games-played',
    title: 'Jugador Total',
    description: 'Prueba los cinco minijuegos educativos de Aprendo Kids.',
    icon: 'gamepad',
    color: '#DB2777',
  },
  {
    id: 'grand-master',
    title: 'Maestro de las Tablas',
    description: 'Domina las 10 tablas de multiplicar y desbloquea tu diploma oficial.',
    icon: 'crown',
    color: '#B45309',
  },
];

export const MULTI_ACCESSORIES: AccessoryDefinition[] = [
  {
    id: 'explorer',
    name: 'Gafas de Explorador',
    description: 'El estilo clásico de Multi para comenzar la aventura.',
    unlockRequirement: 'Disponible desde el inicio',
    costStars: 0,
    autoUnlock: true,
  },
  {
    id: 'bowtie',
    name: 'Corbatín Festivo',
    description: 'Un toque alegre para celebrar tus primeros avances.',
    unlockRequirement: '5 estrellas',
    costStars: 5,
  },
  {
    id: 'astronaut',
    name: 'Visor Espacial',
    description: 'Listo para despegar hacia planetas lejanos.',
    unlockRequirement: '12 estrellas',
    costStars: 12,
  },
  {
    id: 'pirate',
    name: 'Sombrero Pirata',
    description: 'Ideal para buscar tesoros matemáticos en la isla.',
    unlockRequirement: '20 estrellas',
    costStars: 20,
  },
  {
    id: 'superhero',
    name: 'Antifaz de Superhéroe',
    description: 'Poderes matemáticos al máximo nivel.',
    unlockRequirement: '32 estrellas',
    costStars: 32,
  },
  {
    id: 'crown',
    name: 'Corona de Maestro',
    description: 'El galardón dorado de los campeones de las tablas.',
    unlockRequirement: '50 estrellas',
    costStars: 50,
  },
];

export function getTableTheme(table: number): TableTheme {
  return TABLE_THEMES.find((t) => t.table === table) || TABLE_THEMES[0];
}
