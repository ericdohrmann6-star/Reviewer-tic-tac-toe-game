import React from 'react';
import { 
  X, Circle, Zap, Crown, Gem, Leaf, Flower, Flame, Snowflake, Sun, Moon, 
  PenTool, Book, Sword, Shield, Cloud, Mic, Music, Heart, Star, Skull, Anchor, 
  Cpu, Database, Ghost, Gamepad2, Monitor, Dna, Activity, Radio, Box, RefreshCw, 
  Settings, Smile, Frown, AlertTriangle, Hexagon, Aperture, Command, BookOpen, 
  Sunrise, Sunset, Grid, Binary, Sparkles, Eraser, Coins, Info, RotateCcw, Bomb, 
  ZapOff, Repeat, Check, Trophy, Medal, Target, TrendingUp, Layers, Award, BarChart2,
  Clock, Zap as Lightning, PieChart, Shield as ShieldIcon, Flame as FlameIcon,
  Brain, History, XCircle, CheckCircle2
} from 'lucide-react';

// Custom Icons
export const DemonIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Head */}
    <circle cx="12" cy="13" r="9" />
    
    {/* Even Pointier Horns - Sharp curves */}
    <path d="M5 8 C 3 4, 1 1, 1 1 C 4 3, 7 5, 9 6 Z" fill="currentColor" stroke="none" />
    <path d="M19 8 C 21 4, 23 1, 23 1 C 20 3, 17 5, 15 6 Z" fill="currentColor" stroke="none" />

    {/* Angry Eyebrows */}
    <path d="M8 12l3 1" />
    <path d="M16 12l-3 1" />
    
    {/* Eyes */}
    <circle cx="9" cy="14" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="15" cy="14" r="1.5" fill="currentColor" stroke="none"/>
    
    {/* Frown */}
    <path d="M9 18c1.5-1 4.5-1 6 0" />
  </svg>
);

export const MODE_DESCRIPTIONS: Record<string, string> = { 
  '1v1': "Challenge a friend nearby! Take turns on the same device.", 
  'Easy': "A relaxed warm-up. Random moves.", 
  'Medium': "A balanced test. Blocks wins sometimes.", 
  'Hard': "A serious contest. Rarely makes mistakes.", 
  'Impossible': "Grandmaster level. Perfection.", 
  'Demon': "The ultimate gauntlet. Unforgiving AI." 
};

export const DEMON_QUOTES = {
    start: ["You dare challenge me?", "Prepare for oblivion.", "Your defeat is inevitable.", "I hunger for your failure."],
    move: ["Is that your best?", "Pathetic choice.", "I foresaw that.", "You struggle in vain.", "Interesting... but futile."],
    wrong: ["Predictable ignorance.", "Your mind is weak.", "Focus, mortal!", "A costly mistake.", "I feed on your confusion."],
    win: ["As expected.", "You are nothing.", "The void consumes you.", "Too easy."],
    loss: ["IMPOSSIBLE!", "How?!", "You got lucky.", "This isn't over..."],
    idle: ["I'm waiting...", "Your hesitation reeks of fear.", "Make a move, coward.", "Time rots, and so do you.", "Are you paralyzed by my presence?"]
};

export const SETTINGS_DESCRIPTIONS: Record<string, string> = { 
  'masterVolume': "Controls the overall sound level.", 
  'musicVolume': "Adjusts background melody.", 
  'sfxVolume': "Adjusts sound effects.", 
  'gridCoordinates': "Shows A-E and 1-5 labels.", 
  'confirmAnswers': "Require double click.", 
  'correctDelay': "Success message duration.", 
  'wrongDelay': "Failure message duration.", 
  'aiDelay': "AI thinking speed.", 
  'gridWidth': "Adjust board width (Columns).",
  'gridHeight': "Adjust board height (Rows).",
  'winCondition': "Marks in a row to win." 
};

export const POWERUPS = [
    { id: 'eraser', name: 'Eraser', icon: Eraser, desc: 'Removes 1 incorrect option.', price: 25, type: 'question', color: 'bg-stone-100 text-stone-600' },
    { id: 'double', name: 'Double Coins', icon: Coins, desc: 'Earn 2x coins for this question.', price: 50, type: 'question', color: 'bg-green-100 text-green-600' },
    { id: 'fifty', name: '50/50', icon: null, label: '½', desc: 'Removes 2 incorrect options.', price: 60, type: 'question', color: 'bg-indigo-100 text-indigo-600' },
    { id: 'hint', name: 'Hint', icon: Info, desc: 'Highlights the correct answer.', price: 75, type: 'question', color: 'bg-yellow-100 text-yellow-600' },
    { id: 'skip', name: 'Skip', icon: null, label: '⏭', desc: 'Auto-solves the question.', price: 100, type: 'question', color: 'bg-amber-100 text-amber-600' },
    { id: 'second_chance', name: 'Second Chance', icon: RotateCcw, desc: 'Retry if you answer wrong.', price: 120, type: 'question', color: 'bg-teal-100 text-teal-600' },
    { id: 'freeze', name: 'Time Freeze', icon: Snowflake, desc: 'Stops AI for one turn.', price: 150, type: 'game', color: 'bg-cyan-100 text-cyan-600' },
    { id: 'bomb', name: 'Time Bomb', icon: Bomb, desc: 'Clears a selected square.', price: 200, type: 'game', color: 'bg-red-100 text-red-600' },
    { id: 'neutralizer', name: 'Neutralizer', icon: ZapOff, desc: 'Turns an opponent square neutral.', price: 250, type: 'game', color: 'bg-gray-200 text-gray-700' },
    { id: 'turn_steal', name: 'Turn Steal', icon: Repeat, desc: 'Take two turns in a row.', price: 500, type: 'game', color: 'bg-purple-100 text-purple-600' },
];

export const SHOP_ICONS = [
  { id: 'classic', name: 'Classic', icon1: X, icon2: Circle, color1: 'text-blue-500', color2: 'text-red-500', isPair: true },
  { id: 'neon', name: 'Neon Lights', icon1: Zap, icon2: Circle, color1: 'text-yellow-400', color2: 'text-purple-400', isPair: true },
  { id: 'royal', name: 'Royalty', icon1: Crown, icon2: Gem, color1: 'text-yellow-600', color2: 'text-purple-600', isPair: true },
  { id: 'nature', name: 'Nature', icon1: Leaf, icon2: Flower, color1: 'text-green-600', color2: 'text-pink-500', isPair: true },
  { id: 'fireice', name: 'Fire & Ice', icon1: Flame, icon2: Snowflake, color1: 'text-red-500', color2: 'text-cyan-500', isPair: true },
  { id: 'day_night', name: 'Day & Night', icon1: Sun, icon2: Moon, color1: 'text-amber-500', color2: 'text-slate-600', isPair: true },
  { id: 'scholar', name: 'Scholar', icon1: PenTool, icon2: Book, color1: 'text-blue-600', color2: 'text-red-500', isPair: true },
  { id: 'warrior', name: 'Warrior', icon1: Sword, icon2: Shield, color1: 'text-slate-700', color2: 'text-orange-600', isPair: true },
  { id: 'storm', name: 'Storm', icon1: Zap, icon2: Cloud, color1: 'text-yellow-500', color2: 'text-slate-400', isPair: true },
  { id: 'music', name: 'Melody', icon1: Mic, icon2: Music, color1: 'text-pink-500', color2: 'text-indigo-500', isPair: true },
  { id: 'love', name: 'Love', icon1: Heart, icon2: Star, color1: 'text-red-500', color2: 'text-yellow-400', isPair: true },
  { id: 'pirate', name: 'Pirate', icon1: Skull, icon2: Anchor, color1: 'text-slate-800', color2: 'text-blue-800', isPair: true },
  { id: 'tech', name: 'Tech', icon1: Cpu, icon2: Database, color1: 'text-emerald-500', color2: 'text-cyan-500', isPair: true },
  { id: 'spooky', name: 'Spooky', icon1: Ghost, icon2: DemonIcon, color1: 'text-purple-500', color2: 'text-orange-500', isPair: true },
  { id: 'gamer', name: 'Gamer', icon1: Gamepad2, icon2: Monitor, color1: 'text-indigo-500', color2: 'text-green-500', isPair: true },
  { id: 'bio', name: 'Biology', icon1: Dna, icon2: Activity, color1: 'text-rose-500', color2: 'text-teal-500', isPair: true },
  { id: 'retro', name: 'Retro', icon1: Radio, icon2: Box, color1: 'text-amber-700', color2: 'text-stone-600', isPair: true },
  { id: 'pulse', name: 'Pulse', icon1: Activity, icon2: Circle, color1: 'text-green-500 animate-pulse', color2: 'text-green-500 animate-pulse', isPair: true },
  { id: 'spin', name: 'Spinners', icon1: RefreshCw, icon2: Settings, color1: 'text-blue-500 animate-spin', color2: 'text-slate-500 animate-spin', isPair: true },
  { id: 'bounce', name: 'Bouncers', icon1: Smile, icon2: Frown, color1: 'text-yellow-500 animate-bounce', color2: 'text-blue-500 animate-bounce', isPair: true },
  { id: 'glitch', name: 'Glitch', icon1: AlertTriangle, icon2: Hexagon, color1: 'text-red-500 animate-pulse', color2: 'text-red-500 animate-pulse', isPair: true },
  { id: 'orbit', name: 'Orbit', icon1: Aperture, icon2: Command, color1: 'text-cyan-500 animate-spin', color2: 'text-fuchsia-500 animate-spin', isPair: true },
];

// 50 Achievements sorted approximately by difficulty
export const ACHIEVEMENTS = [
    // --- EASY (1-10) ---
    { id: 1, name: "First Steps", desc: "Win your first game.", reward: 50, diff: 'Easy' },
    { id: 2, name: "Pocket Change", desc: "Earn 100 coins total.", reward: 50, diff: 'Easy' },
    { id: 3, name: "Learner", desc: "Answer 10 trivia questions correctly.", reward: 50, diff: 'Easy' },
    { id: 4, name: "Close Call", desc: "Win a game with only 1 space left.", reward: 75, diff: 'Easy' },
    { id: 5, name: "Shopper", desc: "Buy your first powerup.", reward: 50, diff: 'Easy' },
    { id: 6, name: "Friendly Fire", desc: "Play a 1v1 Local game.", reward: 50, diff: 'Easy' },
    { id: 7, name: "Stylin'", desc: "Equip a different icon set.", reward: 50, diff: 'Easy' },
    { id: 8, name: "Expansion", desc: "Create a custom deck.", reward: 75, diff: 'Easy' },
    { id: 9, name: "Warm Up", desc: "Beat Easy Mode AI.", reward: 75, diff: 'Easy' },
    { id: 10, name: "Casual Winner", desc: "Win 10 games.", reward: 100, diff: 'Easy' },

    // --- MEDIUM (11-25) ---
    { id: 11, name: "Coin Collector", desc: "Hold 500 coins at once.", reward: 150, diff: 'Medium' },
    { id: 12, name: "Competitor", desc: "Beat Medium Mode AI 5 times.", reward: 150, diff: 'Medium' },
    { id: 13, name: "Power User", desc: "Use 20 powerups.", reward: 150, diff: 'Medium' },
    { id: 14, name: "Scholar", desc: "Answer 50 questions correctly.", reward: 200, diff: 'Medium' },
    { id: 15, name: "Level Up", desc: "Reach Level 5.", reward: 200, diff: 'Medium' },
    { id: 16, name: "Tactician", desc: "Win in less than 5 moves (on 3x3).", reward: 200, diff: 'Medium' },
    { id: 17, name: "Stalemate", desc: "End a game in a Draw.", reward: 100, diff: 'Medium' },
    { id: 18, name: "Big Spender", desc: "Spend 1,000 coins in the shop.", reward: 250, diff: 'Medium' },
    { id: 19, name: "Variety", desc: "Win a game on a 4x4 grid.", reward: 150, diff: 'Medium' },
    { id: 20, name: "Consistent", desc: "Win 3 games in a row.", reward: 200, diff: 'Medium' },
    { id: 21, name: "Comeback", desc: "Win after getting a question wrong.", reward: 150, diff: 'Medium' },
    { id: 22, name: "Sharpshooter", desc: "Win a game without missing a question.", reward: 200, diff: 'Medium' },
    { id: 23, name: "Halfway There", desc: "Reach Level 10.", reward: 250, diff: 'Medium' },
    { id: 24, name: "Strategist", desc: "Win on a 5x5 grid.", reward: 200, diff: 'Medium' },
    { id: 25, name: "Banker", desc: "Earn 2,000 coins total.", reward: 300, diff: 'Medium' },

    // --- HARD (26-38) ---
    { id: 26, name: "Hardened", desc: "Beat Hard Mode AI.", reward: 300, diff: 'Hard' },
    { id: 27, name: "Veteran", desc: "Win 50 games.", reward: 400, diff: 'Hard' },
    { id: 28, name: "Grid Master", desc: "Win on a 10x10 or larger grid.", reward: 500, diff: 'Hard' },
    { id: 29, name: "Professor", desc: "Answer 200 questions correctly.", reward: 500, diff: 'Hard' },
    { id: 30, name: "Unstoppable", desc: "Win 10 games in a row.", reward: 600, diff: 'Hard' },
    { id: 31, name: "Marathon", desc: "Play a game that lasts over 20 moves.", reward: 400, diff: 'Hard' },
    { id: 32, name: "Loaded", desc: "Hold 2,500 coins at once.", reward: 500, diff: 'Hard' },
    { id: 33, name: "High Roller", desc: "Spend 5,000 coins total.", reward: 600, diff: 'Hard' },
    { id: 34, name: "Elite", desc: "Reach Level 20.", reward: 750, diff: 'Hard' },
    { id: 35, name: "Sniper", desc: "Win without using any game-breaking powerups.", reward: 500, diff: 'Hard' },
    { id: 36, name: "Long Game", desc: "Win with a Win Condition of 6+.", reward: 500, diff: 'Hard' },
    { id: 37, name: "Dominator", desc: "Beat Hard Mode 10 times.", reward: 600, diff: 'Hard' },
    { id: 38, name: "Mega Grid", desc: "Play on a 20x20 grid.", reward: 500, diff: 'Hard' },

    // --- EXTREME (39-45) ---
    { id: 39, name: "Impossible is Nothing", desc: "Beat Impossible Mode.", reward: 1000, diff: 'Extreme' },
    { id: 40, name: "Tycoon", desc: "Hold 5,000 coins at once.", reward: 1000, diff: 'Extreme' },
    { id: 41, name: "Grandmaster", desc: "Win 200 games.", reward: 1500, diff: 'Extreme' },
    { id: 42, name: "Trivia God", desc: "Answer 500 questions correctly.", reward: 1500, diff: 'Extreme' },
    { id: 43, name: "Legendary Streak", desc: "Win 20 games in a row.", reward: 2000, diff: 'Extreme' },
    { id: 44, name: "Maxed Out", desc: "Reach Level 50.", reward: 2500, diff: 'Extreme' },
    { id: 45, name: "Perfectionist", desc: "Beat Hard Mode without getting a question wrong.", reward: 1000, diff: 'Extreme' },

    // --- DEMON / LEGENDARY (46-50) ---
    { id: 46, name: "Demon Slayer", desc: "Beat Demon Mode.", reward: 5000, diff: 'Demon' },
    { id: 47, name: "Hellwalker", desc: "Beat Demon Mode 5 times.", reward: 7500, diff: 'Demon' },
    { id: 48, name: "The Exorcist", desc: "Win Demon Mode on a 10x10+ Grid.", reward: 10000, diff: 'Demon' },
    { id: 49, name: "Untouchable", desc: "Beat Demon Mode without losing a single square (Perfection).", reward: 15000, diff: 'Demon' },
    { id: 50, name: "The Chosen One", desc: "Unlock All Other Achievements.", reward: 50000, diff: 'Legendary' },
];

export const DEFAULT_QUESTIONS = [
  // Game Mechanics
  { question: "What symbol does the first player use?", options: ["X", "O", "Triangle", "Square"], answer: "X" },
  { question: "What happens if you answer a question wrong?", options: ["Skip turn", "Lose game", "Lose coins", "Nothing"], answer: "Skip turn" },
  { question: "Which powerup removes two incorrect answers?", options: ["50/50", "Bomb", "Hint", "Skip"], answer: "50/50" },
  { question: "How much does the 'Double Coins' powerup cost?", options: ["50", "25", "100", "75"], answer: "50" },
  { question: "What is the highest difficulty level?", options: ["Demon", "Impossible", "Hard", "Extreme"], answer: "Demon" },
  { question: "Which powerup allows you to take two turns?", options: ["Turn Steal", "Skip", "Freeze", "Bomb"], answer: "Turn Steal" },
  { question: "How many coins do you earn for a win in X vs O?", options: ["50", "25", "10", "100"], answer: "50" },
  { question: "What color is the 'Easy' difficulty badge?", options: ["Green", "Blue", "Red", "Yellow"], answer: "Green" },
  { question: "Which icon set costs coins to unlock?", options: ["None", "Neon", "Classic", "All"], answer: "None" },
  { question: "What does the 'Freeze' powerup do?", options: ["Stops AI", "Ends Game", "Clears Board", "Skips Question"], answer: "Stops AI" },
  { question: "What is the default win condition?", options: ["3 in a row", "4 in a row", "5 in a row", "2 in a row"], answer: "3 in a row" },
  { question: "Which powerup clears a selected square?", options: ["Bomb", "Eraser", "Neutralizer", "Undo"], answer: "Bomb" },
  { question: "How many powerups can you equip at once?", options: ["Unlimited", "3", "4", "5"], answer: "Unlimited" },
  { question: "What happens in a Draw?", options: ["Both get coins", "Game Over", "X wins", "O wins"], answer: "Both get coins" },
  { question: "Which difficulty level learns from your moves?", options: ["None", "Hard", "Demon", "Impossible"], answer: "None" },
  { question: "What is the max grid size?", options: ["20x20", "10x10", "15x15", "5x5"], answer: "20x20" },
  { question: "Which powerup reveals the correct answer?", options: ["Hint", "Skip", "50/50", "Double"], answer: "Hint" },
  { question: "What shape is the 'Demon' icon?", options: ["Face", "Skull", "Star", "Circle"], answer: "Face" },
  { question: "How do you unlock achievements?", options: ["Play games", "Pay coins", "Watch ads", "Enter codes"], answer: "Play games" },
  { question: "What is the name of this game?", options: ["Reviewer", "Gridlock", "TicTacToe", "Odyssey"], answer: "Reviewer" },
  { question: "Which player goes second?", options: ["O", "X", "Random", "Winner"], answer: "O" },
  { question: "What does 'XP' stand for?", options: ["Experience", "Extra Power", "X Points", "Xylophone"], answer: "Experience" },
  { question: "Can you play local multiplayer?", options: ["Yes", "No", "Paid only", "With wifi"], answer: "Yes" },
  { question: "Which setting adjusts audio?", options: ["Settings", "Shop", "Loadout", "Help"], answer: "Settings" },
  { question: "What happens if the timer runs out? (If added)", options: ["Lose turn", "Nothing", "Game Over", "Win"], answer: "Lose turn" }
];