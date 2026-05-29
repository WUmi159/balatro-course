import { reactive } from 'vue'

// ===== 常量 =====
export const SUITS = ['♠', '♥', '♦', '♣']
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

export const BLINDS = [
  { name: '小盲注', target: 300, icon: '🔵', reward: 5 },
  { name: '中盲注', target: 500, icon: '🟡', reward: 5 },
  { name: '大盲注', target: 800, icon: '🔴', reward: 5 },
]

// 6 张 Joker 候选库（严格按 PRD §2.1）
export const JOKER_LIBRARY = [
  {
    id: 'joker',
    name: '小丑',
    rarity: 'common',
    price: 3,
    art: '🃏',
    desc: '每手 +4 倍率',
    effect: (ctx) => { ctx.mult += 4 },
  },
  {
    id: 'scholar',
    name: '学者',
    rarity: 'common',
    price: 3,
    art: '📖',
    desc: '打出的牌每张 A：+4 倍率',
    effect: (ctx) => {
      const aceCount = ctx.playedCards.filter(c => c.rank === 'A').length
      ctx.mult += aceCount * 4
    },
  },
  {
    id: 'heart_collector',
    name: '红心收藏家',
    rarity: 'rare',
    price: 5,
    art: '❤️',
    desc: '打出的牌里含 ♥ 时，倍率 ×4',
    effect: (ctx) => {
      if (ctx.playedCards.some(c => c.suit === '♥')) ctx.mult *= 4
    },
  },
  {
    id: 'club_lover',
    name: '梅花爱好者',
    rarity: 'rare',
    price: 5,
    art: '♣',
    desc: '打出的牌里含 ♣ 时，倍率 ×4',
    effect: (ctx) => {
      if (ctx.playedCards.some(c => c.suit === '♣')) ctx.mult *= 4
    },
  },
  {
    id: 'royal_head',
    name: '皇家头牌',
    rarity: 'rare',
    price: 5,
    art: '👑',
    desc: '打出的牌里含 J/Q/K 时，倍率 ×10',
    effect: (ctx) => {
      if (ctx.playedCards.some(c => ['J', 'Q', 'K'].includes(c.rank))) ctx.mult *= 10
    },
  },
  {
    id: 'straight_flush_master',
    name: '同花顺大师',
    rarity: 'legendary',
    price: 8,
    art: '🔥',
    desc: '打出同花顺时 +50 倍率',
    effect: (ctx) => {
      if (ctx.handType === '同花顺') ctx.mult += 50
    },
  },
]

// 稀有度颜色
export const RARITY_COLORS = {
  common: '#6cb4d3',
  uncommon: '#5bc97a',
  rare: '#e34b6f',
  legendary: '#b577ff',
}

// 点数值
export function cardValue(rank) {
  if (rank === 'A') return 11
  if (['J', 'Q', 'K'].includes(rank)) return 10
  return parseInt(rank)
}

// 牌型识别
export function identifyHandType(cards) {
  if (cards.length === 0) return null
  const n = cards.length

  const ranks = cards.map(c => c.rank)
  const suits = cards.map(c => c.suit)

  // 点数计数
  const rankCount = {}
  ranks.forEach(r => { rankCount[r] = (rankCount[r] || 0) + 1 })
  const counts = Object.values(rankCount).sort((a, b) => b - a)

  // 花色全同
  const isFlush = n === 5 && suits.every(s => s === suits[0])

  // 顺子检测
  const rankOrder = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
  const rankIndices = ranks.map(r => rankOrder.indexOf(r)).sort((a, b) => a - b)

  let isStraight = false
  if (n === 5) {
    // 普通顺子
    const isSeq = rankIndices[4] - rankIndices[0] === 4 && new Set(rankIndices).size === 5
    // A-2-3-4-5 低顺子（0=A,1=2,2=3,3=4,4=5）
    const isLowAce = JSON.stringify(rankIndices) === JSON.stringify([0, 1, 2, 3, 4])
    // 10-J-Q-K-A 高顺子（0=A,9=10,10=J,11=Q,12=K）
    const isHighAce = JSON.stringify(rankIndices) === JSON.stringify([0, 9, 10, 11, 12])
    isStraight = isSeq || isLowAce || isHighAce
  }

  if (n === 5 && isFlush && isStraight) return '同花顺'
  if (counts[0] === 4) return '四条'
  if (counts[0] === 3 && counts[1] === 2) return '葫芦'
  if (n === 5 && isFlush) return '同花'
  if (n === 5 && isStraight) return '顺子'
  if (counts[0] === 3) return '三条'
  if (counts[0] === 2 && counts[1] === 2) return '两对'
  if (counts[0] === 2) return '对子'
  return '高牌'
}

// 牌型基础值
export const HAND_BASE = {
  '同花顺': { chips: 100, mult: 8 },
  '四条':   { chips: 60,  mult: 7 },
  '葫芦':   { chips: 40,  mult: 4 },
  '同花':   { chips: 35,  mult: 4 },
  '顺子':   { chips: 30,  mult: 4 },
  '三条':   { chips: 30,  mult: 3 },
  '两对':   { chips: 20,  mult: 2 },
  '对子':   { chips: 10,  mult: 2 },
  '高牌':   { chips: 5,   mult: 1 },
}

// 创建 52 张牌组
function createDeck() {
  const deck = []
  let id = 0
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: id++, suit, rank })
    }
  }
  return deck
}

// Fisher-Yates shuffle
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ===== 全局 Store =====
export const store = reactive({
  // 游戏状态机
  gameState: 'playing', // 'playing' | 'shop' | 'won' | 'lost'

  // 当前关卡
  currentBlindIndex: 0,

  // 本关分数
  blindScore: 0,

  // 手数 / 弃牌数
  handsLeft: 4,
  discardsLeft: 3,

  // 金币
  coins: 0,

  // 牌组
  deck: [],

  // 手牌
  handCards: [],

  // 选中的手牌 id set
  selectedIds: new Set(),

  // 出牌区
  playedCards: [],

  // 当前手牌型名
  currentHandType: null,

  // 当前计分（动画用）
  currentChips: 0,
  currentMult: 0,

  // 持有的 Joker
  ownedJokers: [],

  // 商店当前展示的 3 张
  shopItems: [],
  // 商店已购买的 joker id（避免重复购买）
  shopBoughtIds: new Set(),

  // 动画播放标志
  isAnimating: false,

  // AI 状态
  aiThinking: false,

  // 设置
  settings: {
    bgmVolume: 50,
    sfxVolume: 70,
    animSpeed: 'normal', // 'slow' | 'normal' | 'fast'
    showFormulaPreview: true,
  },

  // 设置 Modal 开关
  settingsOpen: false,

  // ===== 初始化游戏 =====
  initGame() {
    this.gameState = 'playing'
    this.currentBlindIndex = 0
    this.blindScore = 0
    this.handsLeft = 4
    this.discardsLeft = 3
    this.coins = 0
    this.ownedJokers = []
    this.selectedIds = new Set()
    this.playedCards = []
    this.currentHandType = null
    this.currentChips = 0
    this.currentMult = 0
    this.isAnimating = false
    this.aiThinking = false
    this.deck = shuffle(createDeck())
    this.handCards = []
    // 手牌初始化由组件触发发牌动画来补
  },

  // 重置本关（进入新关时调用）
  startBlind() {
    this.blindScore = 0
    this.handsLeft = 4
    this.discardsLeft = 3
    this.selectedIds = new Set()
    this.playedCards = []
    this.currentHandType = null
    this.currentChips = 0
    this.currentMult = 0
    this.isAnimating = false
    this.deck = shuffle(createDeck())
    this.handCards = []
  },

  // 获取当前盲注
  get currentBlind() {
    return BLINDS[this.currentBlindIndex]
  },

  // 获取动画速度倍率
  get animSpeedMultiplier() {
    const m = { slow: 1.5, normal: 1.0, fast: 0.6 }
    return m[this.settings.animSpeed] || 1.0
  },

  // 计算预估得分（用于 AI 和公式预览）
  simulateScore(cards) {
    if (!cards || cards.length === 0) return { chips: 0, mult: 0, score: 0, handType: null }
    const handType = identifyHandType(cards)
    if (!handType) return { chips: 0, mult: 0, score: 0, handType: null }
    const base = HAND_BASE[handType]
    let chips = base.chips + cards.reduce((s, c) => s + cardValue(c.rank), 0)
    let mult = base.mult

    // 模拟 Joker
    const ctx = { chips, mult, playedCards: cards, handType }
    for (const jokerDef of this.ownedJokers.map(j => JOKER_LIBRARY.find(x => x.id === j.id)).filter(Boolean)) {
      jokerDef.effect(ctx)
    }

    const score = ctx.chips * ctx.mult
    return { chips: ctx.chips, mult: ctx.mult, score, handType }
  },

  // 设置持久化
  saveSettings() {
    localStorage.setItem('balatro.settings', JSON.stringify(this.settings))
  },
  loadSettings() {
    try {
      const raw = localStorage.getItem('balatro.settings')
      if (raw) {
        const s = JSON.parse(raw)
        Object.assign(this.settings, s)
      }
    } catch (e) {
      // ignore
    }
  },
})

// 初始加载设置
store.loadSettings()
