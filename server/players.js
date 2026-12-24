// Curated database of current stars & all-time legends with rich attributes,
// club colors, nationality codes, roles, alternate roles, pools & portrait styles.
// Real player photos are loaded from server/playerImages.json (sourced via Wikipedia/Wikimedia Commons).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { EXTRA_PLAYER_DEFS } from './extraPlayers.js';
import { DIVERSE_PLAYER_DEFS } from './diversePlayers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
let IMAGE_MAP = {};
try {
  IMAGE_MAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'playerImages.json'), 'utf8'));
} catch {
  IMAGE_MAP = {};
}

const p = (
  id, name, shortName, club, clubColors, nation, number,
  pos, role, altRoles, era, pools, ovr, attrs, tag, portrait
) => {
  const tier = era === 'legend' ? 'icon' : ovr >= 88 ? 'gold' : ovr >= 82 ? 'silver' : 'rising';
  const [a1, a2, a3, a4, a5, a6] = attrs;
  const statObj = pos === 'GK'
    ? { div: a1, han: a2, kic: a3, ref: a4, pos: a5, spe: a6 }
    : { pac: a1, sho: a2, pas: a3, vis: a4, def: a5, phy: a6 };
  return {
    id,
    name,
    shortName,
    club,
    clubColors,
    nation,
    number,
    pos,
    role,
    altRoles,
    era,
    pools: pools.includes('global') ? pools : ['global', ...pools],
    tier,
    ovr,
    attrs: statObj,
    tag,
    photo: IMAGE_MAP[id] || null,
    portrait: portrait || { skin: '#d8a47f', hair: '#1c1613', style: 'short' }
  };
};

// Skin/hair portrait presets for crisp stylized vector athlete busts
const S1 = { skin: '#f1c7a8', hair: '#2c1d13', style: 'short' };
const S2 = { skin: '#f1c7a8', hair: '#b88b4a', style: 'swept' };
const S3 = { skin: '#d9a47a', hair: '#1a1412', style: 'fade' };
const S4 = { skin: '#b57b52', hair: '#151210', style: 'crop' };
const S5 = { skin: '#7c4d32', hair: '#12100e', style: 'braids' };
const S6 = { skin: '#6b3f27', hair: '#110f0d', style: 'buzz' };
const S7 = { skin: '#e8b996', hair: '#1d1714', style: 'curly' };
const S8 = { skin: '#c68a5e', hair: '#19130f', style: 'long' };
const S9 = { skin: '#f0c4a2', hair: '#1d1612', style: 'bald' };
const S10 = { skin: '#7a4b30', hair: '#100d0b', style: 'short' };
const S11 = { skin: '#d6a076', hair: '#3d281a', style: 'swept' };
const S12 = { skin: '#e7b992', hair: '#6d4a2f', style: 'long' };

export const PLAYERS = [
  // ═══════════════════ GOALKEEPERS (CURRENT) ═══════════════════
  p('gk-courtois', 'Thibaut Courtois', 'Courtois', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'BE', 1, 'GK', 'GK', [], 'current', ['laliga', 'ucl', 'worldcup'], 90, [88, 89, 78, 93, 90, 56], 'Shot Stopper', S1),
  p('gk-alisson', 'Alisson Becker', 'Alisson', 'Liverpool', ['#C8102E', '#00B2A9'], 'BR', 1, 'GK', 'GK', [], 'current', ['epl', 'ucl', 'worldcup', 'southamerica'], 89, [87, 86, 87, 90, 89, 59], 'Sweeper Keeper', S11),
  p('gk-ederson', 'Ederson Moraes', 'Ederson', 'Man City', ['#6CABDD', '#1C2C5B'], 'BR', 31, 'GK', 'GK', [], 'current', ['epl', 'ucl', 'southamerica'], 88, [86, 82, 93, 87, 86, 63], 'Ball Distributor', S3),
  p('gk-donnarumma', 'Gianluigi Donnarumma', 'Donnarumma', 'PSG', ['#004170', '#DA291C'], 'IT', 99, 'GK', 'GK', [], 'current', ['ligue1', 'seriea', 'ucl'], 89, [90, 85, 79, 92, 87, 54], 'Penalty Giant', S3),
  p('gk-oblak', 'Jan Oblak', 'Oblak', 'Atlético Madrid', ['#CB3524', '#1E3A8A'], 'SI', 13, 'GK', 'GK', [], 'current', ['laliga', 'ucl'], 88, [86, 91, 78, 89, 89, 52], 'Wall', S1),
  p('gk-terstegen', 'Marc-André ter Stegen', 'ter Stegen', 'FC Barcelona', ['#A50044', '#004D98'], 'DE', 1, 'GK', 'GK', [], 'current', ['laliga', 'ucl'], 87, [85, 85, 89, 88, 86, 51], 'Libero Keeper', S2),
  p('gk-emimartinez', 'Emiliano Martínez', 'Emi Martínez', 'Aston Villa', ['#670E36', '#95BFE5'], 'AR', 23, 'GK', 'GK', [], 'current', ['epl', 'worldcup', 'southamerica'], 87, [86, 86, 81, 88, 87, 55], 'Clutch Keeper', S3),
  p('gk-maignan', 'Mike Maignan', 'Maignan', 'AC Milan', ['#FB090B', '#111827'], 'FR', 16, 'GK', 'GK', [], 'current', ['seriea', 'ucl', 'ligue1'], 87, [87, 84, 86, 89, 85, 62], 'Commanding GK', S6),
  p('gk-raya', 'David Raya', 'Raya', 'Arsenal', ['#EF0107', '#FFFFFF'], 'ES', 22, 'GK', 'GK', [], 'current', ['epl', 'ucl'], 85, [85, 83, 86, 86, 85, 58], 'High Claimer', S1),
  p('gk-neuer', 'Manuel Neuer', 'Neuer', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'DE', 1, 'GK', 'GK', [], 'current', ['bundesliga', 'ucl', 'worldcup'], 86, [84, 84, 91, 86, 88, 60], 'Sweeper King', S2),
  p('gk-kobel', 'Gregor Kobel', 'Kobel', 'Borussia Dortmund', ['#FDE100', '#111827'], 'CH', 1, 'GK', 'GK', [], 'current', ['bundesliga', 'ucl'], 85, [86, 83, 76, 88, 84, 57], 'Reflex Cat', S1),
  p('gk-sommer', 'Yann Sommer', 'Sommer', 'Inter Milan', ['#010E80', '#111827'], 'CH', 1, 'GK', 'GK', [], 'current', ['seriea', 'bundesliga', 'ucl'], 84, [84, 83, 84, 87, 83, 55], 'Agile Keeper', S11),
  p('gk-chevalier', 'Lucas Chevalier', 'Chevalier', 'Lille', ['#E01E13', '#1E3A8A'], 'FR', 30, 'GK', 'GK', [], 'current', ['ligue1'], 82, [82, 81, 79, 85, 81, 56], 'Rising Glove', S1),
  p('gk-vicario', 'Guglielmo Vicario', 'Vicario', 'Tottenham', ['#FFFFFF', '#132257'], 'IT', 1, 'GK', 'GK', [], 'current', ['epl', 'seriea'], 83, [84, 80, 79, 87, 81, 55], 'Acrobatic GK', S1),

  // ═══════════════════ GOALKEEPERS (LEGENDS) ═══════════════════
  p('gk-buffon', 'Gianluigi Buffon', 'Buffon', 'Juventus Icon', ['#F8FAFC', '#111827'], 'IT', 1, 'GK', 'GK', [], 'legend', ['seriea', 'worldcup', 'ucl', 'ligue1'], 95, [93, 94, 84, 95, 96, 56], 'Superman', S1),
  p('gk-casillas', 'Iker Casillas', 'Casillas', 'Madrid Icon', ['#FFFFFF', '#2563EB'], 'ES', 1, 'GK', 'GK', [], 'legend', ['laliga', 'ucl', 'worldcup'], 94, [95, 92, 83, 96, 93, 62], 'San Iker', S1),
  p('gk-yashin', 'Lev Yashin', 'Yashin', 'Icon XI', ['#111827', '#D4AF37'], 'RU', 1, 'GK', 'GK', [], 'legend', ['worldcup', 'ucl'], 96, [95, 96, 86, 96, 95, 64], 'Black Spider', S1),
  p('gk-kahn', 'Oliver Kahn', 'Kahn', 'Bayern Icon', ['#DC052D', '#111827'], 'DE', 1, 'GK', 'GK', [], 'legend', ['bundesliga', 'ucl', 'worldcup'], 93, [91, 93, 78, 94, 92, 57], 'Der Titan', S2),
  p('gk-schmeichel', 'Peter Schmeichel', 'Schmeichel', 'Man Utd Icon', ['#DA291C', '#FBE122'], 'DK', 1, 'GK', 'GK', [], 'legend', ['epl', 'ucl'], 93, [92, 92, 83, 93, 92, 59], 'Great Dane', S2),
  p('gk-cech', 'Petr Čech', 'Čech', 'Chelsea Icon', ['#034694', '#FFFFFF'], 'CZ', 1, 'GK', 'GK', [], 'legend', ['epl', 'ucl'], 92, [91, 91, 80, 93, 91, 53], 'Clean Sheet King', S1),
  p('gk-dida', 'Dida', 'Dida', 'Milan Icon', ['#FB090B', '#111827'], 'BR', 1, 'GK', 'GK', [], 'legend', ['seriea', 'ucl', 'southamerica', 'worldcup'], 90, [90, 88, 79, 92, 88, 56], 'Penalty Stopper', S10),
  p('gk-vds', 'Edwin van der Sar', 'van der Sar', 'Ajax/Utd Icon', ['#DA291C', '#FFFFFF'], 'NL', 1, 'GK', 'GK', [], 'legend', ['epl', 'ucl', 'seriea'], 92, [89, 92, 88, 91, 93, 55], 'Cool Composure', S2),

  // ═══════════════════ DEFENDERS (CURRENT) ═══════════════════
  p('def-vandijk', 'Virgil van Dijk', 'van Dijk', 'Liverpool', ['#C8102E', '#FFFFFF'], 'NL', 4, 'DEF', 'CB', [], 'current', ['epl', 'ucl'], 90, [81, 62, 79, 76, 92, 90], 'Aerial Boss', S8),
  p('def-saliba', 'William Saliba', 'Saliba', 'Arsenal', ['#EF0107', '#FFFFFF'], 'FR', 2, 'DEF', 'CB', [], 'current', ['epl', 'ucl', 'ligue1'], 88, [85, 48, 78, 74, 89, 86], 'Rolls-Royce CB', S4),
  p('def-rubendias', 'Rúben Dias', 'Rúben Dias', 'Man City', ['#6CABDD', '#FFFFFF'], 'PT', 3, 'DEF', 'CB', [], 'current', ['epl', 'ucl'], 88, [74, 46, 77, 70, 89, 87], 'Defensive Leader', S1),
  p('def-rudiger', 'Antonio Rüdiger', 'Rüdiger', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'DE', 22, 'DEF', 'CB', [], 'current', ['laliga', 'ucl', 'epl', 'bundesliga'], 87, [84, 52, 72, 68, 87, 89], 'Enforcer', S6),
  p('def-hakimi', 'Achraf Hakimi', 'Hakimi', 'PSG', ['#004170', '#DA291C'], 'MA', 2, 'DEF', 'RB', ['RM', 'RW'], 'current', ['ligue1', 'ucl', 'worldcup', 'bundesliga', 'seriea'], 87, [95, 75, 81, 79, 78, 80], 'Rocket Fullback', S3),
  p('def-theo', 'Theo Hernández', 'Theo', 'AC Milan', ['#FB090B', '#111827'], 'FR', 19, 'DEF', 'LB', ['LM'], 'current', ['seriea', 'ucl', 'worldcup'], 87, [94, 74, 80, 77, 80, 85], 'Bursting LB', S2),
  p('def-carvajal', 'Dani Carvajal', 'Carvajal', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'ES', 2, 'DEF', 'RB', [], 'current', ['laliga', 'ucl', 'worldcup'], 86, [83, 58, 81, 78, 84, 82], 'Big-Game RB', S1),
  p('def-trent', 'Trent Alexander-Arnold', 'Trent', 'Liverpool', ['#C8102E', '#00B2A9'], 'EN', 66, 'DEF', 'RB', ['CM', 'RM'], 'current', ['epl', 'ucl'], 87, [80, 71, 93, 91, 76, 74], 'Quarterback RB', S4),
  p('def-davies', 'Alphonso Davies', 'Davies', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'CA', 19, 'DEF', 'LB', ['LW', 'LM'], 'current', ['bundesliga', 'ucl'], 85, [96, 68, 79, 76, 77, 81], 'Roadrunner', S5),
  p('def-bastoni', 'Alessandro Bastoni', 'Bastoni', 'Inter Milan', ['#010E80', '#111827'], 'IT', 95, 'DEF', 'CB', ['LB'], 'current', ['seriea', 'ucl'], 87, [77, 50, 84, 82, 87, 85], 'Ball-Playing CB', S1),
  p('def-kounde', 'Jules Koundé', 'Koundé', 'FC Barcelona', ['#A50044', '#004D98'], 'FR', 23, 'DEF', 'RB', ['CB'], 'current', ['laliga', 'ucl', 'ligue1'], 86, [85, 51, 78, 74, 87, 82], 'Hybrid Defender', S5),
  p('def-gabriel', 'Gabriel Magalhães', 'Gabriel', 'Arsenal', ['#EF0107', '#FFFFFF'], 'BR', 6, 'DEF', 'CB', [], 'current', ['epl', 'ucl', 'southamerica'], 86, [75, 54, 72, 66, 87, 88], 'Set-Piece Threat', S3),
  p('def-gvardiol', 'Joško Gvardiol', 'Gvardiol', 'Man City', ['#6CABDD', '#1C2C5B'], 'HR', 24, 'DEF', 'LB', ['CB'], 'current', ['epl', 'bundesliga', 'worldcup', 'ucl'], 85, [83, 64, 79, 75, 84, 86], 'Modern Hybrid', S3),
  p('def-araujo', 'Ronald Araújo', 'Araújo', 'FC Barcelona', ['#A50044', '#004D98'], 'UY', 4, 'DEF', 'CB', ['RB'], 'current', ['laliga', 'ucl', 'southamerica'], 85, [84, 52, 70, 65, 86, 88], 'Recovery Monster', S3),
  p('def-dimarco', 'Federico Dimarco', 'Dimarco', 'Inter Milan', ['#010E80', '#111827'], 'IT', 32, 'DEF', 'LB', ['LM'], 'current', ['seriea', 'ucl'], 85, [84, 74, 88, 84, 79, 78], 'Whipped Crosser', S1),
  p('def-marquinhos', 'Marquinhos', 'Marquinhos', 'PSG', ['#004170', '#DA291C'], 'BR', 5, 'DEF', 'CB', ['CDM'], 'current', ['ligue1', 'ucl', 'southamerica'], 86, [80, 56, 80, 75, 87, 82], 'Captain CB', S3),
  p('def-grimaldo', 'Álex Grimaldo', 'Grimaldo', 'Leverkusen', ['#E32221', '#111827'], 'ES', 20, 'DEF', 'LB', ['LM'], 'current', ['bundesliga', 'ucl'], 86, [86, 78, 89, 86, 77, 75], 'Dead-Ball WB', S1),
  p('def-tah', 'Jonathan Tah', 'Tah', 'Leverkusen', ['#E32221', '#111827'], 'DE', 4, 'DEF', 'CB', [], 'current', ['bundesliga', 'ucl'], 85, [76, 48, 76, 70, 86, 88], 'Towering CB', S4),
  p('def-upamecano', 'Dayot Upamecano', 'Upamecano', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'FR', 2, 'DEF', 'CB', [], 'current', ['bundesliga', 'ucl', 'worldcup'], 84, [84, 48, 75, 70, 84, 87], 'Aggressive CB', S6),
  p('def-frimpong', 'Jeremie Frimpong', 'Frimpong', 'Leverkusen', ['#E32221', '#111827'], 'NL', 30, 'DEF', 'RB', ['RM', 'RW'], 'current', ['bundesliga'], 84, [96, 71, 79, 76, 74, 73], 'Electric Wingback', S5),
  p('def-pacho', 'Willian Pacho', 'Pacho', 'PSG', ['#004170', '#DA291C'], 'EC', 51, 'DEF', 'CB', [], 'current', ['ligue1', 'southamerica', 'bundesliga'], 82, [81, 44, 72, 67, 83, 84], 'Front-Foot CB', S4),
  p('def-bremer', 'Gleison Bremer', 'Bremer', 'Juventus', ['#F8FAFC', '#111827'], 'BR', 3, 'DEF', 'CB', [], 'current', ['seriea', 'southamerica'], 85, [80, 50, 68, 63, 87, 87], 'Brick Wall', S4),
  p('def-militao', 'Éder Militão', 'Militão', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'BR', 3, 'DEF', 'CB', ['RB'], 'current', ['laliga', 'ucl', 'southamerica'], 85, [85, 50, 72, 68, 86, 85], 'Rapid Stopper', S4),
  p('def-romero', 'Cristian Romero', 'Romero', 'Tottenham', ['#FFFFFF', '#132257'], 'AR', 17, 'DEF', 'CB', [], 'current', ['epl', 'worldcup', 'southamerica', 'seriea'], 84, [78, 51, 74, 70, 86, 85], 'Warrior CB', S3),
  p('def-balde', 'Alejandro Balde', 'Balde', 'FC Barcelona', ['#A50044', '#004D98'], 'ES', 3, 'DEF', 'LB', ['LM'], 'current', ['laliga', 'ucl'], 82, [93, 56, 76, 73, 76, 78], 'Dynamic LB', S4),
  p('def-schlotterbeck', 'Nico Schlotterbeck', 'Schlotterbeck', 'Borussia Dortmund', ['#FDE100', '#111827'], 'DE', 4, 'DEF', 'CB', [], 'current', ['bundesliga', 'ucl'], 84, [78, 51, 80, 77, 84, 84], 'Left-Footed CB', S2),
  p('def-nuno', 'Nuno Mendes', 'Nuno Mendes', 'PSG', ['#004170', '#DA291C'], 'PT', 25, 'DEF', 'LB', ['LM'], 'current', ['ligue1', 'ucl'], 85, [93, 62, 79, 75, 80, 82], 'Two-Way LB', S4),
  p('def-dante', 'Lilian Brassier', 'Brassier', 'Rennes', ['#DA291C', '#111827'], 'FR', 3, 'DEF', 'CB', [], 'current', ['ligue1'], 79, [76, 44, 68, 63, 80, 81], 'Physical CB', S4),
  p('def-danilo', 'Danilo', 'Danilo', 'Juventus', ['#F8FAFC', '#111827'], 'BR', 6, 'DEF', 'CB', ['RB', 'LB'], 'current', ['seriea', 'southamerica', 'ucl'], 81, [76, 56, 78, 74, 82, 81], 'Versatile Veteran', S3),

  // ═══════════════════ DEFENDERS (LEGENDS) ═══════════════════
  p('def-maldini', 'Paolo Maldini', 'Maldini', 'Milan Icon', ['#FB090B', '#111827'], 'IT', 3, 'DEF', 'CB', ['LB'], 'legend', ['seriea', 'ucl', 'worldcup'], 96, [88, 58, 82, 80, 97, 88], 'Il Capitano', S12),
  p('def-beckenbauer', 'Franz Beckenbauer', 'Beckenbauer', 'Bayern Icon', ['#DC052D', '#FFFFFF'], 'DE', 5, 'DEF', 'CB', ['CDM', 'CM'], 'legend', ['bundesliga', 'ucl', 'worldcup'], 96, [83, 72, 92, 91, 95, 85], 'Der Kaiser', S1),
  p('def-cafu', 'Cafu', 'Cafu', 'Milan/Brazil Icon', ['#FACC15', '#15803D'], 'BR', 2, 'DEF', 'RB', ['RM'], 'legend', ['seriea', 'ucl', 'worldcup', 'southamerica'], 94, [93, 68, 87, 83, 89, 89], 'Il Pendolino', S4),
  p('def-rcarlos', 'Roberto Carlos', 'R. Carlos', 'Madrid Icon', ['#FFFFFF', '#FACC15'], 'BR', 3, 'DEF', 'LB', ['LM'], 'legend', ['laliga', 'ucl', 'worldcup', 'southamerica'], 94, [95, 85, 86, 81, 86, 87], 'Thunder Left Foot', S9),
  p('def-ramos', 'Sergio Ramos', 'Ramos', 'Madrid Icon', ['#FFFFFF', '#1E3A8A'], 'ES', 4, 'DEF', 'CB', ['RB'], 'legend', ['laliga', 'ucl', 'worldcup', 'ligue1'], 93, [83, 72, 80, 76, 93, 91], '92:48 Clutch', S1),
  p('def-puyol', 'Carles Puyol', 'Puyol', 'Barça Icon', ['#A50044', '#004D98'], 'ES', 5, 'DEF', 'CB', ['RB'], 'legend', ['laliga', 'ucl', 'worldcup'], 92, [80, 56, 74, 72, 94, 93], 'Lionheart', S12),
  p('def-nesta', 'Alessandro Nesta', 'Nesta', 'Milan Icon', ['#FB090B', '#111827'], 'IT', 13, 'DEF', 'CB', [], 'legend', ['seriea', 'ucl', 'worldcup'], 93, [81, 45, 76, 74, 95, 86], 'Pure Elegance', S1),
  p('def-cannavaro', 'Fabio Cannavaro', 'Cannavaro', 'Italy Icon', ['#1D4ED8', '#FFFFFF'], 'IT', 5, 'DEF', 'CB', [], 'legend', ['seriea', 'laliga', 'worldcup'], 93, [82, 46, 72, 70, 95, 90], 'Ballon d’Or CB', S9),
  p('def-lahm', 'Philipp Lahm', 'Lahm', 'Bayern Icon', ['#DC052D', '#FFFFFF'], 'DE', 21, 'DEF', 'RB', ['LB', 'CDM'], 'legend', ['bundesliga', 'ucl', 'worldcup'], 93, [86, 62, 89, 89, 91, 79], 'Mr. Consistent', S1),
  p('def-zanetti', 'Javier Zanetti', 'Zanetti', 'Inter Icon', ['#010E80', '#111827'], 'AR', 4, 'DEF', 'RB', ['CDM', 'LB'], 'legend', ['seriea', 'ucl', 'worldcup', 'southamerica'], 92, [86, 64, 86, 82, 90, 91], 'Il Trattore', S1),
  p('def-ferdinand', 'Rio Ferdinand', 'Ferdinand', 'Man Utd Icon', ['#DA291C', '#111827'], 'EN', 5, 'DEF', 'CB', [], 'legend', ['epl', 'ucl'], 92, [83, 49, 80, 77, 92, 88], 'Silky Stopper', S4),
  p('def-ashleycole', 'Ashley Cole', 'A. Cole', 'Chelsea Icon', ['#034694', '#FFFFFF'], 'EN', 3, 'DEF', 'LB', [], 'legend', ['epl', 'ucl'], 91, [90, 56, 83, 79, 90, 82], 'Lockdown LB', S6),
  p('def-baresi', 'Franco Baresi', 'Baresi', 'Milan Icon', ['#FB090B', '#111827'], 'IT', 6, 'DEF', 'CB', [], 'legend', ['seriea', 'ucl', 'worldcup'], 94, [82, 52, 84, 85, 96, 86], 'Sweep Master', S1),
  p('def-terry', 'John Terry', 'Terry', 'Chelsea Icon', ['#034694', '#FFFFFF'], 'EN', 26, 'DEF', 'CB', [], 'legend', ['epl', 'ucl'], 90, [71, 56, 76, 72, 93, 91], 'Brave Captain', S1),
  p('def-vidic', 'Nemanja Vidić', 'Vidić', 'Man Utd Icon', ['#DA291C', '#FFFFFF'], 'RS', 15, 'DEF', 'CB', [], 'legend', ['epl', 'ucl'], 91, [76, 52, 68, 63, 94, 93], 'No Fear', S1),
  p('def-thiagosilva', 'Thiago Silva', 'T. Silva', 'Brazil Icon', ['#FACC15', '#15803D'], 'BR', 2, 'DEF', 'CB', [], 'legend', ['seriea', 'ligue1', 'epl', 'southamerica'], 90, [78, 52, 82, 79, 92, 84], 'O Monstro', S3),
  p('def-thuram', 'Lilian Thuram', 'Thuram', 'France Icon', ['#1E3A8A', '#EF4444'], 'FR', 15, 'DEF', 'RB', ['CB'], 'legend', ['ligue1', 'seriea', 'laliga', 'worldcup'], 91, [88, 52, 78, 74, 92, 89], 'Iron Wall RB', S6),

  // ═══════════════════ MIDFIELDERS (CURRENT) ═══════════════════
  p('mid-rodri', 'Rodri', 'Rodri', 'Man City', ['#6CABDD', '#1C2C5B'], 'ES', 16, 'MID', 'CDM', ['CM'], 'current', ['epl', 'ucl', 'laliga'], 91, [70, 80, 91, 89, 89, 88], 'Metronome', S1),
  p('mid-bellingham', 'Jude Bellingham', 'Bellingham', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'EN', 5, 'MID', 'CAM', ['CM'], 'current', ['laliga', 'ucl', 'bundesliga'], 90, [84, 87, 86, 87, 80, 86], 'Box-to-Box Star', S4),
  p('mid-kdb', 'Kevin De Bruyne', 'De Bruyne', 'Man City', ['#6CABDD', '#FFFFFF'], 'BE', 17, 'MID', 'CAM', ['CM'], 'current', ['epl', 'ucl', 'bundesliga'], 90, [76, 86, 95, 96, 65, 76], 'Assist King', S2),
  p('mid-valverde', 'Federico Valverde', 'Valverde', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'UY', 8, 'MID', 'CM', ['CDM', 'RM', 'RW'], 'current', ['laliga', 'ucl', 'southamerica'], 88, [89, 83, 86, 83, 82, 86], 'Engine', S1),
  p('mid-pedri', 'Pedri', 'Pedri', 'FC Barcelona', ['#A50044', '#004D98'], 'ES', 8, 'MID', 'CM', ['CAM'], 'current', ['laliga', 'ucl'], 88, [80, 74, 91, 92, 72, 74], 'Velvet Touches', S1),
  p('mid-wirtz', 'Florian Wirtz', 'Wirtz', 'Leverkusen', ['#E32221', '#111827'], 'DE', 10, 'MID', 'CAM', ['LW', 'CM'], 'current', ['bundesliga', 'ucl'], 89, [84, 82, 89, 92, 60, 72], 'Wonderboy', S2),
  p('mid-musiala', 'Jamal Musiala', 'Musiala', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'DE', 42, 'MID', 'CAM', ['LW', 'CM'], 'current', ['bundesliga', 'ucl'], 88, [86, 81, 86, 89, 64, 71], 'Bambi Dribbler', S3),
  p('mid-odegaard', 'Martin Ødegaard', 'Ødegaard', 'Arsenal', ['#EF0107', '#FFFFFF'], 'NO', 8, 'MID', 'CAM', ['CM'], 'current', ['epl', 'ucl'], 88, [79, 81, 90, 93, 68, 72], 'Maestro', S2),
  p('mid-rice', 'Declan Rice', 'Rice', 'Arsenal', ['#EF0107', '#FFFFFF'], 'EN', 41, 'MID', 'CDM', ['CM'], 'current', ['epl', 'ucl'], 87, [77, 74, 85, 81, 86, 86], 'Shield', S1),
  p('mid-barella', 'Nicolò Barella', 'Barella', 'Inter Milan', ['#010E80', '#111827'], 'IT', 23, 'MID', 'CM', ['CDM'], 'current', ['seriea', 'ucl'], 87, [84, 78, 86, 84, 82, 84], 'Tireless Engine', S1),
  p('mid-kimmich', 'Joshua Kimmich', 'Kimmich', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'DE', 6, 'MID', 'CDM', ['RB', 'CM'], 'current', ['bundesliga', 'ucl'], 87, [73, 75, 91, 90, 83, 79], 'Tempo Setter', S2),
  p('mid-vitinha', 'Vitinha', 'Vitinha', 'PSG', ['#004170', '#DA291C'], 'PT', 17, 'MID', 'CM', ['CDM', 'CAM'], 'current', ['ligue1', 'ucl'], 86, [79, 76, 90, 89, 74, 72], 'Press Resistant', S1),
  p('mid-bernardo', 'Bernardo Silva', 'Bernardo', 'Man City', ['#6CABDD', '#1C2C5B'], 'PT', 20, 'MID', 'CAM', ['RW', 'CM', 'RM'], 'current', ['epl', 'ucl', 'ligue1'], 87, [81, 78, 88, 90, 72, 74], 'Silky Technician', S1),
  p('mid-bruno', 'Bruno Fernandes', 'Bruno', 'Man Utd', ['#DA291C', '#111827'], 'PT', 8, 'MID', 'CAM', ['CM'], 'current', ['epl', 'ucl', 'seriea'], 87, [76, 85, 89, 92, 68, 76], 'Chance Machine', S1),
  p('mid-palmer', 'Cole Palmer', 'Palmer', 'Chelsea', ['#034694', '#FFFFFF'], 'EN', 20, 'MID', 'CAM', ['RW', 'RM'], 'current', ['epl'], 86, [80, 85, 86, 90, 56, 70], 'Cold Palmer', S2),
  p('mid-macallister', 'Alexis Mac Allister', 'Mac Allister', 'Liverpool', ['#C8102E', '#FFFFFF'], 'AR', 10, 'MID', 'CM', ['CDM', 'CAM'], 'current', ['epl', 'worldcup', 'southamerica'], 86, [76, 80, 88, 87, 79, 78], 'Smart Conductor', S1),
  p('mid-enzo', 'Enzo Fernández', 'Enzo', 'Chelsea', ['#034694', '#FFFFFF'], 'AR', 8, 'MID', 'CM', ['CDM'], 'current', ['epl', 'worldcup', 'southamerica'], 84, [75, 76, 87, 86, 77, 77], 'Long-Range Passer', S3),
  p('mid-calhanoglu', 'Hakan Çalhanoğlu', 'Çalhanoğlu', 'Inter Milan', ['#010E80', '#111827'], 'TR', 20, 'MID', 'CDM', ['CM', 'CAM'], 'current', ['seriea', 'ucl', 'bundesliga'], 86, [72, 83, 91, 88, 79, 76], 'Regista', S1),
  p('mid-tchouameni', 'Aurélien Tchouaméni', 'Tchouaméni', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'FR', 14, 'MID', 'CDM', ['CB', 'CM'], 'current', ['laliga', 'ucl', 'ligue1', 'worldcup'], 85, [76, 73, 83, 78, 85, 86], 'Anchor', S6),
  p('mid-camavinga', 'Eduardo Camavinga', 'Camavinga', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'FR', 6, 'MID', 'CM', ['CDM', 'LB'], 'current', ['laliga', 'ucl', 'ligue1'], 84, [82, 68, 83, 80, 82, 82], 'Swiss Army Knife', S5),
  p('mid-joaoneves', 'João Neves', 'João Neves', 'PSG', ['#004170', '#DA291C'], 'PT', 87, 'MID', 'CM', ['CDM'], 'current', ['ligue1', 'ucl'], 83, [80, 72, 86, 83, 81, 80], 'Pitbull CM', S1),
  p('mid-olmo', 'Dani Olmo', 'Olmo', 'FC Barcelona', ['#A50044', '#004D98'], 'ES', 20, 'MID', 'CAM', ['LW', 'CM'], 'current', ['laliga', 'bundesliga', 'ucl'], 84, [80, 81, 85, 87, 60, 71], 'Half-Space Ace', S1),
  p('mid-guimaraes', 'Bruno Guimarães', 'Guimarães', 'Newcastle', ['#111827', '#FFFFFF'], 'BR', 39, 'MID', 'CM', ['CDM'], 'current', ['epl', 'ligue1', 'southamerica'], 85, [74, 75, 87, 86, 81, 82], 'Controller', S3),
  p('mid-szoboszlai', 'Dominik Szoboszlai', 'Szoboszlai', 'Liverpool', ['#C8102E', '#FFFFFF'], 'HU', 8, 'MID', 'CM', ['CAM', 'RM'], 'current', ['epl', 'bundesliga'], 84, [83, 82, 85, 84, 72, 82], 'Cannon Shot', S11),
  p('mid-xhaka', 'Granit Xhaka', 'Xhaka', 'Leverkusen', ['#E32221', '#111827'], 'CH', 34, 'MID', 'CDM', ['CM'], 'current', ['bundesliga', 'epl'], 85, [66, 79, 89, 86, 82, 83], 'General', S1),
  p('mid-fofana', 'Youssouf Fofana', 'Fofana', 'AC Milan', ['#FB090B', '#111827'], 'FR', 29, 'MID', 'CDM', ['CM'], 'current', ['seriea', 'ligue1'], 82, [79, 68, 80, 77, 80, 85], 'Ball Carrier', S6),
  p('mid-zaire', 'Warren Zaïre-Emery', 'Zaïre-Emery', 'PSG', ['#004170', '#DA291C'], 'FR', 33, 'MID', 'CM', ['CDM'], 'current', ['ligue1', 'ucl'], 82, [82, 73, 82, 79, 77, 82], 'Golden Boy', S1),
  p('mid-depaul', 'Rodrigo De Paul', 'De Paul', 'Atlético Madrid', ['#CB3524', '#FFFFFF'], 'AR', 5, 'MID', 'CM', ['RM'], 'current', ['laliga', 'seriea', 'worldcup', 'southamerica'], 84, [79, 77, 84, 83, 78, 84], 'Bodyguard', S11),
  p('mid-gerson', 'Gerson', 'Gerson', 'Flamengo', ['#C8102E', '#111827'], 'BR', 8, 'MID', 'CM', ['CAM', 'CDM'], 'current', ['southamerica', 'ligue1'], 82, [76, 75, 84, 83, 74, 81], 'Joker', S5),

  // ═══════════════════ MIDFIELDERS (LEGENDS) ═══════════════════
  p('mid-zidane', 'Zinedine Zidane', 'Zidane', 'Madrid Icon', ['#FFFFFF', '#1E3A8A'], 'FR', 5, 'MID', 'CAM', ['CM'], 'legend', ['laliga', 'seriea', 'ucl', 'worldcup', 'ligue1'], 96, [85, 89, 95, 97, 74, 86], 'Roulette Master', S9),
  p('mid-xavi', 'Xavi Hernández', 'Xavi', 'Barça Icon', ['#A50044', '#004D98'], 'ES', 6, 'MID', 'CM', ['CDM'], 'legend', ['laliga', 'ucl', 'worldcup'], 95, [76, 76, 98, 97, 74, 72], 'Tiki-Taka God', S1),
  p('mid-iniesta', 'Andrés Iniesta', 'Iniesta', 'Barça Icon', ['#A50044', '#004D98'], 'ES', 8, 'MID', 'CM', ['CAM', 'LW'], 'legend', ['laliga', 'ucl', 'worldcup'], 95, [83, 80, 96, 97, 72, 71], 'El Ilusionista', S1),
  p('mid-pirlo', 'Andrea Pirlo', 'Pirlo', 'Milan/Juve Icon', ['#FB090B', '#111827'], 'IT', 21, 'MID', 'CDM', ['CM'], 'legend', ['seriea', 'ucl', 'worldcup'], 94, [69, 82, 98, 96, 72, 70], 'L’Architetto', S12),
  p('mid-modric', 'Luka Modrić', 'Modrić', 'Madrid Icon', ['#FFFFFF', '#1E3A8A'], 'HR', 10, 'MID', 'CM', ['CAM'], 'legend', ['laliga', 'ucl', 'worldcup', 'epl'], 94, [79, 81, 95, 95, 76, 74], 'Trivela King', S12),
  p('mid-maradona', 'Diego Maradona', 'Maradona', 'Napoli Icon', ['#1E90FF', '#FFFFFF'], 'AR', 10, 'MID', 'CAM', ['ST', 'CF'], 'legend', ['seriea', 'laliga', 'worldcup', 'southamerica'], 97, [93, 94, 94, 98, 52, 82], 'El Pibe de Oro', S7),
  p('mid-cruyff', 'Johan Cruyff', 'Cruyff', 'Ajax/Barça Icon', ['#A50044', '#FFFFFF'], 'NL', 14, 'MID', 'CAM', ['ST', 'LW'], 'legend', ['laliga', 'ucl', 'worldcup'], 96, [92, 91, 94, 96, 56, 79], 'Total Football', S12),
  p('mid-matthaus', 'Lothar Matthäus', 'Matthäus', 'Bayern Icon', ['#DC052D', '#FFFFFF'], 'DE', 10, 'MID', 'CM', ['CDM', 'CB'], 'legend', ['bundesliga', 'seriea', 'worldcup'], 94, [87, 87, 91, 88, 90, 90], 'Complete Engine', S1),
  p('mid-gullit', 'Ruud Gullit', 'Gullit', 'Milan Icon', ['#FB090B', '#111827'], 'NL', 10, 'MID', 'CAM', ['CM', 'ST', 'CB'], 'legend', ['seriea', 'ucl', 'epl'], 94, [89, 90, 91, 90, 82, 92], 'All-Action Icon', S5),
  p('mid-vieira', 'Patrick Vieira', 'Vieira', 'Arsenal Icon', ['#EF0107', '#FFFFFF'], 'FR', 4, 'MID', 'CDM', ['CM'], 'legend', ['epl', 'seriea', 'worldcup', 'ucl'], 93, [83, 78, 86, 82, 92, 94], 'Invincible Captain', S6),
  p('mid-gerrard', 'Steven Gerrard', 'Gerrard', 'Liverpool Icon', ['#C8102E', '#FFFFFF'], 'EN', 8, 'MID', 'CM', ['CAM', 'CDM'], 'legend', ['epl', 'ucl'], 92, [82, 89, 91, 88, 82, 88], 'Thunderbolt CM', S1),
  p('mid-lampard', 'Frank Lampard', 'Lampard', 'Chelsea Icon', ['#034694', '#FFFFFF'], 'EN', 8, 'MID', 'CM', ['CAM'], 'legend', ['epl', 'ucl'], 91, [77, 91, 88, 87, 74, 83], 'Goal Scoring CM', S1),
  p('mid-scholes', 'Paul Scholes', 'Scholes', 'Man Utd Icon', ['#DA291C', '#FFFFFF'], 'EN', 18, 'MID', 'CM', ['CDM'], 'legend', ['epl', 'ucl'], 91, [73, 86, 94, 93, 74, 77], 'Radar Passer', S2),
  p('mid-kaka', 'Kaká', 'Kaká', 'Milan Icon', ['#FB090B', '#111827'], 'BR', 22, 'MID', 'CAM', ['CM', 'LW'], 'legend', ['seriea', 'laliga', 'ucl', 'worldcup', 'southamerica'], 93, [92, 89, 90, 92, 52, 79], 'Gliding Stride', S1),
  p('mid-zico', 'Zico', 'Zico', 'Flamengo Icon', ['#C8102E', '#111827'], 'BR', 10, 'MID', 'CAM', ['CM'], 'legend', ['southamerica', 'seriea', 'worldcup'], 93, [86, 92, 93, 95, 55, 74], 'White Pelé', S1),
  p('mid-makelele', 'Claude Makélélé', 'Makélélé', 'Chelsea Icon', ['#034694', '#FFFFFF'], 'FR', 4, 'MID', 'CDM', [], 'legend', ['epl', 'laliga', 'ucl', 'ligue1'], 91, [79, 55, 84, 79, 94, 87], 'The Role', S6),
  p('mid-riquelme', 'Juan Román Riquelme', 'Riquelme', 'Boca Icon', ['#1E3A8A', '#FACC15'], 'AR', 10, 'MID', 'CAM', [], 'legend', ['southamerica', 'laliga', 'worldcup'], 90, [71, 84, 94, 96, 48, 74], 'Last Number 10', S3),
  p('mid-busquets', 'Sergio Busquets', 'Busquets', 'Barça Icon', ['#A50044', '#004D98'], 'ES', 5, 'MID', 'CDM', ['CM'], 'legend', ['laliga', 'ucl', 'worldcup'], 91, [63, 62, 92, 93, 89, 80], 'Invisible Genius', S1),

  // ═══════════════════ FORWARDS (CURRENT) ═══════════════════
  p('fwd-mbappe', 'Kylian Mbappé', 'Mbappé', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'FR', 9, 'FWD', 'ST', ['LW'], 'current', ['laliga', 'ligue1', 'ucl', 'worldcup'], 92, [97, 91, 82, 83, 38, 79], 'Blistering Speed', S4),
  p('fwd-haaland', 'Erling Haaland', 'Haaland', 'Man City', ['#6CABDD', '#FFFFFF'], 'NO', 9, 'FWD', 'ST', [], 'current', ['epl', 'bundesliga', 'ucl'], 91, [89, 94, 70, 72, 45, 92], 'Goal Machine', S2),
  p('fwd-vini', 'Vinícius Jr.', 'Vini Jr.', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'BR', 7, 'FWD', 'LW', ['ST'], 'current', ['laliga', 'ucl', 'southamerica'], 91, [96, 86, 84, 86, 32, 74], 'Electric Winger', S4),
  p('fwd-salah', 'Mohamed Salah', 'Salah', 'Liverpool', ['#C8102E', '#00B2A9'], 'EG', 11, 'FWD', 'RW', ['RM', 'ST'], 'current', ['epl', 'ucl', 'seriea'], 90, [91, 90, 84, 86, 46, 77], 'Egyptian King', S7),
  p('fwd-yamal', 'Lamine Yamal', 'Yamal', 'FC Barcelona', ['#A50044', '#004D98'], 'ES', 19, 'FWD', 'RW', ['RM'], 'current', ['laliga', 'ucl'], 87, [90, 80, 86, 90, 38, 62], 'Generational Kid', S3),
  p('fwd-kane', 'Harry Kane', 'Kane', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'EN', 9, 'FWD', 'ST', ['CAM'], 'current', ['bundesliga', 'epl', 'ucl'], 90, [74, 94, 87, 89, 48, 84], 'Clinical 9 & 10', S1),
  p('fwd-lautaro', 'Lautaro Martínez', 'Lautaro', 'Inter Milan', ['#010E80', '#111827'], 'AR', 10, 'FWD', 'ST', [], 'current', ['seriea', 'ucl', 'worldcup', 'southamerica'], 88, [85, 89, 78, 79, 52, 85], 'El Toro', S3),
  p('fwd-saka', 'Bukayo Saka', 'Saka', 'Arsenal', ['#EF0107', '#FFFFFF'], 'EN', 7, 'FWD', 'RW', ['RM'], 'current', ['epl', 'ucl'], 88, [88, 84, 85, 85, 62, 76], 'Starboy', S6),
  p('fwd-lewandowski', 'Robert Lewandowski', 'Lewandowski', 'FC Barcelona', ['#A50044', '#004D98'], 'PL', 9, 'FWD', 'ST', [], 'current', ['laliga', 'bundesliga', 'ucl'], 88, [77, 92, 80, 79, 45, 84], 'Box Predator', S1),
  p('fwd-dembele', 'Ousmane Dembélé', 'Dembélé', 'PSG', ['#004170', '#DA291C'], 'FR', 10, 'FWD', 'RW', ['LW', 'ST'], 'current', ['ligue1', 'laliga', 'bundesliga', 'ucl', 'worldcup'], 87, [94, 82, 84, 86, 40, 68], 'Two-Footed Flair', S4),
  p('fwd-raphinha', 'Raphinha', 'Raphinha', 'FC Barcelona', ['#A50044', '#004D98'], 'BR', 11, 'FWD', 'LW', ['RW', 'RM'], 'current', ['laliga', 'epl', 'ucl', 'southamerica'], 88, [91, 86, 86, 84, 56, 78], 'Clutch Runner', S3),
  p('fwd-isak', 'Alexander Isak', 'Isak', 'Newcastle', ['#111827', '#FFFFFF'], 'SE', 14, 'FWD', 'ST', ['LW'], 'current', ['epl', 'laliga'], 86, [88, 87, 78, 79, 40, 77], 'Silky Striker', S5),
  p('fwd-rodrygo', 'Rodrygo', 'Rodrygo', 'Real Madrid', ['#F8FAFC', '#1E3A8A'], 'BR', 11, 'FWD', 'RW', ['LW', 'ST'], 'current', ['laliga', 'ucl', 'southamerica'], 86, [89, 83, 82, 83, 44, 71], 'UCL Magician', S4),
  p('fwd-leao', 'Rafael Leão', 'Leão', 'AC Milan', ['#FB090B', '#111827'], 'PT', 10, 'FWD', 'LW', ['ST'], 'current', ['seriea', 'ucl', 'ligue1'], 86, [95, 81, 80, 79, 34, 80], 'Unstoppable Stride', S5),
  p('fwd-kvara', 'Khvicha Kvaratskhelia', 'Kvara', 'PSG', ['#004170', '#DA291C'], 'GE', 7, 'FWD', 'LW', ['RW', 'CAM'], 'current', ['ligue1', 'seriea', 'ucl'], 86, [88, 83, 84, 86, 42, 74], 'Kvaradona', S1),
  p('fwd-osimhen', 'Victor Osimhen', 'Osimhen', 'Galatasaray', ['#A90432', '#FDB912'], 'NG', 45, 'FWD', 'ST', [], 'current', ['seriea', 'ligue1', 'ucl'], 86, [90, 86, 70, 70, 44, 86], 'Aerial Rocket', S6),
  p('fwd-alvarez', 'Julián Álvarez', 'Álvarez', 'Atlético Madrid', ['#CB3524', '#FFFFFF'], 'AR', 19, 'FWD', 'ST', ['CAM', 'RW'], 'current', ['laliga', 'epl', 'ucl', 'worldcup', 'southamerica'], 86, [86, 86, 82, 82, 58, 79], 'Pressing Spider', S1),
  p('fwd-son', 'Heung-min Son', 'Son', 'Tottenham', ['#FFFFFF', '#132257'], 'KR', 7, 'FWD', 'LW', ['ST'], 'current', ['epl', 'bundesliga', 'ucl'], 86, [89, 88, 82, 80, 43, 72], 'Two-Foot Sniper', S1),
  p('fwd-griezmann', 'Antoine Griezmann', 'Griezmann', 'Atlético Madrid', ['#CB3524', '#1E3A8A'], 'FR', 7, 'FWD', 'ST', ['CAM', 'RW'], 'current', ['laliga', 'worldcup', 'ucl'], 86, [80, 86, 86, 89, 62, 75], 'Workhorse Artiste', S2),
  p('fwd-nico', 'Nico Williams', 'Nico Williams', 'Athletic Club', ['#EE2523', '#FFFFFF'], 'ES', 10, 'FWD', 'LW', ['RW', 'LM'], 'current', ['laliga'], 85, [94, 79, 81, 80, 42, 72], 'Touchline Flyer', S6),
  p('fwd-gyokeres', 'Viktor Gyökeres', 'Gyökeres', 'Sporting CP', ['#008057', '#FFFFFF'], 'SE', 9, 'FWD', 'ST', [], 'current', ['ucl'], 86, [88, 87, 74, 73, 42, 91], 'Bulldozer 9', S1),
  p('fwd-barcola', 'Bradley Barcola', 'Barcola', 'PSG', ['#004170', '#DA291C'], 'FR', 29, 'FWD', 'LW', ['RW'], 'current', ['ligue1', 'ucl'], 83, [92, 79, 80, 80, 38, 70], 'Fluid Winger', S4),
  p('fwd-foden', 'Phil Foden', 'Foden', 'Man City', ['#6CABDD', '#FFFFFF'], 'EN', 47, 'FWD', 'RW', ['CAM', 'LW'], 'current', ['epl', 'ucl'], 87, [85, 84, 87, 88, 56, 68], 'Pocket Dancer', S1),
  p('fwd-lookman', 'Ademola Lookman', 'Lookman', 'Atalanta', ['#1E71B8', '#111827'], 'NG', 11, 'FWD', 'LW', ['ST', 'RW'], 'current', ['seriea', 'ucl', 'epl'], 84, [89, 84, 80, 81, 44, 74], 'Final Hat-Trick', S5),
  p('fwd-vlahovic', 'Dušan Vlahović', 'Vlahović', 'Juventus', ['#F8FAFC', '#111827'], 'RS', 9, 'FWD', 'ST', [], 'current', ['seriea', 'ucl'], 83, [82, 85, 72, 71, 36, 86], 'Power Left Foot', S1),
  p('fwd-marmoush', 'Omar Marmoush', 'Marmoush', 'Man City', ['#6CABDD', '#1C2C5B'], 'EG', 7, 'FWD', 'ST', ['LW', 'CAM'], 'current', ['epl', 'bundesliga'], 84, [90, 83, 79, 80, 42, 75], 'Direct Runner', S3),
  p('fwd-guirassy', 'Serhou Guirassy', 'Guirassy', 'Borussia Dortmund', ['#FDE100', '#111827'], 'GN', 9, 'FWD', 'ST', [], 'current', ['bundesliga', 'ucl', 'ligue1'], 84, [80, 87, 74, 75, 42, 86], 'Deadly Poacher', S6),
  p('fwd-estevão', 'Estêvão Willian', 'Estêvão', 'Palmeiras', ['#006437', '#FFFFFF'], 'BR', 41, 'FWD', 'RW', ['CAM'], 'current', ['southamerica'], 81, [89, 77, 80, 82, 34, 61], 'Messinho', S3),
  p('fwd-jonathandavid', 'Jonathan David', 'J. David', 'Lille', ['#E01E13', '#1E3A8A'], 'CA', 9, 'FWD', 'ST', [], 'current', ['ligue1', 'ucl'], 82, [84, 84, 75, 76, 44, 76], 'Ice-Cold Finisher', S6),
  p('fwd-openda', 'Loïs Openda', 'Openda', 'RB Leipzig', ['#DD0741', '#FFFFFF'], 'BE', 11, 'FWD', 'ST', [], 'current', ['bundesliga', 'ligue1', 'ucl'], 83, [94, 83, 73, 72, 38, 79], 'Counter Weapon', S5),

  // ═══════════════════ FORWARDS (LEGENDS) ═══════════════════
  p('fwd-messi', 'Lionel Messi', 'Messi', 'Barça Icon', ['#A50044', '#004D98'], 'AR', 10, 'FWD', 'RW', ['CAM', 'ST'], 'legend', ['laliga', 'ucl', 'worldcup', 'ligue1', 'southamerica'], 98, [94, 96, 97, 99, 38, 72], 'The GOAT', S1),
  p('fwd-cr7', 'Cristiano Ronaldo', 'C. Ronaldo', 'Madrid Icon', ['#FFFFFF', '#FACC15'], 'PT', 7, 'FWD', 'ST', ['LW', 'RW'], 'legend', ['laliga', 'epl', 'seriea', 'ucl', 'worldcup'], 97, [95, 98, 84, 85, 38, 90], 'Mr. Champions League', S1),
  p('fwd-pele', 'Pelé', 'Pelé', 'Santos/Brazil Icon', ['#FACC15', '#15803D'], 'BR', 10, 'FWD', 'ST', ['CAM'], 'legend', ['worldcup', 'southamerica'], 98, [95, 97, 91, 95, 58, 84], 'O Rei', S10),
  p('fwd-r9', 'Ronaldo Nazário', 'R9 Ronaldo', 'Brazil Icon', ['#FACC15', '#15803D'], 'BR', 9, 'FWD', 'ST', [], 'legend', ['laliga', 'seriea', 'worldcup', 'southamerica'], 97, [97, 96, 84, 87, 42, 86], 'O Fenômeno', S9),
  p('fwd-ronaldinho', 'Ronaldinho', 'Ronaldinho', 'Barça Icon', ['#A50044', '#004D98'], 'BR', 10, 'FWD', 'LW', ['CAM', 'RW'], 'legend', ['laliga', 'seriea', 'ucl', 'worldcup', 'southamerica', 'ligue1'], 95, [93, 90, 93, 96, 40, 80], 'Pure Joy', S5),
  p('fwd-henry', 'Thierry Henry', 'Henry', 'Arsenal Icon', ['#EF0107', '#FFFFFF'], 'FR', 14, 'FWD', 'ST', ['LW'], 'legend', ['epl', 'laliga', 'ucl', 'worldcup', 'ligue1'], 95, [96, 94, 86, 87, 45, 81], 'Va-Va-Voom', S9),
  p('fwd-vanbasten', 'Marco van Basten', 'van Basten', 'Milan Icon', ['#FB090B', '#111827'], 'NL', 9, 'FWD', 'ST', [], 'legend', ['seriea', 'ucl'], 94, [87, 96, 82, 83, 44, 84], 'Swan of Utrecht', S1),
  p('fwd-romario', 'Romário', 'Romário', 'Brazil Icon', ['#FACC15', '#15803D'], 'BR', 11, 'FWD', 'ST', [], 'legend', ['laliga', 'worldcup', 'southamerica'], 93, [90, 95, 80, 84, 34, 72], 'Toe-Poke Genius', S3),
  p('fwd-benzema', 'Karim Benzema', 'Benzema', 'Madrid Icon', ['#FFFFFF', '#1E3A8A'], 'FR', 9, 'FWD', 'ST', ['CAM'], 'legend', ['laliga', 'ligue1', 'ucl'], 92, [84, 91, 86, 88, 42, 82], '9.5 Magician', S3),
  p('fwd-drogba', 'Didier Drogba', 'Drogba', 'Chelsea Icon', ['#034694', '#FFFFFF'], 'CI', 11, 'FWD', 'ST', [], 'legend', ['epl', 'ucl', 'ligue1'], 92, [85, 91, 76, 76, 48, 94], 'Big-Match King', S5),
  p('fwd-eusebio', 'Eusébio', 'Eusébio', 'Benfica Icon', ['#DA291C', '#FFFFFF'], 'PT', 13, 'FWD', 'ST', ['CAM'], 'legend', ['ucl', 'worldcup'], 94, [94, 95, 84, 85, 48, 86], 'Black Panther', S10),
  p('fwd-suarez', 'Luis Suárez', 'Suárez', 'Barça Icon', ['#A50044', '#004D98'], 'UY', 9, 'FWD', 'ST', [], 'legend', ['laliga', 'epl', 'ucl', 'worldcup', 'southamerica'], 93, [85, 94, 85, 87, 50, 86], 'El Pistolero', S1),
  p('fwd-neymar', 'Neymar Jr.', 'Neymar', 'Brazil Icon', ['#FACC15', '#15803D'], 'BR', 10, 'FWD', 'LW', ['CAM', 'RW'], 'legend', ['laliga', 'ligue1', 'ucl', 'southamerica'], 93, [92, 88, 89, 93, 36, 68], 'Joga Bonito', S3),
  p('fwd-garrincha', 'Garrincha', 'Garrincha', 'Botafogo Icon', ['#111827', '#FFFFFF'], 'BR', 7, 'FWD', 'RW', ['RM'], 'legend', ['worldcup', 'southamerica'], 94, [93, 88, 89, 92, 42, 74], 'Little Bird', S3),
  p('fwd-rooney', 'Wayne Rooney', 'Rooney', 'Man Utd Icon', ['#DA291C', '#FFFFFF'], 'EN', 10, 'FWD', 'ST', ['CAM', 'LW'], 'legend', ['epl', 'ucl'], 92, [86, 91, 86, 85, 58, 90], 'Wazza', S1),
  p('fwd-bale', 'Gareth Bale', 'Bale', 'Madrid Icon', ['#FFFFFF', '#1E3A8A'], 'GB', 11, 'FWD', 'RW', ['LW', 'ST'], 'legend', ['laliga', 'epl', 'ucl'], 91, [96, 89, 84, 81, 60, 84], 'Welsh Dragon', S12),
  p('fwd-etoo', 'Samuel Eto’o', 'Eto’o', 'Barça/Inter Icon', ['#A50044', '#004D98'], 'CM', 9, 'FWD', 'ST', ['RW'], 'legend', ['laliga', 'seriea', 'ucl'], 92, [94, 91, 80, 79, 46, 81], 'Treble Winner', S6),
  p('fwd-ibra', 'Zlatan Ibrahimović', 'Zlatan', 'Milan Icon', ['#FB090B', '#111827'], 'SE', 11, 'FWD', 'ST', [], 'legend', ['seriea', 'ligue1', 'laliga', 'epl', 'ucl'], 92, [80, 93, 83, 85, 42, 92], 'Lion of Sweden', S12),
  p('fwd-gerdmuller', 'Gerd Müller', 'G. Müller', 'Bayern Icon', ['#DC052D', '#FFFFFF'], 'DE', 13, 'FWD', 'ST', [], 'legend', ['bundesliga', 'ucl', 'worldcup'], 95, [86, 98, 76, 78, 40, 82], 'Der Bomber', S1),
  p('fwd-batistuta', 'Gabriel Batistuta', 'Batistuta', 'Fiorentina Icon', ['#4B0082', '#FFFFFF'], 'AR', 9, 'FWD', 'ST', [], 'legend', ['seriea', 'worldcup', 'southamerica'], 91, [86, 94, 75, 74, 42, 89], 'Batigol', S12),
  p('fwd-cantona', 'Éric Cantona', 'Cantona', 'Man Utd Icon', ['#DA291C', '#FFFFFF'], 'FR', 7, 'FWD', 'ST', ['CAM'], 'legend', ['epl', 'ligue1'], 91, [81, 89, 86, 89, 48, 88], 'King Éric', S1),
  p('fwd-rib', 'Franck Ribéry', 'Ribéry', 'Bayern Icon', ['#DC052D', '#FFFFFF'], 'FR', 7, 'FWD', 'LW', ['LM', 'RW'], 'legend', ['bundesliga', 'ucl', 'ligue1', 'seriea'], 91, [93, 84, 88, 90, 44, 72], 'Kaiser Franck', S1),
  p('fwd-robben', 'Arjen Robben', 'Robben', 'Bayern Icon', ['#DC052D', '#FFFFFF'], 'NL', 10, 'FWD', 'RW', ['RM', 'LW'], 'legend', ['bundesliga', 'epl', 'laliga', 'ucl', 'worldcup'], 92, [95, 91, 85, 84, 38, 72], 'Le Cut Inside', S9),
  p('fwd-baggio', 'Roberto Baggio', 'Baggio', 'Italy Icon', ['#1D4ED8', '#FFFFFF'], 'IT', 10, 'MID', 'CAM', ['ST', 'LW'], 'legend', ['seriea', 'worldcup'], 94, [87, 92, 92, 95, 38, 72], 'Divine Ponytail', S12),
  p('fwd-socrates', 'Sócrates', 'Sócrates', 'Corinthians Icon', ['#111827', '#FFFFFF'], 'BR', 8, 'MID', 'CAM', ['CM', 'ST'], 'legend', ['southamerica', 'worldcup'], 91, [78, 86, 92, 94, 56, 82], 'Doctor Socrates', S8)
];

// Merge the massive expansion safely (deduplicating by id and normalized name+pos)
const _mergedDefs = [...EXTRA_PLAYER_DEFS, ...DIVERSE_PLAYER_DEFS];
const _seenIds = new Set(PLAYERS.map((x) => x.id));
const _seenNames = new Set(PLAYERS.map((x) => `${x.name.toLowerCase()}|${x.pos}`));
const _portraitPresets = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];
for (let i = 0; i < _mergedDefs.length; i++) {
  const ex = _mergedDefs[i];
  const key = `${ex.name.toLowerCase()}|${ex.pos}`;
  if (_seenIds.has(ex.id) || _seenNames.has(key)) continue;
  _seenIds.add(ex.id);
  _seenNames.add(key);
  const pl = p(
    ex.id, ex.name, ex.shortName, ex.club, ex.clubColors, ex.nation, ex.number,
    ex.pos, ex.role, ex.altRoles, ex.era, ex.pools, ex.ovr, ex.attrs, ex.tag,
    _portraitPresets[i % _portraitPresets.length]
  );
  if (ex.wikiTitle) pl.wikiTitle = ex.wikiTitle;
  PLAYERS.push(pl);
}

export function filterPlayers(pool = 'global', era = 'mixed') {
  const result = PLAYERS.filter((pl) => {
    const poolMatch = pool === 'global' || pl.pools.includes(pool);
    const eraMatch = era === 'mixed' || pl.era === era;
    return poolMatch && eraMatch;
  });
  return result.length >= 24 ? result : PLAYERS.filter((pl) => era === 'mixed' || pl.era === era);
}

export function getPlayerById(id) {
  return PLAYERS.find((pl) => pl.id === id) || null;
}
