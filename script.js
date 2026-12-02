/* ==========================================================================
   SPACE INVADERS: PLANETARY DEFENSE
   Complete 2D Retro Pixel-Art Platformer + Space Invaders Engine
   Pure HTML5 Canvas + Native Web Audio API (No external assets)
   ========================================================================== */

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // CONSTANTS & CONFIGURATION
  // ------------------------------------------------------------------------
  const CANVAS_W = 960;
  const CANVAS_H = 600;
  const GROUND_Y = 556;
  const HI_SCORE_KEY = "si_planetary_defense_hiscore_v1";

  const GAME_STATE = {
    START: "START",
    LEVEL_INTRO: "LEVEL_INTRO",
    PLAYING: "PLAYING",
    BOSS_INTRO: "BOSS_INTRO",
    LEVEL_CLEAR: "LEVEL_CLEAR",
    PAUSED: "PAUSED",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY",
  };

  // ------------------------------------------------------------------------
  // PIXEL ART SPRITE MATRICES (Drawn procedurally onto Canvas)
  // '#' = primary color, '2' = secondary/accent color, '3' = highlight/core
  // ------------------------------------------------------------------------
  const SPRITES = {
    squid: [
      [
        "...##...",
        "..####..",
        ".######.",
        "##.##.##",
        "########",
        "..#..#..",
        ".#.##.#.",
        "#.#..#.#",
      ],
      [
        "...##...",
        "..####..",
        ".######.",
        "##.##.##",
        "########",
        ".#.##.#.",
        "#......#",
        ".#....#.",
      ],
    ],
    crab: [
      [
        "..#.....#..",
        "...#...#...",
        "..#######..",
        ".##.###.##.",
        "###########",
        "#.#######.#",
        "#.#.....#.#",
        "...##.##...",
      ],
      [
        "..#.....#..",
        "#..#...#..#",
        "#.#######.#",
        "###.###.###",
        "###########",
        ".#########.",
        "..#.....#..",
        ".#.......#.",
      ],
    ],
    octopus: [
      [
        "....####....",
        ".##########.",
        "############",
        "###..##..###",
        "############",
        "...##..##...",
        "..##.##.##..",
        "##........##",
      ],
      [
        "....####....",
        ".##########.",
        "############",
        "###..##..###",
        "############",
        "..###..###..",
        ".##..##..##.",
        "..##....##..",
      ],
    ],
    ufo: [
      ".....######.....",
      "...##########...",
      "..############..",
      ".##.##.##.##.##.",
      "################",
      "..###..##..###..",
      "...#........#...",
    ],
    // Player tank base (without rotating turret barrel)
    playerBase: [
      "....#####....",
      "...#######...",
      ".###########.",
      "#############",
      "#############",
      "##.#######.##",
      ".#.#######.#.",
    ],
    // Life icon (mini classic cannon)
    lifeIcon: [
      ".....#.....",
      "....###....",
      "....###....",
      ".#########.",
      "###########",
      "###########",
      "###########",
    ],
    explosion: [
      [
        ".#...#...#..",
        "..#..#..#...",
        "...#...#....",
        "##.......##.",
        "...#...#....",
        "..#..#..#...",
        ".#...#...#..",
      ],
      [
        "#....#....#.",
        ".#.......#..",
        "..#.#.#.#...",
        "...#####....",
        "..#.#.#.#...",
        ".#.......#..",
        "#....#....#.",
      ],
    ],
    // Moon Mothership Boss (26 x 11 cells)
    boss: [
      ".........########.........",
      "......##############......",
      "....##################....",
      "..####222########222####..",
      ".#####232##3333##232#####.",
      "##########################",
      "###.####.########.####.###",
      ".########################.",
      "...####..########..####...",
      "....##.....####.....##....",
      "............##............",
    ],
  };

  // Classic Space Invaders arch bunker mask (22 x 14 cells)
  const BUNKER_TEMPLATE = [
    "....##############....",
    "...################...",
    "..##################..",
    ".####################.",
    "######################",
    "######################",
    "######################",
    "######################",
    "######################",
    "######################",
    "#######........#######",
    "######..........######",
    "#####............#####",
    "#####............#####",
  ];

  // ------------------------------------------------------------------------
  // PLANETARY LEVEL CONFIGURATIONS
  // ------------------------------------------------------------------------
  const LEVELS = [
    {
      id: 1,
      code: "1-MARS",
      name: "PLANETA MARTE",
      subtitle: "Gravedad estándar • Primera oleada invasora",
      skyTop: "#1a070b",
      skyBottom: "#421118",
      groundColor: "#8c2d1f",
      groundHighlight: "#c44d34",
      craterColor: "#5c1b12",
      platformColor: "#b8432b",
      platformTrim: "#f28b50",
      bunkerColor: "#39ff14",
      gravity: 1350,
      jumpVelocity: -575,
      rows: 5,
      cols: 10,
      baseStepInterval: 0.66,
      minStepInterval: 0.075,
      baseFireInterval: 1.28,
      minFireInterval: 0.36,
      enemyBulletSpeed: 245,
      hasBoss: false,
      platforms: [
        { x: 110, y: 455, w: 170, h: 14 },
        { x: 395, y: 410, w: 170, h: 14 },
        { x: 680, y: 455, w: 170, h: 14 },
        { x: 240, y: 345, w: 130, h: 14 },
        { x: 590, y: 345, w: 130, h: 14 },
      ],
      bunkerPositions: [
        { x: 145, y: GROUND_Y - 42 },
        { x: 350, y: GROUND_Y - 42 },
        { x: 544, y: GROUND_Y - 42 },
        { x: 749, y: GROUND_Y - 42 },
      ],
    },
    {
      id: 2,
      code: "2-SATURN",
      name: "SATURNO Y ANILLOS",
      subtitle: "Plataformas flotantes separadas • Enemigos más rápidos",
      skyTop: "#09081c",
      skyBottom: "#231942",
      groundColor: "#4f3d70",
      groundHighlight: "#8d74b8",
      craterColor: "#34274d",
      platformColor: "#a87932",
      platformTrim: "#ffd166",
      bunkerColor: "#00f0ff",
      gravity: 1420,
      jumpVelocity: -610,
      rows: 5,
      cols: 11,
      baseStepInterval: 0.54,
      minStepInterval: 0.06,
      baseFireInterval: 1.02,
      minFireInterval: 0.28,
      enemyBulletSpeed: 285,
      hasBoss: false,
      platforms: [
        { x: 70, y: 465, w: 140, h: 14 },
        { x: 750, y: 465, w: 140, h: 14 },
        { x: 255, y: 405, w: 130, h: 14 },
        { x: 575, y: 405, w: 130, h: 14 },
        { x: 415, y: 335, w: 130, h: 14 },
      ],
      bunkerPositions: [
        { x: 175, y: GROUND_Y - 42 },
        { x: 447, y: GROUND_Y - 42 },
        { x: 719, y: GROUND_Y - 42 },
        { x: 447, y: 335 - 42 },
      ],
    },
    {
      id: 3,
      code: "3-MOON",
      name: "LA LUNA",
      subtitle: "Gravedad reducida (saltos altos) • Oleada final y Jefe OVNI",
      skyTop: "#020308",
      skyBottom: "#0a0e1a",
      groundColor: "#5a6070",
      groundHighlight: "#9aa2b8",
      craterColor: "#3a3f4d",
      platformColor: "#6f778c",
      platformTrim: "#dbe4ff",
      bunkerColor: "#ffd500",
      gravity: 710,
      jumpVelocity: -535,
      rows: 5,
      cols: 11,
      baseStepInterval: 0.46,
      minStepInterval: 0.052,
      baseFireInterval: 0.85,
      minFireInterval: 0.24,
      enemyBulletSpeed: 310,
      hasBoss: true,
      platforms: [
        { x: 85, y: 455, w: 145, h: 14 },
        { x: 730, y: 455, w: 145, h: 14 },
        { x: 270, y: 375, w: 140, h: 14 },
        { x: 550, y: 375, w: 140, h: 14 },
        { x: 405, y: 285, w: 150, h: 14 },
      ],
      bunkerPositions: [
        { x: 130, y: GROUND_Y - 42 },
        { x: 350, y: GROUND_Y - 42 },
        { x: 544, y: GROUND_Y - 42 },
        { x: 764, y: GROUND_Y - 42 },
      ],
    },
  ];

  // ------------------------------------------------------------------------
  // 8-BIT WEB AUDIO SYNTHESIZER (Zero external sound files)
  // ------------------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
      this.ufoNodes = null;
      // Classic 4-note descending bassline frequencies (Hz)
      this.marchNotes = [98.0, 87.31, 82.41, 73.42];
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.noiseBuffer = this._createNoiseBuffer();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    _createNoiseBuffer() {
      const length = this.ctx.sampleRate * 1.0;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    setMuted(muted) {
      this.muted = muted;
      if (muted) {
        this.stopUfo();
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    _canPlay() {
      return !this.muted && this.ctx && this.ctx.state === "running";
    }

    playShoot() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(980, t);
      osc.frequency.exponentialRampToValueAtTime(210, t + 0.11);

      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    }

    playJump(lowGravity = false) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      const startFreq = lowGravity ? 240 : 210;
      const endFreq = lowGravity ? 660 : 520;
      const dur = lowGravity ? 0.18 : 0.13;

      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);

      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    }

    playLand() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(115, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.05);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    }

    playMarchStep(stepIdx) {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const freq = this.marchNotes[stepIdx % 4];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.075);

      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.085);
    }

    playInvaderKilled() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(480, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.16);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(900, t);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.1, t);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        src.start(t);
        src.stop(t + 0.15);
      }
    }

    playBunkerChip() {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1400, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
      src.stop(t + 0.06);
    }

    playPlayerExplosion() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(650, t);
        filter.frequency.exponentialRampToValueAtTime(90, t + 0.45);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(t);
        src.stop(t + 0.5);
      }
    }

    playBossHit() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.1);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.11);
    }

    playBossLaser() {
      if (!this._canPlay()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.linearRampToValueAtTime(520, t + 0.12);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.45);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    }

    startUfo() {
      if (!this._canPlay() || this.ufoNodes) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const mainGain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, t);

      lfo.type = "sine";
      lfo.frequency.setValueAtTime(6.5, t);
      lfoGain.gain.setValueAtTime(95, t);

      mainGain.gain.setValueAtTime(0.06, t);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(mainGain);
      mainGain.connect(this.ctx.destination);

      osc.start(t);
      lfo.start(t);
      this.ufoNodes = { osc, lfo, mainGain };
    }

    stopUfo() {
      if (!this.ufoNodes) return;
      try {
        this.ufoNodes.osc.stop();
        this.ufoNodes.lfo.stop();
        this.ufoNodes.osc.disconnect();
        this.ufoNodes.lfo.disconnect();
        this.ufoNodes.mainGain.disconnect();
      } catch (_) {
        // Ignore already stopped oscillator
      }
      this.ufoNodes = null;
    }

    playUfoHit() {
      this.stopUfo();
      if (!this._canPlay()) return;
      const notes = [660, 880, 1100, 880];
      notes.forEach((f, idx) => {
        const t = this.ctx.currentTime + idx * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.055);
      });
    }

    playJingle(type) {
      if (!this._canPlay()) return;
      let seq;
      if (type === "levelClear") {
        seq = [
          [392, 0.09],
          [523.25, 0.09],
          [659.25, 0.09],
          [783.99, 0.22],
        ];
      } else if (type === "bossWarn") {
        seq = [
          [220, 0.14],
          [146.83, 0.14],
          [220, 0.14],
          [146.83, 0.14],
          [293.66, 0.25],
        ];
      } else if (type === "victory") {
        seq = [
          [523.25, 0.1],
          [659.25, 0.1],
          [783.99, 0.1],
          [1046.5, 0.18],
          [783.99, 0.1],
          [1046.5, 0.35],
        ];
      } else {
        // gameOver
        seq = [
          [329.63, 0.16],
          [293.66, 0.16],
          [261.63, 0.16],
          [196.0, 0.38],
        ];
      }

      let offset = 0;
      for (const [freq, dur] of seq) {
        const t = this.ctx.currentTime + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.01);
        offset += dur + 0.02;
      }
    }
  }

  // ------------------------------------------------------------------------
  // SPRITE RENDERING HELPERS
  // ------------------------------------------------------------------------
  function drawPixelMatrix(ctx, matrix, x, y, scale, colors) {
    const px = Math.round(x);
    const py = Math.round(y);
    for (let r = 0; r < matrix.length; r++) {
      const row = matrix[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        ctx.fillStyle = colors[ch] || colors["#"];
        ctx.fillRect(px + c * scale, py + r * scale, scale, scale);
      }
    }
  }

  // Render static HUD/Start-screen legend pixel icons
  function renderLegendIcons() {
    const paletteMap = {
      ufo: { "#": "#ff3355" },
      squid: { "#": "#ff4dff" },
      crab: { "#": "#00f0ff" },
      octopus: { "#": "#39ff14" },
    };

    document.querySelectorAll(".legend-sprite").forEach((canvas) => {
      const type = canvas.dataset.sprite;
      const matrix = type === "ufo" ? SPRITES.ufo : SPRITES[type][0];
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scale = 3;
      const w = matrix[0].length * scale;
      const h = matrix.length * scale;
      const ox = Math.floor((canvas.width - w) / 2);
      const oy = Math.floor((canvas.height - h) / 2);
      drawPixelMatrix(ctx, matrix, ox, oy, scale, paletteMap[type]);
    });
  }

  // ------------------------------------------------------------------------
  // DESTRUCTIBLE PIXEL BUNKER
  // ------------------------------------------------------------------------
  class Bunker {
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      this.cellSize = 3;
      this.rows = BUNKER_TEMPLATE.length;
      this.cols = BUNKER_TEMPLATE[0].length;
      this.w = this.cols * this.cellSize;
      this.h = this.rows * this.cellSize;
      this.color = color;
      this.grid = [];
      for (let r = 0; r < this.rows; r++) {
        const rowArr = new Uint8Array(this.cols);
        for (let c = 0; c < this.cols; c++) {
          rowArr[c] = BUNKER_TEMPLATE[r][c] === "#" ? 1 : 0;
        }
        this.grid.push(rowArr);
      }
    }

    // Checks if a rectangle hits any solid bunker cell; if so, carves a blast crater.
    hitTestAndErode(rx, ry, rw, rh, radiusCells = 2.6) {
      if (
        rx + rw <= this.x ||
        rx >= this.x + this.w ||
        ry + rh <= this.y ||
        ry >= this.y + this.h
      ) {
        return null;
      }

      const cStart = Math.max(0, Math.floor((rx - this.x) / this.cellSize));
      const cEnd = Math.min(this.cols - 1, Math.floor((rx + rw - 1 - this.x) / this.cellSize));
      const rStart = Math.max(0, Math.floor((ry - this.y) / this.cellSize));
      const rEnd = Math.min(this.rows - 1, Math.floor((ry + rh - 1 - this.y) / this.cellSize));

      let hitCol = -1;
      let hitRow = -1;
      for (let r = rStart; r <= rEnd; r++) {
        for (let c = cStart; c <= cEnd; c++) {
          if (this.grid[r][c] === 1) {
            hitCol = c;
            hitRow = r;
            break;
          }
        }
        if (hitCol !== -1) break;
      }

      if (hitCol === -1) return null;

      // Carve jagged pixel crater around impact cell
      const rCeil = Math.ceil(radiusCells);
      for (let r = hitRow - rCeil; r <= hitRow + rCeil; r++) {
        if (r < 0 || r >= this.rows) continue;
        for (let c = hitCol - rCeil; c <= hitCol + rCeil; c++) {
          if (c < 0 || c >= this.cols) continue;
          const dist = Math.hypot(c - hitCol, r - hitRow);
          if (dist <= radiusCells * 0.72 || (dist <= radiusCells && Math.random() < 0.78)) {
            this.grid[r][c] = 0;
          }
        }
      }

      return {
        x: this.x + hitCol * this.cellSize,
        y: this.y + hitRow * this.cellSize,
      };
    }

    // Descending invaders erase overlapping bunker pixels directly
    erodeByRect(rx, ry, rw, rh) {
      if (
        rx + rw <= this.x ||
        rx >= this.x + this.w ||
        ry + rh <= this.y ||
        ry >= this.y + this.h
      ) {
        return;
      }
      const cStart = Math.max(0, Math.floor((rx - this.x) / this.cellSize));
      const cEnd = Math.min(this.cols - 1, Math.floor((rx + rw - 1 - this.x) / this.cellSize));
      const rStart = Math.max(0, Math.floor((ry - this.y) / this.cellSize));
      const rEnd = Math.min(this.rows - 1, Math.floor((ry + rh - 1 - this.y) / this.cellSize));
      for (let r = rStart; r <= rEnd; r++) {
        for (let c = cStart; c <= cEnd; c++) {
          this.grid[r][c] = 0;
        }
      }
    }

    draw(ctx) {
      ctx.fillStyle = this.color;
      for (let r = 0; r < this.rows; r++) {
        const row = this.grid[r];
        for (let c = 0; c < this.cols; c++) {
          if (row[c] === 1) {
            ctx.fillRect(
              this.x + c * this.cellSize,
              this.y + r * this.cellSize,
              this.cellSize,
              this.cellSize
            );
          }
        }
      }
    }
  }

  // ------------------------------------------------------------------------
  // MAIN GAME CLASS
  // ------------------------------------------------------------------------
  class Game {
    constructor() {
      this.canvas = document.getElementById("gameCanvas");
      this.ctx = this.canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;

      this.sound = new SoundEngine();

      // UI Elements
      this.hudScore = document.getElementById("hud-score");
      this.hudHiScore = document.getElementById("hud-hiscore");
      this.hudPlanet = document.getElementById("hud-planet");
      this.hudLives = document.getElementById("hud-lives");
      this.btnMute = document.getElementById("btn-mute");
      this.btnPause = document.getElementById("btn-pause");

      this.overlays = {
        start: document.getElementById("overlay-start"),
        banner: document.getElementById("overlay-banner"),
        pause: document.getElementById("overlay-pause"),
        gameover: document.getElementById("overlay-gameover"),
        victory: document.getElementById("overlay-victory"),
      };

      this.bannerKicker = document.getElementById("banner-kicker");
      this.bannerTitle = document.getElementById("banner-title");
      this.bannerDesc = document.getElementById("banner-desc");

      // Persistent state
      this.hiScore = this._loadHiScore();
      this.state = GAME_STATE.START;
      this.previousPlayableState = GAME_STATE.PLAYING;
      this.levelIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.totalKills = 0;
      this.shotCount = 0;

      // Timing
      this.lastTime = 0;
      this.stateTimer = 0;
      this.screenShake = 0;
      this.overlayLockTimer = 0;

      // Background starfield
      this.stars = this._createStars(95);

      // Entities
      this.player = null;
      this.platforms = [];
      this.bunkers = [];
      this.invaders = [];
      this.playerBullets = [];
      this.enemyBullets = [];
      this.particles = [];
      this.floatingTexts = [];
      this.ufo = null;
      this.ufoSpawnTimer = 14;
      this.boss = null;

      // Invader march state
      this.marchDir = 1;
      this.marchFrame = 0;
      this.marchTimer = 0;
      this.marchStepCount = 0;
      this.enemyFireTimer = 1.0;

      // Input state
      this.keys = new Set();
      this.jumpBuffered = 0;
      this.shootBuffered = false;
      this.mouse = { x: CANVAS_W / 2, y: 120, inside: false, down: false, aimActive: false };

      this._bindEvents();
      renderLegendIcons();
      this._updateHUD();
      this._showOverlay("start");

      requestAnimationFrame((ts) => this._loop(ts));
    }

    // ----------------------------------------------------------------------
    // STORAGE & HUD
    // ----------------------------------------------------------------------
    _loadHiScore() {
      try {
        const val = parseInt(localStorage.getItem(HI_SCORE_KEY) || "0", 10);
        return Number.isFinite(val) && val > 0 ? val : 0;
      } catch (_) {
        return 0;
      }
    }

    _saveHiScore(val) {
      try {
        localStorage.setItem(HI_SCORE_KEY, String(val));
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    _addScore(pts) {
      this.score += pts;
      if (this.score > this.hiScore) {
        this.hiScore = this.score;
        this._saveHiScore(this.hiScore);
      }
      this._updateHUD();
    }

    _updateHUD() {
      this.hudScore.textContent = String(this.score).padStart(5, "0");
      this.hudHiScore.textContent = String(this.hiScore).padStart(5, "0");
      const lvl = LEVELS[this.levelIndex] || LEVELS[0];
      this.hudPlanet.textContent = lvl.code;
      this._renderLivesIcons();
    }

    _renderLivesIcons() {
      this.hudLives.innerHTML = "";
      const count = Math.max(0, this.lives);
      for (let i = 0; i < count; i++) {
        const c = document.createElement("canvas");
        c.width = 22;
        c.height = 14;
        c.className = "life-icon";
        const lctx = c.getContext("2d");
        drawPixelMatrix(lctx, SPRITES.lifeIcon, 0, 0, 2, { "#": "#39ff14" });
        this.hudLives.appendChild(c);
      }
    }

    _showOverlay(key) {
      Object.entries(this.overlays).forEach(([k, el]) => {
        el.classList.toggle("active", k === key);
      });
    }

    // ----------------------------------------------------------------------
    // INPUT & BUTTON BINDINGS
    // ----------------------------------------------------------------------
    _bindEvents() {
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (
          ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)
        ) {
          e.preventDefault();
        }

        this.sound.init();

        if (code === "KeyM") {
          const muted = this.sound.toggleMute();
          this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
          this.btnMute.classList.toggle("muted", muted);
          return;
        }

        if (code === "KeyP" || code === "Escape") {
          this.togglePause();
          return;
        }

        // Quick keyboard start / restart on overlays
        if (this.state === GAME_STATE.START && (code === "Enter" || code === "Space")) {
          this.startNewGame();
          return;
        }
        if (
          (this.state === GAME_STATE.GAME_OVER || this.state === GAME_STATE.VICTORY) &&
          this.overlayLockTimer <= 0 &&
          (code === "Enter" || code === "Space")
        ) {
          this.startNewGame();
          return;
        }

        if (!this.keys.has(code)) {
          if (code === "Space" || code === "KeyW" || code === "ArrowUp") {
            this.jumpBuffered = 0.12;
          }
          if (code === "KeyZ" || code === "Enter") {
            this.mouse.aimActive = false;
            this.shootBuffered = true;
          }
        }
        this.keys.add(code);
      });

      window.addEventListener("keyup", (e) => {
        const code = e.code;
        this.keys.delete(code);

        // Variable jump height when releasing jump key early
        if (
          (code === "Space" || code === "KeyW" || code === "ArrowUp") &&
          this.player &&
          this.player.vy < -160
        ) {
          this.player.vy *= 0.58;
        }
      });

      this.canvas.addEventListener("mousemove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
        this.mouse.y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
        this.mouse.inside = true;
        this.mouse.aimActive = true;
      });

      this.canvas.addEventListener("mouseleave", () => {
        this.mouse.inside = false;
        this.mouse.down = false;
      });

      this.canvas.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        this.sound.init();
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
        this.mouse.y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
        this.mouse.inside = true;
        this.mouse.down = true;
        this.mouse.aimActive = true;
        if (this.state === GAME_STATE.PLAYING) {
          this._tryPlayerShoot(true);
        }
      });

      window.addEventListener("mouseup", () => {
        this.mouse.down = false;
      });

      // UI Buttons
      document.getElementById("btn-start").addEventListener("click", () => {
        this.sound.init();
        this.startNewGame();
      });

      document.getElementById("btn-retry").addEventListener("click", () => {
        this.sound.init();
        this.startNewGame();
      });

      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.sound.init();
        this.startNewGame();
      });

      document.getElementById("btn-resume").addEventListener("click", () => {
        this.togglePause();
      });

      document.getElementById("btn-restart-pause").addEventListener("click", () => {
        this.sound.init();
        this.startNewGame();
      });

      this.btnMute.addEventListener("click", () => {
        this.sound.init();
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
        this.btnMute.classList.toggle("muted", muted);
      });

      this.btnPause.addEventListener("click", () => {
        this.togglePause();
      });
    }

    // ----------------------------------------------------------------------
    // GAME LIFECYCLE & LEVEL SETUP
    // ----------------------------------------------------------------------
    startNewGame() {
      this.sound.stopUfo();
      this.score = 0;
      this.lives = 3;
      this.totalKills = 0;
      this.shotCount = 0;
      this.levelIndex = 0;
      this.startScoreAtRun = this.hiScore;
      this._loadLevel(0);
    }

    togglePause() {
      if (this.state === GAME_STATE.PLAYING) {
        this.previousPlayableState = this.state;
        this.state = GAME_STATE.PAUSED;
        this.sound.stopUfo();
        this._showOverlay("pause");
      } else if (this.state === GAME_STATE.PAUSED) {
        this.state = this.previousPlayableState;
        this._showOverlay(null);
        if (this.ufo) this.sound.startUfo();
      }
    }

    _loadLevel(idx) {
      this.levelIndex = idx;
      const lvl = LEVELS[idx];
      this.sound.stopUfo();

      // Player reset
      this.player = {
        x: CANVAS_W / 2 - 19,
        y: GROUND_Y - 21,
        w: 39,
        h: 21,
        vx: 0,
        vy: 0,
        onGround: true,
        coyoteTimer: 0,
        dropThroughTimer: 0,
        fireCooldown: 0,
        invulnTimer: 1.0,
        aimAngle: -Math.PI / 2,
        wheelPhase: 0,
      };

      this.platforms = lvl.platforms.map((p) => ({ ...p }));
      this.bunkers = lvl.bunkerPositions.map(
        (pos) => new Bunker(pos.x, pos.y, lvl.bunkerColor)
      );

      this.playerBullets = [];
      this.enemyBullets = [];
      this.particles = [];
      this.floatingTexts = [];
      this.ufo = null;
      this.ufoSpawnTimer = 13 + Math.random() * 6;
      this.boss = null;

      this._spawnInvaderWave(lvl);
      this._updateHUD();

      // Show planetary stage banner
      this.state = GAME_STATE.LEVEL_INTRO;
      this.stateTimer = 2.1;
      this.bannerKicker.textContent = `SECTOR 0${lvl.id} • ${lvl.code}`;
      this.bannerTitle.textContent = lvl.name;
      this.bannerDesc.textContent = lvl.subtitle;
      this._showOverlay("banner");
    }

    _spawnInvaderWave(lvl) {
      this.invaders = [];
      const cellW = 54;
      const cellH = 38;
      const totalGridW = (lvl.cols - 1) * cellW + 36;
      const startX = Math.floor((CANVAS_W - totalGridW) / 2);
      const startY = 74;

      for (let r = 0; r < lvl.rows; r++) {
        let type = "octopus";
        let points = 10;
        let color = "#39ff14";
        if (r === 0) {
          type = "squid";
          points = 30;
          color = "#ff4dff";
        } else if (r <= 2) {
          type = "crab";
          points = 20;
          color = "#00f0ff";
        }

        const matrix = SPRITES[type][0];
        const scale = 3;
        const w = matrix[0].length * scale;
        const h = matrix.length * scale;

        for (let c = 0; c < lvl.cols; c++) {
          this.invaders.push({
            row: r,
            col: c,
            type,
            points,
            color,
            scale,
            w,
            h,
            x: startX + c * cellW + Math.floor((36 - w) / 2),
            y: startY + r * cellH,
            alive: true,
          });
        }
      }

      this.totalWaveInvaders = this.invaders.length;
      this.marchDir = 1;
      this.marchFrame = 0;
      this.marchTimer = lvl.baseStepInterval;
      this.marchStepCount = 0;
      this.enemyFireTimer = lvl.baseFireInterval;
    }

    _spawnMoonBoss() {
      this.sound.stopUfo();
      this.ufo = null;
      this.enemyBullets = [];
      this.playerBullets = [];

      const scale = 6;
      const w = SPRITES.boss[0].length * scale; // 156px
      const h = SPRITES.boss.length * scale;    // 66px
      this.boss = {
        x: CANVAS_W / 2 - w / 2,
        y: -h - 10,
        targetY: 78,
        w,
        h,
        scale,
        vx: 145,
        hp: 36,
        maxHp: 36,
        enraged: false,
        hitFlash: 0,
        attackTimer: 1.5,
        droneTimer: 5.5,
        laserState: "idle", // idle | telegraph | firing
        laserTimer: 0,
        laserX: CANVAS_W / 2,
        bobPhase: 0,
      };

      this.state = GAME_STATE.BOSS_INTRO;
      this.stateTimer = 2.2;
      this.bannerKicker.textContent = "ALERTA CRÍTICA • ÓRBITA LUNAR";
      this.bannerTitle.textContent = "JEFE: NAVE NODRIZA OVNI";
      this.bannerDesc.textContent = "Esquiva el rayo orbital usando la baja gravedad lunar";
      this._showOverlay("banner");
      this.sound.playJingle("bossWarn");
    }

    // ----------------------------------------------------------------------
    // MAIN LOOP
    // ----------------------------------------------------------------------
    _loop(timestamp) {
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
      this.lastTime = timestamp;

      this._update(dt);
      this._render();

      requestAnimationFrame((ts) => this._loop(ts));
    }

    _update(dt) {
      if (this.overlayLockTimer > 0) {
        this.overlayLockTimer = Math.max(0, this.overlayLockTimer - dt);
      }

      // Twinkle starfield in all non-paused states
      if (this.state !== GAME_STATE.PAUSED) {
        for (const s of this.stars) {
          s.phase += dt * s.speed;
        }
      }

      if (this.screenShake > 0) {
        this.screenShake = Math.max(0, this.screenShake - dt * 28);
      }

      if (this.state === GAME_STATE.START || this.state === GAME_STATE.PAUSED ||
          this.state === GAME_STATE.GAME_OVER || this.state === GAME_STATE.VICTORY) {
        this._updateParticles(dt);
        return;
      }

      if (this.state === GAME_STATE.LEVEL_INTRO) {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = GAME_STATE.PLAYING;
          this._showOverlay(null);
        }
        return;
      }

      if (this.state === GAME_STATE.BOSS_INTRO) {
        this.stateTimer -= dt;
        if (this.boss && this.boss.y < this.boss.targetY) {
          this.boss.y = Math.min(this.boss.targetY, this.boss.y + 70 * dt);
        }
        if (this.stateTimer <= 0) {
          this.state = GAME_STATE.PLAYING;
          this._showOverlay(null);
        }
        return;
      }

      if (this.state === GAME_STATE.LEVEL_CLEAR) {
        this.stateTimer -= dt;
        this._updateParticles(dt);
        this._updateFloatingTexts(dt);
        if (this.stateTimer <= 0) {
          if (this.levelIndex + 1 < LEVELS.length) {
            this._loadLevel(this.levelIndex + 1);
          } else {
            this._triggerVictory();
          }
        }
        return;
      }

      // GAME_STATE.PLAYING
      const lvl = LEVELS[this.levelIndex];
      this._updatePlayer(dt, lvl);
      this._updatePlayerBullets(dt);
      this._updateEnemyBullets(dt);
      this._updateUfo(dt);
      this._updateParticles(dt);
      this._updateFloatingTexts(dt);

      if (this.boss) {
        this._updateBoss(dt, lvl);
      } else {
        this._updateInvaders(dt, lvl);
      }
    }

    // ----------------------------------------------------------------------
    // PLAYER PHYSICS & SHOOTING
    // ----------------------------------------------------------------------
    _updatePlayer(dt, lvl) {
      const p = this.player;
      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (p.fireCooldown > 0) p.fireCooldown = Math.max(0, p.fireCooldown - dt);
      if (p.dropThroughTimer > 0) p.dropThroughTimer = Math.max(0, p.dropThroughTimer - dt);
      if (this.jumpBuffered > 0) this.jumpBuffered = Math.max(0, this.jumpBuffered - dt);

      // Horizontal movement
      const moveLeft = this.keys.has("ArrowLeft") || this.keys.has("KeyA");
      const moveRight = this.keys.has("ArrowRight") || this.keys.has("KeyD");
      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

      const moveSpeed = 320;
      p.vx = dir * moveSpeed;
      p.x += p.vx * dt;
      p.x = Math.max(16, Math.min(CANVAS_W - p.w - 16, p.x));
      if (dir !== 0 && p.onGround) {
        p.wheelPhase += dt * 16;
      }

      // Drop down from one-way platform
      if ((this.keys.has("ArrowDown") || this.keys.has("KeyS")) && p.onGround && p.y + p.h < GROUND_Y - 2) {
        p.dropThroughTimer = 0.2;
        p.onGround = false;
        p.y += 4;
      }

      // Coyote time & Jump execution
      if (p.onGround) {
        p.coyoteTimer = 0.1;
      } else {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }

      if (this.jumpBuffered > 0 && p.coyoteTimer > 0) {
        p.vy = lvl.jumpVelocity;
        p.onGround = false;
        p.coyoteTimer = 0;
        this.jumpBuffered = 0;
        this.sound.playJump(lvl.id === 3);
        this._spawnDust(p.x + p.w / 2, p.y + p.h, lvl.platformTrim, 5);
      }

      // Gravity integration & One-way platform collision
      const prevBottom = p.y + p.h;
      const wasOnGround = p.onGround;
      p.vy = Math.min(900, p.vy + lvl.gravity * dt);
      p.y += p.vy * dt;
      p.onGround = false;

      if (p.vy >= 0 && p.dropThroughTimer <= 0) {
        for (const plat of this.platforms) {
          const overlapsX = p.x + p.w - 6 > plat.x && p.x + 6 < plat.x + plat.w;
          if (overlapsX && prevBottom <= plat.y + 6 && p.y + p.h >= plat.y) {
            p.y = plat.y - p.h;
            if (!wasOnGround && p.vy > 140) {
              this.sound.playLand();
              this._spawnDust(p.x + p.w / 2, plat.y, lvl.platformTrim, 4);
            }
            p.vy = 0;
            p.onGround = true;
            break;
          }
        }
      }

      // Solid planetary ground
      if (p.y + p.h >= GROUND_Y) {
        if (!wasOnGround && p.vy > 160) {
          this.sound.playLand();
          this._spawnDust(p.x + p.w / 2, GROUND_Y, lvl.groundHighlight, 5);
        }
        p.y = GROUND_Y - p.h;
        p.vy = 0;
        p.onGround = true;
      }

      // Update turret visual angle
      if (this.mouse.aimActive && this.mouse.inside) {
        const cx = p.x + p.w / 2;
        const cy = p.y + 4;
        let angle = Math.atan2(this.mouse.y - cy, this.mouse.x - cx);
        // Clamp to upward aiming cone (-155 deg to -25 deg)
        const minA = -Math.PI + 0.42;
        const maxA = -0.42;
        if (angle > 0) {
          angle = this.mouse.x < cx ? minA : maxA;
        } else {
          angle = Math.max(minA, Math.min(maxA, angle));
        }
        p.aimAngle = angle;
      } else {
        p.aimAngle = -Math.PI / 2;
      }

      // Shooting (Keyboard Z/Enter = vertical, Mouse Click = directional)
      if (this.shootBuffered) {
        this.shootBuffered = false;
        this._tryPlayerShoot(false);
      } else if (this.keys.has("KeyZ") || this.keys.has("Enter")) {
        this._tryPlayerShoot(false);
      } else if (this.mouse.down && this.mouse.inside) {
        this._tryPlayerShoot(true);
      }
    }

    _tryPlayerShoot(useMouseAim) {
      const p = this.player;
      const maxBullets = LEVELS[this.levelIndex].id === 3 ? 3 : 2;
      if (p.fireCooldown > 0 || this.playerBullets.length >= maxBullets) return;

      const angle = useMouseAim ? p.aimAngle : -Math.PI / 2;
      const speed = 670;
      const cx = p.x + p.w / 2;
      const cy = p.y;

      this.playerBullets.push({
        x: cx - 2 + Math.cos(angle) * 10,
        y: cy + Math.sin(angle) * 10,
        w: 4,
        h: 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: "#39ff14",
      });

      p.fireCooldown = 0.24;
      this.shotCount++;
      this.sound.playShoot();
    }

    // ----------------------------------------------------------------------
    // INVADERS FORMATION & ACCELERATION
    // ----------------------------------------------------------------------
    _updateInvaders(dt, lvl) {
      const alive = this.invaders.filter((inv) => inv.alive);
      if (alive.length === 0) {
        if (lvl.hasBoss) {
          this._spawnMoonBoss();
        } else {
          this._triggerLevelClear();
        }
        return;
      }

      // Acceleration curve: speed increases dramatically as fewer invaders remain
      const ratio = alive.length / this.totalWaveInvaders;
      const currentStepInterval =
        lvl.minStepInterval +
        (lvl.baseStepInterval - lvl.minStepInterval) * Math.pow(ratio, 1.35);

      this.marchTimer -= dt;
      if (this.marchTimer <= 0) {
        this.marchTimer = currentStepInterval;
        this.marchFrame = 1 - this.marchFrame;
        this.sound.playMarchStep(this.marchStepCount++);

        const stepX = 11;
        const stepY = 16;
        let hitEdge = false;

        for (const inv of alive) {
          const nextX = inv.x + this.marchDir * stepX;
          if (nextX < 24 || nextX + inv.w > CANVAS_W - 24) {
            hitEdge = true;
            break;
          }
        }

        if (hitEdge) {
          this.marchDir *= -1;
          for (const inv of alive) {
            inv.y += stepY;
          }
        } else {
          for (const inv of alive) {
            inv.x += this.marchDir * stepX;
          }
        }

        // Check bunker erosion, player collision, or surface breach
        for (const inv of alive) {
          for (const b of this.bunkers) {
            b.erodeByRect(inv.x, inv.y, inv.w, inv.h);
          }

          if (this._rectsOverlap(inv.x, inv.y, inv.w, inv.h, this.player.x, this.player.y, this.player.w, this.player.h)) {
            this._damagePlayer();
            if (this.state !== GAME_STATE.PLAYING) return;
          }

          if (inv.y + inv.h >= GROUND_Y - 12) {
            this._triggerGameOver("¡Invasión completada! Los alienígenas alcanzaron la superficie.");
            return;
          }
        }
      }

      // Enemy firing frequency also speeds up as fewer invaders remain
      const currentFireInterval =
        lvl.minFireInterval + (lvl.baseFireInterval - lvl.minFireInterval) * ratio;

      this.enemyFireTimer -= dt;
      if (this.enemyFireTimer <= 0) {
        this.enemyFireTimer = currentFireInterval * (0.7 + Math.random() * 0.6);
        this._fireFromBottomInvader(alive, lvl.enemyBulletSpeed);
      }
    }

    _fireFromBottomInvader(alive, bulletSpeed) {
      // Pick the lowest living invader per column
      const bottomByCol = new Map();
      for (const inv of alive) {
        const existing = bottomByCol.get(inv.col);
        if (!existing || inv.row > existing.row) {
          bottomByCol.set(inv.col, inv);
        }
      }
      const shooters = Array.from(bottomByCol.values());
      if (shooters.length === 0) return;

      // Bias slightly toward columns near the player
      const playerCenter = this.player.x + this.player.w / 2;
      shooters.sort(
        (a, b) =>
          Math.abs(a.x + a.w / 2 - playerCenter) -
          Math.abs(b.x + b.w / 2 - playerCenter)
      );
      const pickPool = Math.min(shooters.length, 4);
      const shooter =
        Math.random() < 0.65
          ? shooters[Math.floor(Math.random() * pickPool)]
          : shooters[Math.floor(Math.random() * shooters.length)];

      this.enemyBullets.push({
        x: shooter.x + shooter.w / 2 - 2,
        y: shooter.y + shooter.h + 2,
        w: 5,
        h: 13,
        vx: 0,
        vy: bulletSpeed,
        kind: Math.random() < 0.5 ? "zigzag" : "cross",
        phase: 0,
        color: "#ff5c7c",
      });
    }

    // ----------------------------------------------------------------------
    // MYSTERY UFO
    // ----------------------------------------------------------------------
    _updateUfo(dt) {
      if (this.boss) return;

      if (!this.ufo) {
        this.ufoSpawnTimer -= dt;
        if (this.ufoSpawnTimer <= 0) {
          const fromLeft = Math.random() < 0.5;
          const scale = 3;
          const w = SPRITES.ufo[0].length * scale;
          const h = SPRITES.ufo.length * scale;
          this.ufo = {
            x: fromLeft ? -w - 10 : CANVAS_W + 10,
            y: 28,
            w,
            h,
            scale,
            vx: fromLeft ? 155 : -155,
          };
          this.sound.startUfo();
        }
        return;
      }

      this.ufo.x += this.ufo.vx * dt;
      if (
        (this.ufo.vx > 0 && this.ufo.x > CANVAS_W + 20) ||
        (this.ufo.vx < 0 && this.ufo.x + this.ufo.w < -20)
      ) {
        this.ufo = null;
        this.ufoSpawnTimer = 14 + Math.random() * 7;
        this.sound.stopUfo();
      }
    }

    // ----------------------------------------------------------------------
    // MOON MOTHERSHIP BOSS (LEVEL 3 FINALE)
    // ----------------------------------------------------------------------
    _updateBoss(dt, lvl) {
      const b = this.boss;
      if (!b) return;

      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      b.bobPhase += dt * 3;
      b.enraged = b.hp <= b.maxHp * 0.5;

      // Patrol movement (pauses briefly while firing mega-laser)
      if (b.laserState !== "firing") {
        const speedMult = b.enraged ? 1.48 : 1.0;
        b.x += b.vx * speedMult * dt;
        if (b.x <= 30) {
          b.x = 30;
          b.vx = Math.abs(b.vx);
        } else if (b.x + b.w >= CANVAS_W - 30) {
          b.x = CANVAS_W - 30 - b.w;
          b.vx = -Math.abs(b.vx);
        }
      }

      // Laser beam state machine (telegraph -> fire -> idle)
      if (b.laserState === "telegraph") {
        b.laserTimer -= dt;
        b.laserX = b.x + b.w / 2;
        if (b.laserTimer <= 0) {
          b.laserState = "firing";
          b.laserTimer = 0.52;
          this.screenShake = 6;
          this.sound.playBossLaser();
        }
      } else if (b.laserState === "firing") {
        b.laserTimer -= dt;
        const beamW = 30;
        const beamX = b.laserX - beamW / 2;
        const beamY = b.y + b.h;
        const beamH = GROUND_Y - beamY;

        // Beam melts bunkers and damages player
        for (const bunker of this.bunkers) {
          bunker.erodeByRect(beamX, beamY, beamW, beamH);
        }
        if (
          this._rectsOverlap(
            beamX + 4,
            beamY,
            beamW - 8,
            beamH,
            this.player.x,
            this.player.y,
            this.player.w,
            this.player.h
          )
        ) {
          this._damagePlayer();
        }

        if (b.laserTimer <= 0) {
          b.laserState = "idle";
        }
      }

      // Attack cycle
      b.attackTimer -= dt;
      if (b.attackTimer <= 0 && b.laserState === "idle") {
        const useLaser = b.enraged && Math.random() < 0.36;
        if (useLaser) {
          b.laserState = "telegraph";
          b.laserTimer = 0.85;
          b.laserX = b.x + b.w / 2;
          b.attackTimer = 2.0;
        } else {
          // Plasma volley aimed toward player
          const cx = b.x + b.w / 2;
          const cy = b.y + b.h - 4;
          const baseAngle = Math.atan2(
            this.player.y - cy,
            this.player.x + this.player.w / 2 - cx
          );
          const offsets = b.enraged ? [-0.38, -0.19, 0, 0.19, 0.38] : [-0.24, 0, 0.24];
          const spd = b.enraged ? 315 : 270;

          for (const off of offsets) {
            const a = baseAngle + off;
            this.enemyBullets.push({
              x: cx - 4,
              y: cy,
              w: 8,
              h: 8,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              kind: "plasma",
              phase: 0,
              color: b.enraged ? "#ff3355" : "#ffd500",
            });
          }
          b.attackTimer = b.enraged ? 1.15 : 1.55;
        }
      }

      // Periodically spawn a pair of fast escort mini-squids if few remain
      b.droneTimer -= dt;
      if (b.droneTimer <= 0) {
        b.droneTimer = b.enraged ? 5.2 : 7.0;
        if (this.invaders.filter((i) => i.alive).length < 4) {
          const offsets = [-60, 60];
          for (const ox of offsets) {
            this.invaders.push({
              row: 0,
              col: Math.floor(Math.random() * 10),
              type: "squid",
              points: 30,
              color: "#ff4dff",
              scale: 3,
              w: 24,
              h: 24,
              x: Math.max(30, Math.min(CANVAS_W - 60, b.x + b.w / 2 + ox)),
              y: b.y + b.h + 12,
              alive: true,
            });
          }
        }
      }

      // Escort drones still march and shoot if present
      const drones = this.invaders.filter((i) => i.alive);
      if (drones.length > 0) {
        this.marchTimer -= dt;
        if (this.marchTimer <= 0) {
          this.marchTimer = 0.28;
          this.marchFrame = 1 - this.marchFrame;
          let hitEdge = false;
          for (const d of drones) {
            const nx = d.x + this.marchDir * 12;
            if (nx < 24 || nx + d.w > CANVAS_W - 24) {
              hitEdge = true;
              break;
            }
          }
          if (hitEdge) {
            this.marchDir *= -1;
            for (const d of drones) d.y += 18;
          } else {
            for (const d of drones) d.x += this.marchDir * 12;
          }
          for (const d of drones) {
            for (const bun of this.bunkers) bun.erodeByRect(d.x, d.y, d.w, d.h);
            if (
              this._rectsOverlap(
                d.x,
                d.y,
                d.w,
                d.h,
                this.player.x,
                this.player.y,
                this.player.w,
                this.player.h
              )
            ) {
              this._damagePlayer();
              d.alive = false;
            } else if (d.y + d.h >= GROUND_Y - 12) {
              d.alive = false;
            }
          }
        }
      }
      void lvl;
    }

    // ----------------------------------------------------------------------
    // PROJECTILES & COLLISIONS
    // ----------------------------------------------------------------------
    _updatePlayerBullets(dt) {
      for (let i = this.playerBullets.length - 1; i >= 0; i--) {
        const b = this.playerBullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // Off-screen
        if (b.y + b.h < 0 || b.x < 0 || b.x > CANVAS_W) {
          this.playerBullets.splice(i, 1);
          continue;
        }

        // Bunker collision (carves upward peephole, classic Space Invaders!)
        let hitBunker = false;
        for (const bunker of this.bunkers) {
          const hit = bunker.hitTestAndErode(b.x, b.y, b.w, b.h, 2.2);
          if (hit) {
            this._spawnExplosion(hit.x, hit.y, bunker.color, 5);
            this.sound.playBunkerChip();
            this.playerBullets.splice(i, 1);
            hitBunker = true;
            break;
          }
        }
        if (hitBunker) continue;

        // Mystery UFO collision
        if (
          this.ufo &&
          this._rectsOverlap(b.x, b.y, b.w, b.h, this.ufo.x, this.ufo.y, this.ufo.w, this.ufo.h)
        ) {
          const bonusTable = [100, 150, 50, 300, 100, 150, 300, 50];
          const bonus = bonusTable[this.shotCount % bonusTable.length];
          this._addScore(bonus);
          this._spawnExplosion(
            this.ufo.x + this.ufo.w / 2,
            this.ufo.y + this.ufo.h / 2,
            "#ff3355",
            18
          );
          this.floatingTexts.push({
            x: this.ufo.x + this.ufo.w / 2,
            y: this.ufo.y + 12,
            text: `+${bonus}`,
            color: "#ffd500",
            life: 1.1,
          });
          this.sound.playUfoHit();
          this.ufo = null;
          this.ufoSpawnTimer = 15 + Math.random() * 6;
          this.playerBullets.splice(i, 1);
          continue;
        }

        // Boss collision
        if (
          this.boss &&
          this._rectsOverlap(b.x, b.y, b.w, b.h, this.boss.x, this.boss.y, this.boss.w, this.boss.h)
        ) {
          this.playerBullets.splice(i, 1);
          this.boss.hp--;
          this.boss.hitFlash = 0.08;
          this._spawnExplosion(b.x, b.y, "#ffd500", 6);
          this.sound.playBossHit();

          if (this.boss.hp <= 0) {
            this._addScore(1500);
            this.screenShake = 12;
            for (let k = 0; k < 5; k++) {
              this._spawnExplosion(
                this.boss.x + Math.random() * this.boss.w,
                this.boss.y + Math.random() * this.boss.h,
                k % 2 === 0 ? "#ffd500" : "#ff3355",
                16
              );
            }
            this.floatingTexts.push({
              x: this.boss.x + this.boss.w / 2,
              y: this.boss.y + this.boss.h / 2,
              text: "+1500 MOTHERSHIP!",
              color: "#ffd500",
              life: 1.6,
            });
            this.boss = null;
            this.invaders = [];
            this._triggerLevelClear();
          }
          continue;
        }

        // Invaders collision
        let hitInv = false;
        for (const inv of this.invaders) {
          if (!inv.alive) continue;
          if (this._rectsOverlap(b.x, b.y, b.w, b.h, inv.x, inv.y, inv.w, inv.h)) {
            inv.alive = false;
            this.totalKills++;
            this._addScore(inv.points);
            this._spawnExplosion(inv.x + inv.w / 2, inv.y + inv.h / 2, inv.color, 12);
            this.floatingTexts.push({
              x: inv.x + inv.w / 2,
              y: inv.y,
              text: `+${inv.points}`,
              color: inv.color,
              life: 0.7,
            });
            this.sound.playInvaderKilled();
            this.playerBullets.splice(i, 1);
            hitInv = true;
            break;
          }
        }
        if (hitInv) continue;

        // Shoot down enemy bullets mid-air (classic Space Invaders detail!)
        for (let j = this.enemyBullets.length - 1; j >= 0; j--) {
          const eb = this.enemyBullets[j];
          if (this._rectsOverlap(b.x, b.y, b.w, b.h, eb.x, eb.y, eb.w, eb.h)) {
            this._spawnExplosion(b.x, b.y, "#ffffff", 6);
            this.playerBullets.splice(i, 1);
            this.enemyBullets.splice(j, 1);
            break;
          }
        }
      }
    }

    _updateEnemyBullets(dt) {
      for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const eb = this.enemyBullets[i];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        eb.phase += dt * 18;

        if (eb.y >= GROUND_Y || eb.x < -20 || eb.x > CANVAS_W + 20) {
          if (eb.y >= GROUND_Y) {
            this._spawnDust(eb.x, GROUND_Y, eb.color, 3);
          }
          this.enemyBullets.splice(i, 1);
          continue;
        }

        // Bunker erosion
        let hitBunker = false;
        for (const bunker of this.bunkers) {
          const hit = bunker.hitTestAndErode(eb.x, eb.y, eb.w, eb.h, 2.8);
          if (hit) {
            this._spawnExplosion(hit.x, hit.y, bunker.color, 6);
            this.sound.playBunkerChip();
            this.enemyBullets.splice(i, 1);
            hitBunker = true;
            break;
          }
        }
        if (hitBunker) continue;

        // Player collision
        if (
          this._rectsOverlap(
            eb.x,
            eb.y,
            eb.w,
            eb.h,
            this.player.x + 4,
            this.player.y + 4,
            this.player.w - 8,
            this.player.h - 4
          )
        ) {
          this.enemyBullets.splice(i, 1);
          this._damagePlayer();
        }
      }
    }

    _damagePlayer() {
      if (this.player.invulnTimer > 0) return;

      this.lives--;
      this.screenShake = 9;
      this.sound.playPlayerExplosion();
      this._spawnExplosion(
        this.player.x + this.player.w / 2,
        this.player.y + this.player.h / 2,
        "#39ff14",
        22
      );
      this._updateHUD();

      if (this.lives <= 0) {
        this._triggerGameOver("Te has quedado sin vidas.");
      } else {
        this.player.invulnTimer = 1.8;
        this.player.x = CANVAS_W / 2 - this.player.w / 2;
        this.player.y = GROUND_Y - this.player.h;
        this.player.vx = 0;
        this.player.vy = 0;
      }
    }

    // ----------------------------------------------------------------------
    // END STATES
    // ----------------------------------------------------------------------
    _triggerLevelClear() {
      this.sound.stopUfo();
      this.enemyBullets = [];
      this.state = GAME_STATE.LEVEL_CLEAR;
      this.stateTimer = 2.0;
      this.sound.playJingle("levelClear");

      const lvl = LEVELS[this.levelIndex];
      if (this.levelIndex + 1 < LEVELS.length) {
        this.bannerKicker.textContent = "SECTOR ASEGURADO";
        this.bannerTitle.textContent = `${lvl.name} COMPLETADO`;
        this.bannerDesc.textContent = "Preparando salto hiperespacial al siguiente planeta...";
        this._showOverlay("banner");
      }
    }

    _triggerGameOver(reason) {
      this.sound.stopUfo();
      this.state = GAME_STATE.GAME_OVER;
      this.overlayLockTimer = 0.55;
      this.sound.playJingle("gameOver");

      const lvl = LEVELS[this.levelIndex];
      document.getElementById("gameover-reason").textContent = reason;
      document.getElementById("go-score").textContent = String(this.score).padStart(5, "0");
      document.getElementById("go-hiscore").textContent = String(this.hiScore).padStart(5, "0");
      document.getElementById("go-planet").textContent = lvl.name;

      const isRecord = this.score > 0 && this.score >= this.hiScore && this.score > this.startScoreAtRun;
      document.getElementById("go-new-record").classList.toggle("hidden", !isRecord);
      this._showOverlay("gameover");
    }

    _triggerVictory() {
      this.sound.stopUfo();
      this.state = GAME_STATE.VICTORY;
      this.overlayLockTimer = 0.65;
      this.sound.playJingle("victory");

      document.getElementById("vic-score").textContent = String(this.score).padStart(5, "0");
      document.getElementById("vic-hiscore").textContent = String(this.hiScore).padStart(5, "0");
      document.getElementById("vic-kills").textContent = String(this.totalKills);

      const isRecord = this.score > 0 && this.score >= this.hiScore && this.score > this.startScoreAtRun;
      document.getElementById("vic-new-record").classList.toggle("hidden", !isRecord);
      this._showOverlay("victory");
    }

    // ----------------------------------------------------------------------
    // PARTICLES & FLOATING POPUPS
    // ----------------------------------------------------------------------
    _createStars(count) {
      const stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.floor(Math.random() * CANVAS_W),
          y: Math.floor(Math.random() * (GROUND_Y - 40)),
          size: Math.random() < 0.2 ? 3 : 2,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 3.5,
        });
      }
      return stars;
    }

    _spawnExplosion(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() < 0.45 ? 4 : 3,
          color,
          life: 0.25 + Math.random() * 0.35,
          maxLife: 0.6,
        });
      }
    }

    _spawnDust(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y - 2,
          vx: (Math.random() - 0.5) * 90,
          vy: -25 - Math.random() * 55,
          size: 3,
          color,
          life: 0.22 + Math.random() * 0.18,
          maxLife: 0.4,
        });
      }
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }

    _updateFloatingTexts(dt) {
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 32 * dt;
        ft.life -= dt;
        if (ft.life <= 0) {
          this.floatingTexts.splice(i, 1);
        }
      }
    }

    _rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
      return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    }

    // ----------------------------------------------------------------------
    // RENDERING PIPELINE (100% Procedural Pixel Art)
    // ----------------------------------------------------------------------
    _render() {
      const ctx = this.ctx;
      const lvl = LEVELS[this.levelIndex] || LEVELS[0];

      ctx.save();
      if (this.screenShake > 0.5) {
        const sx = Math.round((Math.random() - 0.5) * this.screenShake);
        const sy = Math.round((Math.random() - 0.5) * this.screenShake);
        ctx.translate(sx, sy);
      }

      this._drawBackground(ctx, lvl);
      this._drawPlatforms(ctx, lvl);

      // Bunkers
      for (const bunker of this.bunkers) {
        bunker.draw(ctx);
      }

      // Invaders
      for (const inv of this.invaders) {
        if (!inv.alive) continue;
        const matrix = SPRITES[inv.type][this.marchFrame];
        drawPixelMatrix(ctx, matrix, inv.x, inv.y, inv.scale, { "#": inv.color });
      }

      // Mystery UFO
      if (this.ufo) {
        drawPixelMatrix(ctx, SPRITES.ufo, this.ufo.x, this.ufo.y, this.ufo.scale, {
          "#": "#ff3355",
        });
      }

      // Moon Boss UFO
      if (this.boss) {
        this._drawBoss(ctx, this.boss);
      }

      // Player Defender Cannon
      if (this.player && this.state !== GAME_STATE.START) {
        this._drawPlayer(ctx, this.player);
      }

      // Bullets
      for (const b of this.playerBullets) {
        ctx.fillStyle = b.color;
        ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(b.x + 1), Math.round(b.y + 1), 2, 4);
      }

      for (const eb of this.enemyBullets) {
        this._drawEnemyBullet(ctx, eb);
      }

      // Particles
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Floating score popups
      ctx.font = "bold 14px 'Courier New', monospace";
      ctx.textAlign = "center";
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = Math.min(1, ft.life * 1.6);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      }
      ctx.globalAlpha = 1;

      // Subtle mouse aim crosshair during gameplay
      if (this.state === GAME_STATE.PLAYING && this.mouse.inside && this.mouse.aimActive) {
        this._drawAimReticle(ctx);
      }

      ctx.restore();
    }

    _drawBackground(ctx, lvl) {
      // Pixel sky gradient bands (retro quantized horizontal strips)
      const bands = 10;
      const bandH = Math.ceil(GROUND_Y / bands);
      for (let i = 0; i < bands; i++) {
        ctx.fillStyle = this._lerpHexColor(lvl.skyTop, lvl.skyBottom, i / (bands - 1));
        ctx.fillRect(0, i * bandH, CANVAS_W, bandH);
      }

      // Twinkling pixel stars
      for (const s of this.stars) {
        const bright = Math.sin(s.phase) > -0.2;
        ctx.fillStyle = bright ? "#ffffff" : "#5e6a8a";
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      // Planet-specific pixel backdrops
      if (lvl.id === 1) {
        // Mars: Distant Phobos moon + dusty horizon mesas
        this._drawPixelDisc(ctx, 790, 118, 22, "#9e6b5e", "#6e4439");
        ctx.fillStyle = "#571a14";
        ctx.fillRect(40, GROUND_Y - 26, 140, 26);
        ctx.fillRect(80, GROUND_Y - 42, 65, 16);
        ctx.fillRect(720, GROUND_Y - 22, 180, 22);
        ctx.fillRect(775, GROUND_Y - 36, 75, 14);
      } else if (lvl.id === 2) {
        // Saturn: Giant ringed gas planet in cosmic sky
        this._drawPixelDisc(ctx, 740, 145, 58, "#d9a95b", "#9e6e2b");
        // Banded stripes across Saturn
        ctx.fillStyle = "#f2cf88";
        ctx.fillRect(688, 128, 104, 8);
        ctx.fillStyle = "#b8823c";
        ctx.fillRect(684, 152, 112, 10);
        // Pixel rings tilted diagonally
        ctx.fillStyle = "rgba(255, 220, 145, 0.72)";
        for (let r = -98; r <= 98; r += 4) {
          const rx = 740 + r;
          const ry = 148 + Math.round(r * -0.22);
          if (Math.abs(r) > 60 || ry > 152) {
            ctx.fillRect(rx, ry, 4, 5);
            ctx.fillRect(rx, ry + 8, 4, 3);
          }
        }
      } else if (lvl.id === 3) {
        // The Moon: Glowing pixel Earth hanging in black space
        this._drawPixelDisc(ctx, 160, 115, 34, "#1e6bd6", "#113e85");
        ctx.fillStyle = "#3bd16f";
        ctx.fillRect(142, 98, 18, 14);
        ctx.fillRect(164, 116, 16, 12);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(136, 92, 14, 4);
        ctx.fillRect(160, 104, 18, 4);
      }

      // Planetary surface ground & pixel craters
      ctx.fillStyle = lvl.groundColor;
      ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
      ctx.fillStyle = lvl.groundHighlight;
      ctx.fillRect(0, GROUND_Y, CANVAS_W, 4);

      ctx.fillStyle = lvl.craterColor;
      for (let x = 28; x < CANVAS_W; x += 96) {
        ctx.fillRect(x, GROUND_Y + 12, 34, 8);
        ctx.fillRect(x + 6, GROUND_Y + 20, 22, 4);
        ctx.fillRect(x + 48, GROUND_Y + 26, 20, 6);
      }
    }

    _drawPixelDisc(ctx, cx, cy, radius, mainColor, shadowColor) {
      const step = 4;
      for (let dy = -radius; dy <= radius; dy += step) {
        for (let dx = -radius; dx <= radius; dx += step) {
          if (dx * dx + dy * dy <= radius * radius) {
            ctx.fillStyle = dx + dy > radius * 0.35 ? shadowColor : mainColor;
            ctx.fillRect(cx + dx, cy + dy, step, step);
          }
        }
      }
    }

    _drawPlatforms(ctx, lvl) {
      for (const plat of this.platforms) {
        ctx.fillStyle = lvl.platformColor;
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = lvl.platformTrim;
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
        // Pixel rivets / detail
        ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
        for (let rx = plat.x + 8; rx < plat.x + plat.w - 8; rx += 20) {
          ctx.fillRect(rx, plat.y + 7, 4, 4);
        }
      }
    }

    _drawPlayer(ctx, p) {
      if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
        return; // Invulnerability blink
      }

      // Draw pixel turret barrel angled toward aimAngle
      const cx = Math.round(p.x + p.w / 2);
      const cy = Math.round(p.y + 4);
      ctx.fillStyle = "#a9ff98";
      for (let d = 0; d <= 12; d += 3) {
        const bx = Math.round(cx + Math.cos(p.aimAngle) * d) - 2;
        const by = Math.round(cy + Math.sin(p.aimAngle) * d) - 2;
        ctx.fillRect(bx, by, 4, 4);
      }

      // Draw tank chassis
      drawPixelMatrix(ctx, SPRITES.playerBase, p.x, p.y, 3, { "#": "#39ff14" });

      // Animated pixel treads
      ctx.fillStyle = "#165e0b";
      const offset = Math.floor(p.wheelPhase) % 2 === 0 ? 0 : 3;
      for (let tx = p.x + 3 + offset; tx < p.x + p.w - 4; tx += 6) {
        ctx.fillRect(Math.round(tx), Math.round(p.y + p.h - 3), 3, 3);
      }
    }

    _drawEnemyBullet(ctx, eb) {
      const bx = Math.round(eb.x);
      const by = Math.round(eb.y);
      ctx.fillStyle = eb.color;

      if (eb.kind === "plasma") {
        ctx.fillRect(bx, by, eb.w, eb.h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(bx + 2, by + 2, 4, 4);
        return;
      }

      const flip = Math.floor(eb.phase) % 2 === 0 ? 1 : -1;
      if (eb.kind === "zigzag") {
        ctx.fillRect(bx + flip, by, 3, 4);
        ctx.fillRect(bx - flip, by + 4, 3, 4);
        ctx.fillRect(bx + flip, by + 8, 3, 5);
      } else {
        ctx.fillRect(bx + 1, by, 3, 13);
        ctx.fillRect(bx - 1, by + (flip > 0 ? 3 : 8), 7, 3);
      }
    }

    _drawBoss(ctx, b) {
      // Laser telegraph & beam underneath boss
      if (b.laserState === "telegraph") {
        if (Math.floor(b.laserTimer * 18) % 2 === 0) {
          ctx.fillStyle = "rgba(255, 51, 85, 0.35)";
          ctx.fillRect(Math.round(b.laserX - 14), b.y + b.h, 28, GROUND_Y - (b.y + b.h));
        }
        ctx.fillStyle = "#ff3355";
        ctx.fillRect(Math.round(b.laserX - 2), b.y + b.h, 4, GROUND_Y - (b.y + b.h));
      } else if (b.laserState === "firing") {
        ctx.fillStyle = "#ff3355";
        ctx.fillRect(Math.round(b.laserX - 15), b.y + b.h, 30, GROUND_Y - (b.y + b.h));
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(b.laserX - 6), b.y + b.h, 12, GROUND_Y - (b.y + b.h));
      }

      const bobY = Math.round(Math.sin(b.bobPhase) * 4);
      const colors = b.hitFlash > 0
        ? { "#": "#ffffff", "2": "#ffffff", "3": "#ffffff" }
        : {
            "#": b.enraged ? "#ff3355" : "#a832ff",
            "2": "#00f0ff",
            "3": "#ffd500",
          };
      drawPixelMatrix(ctx, SPRITES.boss, b.x, b.y + bobY, b.scale, colors);

      // Boss HP Bar at top of playfield
      const barW = 340;
      const barH = 12;
      const barX = Math.floor((CANVAS_W - barW) / 2);
      const barY = 14;
      ctx.fillStyle = "#080b14";
      ctx.fillRect(barX - 3, barY - 3, barW + 6, barH + 6);
      ctx.strokeStyle = b.enraged ? "#ff3355" : "#ffd500";
      ctx.lineWidth = 2;
      ctx.strokeRect(barX - 2, barY - 2, barW + 4, barH + 4);

      const pct = Math.max(0, b.hp / b.maxHp);
      ctx.fillStyle = b.enraged ? "#ff3355" : "#ff4dff";
      ctx.fillRect(barX, barY, Math.round(barW * pct), barH);

      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(`MOTHERSHIP HP: ${b.hp}/${b.maxHp}`, CANVAS_W / 2, barY + 25);
    }

    _drawAimReticle(ctx) {
      const mx = Math.round(this.mouse.x);
      const my = Math.round(this.mouse.y);
      ctx.strokeStyle = "rgba(0, 240, 255, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx - 7, my);
      ctx.lineTo(mx - 2, my);
      ctx.moveTo(mx + 2, my);
      ctx.lineTo(mx + 7, my);
      ctx.moveTo(mx, my - 7);
      ctx.lineTo(mx, my - 2);
      ctx.moveTo(mx, my + 2);
      ctx.lineTo(mx, my + 7);
      ctx.stroke();
    }

    _lerpHexColor(hexA, hexB, t) {
      const a = parseInt(hexA.slice(1), 16);
      const b = parseInt(hexB.slice(1), 16);
      const ar = (a >> 16) & 255;
      const ag = (a >> 8) & 255;
      const ab = a & 255;
      const br = (b >> 16) & 255;
      const bg = (b >> 8) & 255;
      const bb = b & 255;
      const r = Math.round(ar + (br - ar) * t);
      const g = Math.round(ag + (bg - ag) * t);
      const bl = Math.round(ab + (bb - ab) * t);
      return `rgb(${r}, ${g}, ${bl})`;
    }
  }

  // Boot the game once DOM is ready
  window.addEventListener("DOMContentLoaded", () => {
    window.__spaceInvadersGame = new Game();
  });
})();
