// Local "Fake AI" Service
// Completely runs in the browser, no API key needed.

const RESPONSES = {
  SURPRISED: [
    "Gua!!! ( Ò Д Ó )",
    "!!??",
    "吓我一跳！",
    "( O A O ) !!",
    "GUA!"
  ],
  POKE: [
    "...",
    "?",
    "Gua?",
    "干嘛？",
    "( • _ • )",
    "( • v • )?",
    "..."
  ],
  HEAD_RUB: [
    "Gua~ ( ˘ v ˘ )",
    "舒服...",
    "摸摸头。",
    "Zzz...",
    "( 眯眼 )"
  ],
  BELLY_RUB: [
    "Gua! ( > ∇ < )",
    "好痒！",
    "嘻嘻嘻。",
    "( 打滚 )"
  ],
  WING_TOUCH: [
    "别碰翅膀！( ` A ´ )",
    "羽毛乱了。",
    "Gua!",
    "( 后退 )"
  ],
  FRIES: [
    "薯条。( • v • )",
    "还可以。",
    "Not bad.",
    "( 嚼嚼 )",
    "码头薯条。",
    "Nice."
  ],
  FISH: [
    "真正的鱼！！( ◎ v ◎ )✨",
    "好耶！！🐟",
    "REAL FISH!!",
    "( ✧ v ✧ )",
    "美味！！"
  ],
  SHRIMP: [
    "虾虾！🦐",
    "GUA GUA!! ( ✧ ᗜ ✧ )",
    "最喜欢这个！",
    "✨🦐✨"
  ],
  SNEEZE: [
    "Hachoo! > <",
    "...",
    "有点冷。",
    "( 吸鼻子 )"
  ],
  ANGRY: [
    "别戳了！( ╬ Ò ‸ Ó )",
    "GUA!!!",
    "走开。",
    "烦。",
    "( 盯... )"
  ],
  HAPPY: [
    "好耶！( ^ v ^ )",
    "Gua~ ♪",
    "开心。",
    "♪ ♫"
  ],
  HUNGRY: [
    "饿了... ( • ︵ • )",
    "饭饭...",
    "Gua...",
    "🐟?"
  ],
  SLEEPY: [
    "困困... ( _ _ ) ..zzZ",
    "晚安。",
    "熬夜不好。",
    "Zzz..."
  ],
  BATTERY_LOW: [
    "没电了！( > < )",
    "快充电！⚡️",
    "Battery Low!",
    "( 抱住电池 )"
  ],
  DEFAULT: [
    "...",
    "( • v • )",
    "Gua.",
    "等待中...",
    "发呆。"
  ]
};

const getRandomResponse = (category: keyof typeof RESPONSES) => {
  const list = RESPONSES[category];
  return list[Math.floor(Math.random() * list.length)];
};

export const chatWithHeron = async (userMessage: string): Promise<string> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  if (userMessage.includes("摸头")) return getRandomResponse("HEAD_RUB");
  if (userMessage.includes("摸肚子")) return getRandomResponse("BELLY_RUB");
  if (userMessage.includes("碰翅膀")) return getRandomResponse("WING_TOUCH");
  
  if (userMessage.includes("虾")) return getRandomResponse("SHRIMP");
  
  if (userMessage.includes("饿")) return getRandomResponse("HUNGRY");
  if (userMessage.includes("困") || userMessage.includes("睡觉")) return getRandomResponse("SLEEPY");
  if (userMessage.includes("电")) return getRandomResponse("BATTERY_LOW");

  if (userMessage.includes("Double Click") || userMessage.includes("吓")) {
    return getRandomResponse("SURPRISED");
  }

  if (userMessage.includes("生气")) {
    return getRandomResponse("ANGRY");
  }

  if (userMessage.includes("喷嚏")) {
    return getRandomResponse("SNEEZE");
  }

  if (userMessage.includes("开心")) {
    return getRandomResponse("HAPPY");
  }

  if (userMessage.includes("戳")) {
    return getRandomResponse("POKE");
  }

  if (userMessage.includes("薯条")) {
    return getRandomResponse("FRIES");
  }

  if (userMessage.includes("真正的鱼") || userMessage.includes("鱼")) {
    return getRandomResponse("FISH");
  }

  return getRandomResponse("DEFAULT");
};