// Audio Manager
export const AudioManager = {
    ctx: null as AudioContext | null,
    masterGain: null as GainNode | null,
    musicGain: null as GainNode | null,
    sfxGain: null as GainNode | null,
    
    init() {
      try {
        if (!this.ctx) {
          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
          if (!AudioContext) return;
          this.ctx = new AudioContext();
          this.masterGain = this.ctx.createGain();
          this.masterGain.connect(this.ctx.destination);
          
          this.musicGain = this.ctx.createGain();
          this.musicGain.connect(this.masterGain);
          this.musicGain.gain.value = 0.2;
          
          this.sfxGain = this.ctx.createGain();
          this.sfxGain.connect(this.masterGain);
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch (e) {
        console.error("Audio init failed", e);
      }
    },
    
    playSFX(type: 'click' | 'move' | 'win' | 'wrong' | 'buy' | 'equip' | 'powerup' | 'correct') {
      try {
        this.init();
        if (!this.ctx || !this.sfxGain) return;
        
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        
        osc.type = 'sine';
        
        if (type === 'click') {
            osc.frequency.setValueAtTime(800, now);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'move') {
            osc.frequency.setValueAtTime(400, now);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
        } else if (type === 'win') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.linearRampToValueAtTime(880, now + 0.3);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.5);
            osc.start(now);
            osc.stop(now + 0.5);
        } else if (type === 'wrong') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.linearRampToValueAtTime(100, now + 0.3);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === 'correct') {
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.linearRampToValueAtTime(1200, now + 0.1);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } else {
            // Generic blip
            osc.frequency.setValueAtTime(600, now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        }
      } catch(e) {
          // Ignore audio errors
      }
    }
  };
  
  // Game Logic
  export const calculateWinLines = (width: number, height: number, winLen: number) => {
      const lines = [];
      
      // Rows
      for (let r = 0; r < height; r++) {
          for (let c = 0; c <= width - winLen; c++) {
              const l = [];
              for (let k = 0; k < winLen; k++) l.push(r * width + c + k);
              lines.push(l);
          }
      }
      
      // Cols
      for (let c = 0; c < width; c++) {
          for (let r = 0; r <= height - winLen; r++) {
              const l = [];
              for (let k = 0; k < winLen; k++) l.push((r + k) * width + c);
              lines.push(l);
          }
      }
      
      // Diagonals (Top-Left to Bottom-Right)
      for (let r = 0; r <= height - winLen; r++) {
          for (let c = 0; c <= width - winLen; c++) {
              const l = [];
              for (let k = 0; k < winLen; k++) l.push((r + k) * width + (c + k));
              lines.push(l);
          }
      }
      
      // Anti-Diagonals (Top-Right to Bottom-Left)
      for (let r = 0; r <= height - winLen; r++) {
          for (let c = winLen - 1; c < width; c++) {
              const l = [];
              for (let k = 0; k < winLen; k++) l.push((r + k) * width + (c - k));
              lines.push(l);
          }
      }
      return lines;
  };
  
  export const checkWin = (board: (string | null)[], winLines: number[][]) => {
    for (let i = 0; i < winLines.length; i++) {
      const line = winLines[i];
      if(line.length === 0) continue;
      const first = board[line[0]];
      if (first && line.every(idx => board[idx] === first)) return { winner: first, line };
    }
    return null;
  };
  
  export const checkDraw = (board: (string | null)[]) => board.every(c => c !== null);
  
  export const getSmartMove = (board: (string | null)[], player: string, opponent: string, winLines: number[][], winCondition: number) => {
      // 1. Try to win
      for (let i = 0; i < winLines.length; i++) {
          const line = winLines[i];
          const vals = line.map(idx => board[idx]);
          if (vals.filter(v => v === player).length === winCondition - 1 && vals.filter(v => v === null).length === 1) {
              return line[vals.indexOf(null)];
          }
      }
      // 2. Block opponent
      for (let i = 0; i < winLines.length; i++) {
          const line = winLines[i];
          const vals = line.map(idx => board[idx]);
          if (vals.filter(v => v === opponent).length === winCondition - 1 && vals.filter(v => v === null).length === 1) {
              return line[vals.indexOf(null)];
          }
      }
      return null;
  };
  
  export const getRandomMove = (board: (string | null)[]) => {
    const available = board.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
    if (available.length === 0) return -1;
    return available[Math.floor(Math.random() * available.length)];
  };
  
  export const getAIMove = (board: (string | null)[], difficulty: string, winLines: number[][], winCondition: number) => {
    if (difficulty === 'Easy') return getRandomMove(board);
    
    const winMove = getSmartMove(board, 'O', 'X', winLines, winCondition);
    
    if (difficulty === 'Medium') {
        if (winMove !== null && Math.random() > 0.3) return winMove;
        return getRandomMove(board);
    }
    
    if (difficulty === 'Hard') {
        if (winMove !== null && Math.random() > 0.1) return winMove;
        return getRandomMove(board);
    }
    
    if (difficulty === 'Impossible' || difficulty === 'Demon') {
        if (winMove !== null) return winMove;
        const center = Math.floor(board.length / 2);
        if(board[center] === null) return center;
        return getRandomMove(board);
    }
    
    return getRandomMove(board);
  };