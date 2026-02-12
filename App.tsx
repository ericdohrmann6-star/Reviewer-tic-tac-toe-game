import React, { useState, useEffect, useRef } from 'react';
import { 
  History, RefreshCw, User, RotateCcw, X, Circle, HelpCircle, 
  Settings, ShoppingBag, Award, Coins, Target, Frown, Skull, Zap, 
  Moon, Book, PenTool, Sword, Shield, Cloud, Anchor, Music, Heart, 
  Cpu, Database, Ghost, Star, Mic, Volume2, Clock, CheckCircle, 
  LogOut, Grid, Info, Plus, Library, Edit3, Check, AlertTriangle, Key, 
  Briefcase, Bomb, Snowflake, Repeat, ToggleLeft, ToggleRight, Gamepad2,
  Crown, Gem, Leaf, Flower, Activity, Hexagon, Droplets, Sunset, Sunrise, 
  Monitor, Box, Aperture, Command, Binary, Lock, Sparkles, Smile, Eraser,
  Wand2, ChevronLeft, BookOpen, Package, Trophy, Medal, Flame, BarChart2,
  PieChart, TrendingUp, DollarSign, Zap as Lightning, Shield as ShieldIcon, Flame as FlameIcon,
  Brain, CheckCircle2, XCircle
} from 'lucide-react';

import { 
  DemonIcon, POWERUPS, SHOP_ICONS, ACHIEVEMENTS, DEMON_QUOTES,
  DEFAULT_QUESTIONS, MODE_DESCRIPTIONS, SETTINGS_DESCRIPTIONS 
} from './constants';

import { AudioManager, calculateWinLines, checkWin, checkDraw, getAIMove } from './utils';

// --- UTILITY COMPONENTS ---
const Confetti = ({ active }: { active: boolean }) => {
    if (!active) return null;
    const colors = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#a855f7'];
    return (
        <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
            {Array.from({ length: 50 }).map((_, i) => (
                <div
                    key={i}
                    className="absolute w-3 h-3 rounded-sm animate-confetti"
                    style={{
                        backgroundColor: colors[Math.floor(Math.random() * colors.length)],
                        left: `${Math.random() * 100}%`,
                        top: `-5%`,
                        animationDuration: `${Math.random() * 2 + 2}s`,
                        animationDelay: `${Math.random() * 2}s`,
                        // @ts-ignore
                        transform: `rotate(${Math.random() * 360}deg)`
                    }}
                />
            ))}
        </div>
    );
};

const FlyingResource = ({ resources }: { resources: any[] }) => {
    return (
        <div className="fixed inset-0 pointer-events-none z-[110] overflow-hidden">
            {resources.map((res) => (
                <div 
                    key={res.id}
                    className="absolute flex items-center justify-center pointer-events-none"
                    style={{ 
                        left: '50%', 
                        top: '50%',
                        // @ts-ignore
                        '--tx': `${res.tx}px`,
                        // @ts-ignore
                        '--ty': `${res.ty}px`,
                        // @ts-ignore
                        '--rot': `${res.rot}deg`,
                        // @ts-ignore
                        animation: `burstAndFly 1.2s cubic-bezier(0.2, 0, 0.4, 1) forwards`,
                    }}
                >
                    {res.type === 'coin' ? 
                        <div className="bg-yellow-400 p-1.5 rounded-full border-2 border-yellow-600 shadow-lg"><Coins size={24} className="text-yellow-900 fill-yellow-200" /></div> : 
                        <div className="bg-blue-400 p-1.5 rounded-full border-2 border-blue-600 shadow-lg"><Zap size={24} className="text-blue-900 fill-blue-200" /></div>
                    }
                </div>
            ))}
        </div>
    );
};

const GameNotification = ({ msg }: { msg: string | null }) => {
    if (!msg) return null;
    return (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[110] animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none">
            <div className="bg-white/95 backdrop-blur border-2 border-green-500 text-green-800 px-6 py-3 rounded-full shadow-2xl font-bold flex items-center gap-2">
                <Check size={20} className="bg-green-100 rounded-full p-0.5" /> {msg}
            </div>
        </div>
    );
};

// --- MODAL COMPONENT ---
const Modal = ({ title, icon, children, onClose, position = 'center', width, height, titleColor }: any) => {
  const [isClosing, setIsClosing] = useState(false);
  const handleClose = () => { setIsClosing(true); setTimeout(() => onClose(), 300); };
  const wrapperClasses = position === 'left' ? 'justify-start' : 'items-center justify-center p-4';
  const maxHeightClass = height || 'max-h-[85vh]';
  const contentClass = position === 'left' ? `h-full max-w-md w-full rounded-r-3xl shadow-2xl p-1 border-r-0 bg-white` : `${width || 'max-w-lg'} w-full ${maxHeightClass} border-2 rounded-3xl shadow-xl overflow-hidden relative bg-white border-slate-200`;
  const animation = isClosing ? (position==='left'?'modal-slide-out-left':'modal-content-out') : (position==='left'?'modal-slide-in-left':'modal-content');
  return (
    <div className={`fixed inset-0 z-50 flex ${wrapperClasses} bg-slate-900/40 backdrop-blur-sm modal-overlay ${isClosing ? 'modal-out' : ''}`}>
        <div className={`${contentClass} ${animation} flex flex-col`}>
            {position === 'center' && (<div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 opacity-50"></div>)}
            <div className={`w-full px-6 py-5 relative z-10 flex flex-col h-full overflow-hidden ${position==='left'? 'h-full rounded-[20px] border' : ''}`}>
                <div className={`flex items-center justify-between mb-4 pb-2 border-b border-slate-100 flex-shrink-0`}>
                    <div className={`flex items-center gap-2 text-2xl font-black uppercase tracking-wide text-slate-800 ${titleColor || ''}`}>{icon} {title}</div>
                    <button onClick={handleClose} className={`p-2 rounded-full transition-colors hover:bg-slate-100 text-slate-400`}><X size={28} /></button>
                </div>
                <div className="text-lg flex-1 overflow-y-auto custom-scrollbar relative pr-2">{children}</div>
            </div>
        </div>
    </div>
  );
};

export default function HistoryTicTacToe() {
  const [gameState, setGameState] = useState('menu'); 
  const [gameMode, setGameMode] = useState('1v1'); 
  const [board, setBoard] = useState<(string | null)[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [winner, setWinner] = useState<string | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [scores, setScores] = useState({ X: 0, O: 0 });
  const [coins, setCoins] = useState(0); 
  const [userXP, setUserXP] = useState(0);
  const [userLevel, setUserLevel] = useState(1);
  const [inventory, setInventory] = useState<Record<string, number>>({ 'fifty': 1 }); 
  const [activePowerups, setActivePowerups] = useState(['fifty', 'skip', 'hint', 'bomb']);
  const [equippedIcon, setEquippedIcon] = useState('classic');
  const [beatenModes, setBeatenModes] = useState<string[]>([]); 
  const [isExiting, setIsExiting] = useState(false);
  const [savedGames, setSavedGames] = useState<Record<string, any>>({});
  
  // Statistics State
  const [stats, setStats] = useState({
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      questionsCorrect: 0,
      questionsWrong: 0,
      coinsEarned: 0,
      coinsSpent: 0,
      xpEarned: 0,
      powerupsUsed: 0,
      currentStreak: 0,
      bestStreak: 0,
      matchHistory: [] as string[], // 'W', 'L', 'D'
      // Expanded Tracking
      questionStats: {} as Record<string, { correct: number, wrong: number }>,
      recentAnswers: [] as { q: string, result: 'correct' | 'wrong', time: number }[], // Limit to last 20
      winsByMode: { 'Easy': 0, 'Medium': 0, 'Hard': 0, 'Impossible': 0, 'Demon': 0, '1v1': 0 } as Record<string, number>,
      powerupUsage: {} as Record<string, number>,
      totalMoves: 0,
      fastestWin: 0, // turns
  });

  // Demon Mode State
  const [demonSpeech, setDemonSpeech] = useState<string | null>(null);

  // Modals State
  const [showLoadout, setShowLoadout] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showExitConfirmation, setShowExitModal] = useState(false);
  const [showDeckManager, setShowDeckManager] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  
  const [settings, setSettings] = useState({ 
      masterVolume: 80, 
      musicVolume: 60, 
      sfxVolume: 100, 
      gridCoordinates: false, 
      confirmAnswers: false, 
      correctDelay: 3000, 
      wrongDelay: 4000, 
      aiDelay: 800, 
      gridWidth: 5,
      gridHeight: 5,
      winCondition: 3 
  });
  const [decks, setDecks] = useState([{ id: 'history', name: 'Game Trivia', questions: DEFAULT_QUESTIONS }]);
  const [activeDeckId, setActiveDeckId] = useState('history');
  
  const [activeLoadoutTab, setActiveLoadoutTab] = useState('powerups');
  const [hoveredMode, setHoveredMode] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [triviaFeedback, setTriviaFeedback] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [excludedOptions, setExcludedOptions] = useState<string[]>([]); 
  const [pendingMove, setPendingMove] = useState<number | null>(null);
  const [savedQuestionState, setSavedQuestionState] = useState<any>(null);
  const [redemptionQueue, setRedemptionQueue] = useState<any[]>([]);
  const [isRedemption, setIsRedemption] = useState(false);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [flyingResources, setFlyingResources] = useState<any[]>([]);
  const [winLines, setWinLines] = useState<number[][]>([]);
  const [secretCode, setSecretCode] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [deckView, setDeckView] = useState('list');
  const [editingDeck, setEditingDeck] = useState<any>(null);
  const [editingQuestionIdx, setEditingQuestionIdx] = useState(-1);
  const [newDeckName, setNewDeckName] = useState('');
  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState(['', '', '', '']);
  const [qAnswerIdx, setQAnswerIdx] = useState(0);
  const [importText, setImportText] = useState('');
  const [deckToDelete, setDeckToDelete] = useState<any>(null);
  const [questionPowerups, setQuestionPowerups] = useState<any[]>([]);
  const audioCtx = useRef(null);
  const xpForNextLevel = Math.floor(100 * Math.pow(1.2, userLevel - 1));

  useEffect(() => { if (settings.musicVolume > 0 && !audioCtx.current) AudioManager.init(); }, [settings.musicVolume]);
  useEffect(() => { setWinLines(calculateWinLines(settings.gridWidth, settings.gridHeight, settings.winCondition)); }, [settings.gridWidth, settings.gridHeight, settings.winCondition]);
  useEffect(() => { if (gameState === 'playing' && currentPlayer === 'O' && gameMode !== '1v1') { const timer = setTimeout(() => { triggerDemonTalk('move'); const move = getAIMove(board, gameMode, winLines, settings.winCondition); if (move !== -1) handleMoveCommit(move, 'O'); }, settings.aiDelay); return () => clearTimeout(timer); } }, [gameState, currentPlayer, board, settings.aiDelay, gameMode, winLines, settings.winCondition]);
  useEffect(() => { if (notification) { const t = setTimeout(() => setNotification(null), 2000); return () => clearTimeout(t); } }, [notification]);
  
  // Demon Idle Talk
  useEffect(() => {
      let idleTimer: ReturnType<typeof setInterval>;
      if (gameState === 'playing' && gameMode === 'Demon' && !winner && currentPlayer === 'X') {
          idleTimer = setInterval(() => {
              if (Math.random() > 0.7 && !demonSpeech) {
                  triggerDemonTalk('idle');
              }
          }, 8000); // Check every 8 seconds
      }
      return () => clearInterval(idleTimer);
  }, [gameState, gameMode, winner, currentPlayer, demonSpeech]);

  const toggleSetting = (key: string) => { setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] })); AudioManager.playSFX('click'); };
  const updateSetting = (key: string, value: any) => { setSettings(prev => ({ ...prev, [key]: value })); };
  const gainXP = (amount: number) => { 
      setUserXP(prev => { 
          const newTotal = prev + amount; 
          if (newTotal >= xpForNextLevel) { 
              setUserLevel(l => l + 1); 
              setShowConfetti(true); 
              setTimeout(() => setShowConfetti(false), 5000); 
              return newTotal - xpForNextLevel; 
          } 
          return newTotal; 
      }); 
      setStats(s => ({ ...s, xpEarned: s.xpEarned + amount }));
  };
  const addResources = (c: number, x: number) => { 
      setCoins(prev => prev + c); 
      gainXP(x); 
      setStats(s => ({ ...s, coinsEarned: s.coinsEarned + c }));
      triggerFlyAnimation(c, x > 0); 
  };
  
  const triggerFlyAnimation = (coinAmount: number, hasXP: boolean) => {
      const particleCount = Math.min(10, Math.max(3, Math.ceil(coinAmount / 10))); // Scale particles by amount
      const newResources = [];
      
      // Add coins
      for(let i=0; i<particleCount; i++) {
          const angle = (Math.random() * 360) * (Math.PI / 180);
          const dist = 50 + Math.random() * 100; // Burst radius
          newResources.push({
              id: Date.now() + 'c' + i,
              type: 'coin',
              amount: Math.ceil(coinAmount / particleCount),
              tx: Math.cos(angle) * dist,
              ty: Math.sin(angle) * dist,
              rot: Math.random() * 720 - 360 // Random rotation
          });
      }
      
      // Add one XP if needed
      if(hasXP) {
         newResources.push({ id: Date.now() + 'x', type: 'xp', amount: 0, tx: 0, ty: -100, rot: 0 });
      }

      setFlyingResources(prev => [...prev, ...newResources]);
      setTimeout(() => { setFlyingResources(prev => prev.filter(r => !newResources.includes(r))); }, 1500);
  };
  
  const triggerDemonTalk = (type: 'start' | 'move' | 'wrong' | 'win' | 'loss' | 'idle') => {
      if (gameMode !== 'Demon') return;
      if (type !== 'start' && type !== 'win' && type !== 'loss' && Math.random() > 0.6) return; // Don't talk too much during moves/idle
      
      const quotes = DEMON_QUOTES[type];
      const quote = quotes[Math.floor(Math.random() * quotes.length)];
      setDemonSpeech(quote);
      setTimeout(() => setDemonSpeech(null), 4000);
  };
  
  const showNotif = (msg: string) => setNotification(msg);
  
  const buyPowerup = (item: any) => { 
      if (coins >= item.price) { 
          setCoins(c => c - item.price); 
          setInventory(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 })); 
          AudioManager.playSFX('buy'); 
          setStats(s => ({ ...s, coinsSpent: s.coinsSpent + item.price }));
          showNotif("Purchased!");
      } else { AudioManager.playSFX('wrong'); } 
  };
  
  const equipIcon = (id: string) => { 
      AudioManager.playSFX('equip'); 
      setEquippedIcon(id); 
  };
  
  const togglePowerupActive = (id: string) => { 
      AudioManager.playSFX('click'); 
      setActivePowerups(prev => prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]); 
  };
  
  const toggleTurn = () => { setCurrentPlayer(prev => prev === 'X' ? 'O' : 'X'); };

  const handleMoveCommit = (index: number, player: string) => {
    AudioManager.playSFX('move');
    const newBoard = [...board]; newBoard[index] = player; setBoard(newBoard);
    
    // Stats: Update total moves
    setStats(s => ({ ...s, totalMoves: s.totalMoves + 1 }));

    const res = checkWin(newBoard, winLines);
    if (res) { 
        AudioManager.playSFX('win'); setShowConfetti(true); setTimeout(() => setShowConfetti(false), 5000); setWinner(res.winner); setWinningLine(res.line); setGameState('result'); 
        setScores(prev => ({ ...prev, [res.winner]: (prev as any)[res.winner] + 1 })); 
        setStats(s => ({ ...s, gamesPlayed: s.gamesPlayed + 1 }));
        
        if (player === 'X') {
            addResources(50, 100); 
            if (!beatenModes.includes(gameMode)) setBeatenModes([...beatenModes, gameMode]);
            
            // Stats updates for win
            const movesTaken = newBoard.filter(c => c !== null).length;
            setStats(s => {
                const newStreak = s.currentStreak + 1;
                const newHistory = ['W', ...s.matchHistory].slice(0, 10);
                const updatedWinsByMode = { ...s.winsByMode, [gameMode]: (s.winsByMode[gameMode] || 0) + 1 };
                const newFastest = s.fastestWin === 0 ? movesTaken : Math.min(s.fastestWin, movesTaken);
                return { 
                    ...s, 
                    wins: s.wins + 1, 
                    currentStreak: newStreak, 
                    bestStreak: Math.max(s.bestStreak, newStreak), 
                    matchHistory: newHistory,
                    winsByMode: updatedWinsByMode,
                    fastestWin: newFastest
                };
            });
            triggerDemonTalk('loss'); // Demon lost
        } else {
            setStats(s => ({ ...s, losses: s.losses + 1, currentStreak: 0, matchHistory: ['L', ...s.matchHistory].slice(0, 10) }));
            triggerDemonTalk('win'); // Demon won
        }
    } else if (checkDraw(newBoard)) { 
        AudioManager.playSFX('wrong'); setWinner('Draw'); setGameState('result'); addResources(10, 20); 
        setStats(s => ({ ...s, gamesPlayed: s.gamesPlayed + 1, draws: s.draws + 1, matchHistory: ['D', ...s.matchHistory].slice(0, 10) }));
    } 
    else toggleTurn();
  };

  const submitAnswer = (option: string) => {
      setSelectedOption(option); setQuestionsAnswered(prev => prev + 1);
      
      const qKey = currentQuestion.question;
      const isCorrect = option === currentQuestion.answer;
      
      // Update detailed stats
      setStats(s => {
          const currentQStats = s.questionStats[qKey] || { correct: 0, wrong: 0 };
          const newQStats = { 
              ...currentQStats, 
              correct: currentQStats.correct + (isCorrect ? 1 : 0),
              wrong: currentQStats.wrong + (isCorrect ? 0 : 1)
          };
          const newRecent = [{ q: qKey, result: isCorrect ? 'correct' : 'wrong', time: Date.now() }, ...s.recentAnswers].slice(0, 20);
          
          return {
              ...s,
              questionStats: { ...s.questionStats, [qKey]: newQStats },
              recentAnswers: newRecent as { q: string, result: 'correct' | 'wrong', time: number }[]
          };
      });

      if (isCorrect) {
          AudioManager.playSFX('correct'); setTriviaFeedback('correct'); 
          addResources(5, 20); setSavedQuestionState(null);
          setStats(s => ({ ...s, questionsCorrect: s.questionsCorrect + 1 }));
          // @ts-ignore
          setTimeout(() => { handleMoveCommit(pendingMove, currentPlayer); setGameState('playing'); setIsRedemption(false); }, settings.correctDelay);
      } else {
          AudioManager.playSFX('wrong'); setTriviaFeedback('wrong'); setSavedQuestionState(null);
          triggerDemonTalk('wrong');
          
          setStats(s => ({ ...s, questionsWrong: s.questionsWrong + 1 }));
          
          setRedemptionQueue(prev => [...prev, { question: currentQuestion, targetCount: questionsAnswered + 3 }]);
          setTimeout(() => { toggleTurn(); setGameState('playing'); setIsRedemption(false); }, settings.wrongDelay);
      }
  };

  const handleSquareClick = (index: number) => {
    if (board[index] || winner || gameState !== 'playing') return;
    if (gameMode !== '1v1' && currentPlayer === 'O') return;
    AudioManager.playSFX('click'); setPendingMove(index); setExcludedOptions([]);
    const availableQPowerups = POWERUPS.filter(p => p.type === 'question' && activePowerups.includes(p.id) && (inventory[p.id] || 0) > 0);
    const qPowerups = availableQPowerups.sort(() => 0.5 - Math.random());
    const count = Math.random() > 0.3 ? 3 : 0; 
    setQuestionPowerups(qPowerups.slice(0, count));
    if (savedQuestionState) { setCurrentQuestion(savedQuestionState.question); setIsRedemption(savedQuestionState.isRedemption); setGameState('trivia'); setTriviaFeedback(null); setSelectedOption(null); return; }
    const activeDeck = decks.find(d => d.id === activeDeckId) || decks[0];
    const qList = activeDeck.questions.length > 0 ? activeDeck.questions : DEFAULT_QUESTIONS;
    let nextQuestion = null; let redemptionActive = false;
    const redemptionIndex = redemptionQueue.findIndex(item => item.targetCount <= questionsAnswered);
    if (redemptionIndex !== -1) { nextQuestion = redemptionQueue[redemptionIndex].question; const newQueue = [...redemptionQueue]; newQueue.splice(redemptionIndex, 1); setRedemptionQueue(newQueue); redemptionActive = true; } 
    else { nextQuestion = qList[Math.floor(Math.random() * qList.length)]; const shuffledOptions = [...nextQuestion.options].sort(() => Math.random() - 0.5); nextQuestion = { ...nextQuestion, shuffledOptions }; redemptionActive = false; }
    setCurrentQuestion(nextQuestion); setIsRedemption(redemptionActive); setGameState('trivia'); setTriviaFeedback(null); setSelectedOption(null);
  };

  const usePowerup = (id: string) => {
      if ((inventory[id] || 0) > 0) {
          AudioManager.playSFX('powerup'); setInventory(prev => ({ ...prev, [id]: prev[id] - 1 }));
          setStats(s => ({ 
              ...s, 
              powerupsUsed: s.powerupsUsed + 1,
              powerupUsage: { ...s.powerupUsage, [id]: (s.powerupUsage[id] || 0) + 1 }
          }));
          if (id === 'fifty') { const wrongOptions = currentQuestion.shuffledOptions.filter((o: string) => o !== currentQuestion.answer); setExcludedOptions(wrongOptions.slice(0, 2)); } 
          else if (id === 'skip') { submitAnswer(currentQuestion.answer); } 
          else if (id === 'eraser') { const wrongOptions = currentQuestion.shuffledOptions.filter((o: string) => o !== currentQuestion.answer); setExcludedOptions(wrongOptions.slice(0, 1)); }
      }
  };

  const handleTriviaAnswer = (option: string) => {
    if (triviaFeedback || excludedOptions.includes(option)) return;
    if (settings.confirmAnswers && selectedOption !== option) { AudioManager.playSFX('click'); setSelectedOption(option); return; }
    submitAnswer(option);
  };

  const parseAndImportQuestions = () => { 
    if (!importText.trim()) return;
    const blocks = importText.split(/\n\s*\n/); const parsedQuestions: any[] = [];
    blocks.forEach(block => { const lines = block.trim().split('\n').map(l => l.trim()).filter(l => l); if (lines.length >= 3) { const qText = lines[0]; const opts: string[] = []; let ans = ""; lines.slice(1).forEach(opt => { if(opt.startsWith('*')) { ans = opt.substring(1).trim(); opts.push(ans); } else opts.push(opt); }); if (!ans && opts.length > 0) ans = opts[0]; if (opts.length >= 2) parsedQuestions.push({ question: qText, options: opts, answer: ans }); } });
    if (parsedQuestions.length > 0) { const newDeck = { id: Date.now().toString(), name: `Imported (${parsedQuestions.length})`, questions: parsedQuestions }; setDecks([...decks, newDeck]); setActiveDeckId(newDeck.id); setDeckView('list'); setImportText(''); AudioManager.playSFX('correct'); } else AudioManager.playSFX('wrong');
  };

  const handleUnlockAll = () => { 
    if(secretCode.toLowerCase() === 'admin') { AudioManager.playSFX('win'); setShowConfetti(true); setTimeout(() => setShowConfetti(false), 5000); const newInv = { ...inventory }; POWERUPS.forEach(p => newInv[p.id] = (newInv[p.id] || 0) + 50); setInventory(newInv); setCoins(c => c + 10000); setAdminMsg('UNLOCKED!'); setTimeout(() => setAdminMsg(''), 3000); } else { AudioManager.playSFX('wrong'); setAdminMsg('INVALID'); setTimeout(() => setAdminMsg(''), 2000); }
  };

  const cancelMove = () => { AudioManager.playSFX('click'); setSavedQuestionState({ question: currentQuestion, isRedemption: isRedemption }); setPendingMove(null); setCurrentQuestion(null); setGameState('playing'); setIsRedemption(false); };
  const confirmExit = (save: boolean) => { AudioManager.playSFX('click'); setShowExitModal(false); setIsExiting(true); if(save) setSavedGames(prev => ({...prev, [gameMode]: { board, currentPlayer, winner, winningLine, scores, redemptionQueue, questionsAnswered }})); setTimeout(() => { setGameState('menu'); setIsExiting(false); }, 300); };
  const handleMenuClick = () => { AudioManager.playSFX('click'); setShowExitModal(true); };
  const startGame = (mode: string) => { AudioManager.playSFX('click'); setIsExiting(true); setTimeout(() => { setGameMode(mode); setBoard(Array(settings.gridWidth * settings.gridHeight).fill(null)); setCurrentPlayer('X'); setWinner(null); setWinningLine([]); setScores({ X: 0, O: 0 }); setRedemptionQueue([]); setQuestionsAnswered(0); setSavedQuestionState(null); setExcludedOptions([]); setGameState('playing'); setIsExiting(false); triggerDemonTalk('start'); }, 300); };

  const XPBar = ({ w }: { w: string }) => (<div className={`bg-white p-2 rounded-2xl shadow-lg border-2 border-slate-100 w-${w}`}><div className="flex justify-between text-xs font-bold text-slate-500 mb-1"><span>LVL {userLevel}</span><span>{userXP}/{xpForNextLevel} XP</span></div><div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden"><div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${(userXP / xpForNextLevel) * 100}%` }}></div></div></div>);

  // Helper to render icons
  const renderIcon = (type: string, size = 20) => {
      const activeIconSet = SHOP_ICONS.find(i => i.id === equippedIcon) || SHOP_ICONS[0];
      if (activeIconSet.isPair) {
          // @ts-ignore
          const Icon = type === 'X' ? activeIconSet.icon1 : activeIconSet.icon2;
          // @ts-ignore
          const color = type === 'X' ? activeIconSet.color1 : activeIconSet.color2;
          return <Icon size={size} className={color} />;
      } else {
          return <Circle size={size} className="text-red-500" />;
      }
  };
  
  const getDifficultyBadge = (diff: string) => {
      switch(diff) {
          case 'Easy': return <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">Easy</span>;
          case 'Medium': return <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">Medium</span>;
          case 'Hard': return <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">Hard</span>;
          case 'Extreme': return <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">Extreme</span>;
          case 'Demon': return <span className="bg-slate-800 text-red-500 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1"><DemonIcon size={10} /> Demon</span>;
          case 'Legendary': return <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1"><Crown size={10} /> Legendary</span>;
          default: return <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">{diff}</span>;
      }
  }

  const customStyles = `
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } @keyframes popUp { 0% { opacity: 0; transform: scale(0.9) translateY(10px); } 100% { opacity: 1; transform: scale(1) translateY(0); } } @keyframes popDown { 0% { opacity: 1; transform: scale(1) translateY(0); } 100% { opacity: 0; transform: scale(0.9) translateY(10px); } }
    @keyframes slideInLeft { from { transform: translateX(-100%); } to { transform: translateX(0); } } @keyframes slideOutLeft { from { transform: translateX(0); } to { transform: translateX(-100%); } }
    @keyframes slideOutUp { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(-20px); } } @keyframes slideInUp { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
    @keyframes confetti { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } } 
    @keyframes burstAndFly { 
        0% { transform: translate(-50%, -50%) scale(0) rotate(0deg); opacity: 1; }
        20% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1.2) rotate(45deg); opacity: 1; } 
        50% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1) rotate(90deg); opacity: 1; } 
        100% { top: 32px; left: 32px; transform: translate(-20%, -20%) scale(0.4) rotate(var(--rot)); opacity: 0; }
    }
    .animate-confetti { animation: confetti 3s ease-out forwards; } .modal-overlay { animation: fadeIn 0.3s ease-out forwards; } .modal-out { animation: fadeOut 0.3s ease-out forwards; } .modal-content { animation: popUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; } .modal-content-out { animation: popDown 0.3s ease-in forwards; } .modal-slide-in-left { animation: slideInLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; } .modal-slide-out-left { animation: slideOutLeft 0.3s ease-in forwards; } .page-exit { animation: slideOutUp 0.3s ease-in forwards; } .page-enter { animation: slideInUp 0.4s ease-out forwards; } .tooltip-pop { animation: popUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; } .custom-scrollbar::-webkit-scrollbar { width: 6px; } .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
    .pattern-dots-gray { background-image: radial-gradient(#94a3b8 1.5px, transparent 1.5px); background-size: 24px 24px; opacity: 0.25; }
    @keyframes gradientBG { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
    .animate-gradient { background-size: 200% 200%; animation: gradientBG 6s ease infinite; }
    @keyframes fireBG { 0% { background-position: 0% 0%; } 100% { background-position: 0% 100%; } }
    .animate-fire { background-size: 100% 200%; animation: fireBG 3s linear infinite; }
  `;

  const containerClasses = "rounded-3xl shadow-xl border-4 border-slate-200 bg-white relative";

  return (
    <>
      <style>{customStyles}</style>
      <Confetti active={showConfetti} />
      <GameNotification msg={notification} />
      <FlyingResource resources={flyingResources} />

      <div className={`page-wrapper min-h-screen bg-slate-50 ${isExiting ? 'page-exit' : 'page-enter'} flex flex-col items-center justify-center p-4 overflow-hidden relative transition-colors duration-500`}>
        <div className="absolute inset-0 pattern-dots-gray pointer-events-none" />
        {gameState === 'menu' ? (
             <>
                <div className="absolute top-6 left-6 flex flex-col gap-2 z-10 animate-in slide-in-from-top-10 duration-700">
                    <div className="flex items-center gap-2 bg-white text-yellow-600 font-bold py-2 px-4 rounded-3xl shadow-lg border-4 border-yellow-100 text-lg"><Coins size={20} className="fill-yellow-400" /> {coins}</div>
                    <XPBar w="48" />
                </div>
                {/* MENU CARD */}
                <div className={`flex flex-col items-center justify-between mb-8 p-1 max-w-md w-full z-10 animate-in zoom-in-95 duration-500 ${containerClasses}`}>
                    <div className={`w-full px-8 py-10 rounded-[20px] relative z-10 bg-white`}>
                        <div className="absolute top-1 left-1 right-1 h-1.5 bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 opacity-50 rounded-t-[16px]"></div>
                        <div className={`flex justify-center mb-8 text-slate-700`}><History size={72} strokeWidth={1.5} /></div>
                        <h1 className={`text-5xl font-bold text-center mb-2 text-slate-800`}>Reviewer</h1>
                        <h2 className="text-3xl font-bold text-center text-amber-600 mb-10 uppercase tracking-widest">Tic Tac Toe</h2>
                        <div className="space-y-4 w-full mt-6">
                            {['1v1', 'Easy', 'Medium', 'Hard', 'Impossible', 'Demon'].map((mode) => {
                                let styleClass = "", iconColor = "", tooltipTitleColor = "";
                                switch(mode) {
                                    case 'Easy': styleClass = "bg-green-50 text-green-700 border-green-200 hover:border-green-300"; iconColor = "text-green-600"; tooltipTitleColor = "text-green-400"; break;
                                    case 'Medium': styleClass = "bg-blue-50 text-blue-700 border-blue-200 hover:border-blue-300"; iconColor = "text-blue-600"; tooltipTitleColor = "text-blue-400"; break;
                                    case 'Hard': styleClass = "bg-purple-50 text-purple-700 border-purple-200 hover:border-purple-300"; iconColor = "text-purple-600"; tooltipTitleColor = "text-purple-400"; break;
                                    case 'Impossible': styleClass = "bg-red-50 text-red-700 border-red-200 hover:border-red-300"; iconColor = "text-red-600"; tooltipTitleColor = "text-red-400"; break;
                                    case 'Demon': styleClass = "bg-slate-900 text-red-500 border-slate-700 hover:border-red-500"; iconColor = "text-red-500"; tooltipTitleColor = "text-orange-500"; break;
                                    default: styleClass = "bg-white text-slate-700 hover:border-slate-300"; iconColor = "text-slate-500"; tooltipTitleColor = "text-blue-300";
                                }
                                return (
                                    <div key={mode} className="relative">
                                        <button onClick={() => startGame(mode)} onMouseEnter={() => setHoveredMode(mode)} onMouseLeave={() => setHoveredMode(null)} className={`w-full py-4 px-8 rounded-2xl font-black text-xl flex items-center justify-start gap-4 shadow-sm border-2 transition-all hover:shadow-md ${styleClass}`}>
                                            {mode === 'Easy' && <Smile size={28} className={iconColor} />} {mode === 'Medium' && <Target size={28} className={iconColor} />} {mode === 'Hard' && <Frown size={28} className={iconColor} />} {mode === 'Impossible' && <Skull size={28} className={iconColor} />} {mode === 'Demon' && <DemonIcon size={28} className={iconColor} />} {mode === '1v1' && <User size={28} className={iconColor} />} <span>{mode === '1v1' ? 'Local 1v1' : mode}</span>
                                        </button>
                                        {hoveredMode === mode && <div className="absolute top-0 left-full ml-4 w-64 bg-slate-900 text-white p-4 rounded-xl shadow-xl tooltip-pop z-20"><div className={`font-bold text-xs uppercase tracking-widest mb-1 ${tooltipTitleColor}`}>{mode} MODE</div><div className="text-xs text-slate-300">{MODE_DESCRIPTIONS[mode]}</div></div>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
                {/* BOTTOM DOCK */}
                <div className={`absolute bottom-8 w-full px-4 flex justify-center z-10 max-w-lg animate-in slide-in-from-bottom-8 duration-700`}>
                     <div className={`flex items-center justify-between w-full bg-white p-2 rounded-3xl shadow-2xl ring-4 ring-slate-200/50 relative overflow-hidden border-2 border-slate-100`}>
                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 opacity-50"></div>
                         <button onClick={() => { AudioManager.playSFX('click'); setShowLoadout(true); }} className="p-3 text-slate-500 hover:text-white hover:bg-orange-500 rounded-2xl transition-colors"><Package/></button>
                         <button onClick={() => { AudioManager.playSFX('click'); setShowDeckManager(true); setDeckView('list'); }} className="p-3 text-slate-500 hover:text-green-600 rounded-2xl"><Library/></button>
                         <button onClick={() => { AudioManager.playSFX('click'); setShowSettings(true); }} className="p-3 text-slate-500 hover:text-slate-800 rounded-2xl"><Settings/></button>
                         <button onClick={() => { AudioManager.playSFX('click'); setShowHowToPlay(true); }} className="p-3 text-slate-500 hover:text-amber-500 rounded-2xl"><HelpCircle/></button>
                         <button onClick={() => { AudioManager.playSFX('click'); setShowStats(true); }} className="p-3 text-slate-500 hover:text-blue-500 rounded-2xl"><BarChart2/></button>
                         <button onClick={() => { AudioManager.playSFX('click'); setShowAchievements(true); }} className="p-3 text-slate-500 hover:text-purple-500 rounded-2xl"><Award/></button>
                     </div>
                </div>
             </>
        ) : (
            <div className="flex flex-col lg:flex-row items-center justify-center min-h-screen w-full relative z-10">
                {/* STATS */}
                <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
                    <div className="flex items-center gap-2 bg-white text-yellow-600 font-bold py-2 px-4 rounded-3xl shadow-lg border-4 border-yellow-100 text-lg"><Coins size={20} className="fill-yellow-400" /> {coins}</div>
                    <XPBar w="48" />
                </div>
                {/* BOARD */}
                <div className="w-full max-w-md transition-all duration-500 ease-in-out mt-12 lg:mt-0 lg:mr-8 z-10">
                    <div className={`flex flex-col items-center justify-between mb-8 px-6 py-5 h-auto min-h-40 ${containerClasses}`}>
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 opacity-50"></div>
                        <div className="w-full relative z-10 h-full flex flex-col justify-between gap-4">
                            <div className="flex justify-between items-center w-full">
                                <div className="flex flex-col gap-1.5"><div className="flex items-center gap-2 text-blue-600 font-bold bg-white/80 px-3 py-1 rounded-lg border border-blue-100 text-xs"><X size={14} /> <span>{scores.X} Wins</span></div><div className="flex items-center gap-2 text-red-600 font-bold bg-white/80 px-3 py-1 rounded-lg border border-red-100 text-xs"><Circle size={14} /> <span>{scores.O} Wins</span></div></div>
                                <div className="flex flex-col items-center"><div className="text-[10px] font-black opacity-60 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full mb-1 border border-white/50 shadow-sm">{gameMode}</div><div className="text-[10px] font-bold opacity-80 uppercase tracking-wider flex items-center gap-1"><Grid size={10} /> Move {board.filter(c => c !== null).length + 1}</div></div>
                                <button onClick={handleMenuClick} className="group px-3 py-1.5 bg-white hover:bg-red-50 text-slate-600 hover:text-red-500 border border-slate-200 hover:border-red-200 rounded-full font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm active:scale-95"><span className="group-hover:hidden">MENU</span><span className="hidden group-hover:block">EXIT</span><RotateCcw size={14} className="group-hover:-rotate-90 transition-transform duration-300" /></button>
                            </div>
                            <div className="relative w-full mt-auto">
                                <div className={`relative z-10 w-full py-4 px-8 rounded-2xl font-black text-xl flex items-center justify-between gap-4 shadow-sm border-2 transition-all duration-500 ${currentPlayer === 'X' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                    <div className="flex items-center gap-2">{renderIcon(currentPlayer, 28)}</div>
                                    <div className="flex flex-col items-end leading-tight">
                                        <span className="text-[10px] opacity-70 font-bold tracking-wider uppercase">Current Turn</span>
                                        <span className="text-xl">PLAYER {currentPlayer}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={`p-4 ${containerClasses}`}>
                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 opacity-50"></div>
                         <div className="relative z-10">
                            {settings.gridCoordinates && <div className="grid grid-cols-5 gap-2 mb-2 ml-6" style={{ gridTemplateColumns: `repeat(${settings.gridWidth}, minmax(0, 1fr))` }}>{Array.from({length: settings.gridWidth}, (_, i) => String.fromCharCode(65 + i)).map(l => <div key={l} className="text-center text-xs font-bold opacity-60">{l}</div>)}</div>}
                            <div className="flex">
                                 {settings.gridCoordinates && <div className="flex flex-col gap-2 mr-2 justify-around">{Array.from({length: settings.gridHeight}, (_, i) => i + 1).map(n => <div key={n} className="text-xs font-bold opacity-60 h-full flex items-center">{n}</div>)}</div>}
                                 <div className="grid gap-2 flex-1" style={{ gridTemplateColumns: `repeat(${settings.gridWidth}, minmax(0, 1fr))` }}>
                                    {board.map((cell, idx) => (
                                        <button key={idx} onClick={() => handleSquareClick(idx)} disabled={!!cell || !!winner} className={`aspect-square rounded-xl flex items-center justify-center transition-all duration-200 relative overflow-hidden ${!cell && !winner ? 'bg-white border-2 border-slate-200 hover:border-blue-300 cursor-pointer active:scale-95' : ''} ${cell === 'X' ? 'bg-blue-50 border-2 border-blue-500 text-blue-600 shadow-sm' : ''} ${cell === 'O' ? 'bg-red-50 border-2 border-red-500 text-red-600 shadow-sm' : ''}`}>
                                            {cell === 'X' && renderIcon('X', 20)}{cell === 'O' && renderIcon('O', 20)}
                                        </button>
                                    ))}
                                 </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDEBAR (DEMON & POWERUPS) */}
                <div className="w-full max-w-xs mt-8 lg:mt-0 flex flex-col gap-3 z-10">
                    {/* DEMON CARD */}
                    {gameMode === 'Demon' && (
                        <div className="bg-slate-900 rounded-2xl shadow-2xl p-4 border-2 border-red-900/50 relative overflow-hidden group">
                             <div className="absolute inset-0 bg-red-900/10 animate-pulse pointer-events-none"></div>
                             <div className="relative z-10 flex flex-col items-center text-center">
                                 <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-red-600 flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                                     <DemonIcon size={32} className="text-red-500" />
                                 </div>
                                 <div className="text-red-500 font-black uppercase tracking-widest text-sm mb-1">Demon</div>
                                 {demonSpeech ? (
                                     <div className="bg-white text-slate-900 p-3 rounded-xl rounded-tr-none text-xs font-bold italic shadow-lg relative animate-in fade-in zoom-in duration-200 w-full">
                                         "{demonSpeech}"
                                         <div className="absolute -top-2 right-4 w-4 h-4 bg-white rotate-45"></div>
                                     </div>
                                 ) : (
                                     <div className="text-slate-600 text-xs italic opacity-50 h-8 flex items-center">Watching...</div>
                                 )}
                             </div>
                        </div>
                    )}
                    
                    {/* POWERUPS CARD */}
                    <div className="bg-white rounded-2xl shadow-xl p-4 border-2 border-slate-200">
                        <div className="text-sm font-bold text-slate-500 mb-3 uppercase tracking-wider flex items-center gap-2"><Zap size={16}/> Game Breakers</div>
                        <div className="grid grid-cols-2 gap-2">
                             {POWERUPS.filter(p => p.type === 'game').map(p => {
                                 const Icon = p.icon as any;
                                 return (
                                 <button key={p.id} disabled={(inventory[p.id] || 0) <= 0 || !activePowerups.includes(p.id)} className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${(inventory[p.id] || 0) > 0 && activePowerups.includes(p.id) ? `${p.color} border-slate-200 hover:border-blue-300 hover:shadow-md active:scale-95` : 'bg-slate-50 border-slate-100 text-slate-300 grayscale opacity-50'}`}>
                                     <div className="mb-1"><Icon size={20} /></div>
                                     <div className="text-[10px] font-bold leading-tight">{p.name}</div>
                                     <div className="text-[10px] opacity-70">x{inventory[p.id] || 0}</div>
                                 </button>
                             )})}
                        </div>
                    </div>
                </div>
            </div>
          )}
      </div>

      {/* --- MODALS --- */}

      {/* STATISTICS MODAL */}
      {showStats && (
        <Modal title="Career Stats" icon={<BarChart2 size={32} className="text-blue-500" />} onClose={() => setShowStats(false)} width="max-w-2xl" height="h-[500px]">
             <div className="grid grid-cols-3 gap-4 pb-4">
                 
                 {/* 1. OVERVIEW */}
                 <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex flex-col items-center justify-center">
                     <div className="text-2xl font-black text-slate-800">{stats.gamesPlayed}</div>
                     <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Games Played</div>
                 </div>
                 {/* 2. WIN RATE */}
                 <div className="bg-blue-50 rounded-xl p-3 border border-blue-200 flex flex-col items-center justify-center">
                     <div className="text-2xl font-black text-blue-600">{Math.round(stats.gamesPlayed > 0 ? (stats.wins/stats.gamesPlayed)*100 : 0)}%</div>
                     <div className="text-[9px] font-bold text-blue-400 uppercase tracking-wider">Win Rate</div>
                 </div>
                 {/* 3. CURRENT STREAK */}
                 <div className="bg-purple-50 rounded-xl p-3 border border-purple-200 flex flex-col items-center justify-center">
                     <div className="text-2xl font-black text-purple-600">{stats.currentStreak} <span className="text-sm">🔥</span></div>
                     <div className="text-[9px] font-bold text-purple-400 uppercase tracking-wider">Current Streak</div>
                 </div>

                 {/* 4. QUESTION HISTORY (New) */}
                 <div className="col-span-3 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                     <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><History size={10}/> Recent Questions</div>
                     <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
                         {stats.recentAnswers.length === 0 ? <div className="text-[10px] text-slate-400 italic">No questions answered yet.</div> : stats.recentAnswers.slice(0, 8).map((a, i) => (
                             <div key={i} className={`flex-shrink-0 w-24 p-2 rounded-lg border flex flex-col gap-1 ${a.result === 'correct' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                 <div className={`text-[10px] font-bold truncate ${a.result === 'correct' ? 'text-green-700' : 'text-red-700'}`}>{a.q}</div>
                                 <div className="text-[8px] opacity-60 font-bold uppercase">{a.result}</div>
                             </div>
                         ))}
                     </div>
                 </div>

                 {/* 5. WEAKNESSES (New) */}
                 <div className="col-span-1 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                     <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><AlertTriangle size={10}/> Needs Work</div>
                     <div className="space-y-1">
                         {Object.entries(stats.questionStats)
                             .sort(([,a], [,b]) => b.wrong - a.wrong)
                             .slice(0, 3)
                             .map(([q, s]) => (
                                 <div key={q} className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-1 last:border-0">
                                     <span className="text-slate-600 truncate w-24" title={q}>{q}</span> 
                                     <span className="font-bold text-red-500">{s.wrong}x</span>
                                 </div>
                             ))}
                         {Object.keys(stats.questionStats).length === 0 && <div className="text-[9px] text-slate-400 italic">No data yet</div>}
                     </div>
                 </div>

                 {/* 6. MASTERY (New) */}
                 <div className="col-span-1 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                     <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><Star size={10}/> Mastered</div>
                     <div className="space-y-1">
                         {Object.entries(stats.questionStats)
                             .filter(([,s]) => s.correct > 0)
                             .sort(([,a], [,b]) => b.correct - a.correct)
                             .slice(0, 3)
                             .map(([q, s]) => (
                                 <div key={q} className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-1 last:border-0">
                                     <span className="text-slate-600 truncate w-24" title={q}>{q}</span> 
                                     <span className="font-bold text-green-600">{s.correct}x</span>
                                 </div>
                             ))}
                         {Object.values(stats.questionStats).filter(s => s.correct > 0).length === 0 && <div className="text-[9px] text-slate-400 italic">No data yet</div>}
                     </div>
                 </div>

                 {/* 7. STUDY QUEUE (New) */}
                 <div className="col-span-1 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                     <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><Brain size={10}/> Deck Progress</div>
                     <div className="flex flex-col items-center justify-center h-full pb-2">
                         <div className="text-2xl font-black text-slate-700">{Object.keys(stats.questionStats).length} <span className="text-xs text-slate-400 font-bold">/ {(decks.find(d => d.id === activeDeckId) || decks[0]).questions.length}</span></div>
                         <div className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Questions Seen</div>
                     </div>
                 </div>

                 {/* 8. ECONOMY */}
                 <div className="col-span-1 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                     <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><DollarSign size={10}/> Economy</div>
                     <div className="flex justify-between text-[10px] mb-1"><span className="text-yellow-600 font-bold">Earned</span> <span>{stats.coinsEarned}</span></div>
                     <div className="flex justify-between text-[10px]"><span className="text-slate-600 font-bold">Spent</span> <span>{stats.coinsSpent}</span></div>
                 </div>

                 {/* 9. RECORDS */}
                 <div className="col-span-1 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                     <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><Trophy size={10}/> Records</div>
                     <div className="flex justify-between text-[10px] mb-1"><span className="text-slate-600">Fastest</span> <span className="font-bold">{stats.fastestWin > 0 ? `${stats.fastestWin}t` : '-'}</span></div>
                     <div className="flex justify-between text-[10px]"><span className="text-slate-600">Streak</span> <span className="font-bold text-orange-500">{stats.bestStreak}</span></div>
                 </div>

                 {/* 10. EFFICIENCY */}
                 <div className="col-span-1 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                     <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><TrendingUp size={10}/> Efficiency</div>
                     <div className="flex justify-between text-[10px] mb-1"><span className="text-slate-600">XP/Game</span> <span className="font-bold">{stats.gamesPlayed > 0 ? Math.round(stats.xpEarned / stats.gamesPlayed) : 0}</span></div>
                     <div className="flex justify-between text-[10px]"><span className="text-slate-600">Avg Moves</span> <span className="font-bold">{stats.gamesPlayed > 0 ? (stats.totalMoves / stats.gamesPlayed).toFixed(1) : 0}</span></div>
                 </div>

             </div>
        </Modal>
      )}
      
      {/* DECK MANAGER */}
      {showDeckManager && (
          <Modal title="Deck Manager" icon={<Library size={32} className="text-blue-600" />} onClose={() => {setShowDeckManager(false); setDeckView('list'); setDeckToDelete(null); setEditingDeck(null); }}>
              {deckView === 'list' && !deckToDelete && (
                  <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3">
                          {decks.map(deck => (
                              <div key={deck.id} className={`p-4 rounded-xl border-2 flex flex-col gap-3 transition-all ${activeDeckId === deck.id ? 'bg-blue-50 border-blue-500 shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                                  <div className="flex justify-between items-start">
                                      <div><div className="font-bold text-slate-800 text-lg">{deck.name}</div><div className="text-sm text-slate-500">{deck.questions.length} Questions</div></div>
                                      {activeDeckId === deck.id && <div className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><Check size={12}/> Active</div>}
                                  </div>
                                  <div className="flex gap-2 mt-1">
                                      {activeDeckId !== deck.id && <button onClick={() => setActiveDeckId(deck.id)} className="flex-1 py-2 bg-white border-2 border-slate-200 hover:border-green-400 hover:text-green-700 text-slate-600 font-bold rounded-xl text-sm transition-all shadow-sm active:scale-95">Activate</button>}
                                      {deck.id !== 'history' && (
                                          <><button onClick={() => { setEditingDeck(deck); setDeckView('details'); }} className="flex-1 py-2 bg-white border-2 border-slate-200 hover:border-blue-400 hover:text-blue-700 text-slate-600 font-bold rounded-xl text-sm transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1"><Edit3 size={14}/> Edit</button>
                                          <button onClick={() => setDeckToDelete(deck)} className="py-2 px-3 bg-white border-2 border-slate-200 hover:border-red-400 hover:text-red-700 text-slate-600 font-bold rounded-xl text-sm transition-all shadow-sm active:scale-95"><X size={16}/></button></>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>
                      <div className="border-t border-slate-200 pt-4 grid grid-cols-1 gap-3">
                          <button onClick={() => { const newId = Date.now().toString(); const newDeck = { id: newId, name: "New Deck", questions: [] }; setDecks([...decks, newDeck]); setEditingDeck(newDeck); setDeckView('details'); }} className="w-full py-3 bg-green-50 hover:bg-green-100 text-green-700 border-2 border-green-200 hover:border-green-300 font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95"><Plus size={20} /> Create New Deck</button>
                          <button onClick={() => setDeckView('import')} className="w-full py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 border-2 border-purple-200 hover:border-purple-300 font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95"><Wand2 size={20} /> Smart Import (AI Parser)</button>
                      </div>
                  </div>
              )}

              {/* Add Import View */}
              {deckView === 'import' && (
                  <div className="flex flex-col h-full">
                      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100">
                          <button onClick={() => setDeckView('list')} className="p-2 hover:bg-slate-100 rounded-full"><ChevronLeft size={24} className="text-slate-500"/></button>
                          <h3 className="text-xl font-bold text-slate-800">Smart Import</h3>
                      </div>
                      <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2">
                          <div className="text-sm text-slate-500 bg-blue-50 p-4 rounded-xl border border-blue-100">
                              <p className="font-bold mb-2 text-blue-700 flex items-center gap-2"><Info size={16}/> How to use:</p>
                              <p className="mb-2">Paste your questions below. Separate questions with blank lines.</p>
                              <div className="font-mono text-xs bg-white p-3 rounded-lg border border-blue-100 text-slate-600">
                                  <p>What is the capital of France?</p>
                                  <p>London</p>
                                  <p>*Paris</p>
                                  <p>Berlin</p>
                                  <p>Madrid</p>
                              </div>
                              <p className="mt-2 text-xs opacity-75">Put an asterisk (*) before the correct answer.</p>
                          </div>
                          <textarea 
                              className="w-full flex-1 p-4 border-2 border-slate-200 rounded-xl focus:border-purple-500 outline-none resize-none font-mono text-sm bg-white focus:bg-white transition-colors" 
                              placeholder="Paste questions here..." 
                              value={importText}
                              onChange={(e) => setImportText(e.target.value)}
                          />
                          <button onClick={parseAndImportQuestions} className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2">
                              <Sparkles size={20} /> Generate Deck
                          </button>
                      </div>
                  </div>
              )}

              {/* Add Delete Confirmation View */}
              {deckToDelete && (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-in zoom-in-95 duration-200">
                      <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-500 mb-2 shadow-inner"><AlertTriangle size={40} /></div>
                      <div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2">Delete Deck?</h3>
                        <p className="text-slate-500 text-sm max-w-xs mx-auto">Are you sure you want to delete <span className="font-bold text-slate-700">"{deckToDelete.name}"</span>? This action cannot be undone.</p>
                      </div>
                      <div className="flex gap-3 w-full max-w-xs">
                          <button onClick={() => { setDeckToDelete(null); AudioManager.playSFX('click'); }} className="flex-1 py-3 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-bold rounded-xl transition-all shadow-sm active:scale-95">Cancel</button>
                          <button onClick={() => { 
                              const newDecks = decks.filter(d => d.id !== deckToDelete.id);
                              setDecks(newDecks); 
                              if (activeDeckId === deckToDelete.id) setActiveDeckId(newDecks[0]?.id || 'history'); 
                              setDeckToDelete(null); 
                              AudioManager.playSFX('wrong'); // Using wrong as a destructive sound
                          }} className="flex-1 py-3 bg-red-50 hover:bg-red-100 text-red-700 border-2 border-red-200 hover:border-red-300 font-bold rounded-xl transition-all shadow-sm active:scale-95">Delete</button>
                      </div>
                  </div>
              )}

              {deckView === 'details' && editingDeck && (
                  <div className="flex flex-col h-full">
                      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100">
                          <button onClick={() => setDeckView('list')} className="p-2 hover:bg-slate-100 rounded-full"><ChevronLeft size={24} className="text-slate-500"/></button>
                          <input className="flex-1 text-xl font-bold text-slate-800 bg-transparent border-b-2 border-transparent focus:border-blue-500 outline-none px-2 py-1" value={editingDeck.name} onChange={(e) => { const updated = { ...editingDeck, name: e.target.value }; setEditingDeck(updated); setDecks(decks.map(d => d.id === editingDeck.id ? updated : d)); }} />
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2 mb-4">
                          {editingDeck.questions.length === 0 ? <div className="text-center text-slate-400 py-8 italic">No questions yet. Add one below!</div> : editingDeck.questions.map((q: any, idx: number) => (
                                  <div key={idx} className="p-3 border border-slate-200 rounded-lg bg-white group hover:border-blue-300 transition-colors shadow-sm">
                                      <div className="flex justify-between items-start mb-2"><div className="font-bold text-sm text-slate-700 line-clamp-1 mr-2">{q.question}</div><div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={() => { setEditingQuestionIdx(idx); setQText(q.question); setQOptions([...q.options]); setQAnswerIdx(q.options.indexOf(q.answer)); }} className="p-1 hover:bg-blue-100 text-blue-600 rounded"><Edit3 size={14}/></button><button onClick={() => { const updatedQs = editingDeck.questions.filter((_: any, i: number) => i !== idx); const updatedDeck = { ...editingDeck, questions: updatedQs }; setEditingDeck(updatedDeck); setDecks(decks.map(d => d.id === editingDeck.id ? updatedDeck : d)); }} className="p-1 hover:bg-red-100 text-red-600 rounded"><X size={14}/></button></div></div>
                                      <div className="text-xs text-slate-500">Answer: {q.answer}</div>
                                  </div>
                              ))}
                      </div>
                      <div className="bg-white border-t-2 border-slate-100 pt-4">
                          <h4 className="font-bold text-sm text-slate-400 uppercase mb-3">{editingQuestionIdx >= 0 ? 'Edit Question' : 'Add New Question'}</h4>
                          <input className="w-full p-3 border-2 border-slate-200 rounded-xl mb-3 text-sm focus:border-blue-500 outline-none bg-white" placeholder="Question Text" value={qText} onChange={e => setQText(e.target.value)} />
                          <div className="grid grid-cols-2 gap-2 mb-3">{qOptions.map((opt, i) => (<div key={i} className="relative"><input className={`w-full p-2 pl-3 pr-8 border-2 rounded-lg text-sm outline-none transition-colors ${qAnswerIdx === i ? 'border-green-500 bg-green-50' : 'border-slate-200 focus:border-blue-400 bg-white'}`} placeholder={`Option ${i+1}`} value={opt} onChange={e => { const newOpts = [...qOptions]; newOpts[i] = e.target.value; setQOptions(newOpts); }} /><button onClick={() => setQAnswerIdx(i)} className={`absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 flex items-center justify-center ${qAnswerIdx === i ? 'border-green-500 bg-green-500' : 'border-slate-300'}`}>{qAnswerIdx === i && <Check size={10} className="text-white" />}</button></div>))}</div>
                          <div className="flex gap-2">
                              {editingQuestionIdx >= 0 && <button onClick={() => { setEditingQuestionIdx(-1); setQText(''); setQOptions(['','','','']); setQAnswerIdx(0); }} className="px-4 py-3 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-bold rounded-xl transition-all shadow-sm active:scale-95">Cancel</button>}
                              <button onClick={() => { if(!qText || qOptions.some(o => !o)) return; const newQ = { question: qText, options: qOptions, answer: qOptions[qAnswerIdx] }; let updatedQs = [...editingDeck.questions]; if (editingQuestionIdx >= 0) { updatedQs[editingQuestionIdx] = newQ; } else { updatedQs.push(newQ); } const updatedDeck = { ...editingDeck, questions: updatedQs }; setEditingDeck(updatedDeck); setDecks(decks.map(d => d.id === editingDeck.id ? updatedDeck : d)); setEditingQuestionIdx(-1); setQText(''); setQOptions(['','','','']); setQAnswerIdx(0); }} className="flex-1 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 border-2 border-blue-200 hover:border-blue-300 font-bold rounded-xl shadow-sm transition-all active:scale-95">{editingQuestionIdx >= 0 ? 'Update Question' : 'Add Question'}</button>
                          </div>
                      </div>
                  </div>
              )}
          </Modal>
      )}

      {/* LOADOUT MODAL */}
      {showLoadout && (
          <Modal title="Loadout" icon={<Package size={32} className="text-orange-500" />} onClose={() => setShowLoadout(false)} width="max-w-xl">
              <div className="flex p-1 bg-slate-100 rounded-xl mb-6 flex-shrink-0">
                  <button onClick={() => setActiveLoadoutTab('powerups')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeLoadoutTab === 'powerups' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>Powerups</button>
                  <button onClick={() => setActiveLoadoutTab('icons')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeLoadoutTab === 'icons' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>Icons</button>
              </div>
              <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pb-4 min-h-0 h-[50vh]">
                  {activeLoadoutTab === 'powerups' ? (
                      <div className="grid grid-cols-1 gap-3">
                        {POWERUPS.map(p => {
                          const Icon = p.icon as any;
                          return (
                          <div key={p.id} className="p-3 border rounded-xl flex justify-between items-center bg-white hover:border-blue-200 transition-colors">
                              <div className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${p.color} font-bold`}>{Icon ? <Icon size={20} /> : <div className="text-xs">{p.label}</div>}</div>
                                  <div><div className="font-bold text-slate-700">{p.name}</div><div className="text-xs text-slate-500">Owned: {inventory[p.id] || 0}</div></div>
                              </div>
                              <div className="flex items-center gap-2">
                                  <button onClick={() => buyPowerup(p)} className="px-3 py-1.5 bg-yellow-400 text-yellow-900 rounded-lg text-xs font-bold shadow-sm active:scale-95 flex items-center gap-1 hover:bg-yellow-300">
                                      <span>Buy</span> <span className="bg-yellow-500/20 px-1 rounded">{p.price}</span>
                                  </button>
                                  <button onClick={() => togglePowerupActive(p.id)} className={`p-2 rounded-lg transition-colors ${activePowerups.includes(p.id) ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                                      {activePowerups.includes(p.id) ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                                  </button>
                              </div>
                          </div>
                        )})}
                      </div>
                  ) : (
                      <div className="space-y-4">
                          <h3 className="font-bold text-slate-400 uppercase text-xs mb-2 mt-4">Select Icon Set</h3>
                          <div className="grid grid-cols-2 gap-3">
                               {SHOP_ICONS.map(i => (
                                  <div key={i.id} className={`p-4 border rounded-xl flex flex-col items-center cursor-pointer transition-all ${equippedIcon === i.id ? 'ring-2 ring-blue-500 bg-blue-50 border-blue-500' : 'hover:bg-slate-50 border-slate-200'}`} onClick={() => equipIcon(i.id)}>
                                      <div className="flex gap-3 mb-3">
                                          {/* @ts-ignore */}
                                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${i.color1 || 'bg-slate-100'} bg-slate-100/50 shadow-sm`}><i.icon1 size={20} /></div>
                                          {/* @ts-ignore */}
                                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${i.color2 || 'bg-slate-100'} bg-slate-100/50 shadow-sm`}><i.icon2 size={20} /></div>
                                      </div>
                                      <div className="text-sm font-bold text-slate-700">{i.name}</div>
                                      {equippedIcon === i.id && <div className="mt-1 text-[10px] text-blue-600 font-bold flex items-center gap-1"><Check size={10}/> Equipped</div>}
                                  </div>
                               ))}
                          </div>
                      </div>
                  )}
              </div>
          </Modal>
      )}

      {/* SETTINGS MODAL */}
      {showSettings && (
        <Modal title="Settings" icon={<Settings size={32} className="text-slate-500" />} onClose={() => setShowSettings(false)}>
           <div className="space-y-6 pb-20">
              <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Volume2 size={16} /> Audio</h3>
                  {['masterVolume', 'musicVolume', 'sfxVolume'].map(k => (
                      <div key={k} className="space-y-1">
                          {/* @ts-ignore */}
                          <div className="flex justify-between text-sm font-semibold text-slate-700"><span>{k.replace('Volume', '')}</span><span>{settings[k]}%</span></div>
                          {/* @ts-ignore */}
                          <input type="range" min="0" max="100" value={settings[k]} onChange={(e) => setSettings({...settings, [k]: parseInt(e.target.value)})} className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                          <p className="text-[10px] text-slate-400 font-medium leading-tight">{SETTINGS_DESCRIPTIONS[k]}</p>
                      </div>
                  ))}
              </div>
              <div className="w-full h-0.5 bg-slate-100"></div>
              {/* TIMING */}
               <div className="space-y-6">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Clock size={16} /> Timing</h3>
                  <div className="space-y-2">
                      <div className="flex justify-between text-sm font-semibold text-slate-700"><span>Correct Answer Delay</span></div>
                      <div className="flex gap-2"> {[1500, 3000, 5000].map((val, i) => ( <button key={val} onClick={() => updateSetting('correctDelay', val)} className={`flex-1 py-2 text-xs font-bold rounded-lg border-2 transition-all ${settings.correctDelay === val ? 'bg-green-100 border-green-500 text-green-700' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>{['Fast', 'Normal', 'Slow'][i]}</button> ))} </div>
                      <p className="text-[10px] text-slate-400 font-medium leading-tight">{SETTINGS_DESCRIPTIONS.correctDelay}</p>
                  </div>
                  <div className="space-y-2">
                      <div className="flex justify-between text-sm font-semibold text-slate-700"><span>Wrong Answer Delay</span></div>
                      <div className="flex gap-2"> {[2000, 4000, 6000].map((val, i) => ( <button key={val} onClick={() => updateSetting('wrongDelay', val)} className={`flex-1 py-2 text-xs font-bold rounded-lg border-2 transition-all ${settings.wrongDelay === val ? 'bg-red-100 border-red-500 text-red-700' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>{['Fast', 'Normal', 'Slow'][i]}</button> ))} </div>
                      <p className="text-[10px] text-slate-400 font-medium leading-tight">{SETTINGS_DESCRIPTIONS.wrongDelay}</p>
                  </div>
                  <div className="space-y-2">
                      <div className="flex justify-between text-sm font-semibold text-slate-700"><span>AI Move Speed</span></div>
                      <div className="flex gap-2"> {[400, 800, 1500].map((val, i) => ( <button key={val} onClick={() => updateSetting('aiDelay', val)} className={`flex-1 py-2 text-xs font-bold rounded-lg border-2 transition-all ${settings.aiDelay === val ? 'bg-blue-100 border-blue-500 text-blue-700' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>{['Fast', 'Normal', 'Slow'][i]}</button> ))} </div>
                      <p className="text-[10px] text-slate-400 font-medium leading-tight">{SETTINGS_DESCRIPTIONS.aiDelay}</p>
                  </div>
                  
                  {/* GRID SETTINGS */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Grid size={16} /> Board Configuration</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm font-semibold text-slate-700"><span>Width (X)</span> <span className="text-blue-600">{settings.gridWidth}</span></div>
                            <input type="range" min="3" max="20" value={settings.gridWidth} onChange={(e) => { const val = parseInt(e.target.value); setSettings(prev => ({ ...prev, gridWidth: val, winCondition: Math.min(prev.winCondition, Math.max(val, prev.gridHeight)) })); }} className="w-full accent-blue-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                            <p className="text-[10px] text-slate-400 font-medium leading-tight">{SETTINGS_DESCRIPTIONS.gridWidth}</p>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm font-semibold text-slate-700"><span>Height (Y)</span> <span className="text-blue-600">{settings.gridHeight}</span></div>
                            <input type="range" min="3" max="20" value={settings.gridHeight} onChange={(e) => { const val = parseInt(e.target.value); setSettings(prev => ({ ...prev, gridHeight: val, winCondition: Math.min(prev.winCondition, Math.max(prev.gridWidth, val)) })); }} className="w-full accent-blue-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                            <p className="text-[10px] text-slate-400 font-medium leading-tight">{SETTINGS_DESCRIPTIONS.gridHeight}</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                         <div className="flex justify-between text-sm font-semibold text-slate-700"><span>Win Condition</span> <span className="text-purple-600">{settings.winCondition} in a row</span></div>
                         <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-400">3</span>
                            <input type="range" min="3" max={Math.max(settings.gridWidth, settings.gridHeight)} value={settings.winCondition} onChange={(e) => setSettings(prev => ({ ...prev, winCondition: parseInt(e.target.value) }))} className="flex-1 accent-purple-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                            <span className="text-xs font-bold text-slate-400">{Math.max(settings.gridWidth, settings.gridHeight)}</span>
                         </div>
                         <p className="text-[10px] text-slate-400 font-medium leading-tight">{SETTINGS_DESCRIPTIONS.winCondition}</p>
                    </div>
                  </div>
              </div>
              <div className="w-full h-0.5 bg-slate-100"></div>
              {/* ADMIN CODE */}
              <div className="space-y-2">
                   <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Key size={16} /> Secret Code</h3>
                   <div className="flex gap-2"><input type="text" placeholder="Enter Code" value={secretCode} onChange={(e) => setSecretCode(e.target.value)} className="flex-1 p-2 bg-slate-50 border-2 border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 text-slate-700 placeholder-slate-400" /><button onClick={handleUnlockAll} className="px-4 py-2 bg-slate-800 text-white font-bold rounded-lg text-sm">Submit</button></div>
                   {adminMsg && <div className="text-xs text-center font-bold text-green-500">{adminMsg}</div>}
              </div>
           </div>
        </Modal>
      )}

      {/* TRIVIA MODAL - Now showing RANDOM powerups */}
      {gameState === 'trivia' && currentQuestion && (
        <Modal title={isRedemption ? "Redemption Question" : "Trivia"} icon={<HelpCircle size={32} className="text-amber-500" />} onClose={() => {setGameState('playing'); setPendingMove(null);}} position="center" titleColor={isRedemption ? "text-amber-600" : ""}>
            <div className={`p-2 ${isRedemption ? 'bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4' : ''}`}>
                
                {/* INVENTORY / POWERUPS BOX */}
                <div className="mb-4 bg-slate-50 rounded-xl p-3 border-2 border-slate-100">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1"><Briefcase size={12}/> Inventory</div>
                    <div className="flex gap-2 flex-wrap">
                        {questionPowerups.length > 0 ? questionPowerups.map(p => {
                            const Icon = p.icon as any;
                            return (
                            <button key={p.id} onClick={() => usePowerup(p.id)} disabled={(inventory[p.id]||0) <= 0} className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-2 transition-all active:scale-95 ${(inventory[p.id]||0) > 0 ? `${p.color} border-slate-200 shadow-sm hover:shadow` : 'bg-slate-100 text-slate-300 border-slate-100'}`}>
                                {Icon ? <Icon size={14} /> : p.label} <span>{p.name}</span> <span className="bg-black/10 px-1.5 rounded text-[10px]">x{inventory[p.id]||0}</span>
                            </button>
                        )}) : <div className="text-xs text-slate-400 italic">Your inventory is empty for this turn.</div>}
                    </div>
                </div>

                <p className="text-lg font-bold text-slate-900 mb-4 leading-tight px-1">{currentQuestion.question}</p>
                <div className="space-y-3">
                    {currentQuestion.shuffledOptions.map((opt: string, i: number) => (
                        <button key={i} onClick={() => { if(!triviaFeedback) handleTriviaAnswer(opt); }} className={`w-full text-left p-4 rounded-xl border-2 font-bold transition-all ${triviaFeedback && opt === currentQuestion.answer ? 'bg-green-50 border-green-200 text-green-700' : (triviaFeedback && selectedOption === opt ? 'bg-red-50 border-red-200 text-red-700' : excludedOptions.includes(opt) ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed opacity-50' : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 hover:shadow-sm active:scale-[0.99]')}`} disabled={!!triviaFeedback || excludedOptions.includes(opt)}>
                           {opt}
                        </button>
                    ))}
                </div>
                {settings.confirmAnswers && selectedOption && !triviaFeedback && <div className="mt-6 flex justify-center animate-in slide-in-from-bottom-2 fade-in"><button onClick={() => submitAnswer(selectedOption)} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-transform active:scale-95">Confirm Answer</button></div>}
            </div>
        </Modal>
      )}

      {/* RENDER REST OF COMPONENTS (Exit Modal, Achievements, Help) */}
      {showExitConfirmation && ( <Modal title="Leave Game?" icon={<LogOut size={32} className="text-red-500" />} onClose={() => setShowExitModal(false)}><div className="text-center space-y-6 pt-2"><p className="text-slate-600 text-lg font-medium">Do you want to save your progress?</p><div className="flex flex-col gap-3"><button onClick={() => confirmExit(true)} className="w-full py-4 px-8 rounded-2xl font-black text-xl flex items-center justify-center gap-4 shadow-sm border-2 transition-all hover:shadow-md bg-green-50 text-green-700 border-green-200 hover:border-green-300">Save & Exit</button><button onClick={() => confirmExit(false)} className="w-full py-4 px-8 rounded-2xl font-black text-xl flex items-center justify-center gap-4 shadow-sm border-2 transition-all hover:shadow-md bg-red-50 text-red-700 border-red-200 hover:border-red-300">Don't Save</button><button onClick={() => setShowExitModal(false)} className="w-full py-4 px-8 rounded-2xl font-black text-xl flex items-center justify-center gap-4 shadow-sm border-2 transition-all hover:shadow-md bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300">Cancel</button></div></div></Modal> )}
      {showHowToPlay && ( <Modal title="How to Play" icon={<BookOpen size={32} className="text-amber-500" />} onClose={() => setShowHowToPlay(false)}>
          <ul className="list-disc list-outside ml-6 space-y-3 text-base text-slate-700">
              <li><strong>Objective:</strong> Get {settings.winCondition} of your marks in a row (horizontal, vertical, or diagonal) to win.</li>
              <li><strong>Trivia:</strong> To place a mark, you must answer a trivia question correctly. Wrong answers skip your turn!</li>
              <li><strong>Powerups:</strong> Use coins to buy powerups in the Loadout menu. Equip them to use during games.</li>
              <li><strong>Modes:</strong> Higher difficulties have smarter AI. Beat them to earn achievements!</li>
              <li><strong>Progression:</strong> Win games to earn XP and Coins. Level up to show off your rank!</li>
          </ul>
      </Modal> )}
      {showAchievements && (<Modal title="Achievements" icon={<Award size={32} className="text-blue-500" />} onClose={() => setShowAchievements(false)} width="max-w-xl" height="h-[500px]">
          <div className="space-y-3">
              {ACHIEVEMENTS.map(ach => {
                  const isLockedDemon = ach.diff === 'Demon' && !beatenModes.includes('Demon');
                  const isCompleted = beatenModes.includes(ach.diff) || (ach.diff === 'Easy' && beatenModes.length > 0); 
                  // In a real app, track achievement progress individually.
                  
                  return (
                      <div key={ach.id} className={`p-3 border rounded-xl flex justify-between items-center ${isLockedDemon ? 'bg-slate-900 border-slate-800' : isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'}`}>
                          <div>
                              <div className={`font-bold flex items-center gap-2 ${isLockedDemon ? 'text-red-500' : 'text-slate-800'}`}>
                                  {isLockedDemon ? <Lock size={14}/> : null} 
                                  {isLockedDemon ? "Locked Achievement" : ach.name} 
                                  {isLockedDemon ? null : getDifficultyBadge(ach.diff)}
                              </div>
                              <div className={`text-xs mt-1 ${isLockedDemon ? 'text-slate-600 italic' : 'text-slate-500'}`}>{isLockedDemon ? "Defeat the Demon to reveal." : ach.desc}</div>
                          </div>
                          {isCompleted ? <div className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded font-bold">Completed</div> : <div className={`text-xs font-bold ${isLockedDemon ? 'text-slate-700' : 'text-slate-400'}`}>Reward: {isLockedDemon ? '???' : ach.reward}</div>}
                      </div>
                  );
              })}
          </div>
      </Modal>)}
    </>
  );
}