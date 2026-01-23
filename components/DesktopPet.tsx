import React, { useState, useEffect, useRef, useCallback } from 'react';
import NightHeron from './NightHeron';
import { PetState, Position, ClickPart, Accessories, SeasonTheme, PetSize } from '../types';
import { chatWithHeron } from '../services/geminiService';

// ========== Sound Effects System ==========
const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

const playSound = (type: 'eat' | 'dance' | 'toilet' | 'sleep' | 'happy' | 'spin' | 'walk') => {
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  const now = audioContext.currentTime;
  
  switch (type) {
    case 'eat':
      // Munching sound - quick chirps
      oscillator.frequency.setValueAtTime(800, now);
      oscillator.frequency.setValueAtTime(600, now + 0.1);
      oscillator.frequency.setValueAtTime(800, now + 0.2);
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.exponentialDecayTo && gainNode.gain.exponentialDecayTo(0.01, now + 0.3);
      oscillator.type = 'square';
      oscillator.start(now);
      oscillator.stop(now + 0.3);
      break;
      
    case 'dance':
      // Upbeat melody
      oscillator.frequency.setValueAtTime(523, now);     // C5
      oscillator.frequency.setValueAtTime(659, now + 0.1); // E5
      oscillator.frequency.setValueAtTime(784, now + 0.2); // G5
      oscillator.frequency.setValueAtTime(1047, now + 0.3); // C6
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.4);
      oscillator.type = 'sine';
      oscillator.start(now);
      oscillator.stop(now + 0.4);
      break;
      
    case 'toilet':
      // Funny plop sound
      oscillator.frequency.setValueAtTime(200, now);
      oscillator.frequency.setValueAtTime(100, now + 0.15);
      oscillator.frequency.setValueAtTime(80, now + 0.3);
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.4);
      oscillator.type = 'sine';
      oscillator.start(now);
      oscillator.stop(now + 0.4);
      break;
      
    case 'sleep':
      // Soft lullaby note
      oscillator.frequency.setValueAtTime(262, now);  // C4
      oscillator.frequency.setValueAtTime(247, now + 0.5); // B3
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.8);
      oscillator.type = 'sine';
      oscillator.start(now);
      oscillator.stop(now + 0.8);
      break;
      
    case 'happy':
      // Happy chirp
      oscillator.frequency.setValueAtTime(880, now);
      oscillator.frequency.setValueAtTime(1100, now + 0.1);
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.15);
      oscillator.type = 'sine';
      oscillator.start(now);
      oscillator.stop(now + 0.15);
      break;
      
    case 'spin':
      // Whoosh spinning sound
      oscillator.frequency.setValueAtTime(300, now);
      oscillator.frequency.setValueAtTime(600, now + 0.2);
      oscillator.frequency.setValueAtTime(300, now + 0.4);
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.5);
      oscillator.type = 'sawtooth';
      oscillator.start(now);
      oscillator.stop(now + 0.5);
      break;
      
    case 'walk':
      // Soft footstep
      oscillator.frequency.setValueAtTime(150, now);
      oscillator.frequency.setValueAtTime(100, now + 0.05);
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.1);
      oscillator.type = 'triangle';
      oscillator.start(now);
      oscillator.stop(now + 0.1);
      break;
  }
};

// Safe invoke that handles Tauri not being ready
const safeInvoke = async (cmd: string, args?: any): Promise<any> => {
  try {
    // Check if we're in Tauri environment
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke(cmd, args);
    }
  } catch (e) {
    // Silently ignore - not in Tauri environment or API not ready
  }
  return Promise.resolve();
};

// Constants
const MOVE_SPEED = 3.5;  // Walking speed (pixels per frame)
const IDLE_DURATION_MIN = 8000;   // 8 seconds minimum idle
const IDLE_DURATION_MAX = 20000;  // 20 seconds maximum idle
const HUNGER_THRESHOLD = 60000; // 60 seconds of no interaction = hungry

// Reminder intervals (in milliseconds)
const WATER_REMINDER_INTERVAL = 30 * 60 * 1000;  // 30 minutes
const REST_REMINDER_INTERVAL = 45 * 60 * 1000;   // 45 minutes

interface DesktopPetProps {
  initialPosition?: Position;
}

const DesktopPet: React.FC<DesktopPetProps> = ({ initialPosition = { x: 100, y: 100 } }) => {
  // --- State ---
  const [position, setPosition] = useState<Position>(initialPosition);
  const [state, setState] = useState<PetState>(PetState.IDLE);
  const [direction, setDirection] = useState<'left' | 'right'>('left'); 
  const [chatMessage, setChatMessage] = useState<string | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [waddleOffset, setWaddleOffset] = useState(0);
  const [pupilOffset, setPupilOffset] = useState<Position>({ x: 0, y: 0 });
  const [foodType, setFoodType] = useState<'fries' | 'fish' | 'shrimp'>('fries');
  const [showMenu, setShowMenu] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [lowBattery, setLowBattery] = useState(false);
  const [fishCount, setFishCount] = useState(0);
  const [showBubbles, setShowBubbles] = useState(false);
  
  // 特效状态
  const [dragTrail, setDragTrail] = useState<Position[]>([]); // 拖拽拖尾
  const [clickRipples, setClickRipples] = useState<{id: number, x: number, y: number}[]>([]); // 点击波纹
  const [showEnergyRing, setShowEnergyRing] = useState(false); // 能量光环
  
  // Reminder system states (always enabled, no menu control)
  const reminderEnabled = { water: true, rest: true };
  
  // Weather/Mood system states
  const [weather, setWeather] = useState<'sunny' | 'cloudy' | 'rainy' | 'night'>('sunny');
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening' | 'night'>('morning');
  
  // New: Customization states
  const [accessories, setAccessories] = useState<Accessories>({
    hat: 'none',
    scarf: 'none',
    glasses: 'none'
  });
  const [theme, setTheme] = useState<SeasonTheme>('default');
  const [petSize, setPetSize] = useState<PetSize>('medium');
  const [showAccessoryMenu, setShowAccessoryMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showSizeMenu, setShowSizeMenu] = useState(false);

  // --- Refs ---
  const petRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<PetState>(PetState.IDLE); 
  const positionRef = useRef<Position>(initialPosition); 
  const targetRef = useRef<Position | null>(null); 
  const dragOffset = useRef<Position>({ x: 0, y: 0 });
  
  // Interaction Refs
  const clickedPartRef = useRef<ClickPart | null>(null);
  const isDraggingRef = useRef(false);
  const startDragPosRef = useRef<Position>({x:0, y:0});

  // Timers
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null); 
  const hungerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationFrameRef = useRef<number>(0);
  const waterReminderRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restReminderRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const tickRef = useRef(0);
  const isMounted = useRef(true);
  
  // Fix: Reset isMounted on mount (for React StrictMode compatibility)
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Sync refs with state
  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { positionRef.current = position; }, [position]);

  // Update pet position for backend mouse tracking
  // Throttle updates during movement to avoid bridge saturation
  const lastUpdateRef = useRef(0);
  useEffect(() => {
    const now = Date.now();
    const hasSubmenu = showAccessoryMenu || showThemeMenu || showSizeMenu;
    const isMenuChange = showMenu || hasSubmenu;
    
    // Throttle: Only update every 100ms during movement
    // Immediate update for menu changes or hidden state
    if (now - lastUpdateRef.current < 100 && !isMenuChange && !isHidden) {
      return;
    }
    lastUpdateRef.current = now;

    const width = hasSubmenu ? 450 : (showMenu ? 280 : 200);  // Submenu extends further right
    const height = showMenu ? 500 : 200; // Menu extends downward
    
    // When hidden, update position to wake-up button location (bottom-right corner)
    if (isHidden) {
      const screenWidth = window.screen.width || 1920;
      const screenHeight = window.screen.height || 1080;
      safeInvoke('update_pet_position', {
        x: screenWidth - 80,  // bottom-right corner
        y: screenHeight - 80,
        width: 60,
        height: 60
      });
      return;
    }
    
    safeInvoke('update_pet_position', {
      x: Math.round(position.x),
      y: Math.round(position.y),
      width: width,
      height: height
    }).catch((e: any) => {
      console.error('Failed to update position:', e);
    });
  }, [position, showMenu, isHidden, showAccessoryMenu, showThemeMenu, showSizeMenu]);  // Update when any menu state changes


  // --- Utility: Clear all active timers ---
  const clearAllTimers = useCallback(() => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (interactionTimerRef.current) clearTimeout(interactionTimerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  }, []);

  // --- Decision Making Engine ---
  const pickNewAction = useCallback(() => {
    console.log('[PET] pickNewAction called, isHidden:', isHidden, 'state:', stateRef.current, 'isMounted:', isMounted.current);
    if (!isMounted.current) {
      console.log('[PET] Not mounted, returning');
      return;
    }
    if (isHidden) {
      console.log('[PET] Hidden, returning');
      return;
    }
    const currentState = stateRef.current;
    
    // Only decide if currently IDLE or HUNGRY
    if (currentState !== PetState.IDLE && currentState !== PetState.HUNGRY) {
      console.log('[PET] Not IDLE or HUNGRY, state is:', currentState, ', returning');
      return;
    }
    
    // If hungry, higher chance to just "stare" or "walk to user" (handled in mousemove)
    if (currentState === PetState.HUNGRY) {
         // Keep reminding user
         if (Math.random() > 0.9) chatWithHeron("饿").then(setChatMessage);
         timerRef.current = setTimeout(pickNewAction, 2000);
         return;
    }

    const hour = new Date().getHours();
    const isLateNight = hour >= 23 || hour < 6;

    const roll = Math.random();
    
    if (isLateNight && roll < 0.4) {
         // High chance to sleep or yawn late at night
         setState(PetState.YAWNING);
         chatWithHeron("困").then(setChatMessage);
         timerRef.current = setTimeout(() => {
            setState(PetState.IDLE);
            stateRef.current = PetState.IDLE;
            pickNewAction();
         }, 3000);
         return;
    }

    // Normal probabilities for natural behavior
    if (roll < 0.45) { 
      // STAY IDLE (45%)
      const duration = Math.random() * (IDLE_DURATION_MAX - IDLE_DURATION_MIN) + IDLE_DURATION_MIN;
      timerRef.current = setTimeout(pickNewAction, duration);
    } else if (roll < 0.75) { 
      // WALK (30%)
      // Use screen dimensions for full desktop movement
      const screenWidth = window.screen.width || 1920;
      const screenHeight = window.screen.height || 1080;
      const maxX = screenWidth - 220;
      const maxY = screenHeight - 280;
      const currentPos = positionRef.current;
      
      let newX = currentPos.x;
      let newY = currentPos.y;
      let attempts = 0;
      
      // Try to find a good destination
      while (attempts < 15) {
          // Random position across the entire screen
          const testX = Math.max(50, Math.min(maxX, 50 + Math.random() * (maxX - 50)));
          const testY = Math.max(50, Math.min(maxY, 50 + Math.random() * (maxY - 50)));
          
          const dx = testX - currentPos.x;
          const dy = testY - currentPos.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          // Accept if distance is reasonable (not too close, not too far)
          if (dist > 100 && dist < 800) { 
              newX = testX;
              newY = testY;
              break;
          }
          attempts++;
      }
      
      // Fallback: just move somewhere
      if (attempts >= 15) {
          newX = Math.max(50, Math.min(maxX, currentPos.x + (Math.random() - 0.5) * 400));
          newY = Math.max(50, Math.min(maxY, currentPos.y + (Math.random() - 0.5) * 300));
      }
      
      targetRef.current = { x: newX, y: newY };
      setDirection(newX < currentPos.x ? 'left' : 'right');
      console.log('[PET] Starting WALK to:', newX, newY, 'from:', currentPos.x, currentPos.y);
      setState(PetState.WALKING);
      playSound('walk'); 
    } else if (roll < 0.85) {
      // YAWN
      setState(PetState.YAWNING);
      setPupilOffset({x: 0, y: 0});
      timerRef.current = setTimeout(() => {
          setState(PetState.IDLE);
          stateRef.current = PetState.IDLE;
          pickNewAction();
      }, 2500);
    } else if (roll < 0.92) {
        // SNEEZE
        setState(PetState.SNEEZING);
        const autoReply = Math.random() > 0.5;
        if(autoReply) {
             chatWithHeron("喷嚏").then(setChatMessage);
        }
        timerRef.current = setTimeout(() => {
            setState(PetState.IDLE);
            stateRef.current = PetState.IDLE;
            pickNewAction();
        }, 1500);
    } else {
        // HAPPY
        setState(PetState.HAPPY);
        if(Math.random() > 0.7) {
            chatWithHeron("开心").then(setChatMessage);
        }
        timerRef.current = setTimeout(() => {
            setState(PetState.IDLE);
            stateRef.current = PetState.IDLE;
            pickNewAction();
        }, 3000);
    }
  }, [isHidden]); 

  // --- Hunger System ---
  const resetHungerTimer = useCallback(() => {
      if (hungerTimerRef.current) clearTimeout(hungerTimerRef.current);
      
      // If sleeping or hidden, don't get hungry
      if (state === PetState.SLEEPING || isHidden) return;

      hungerTimerRef.current = setTimeout(async () => {
          if (stateRef.current === PetState.IDLE || stateRef.current === PetState.WALKING) {
              setState(PetState.HUNGRY);
              const response = await chatWithHeron("饿");
              setChatMessage(response);
          }
      }, HUNGER_THRESHOLD);
  }, [state, isHidden]);

  useEffect(() => {
      resetHungerTimer();
      return () => { if (hungerTimerRef.current) clearTimeout(hungerTimerRef.current); }
  }, [state, resetHungerTimer]);


  // --- Battery Detection ---
  useEffect(() => {
      const checkBattery = async () => {
          if ('getBattery' in navigator) {
              try {
                  const battery: any = await (navigator as any).getBattery();
                  setLowBattery(battery.level < 0.2 && !battery.charging);
                  if (battery.level < 0.2 && !battery.charging && Math.random() > 0.8) {
                       const res = await chatWithHeron("电");
                       setChatMessage(res);
                  }
              } catch (e) { console.log("Battery API not supported"); }
          }
      };
      checkBattery();
      const interval = setInterval(checkBattery, 60000);
      return () => clearInterval(interval);
  }, []);

  // --- Reminder System (Water & Rest) ---
  useEffect(() => {
      // Clear existing timers
      if (waterReminderRef.current) clearInterval(waterReminderRef.current);
      if (restReminderRef.current) clearInterval(restReminderRef.current);

      // Water reminder
      if (reminderEnabled.water && !isHidden) {
          waterReminderRef.current = setInterval(async () => {
              if (stateRef.current === PetState.SLEEPING) return;
              clearAllTimers();
              setState(PetState.TALKING);
              playSound('happy');
              setChatMessage("💧 该喝水啦！保持水分很重要哦~");
              timerRef.current = setTimeout(() => {
                  setState(PetState.IDLE);
                  stateRef.current = PetState.IDLE;
                  pickNewAction();
              }, 5000);
          }, WATER_REMINDER_INTERVAL);
      }

      // Rest reminder
      if (reminderEnabled.rest && !isHidden) {
          restReminderRef.current = setInterval(async () => {
              if (stateRef.current === PetState.SLEEPING) return;
              clearAllTimers();
              setState(PetState.YAWNING);
              setChatMessage("😴 工作辛苦啦！休息一下眼睛吧~");
              timerRef.current = setTimeout(() => {
                  setState(PetState.IDLE);
                  stateRef.current = PetState.IDLE;
                  pickNewAction();
              }, 5000);
          }, REST_REMINDER_INTERVAL);
      }

      return () => {
          if (waterReminderRef.current) clearInterval(waterReminderRef.current);
          if (restReminderRef.current) clearInterval(restReminderRef.current);
      };
  }, [reminderEnabled, isHidden, clearAllTimers, pickNewAction]);

  // --- Time of Day & Weather Detection ---
  useEffect(() => {
      const updateTimeOfDay = () => {
          const hour = new Date().getHours();
          if (hour >= 5 && hour < 12) {
              setTimeOfDay('morning');
              setWeather('sunny');
          } else if (hour >= 12 && hour < 17) {
              setTimeOfDay('afternoon');
              setWeather('sunny');
          } else if (hour >= 17 && hour < 21) {
              setTimeOfDay('evening');
              setWeather('cloudy');
          } else {
              setTimeOfDay('night');
              setWeather('night');
          }
      };

      updateTimeOfDay();
      const interval = setInterval(updateTimeOfDay, 60000); // Check every minute
      return () => clearInterval(interval);
  }, []);

  // --- Time-based Greetings ---
  useEffect(() => {
      if (isHidden) return;
      
      // Show greeting based on time (only once when time changes)
      const showGreeting = async () => {
          if (stateRef.current !== PetState.IDLE) return;
          
          let greeting = '';
          const hour = new Date().getHours();
          
          if (hour === 8) {
              greeting = '☀️ 早上好！新的一天开始啦~';
          } else if (hour === 12) {
              greeting = '🍚 中午好！该吃午饭了~';
          } else if (hour === 18) {
              greeting = '🌆 傍晚好！辛苦工作一天了~';
          } else if (hour === 22) {
              greeting = '🌙 夜深了，早点休息哦~';
          }
          
          if (greeting && Math.random() > 0.5) {
              setState(PetState.TALKING);
              setChatMessage(greeting);
              timerRef.current = setTimeout(() => {
                  setState(PetState.IDLE);
                  stateRef.current = PetState.IDLE;
              }, 4000);
          }
      };

      // Check at the start of each hour
      const now = new Date();
      const msUntilNextHour = (60 - now.getMinutes()) * 60 * 1000 - now.getSeconds() * 1000;
      const timeout = setTimeout(() => {
          showGreeting();
          // Then set interval for subsequent hours
          const interval = setInterval(showGreeting, 60 * 60 * 1000);
          return () => clearInterval(interval);
      }, msUntilNextHour);

      return () => clearTimeout(timeout);
  }, [isHidden]);

  // --- Typing Reaction (Pecking) ---
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (isHidden || stateRef.current === PetState.SLEEPING || stateRef.current === PetState.DRAGGING) return;
          
          // Small chance to peck when typing
          if (Math.random() > 0.8 && stateRef.current === PetState.IDLE) {
              clearAllTimers();
              setState(PetState.PECKING);
              timerRef.current = setTimeout(() => {
                  setState(PetState.IDLE);
                  stateRef.current = PetState.IDLE;
                  pickNewAction();
              }, 500);
          }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHidden, pickNewAction, clearAllTimers]);

  // --- Eye Tracking Logic ---
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
        if (!petRef.current || stateRef.current === PetState.SLEEPING || stateRef.current === PetState.YAWNING || stateRef.current === PetState.SNEEZING || isHidden) return;
        
        const rect = petRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        
        // If Hungry, follow mouse closely with body
        if (stateRef.current === PetState.HUNGRY) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 100) {
                 const angle = Math.atan2(dy, dx);
                 setDirection(dx < 0 ? 'left' : 'right');
                 setPosition(prev => ({
                     x: prev.x + Math.cos(angle) * 2,
                     y: prev.y + Math.sin(angle) * 2
                 }));
            }
        }

        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 400; 
        const force = Math.min(distance, maxDist) / maxDist;
        
        const moveX = (dx / distance) * force * 6; 
        const moveY = (dy / distance) * force * 6;

        setPupilOffset({ x: moveX, y: moveY });
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, [isHidden]);

  // --- Blinking Logic ---
  useEffect(() => {
    const blinkLoop = () => {
        if (!isMounted.current) return;
        setIsBlinking(true);
        setTimeout(() => {
            if (isMounted.current) setIsBlinking(false);
            const nextBlink = Math.random() * 3000 + 2000;
            setTimeout(blinkLoop, nextBlink);
        }, 150);
    };
    const t = setTimeout(blinkLoop, 2000);
    return () => clearTimeout(t);
  }, []);

  // --- Movement Loop ---
  useEffect(() => {
    if (state === PetState.WALKING) {
        const loop = () => {
            if (!isMounted.current || stateRef.current !== PetState.WALKING || !targetRef.current) {
                return; 
            }

            const currentPos = positionRef.current;
            const target = targetRef.current;
            
            const dx = target.x - currentPos.x;
            const dy = target.y - currentPos.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Check Arrival
            if (dist < MOVE_SPEED) {
                setPosition(target);
                setWaddleOffset(0);
                
                setState(PetState.IDLE);
                targetRef.current = null;
                
                if (timerRef.current) clearTimeout(timerRef.current);
                timerRef.current = setTimeout(() => {
                    // Ensure ref is synced before picking action
                    stateRef.current = PetState.IDLE;
                    pickNewAction();
                }, 1000 + Math.random() * 2000);
                return; 
            }

            // Move
            const angle = Math.atan2(dy, dx);
            const nextPos = {
                x: currentPos.x + Math.cos(angle) * MOVE_SPEED,
                y: currentPos.y + Math.sin(angle) * MOVE_SPEED
            };
            
            setPosition(nextPos);

            // Animate Waddle
            tickRef.current += 1;
            const waddleVal = Math.sin(tickRef.current * 0.15) * 8;
            setWaddleOffset(waddleVal);

            animationFrameRef.current = requestAnimationFrame(loop);
        };

        animationFrameRef.current = requestAnimationFrame(loop);
    } else {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        setWaddleOffset(0);
        tickRef.current = 0;
    }

    return () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [state, pickNewAction]);


  // --- Bootstrapper: Start the pet behavior loop ---
  useEffect(() => {
    console.log('[PET] Bootstrapper mounted');
    
    // Delay to ensure everything is initialized
    const t = setTimeout(() => {
      console.log('[PET] Bootstrapper firing, checking conditions:');
      console.log('[PET] - isMounted:', isMounted.current);
      console.log('[PET] - isHidden:', isHidden);
      console.log('[PET] - stateRef:', stateRef.current);
      
      // Force start walking regardless of conditions for testing
      const screenWidth = window.screen.width || 1920;
      const screenHeight = window.screen.height || 1080;
      const maxX = screenWidth - 220;
      const maxY = screenHeight - 280;
      const newX = 100 + Math.random() * (maxX - 200);
      const newY = 100 + Math.random() * (maxY - 200);
      
      targetRef.current = { x: newX, y: newY };
      console.log('[PET] Target set to:', newX, newY);
      console.log('[PET] Current position:', positionRef.current);
      setDirection(newX < positionRef.current.x ? 'left' : 'right');
      console.log('[PET] Setting state to WALKING');
      setState(PetState.WALKING);
      stateRef.current = PetState.WALKING;
    }, 2000);
    
    return () => clearTimeout(t);
  }, []);  // Empty deps - only run once on mount


  // --- Wake Up Logic ---
  // Store the latest pickNewAction in a ref to access it from closures (like handleWakeUp)
  // where the closed-over pickNewAction might be stale (isHidden=true).
  const pickNewActionRef = useRef(pickNewAction);
  useEffect(() => {
    pickNewActionRef.current = pickNewAction;
  }, [pickNewAction]);

  const handleWakeUp = () => {
      setIsHidden(false);
      setState(PetState.SURPRISED);
      
      clearAllTimers();
      
      // After jump animation, go back to IDLE and restart loop
      timerRef.current = setTimeout(() => {
          setState(PetState.IDLE);
          stateRef.current = PetState.IDLE;
          
          if (pickNewActionRef.current) {
              pickNewActionRef.current();
          }
      }, 1500);
  };

  // Exit the application
  const handleExit = () => {
      safeInvoke('exit_app');
  };


  // --- Interaction Handlers ---
  
  const triggerPartInteraction = async (part: ClickPart) => {
      clearAllTimers();
      
      if (part === 'head') {
          // Nod / Comfortable
          setState(PetState.HAPPY);
          const res = await chatWithHeron("摸头");
          setChatMessage(res);
      } else if (part === 'wing') {
          // Retreat
          setState(PetState.SURPRISED);
          const res = await chatWithHeron("碰翅膀");
          setChatMessage(res);
          // Jump back slightly
          setPosition(p => ({ ...p, x: p.x + (Math.random() > 0.5 ? 20 : -20) }));
      } else if (part === 'belly') {
          // Roll
          setState(PetState.ROLLING);
          const res = await chatWithHeron("摸肚子");
          setChatMessage(res);
      }

      timerRef.current = setTimeout(() => {
          setState(PetState.IDLE);
          stateRef.current = PetState.IDLE;
          pickNewAction();
      }, 2000);
  };

  const handlePartMouseDown = (part: ClickPart) => {
      // Capture which part was pressed. 
      // This happens BEFORE the parent's onMouseDown because of bubbling.
      clickedPartRef.current = part;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || isHidden) return;

    e.preventDefault();
    e.stopPropagation();
    
    const rect = petRef.current?.getBoundingClientRect();
    
    // 添加点击波纹特效
    if (rect) {
      const rippleX = e.clientX - rect.left;
      const rippleY = e.clientY - rect.top;
      const rippleId = Date.now();
      setClickRipples(prev => [...prev, { id: rippleId, x: rippleX, y: rippleY }]);
      // 1秒后移除波纹
      setTimeout(() => {
        setClickRipples(prev => prev.filter(r => r.id !== rippleId));
      }, 1000);
    }
    
    // If sleeping, wake up!
    if (state === PetState.SLEEPING) {
        setState(PetState.SURPRISED);
        chatWithHeron("吓").then(setChatMessage);
        timerRef.current = setTimeout(() => {
            setState(PetState.IDLE);
            stateRef.current = PetState.IDLE;
            pickNewAction();
        }, 1000);
        return;
    }

    // Stop all idle/walking animations immediately
    clearAllTimers(); 
    if (showMenu) setShowMenu(false);

    // Initialize logic to distinguish drag vs click
    isDraggingRef.current = false;
    startDragPosRef.current = { x: e.clientX, y: e.clientY };

    // DO NOT set state to DRAGGING here. Wait for movement.
    targetRef.current = null;
    setChatMessage(null);
    
    if (rect) {
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    // Check if user has moved mouse enough to consider it a drag
    if (!isDraggingRef.current) {
        const dx = e.clientX - startDragPosRef.current.x;
        const dy = e.clientY - startDragPosRef.current.y;
        if (Math.sqrt(dx*dx + dy*dy) > 5) {
            isDraggingRef.current = true;
            // Now we can set the visual state to dragging
            setState(PetState.DRAGGING);
        }
    }
    
    if (isDraggingRef.current) {
        const newPos = {
          x: e.clientX - dragOffset.current.x,
          y: e.clientY - dragOffset.current.y
        };
        
        // 添加拖尾效果 - 记录位置历史
        setDragTrail(prev => {
          const newTrail = [...prev, newPos].slice(-8); // 保留最近8个位置
          return newTrail;
        });
        
        // Free dragging without boundary constraints
        setPosition(newPos);
    }
  };

  const handleMouseUp = () => {
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    
    // 清除拖尾
    setDragTrail([]);
    
    // Logic: If we didn't drag, and we hit a part, trigger the part.
    if (!isDraggingRef.current && clickedPartRef.current) {
        triggerPartInteraction(clickedPartRef.current);
    } else if (isDraggingRef.current) {
        // It was a drag release
        setState(PetState.SHAKING);
        timerRef.current = setTimeout(() => {
            setState(PetState.IDLE);
            stateRef.current = PetState.IDLE; // Sync
            pickNewAction();
        }, 1000);
    } else {
        // Clicked on empty body space or missed logic
        // Just return to idle loop if we were paused
        if (stateRef.current === PetState.IDLE) {
             pickNewAction();
        }
    }
    
    // Reset interaction ref
    clickedPartRef.current = null;
    isDraggingRef.current = false;
  };

  const handleContextMenu = (e: React.MouseEvent) => {
      e.preventDefault(); 
      e.stopPropagation();
      setShowMenu(true);
  };

  useEffect(() => {
      const handleClickOutside = () => setShowMenu(false);
      if (showMenu) {
          window.addEventListener('click', handleClickOutside);
      }
      return () => window.removeEventListener('click', handleClickOutside);
  }, [showMenu]);

  const handleDoubleClick = async () => {
      clearAllTimers();
      setState(PetState.SURPRISED);
      const response = await chatWithHeron("我吓了你一跳！(Double Click)");
      setChatMessage(response);
      
      timerRef.current = setTimeout(() => {
          setState(PetState.IDLE);
          stateRef.current = PetState.IDLE; // FORCE SYNC
          pickNewAction();
      }, 1500);
  };

  const handleInteraction = async (type: 'toilet' | 'feed-fries' | 'feed-fish' | 'feed-shrimp' | 'sleep' | 'hide' | 'dance') => {
    clearAllTimers();
    setShowMenu(false); 
    resetHungerTimer();

    if (type === 'hide') {
        setIsHidden(true);
        setState(PetState.IDLE); // Reset state
        return;
    }

    if (type === 'sleep') {
        setState(PetState.SLEEPING);
        playSound('sleep');
        setChatMessage("Zzz...");
        return; // Stays sleeping until clicked
    }

    if (type === 'dance') {
        setState(PetState.DANCING);
        playSound('dance');
        setChatMessage("🎵 跳舞中~ 🎶");
        interactionTimerRef.current = setTimeout(() => {
            setState(PetState.HAPPY);
            playSound('happy');
            setChatMessage("😄 跳得好开心!");
            setTimeout(() => {
                setState(PetState.IDLE);
                stateRef.current = PetState.IDLE;
                pickNewAction();
            }, 2000);
        }, 5000); // Dance for 5 seconds
        return;
    }

    if (type === 'toilet') {
        setState(PetState.TOILET);
        playSound('toilet');
        setChatMessage("🚽 嘶...");
        interactionTimerRef.current = setTimeout(async () => {
            setChatMessage("💩 舒服~");
            setState(PetState.HAPPY);
            setTimeout(() => {
                setState(PetState.IDLE);
                stateRef.current = PetState.IDLE;
                pickNewAction();
            }, 2000);
        }, 4000); // On toilet for 4 seconds
        return;
    }

    if (type === 'feed-fries') {
        setFoodType('fries');
        setState(PetState.EATING);
        playSound('eat');
        setChatMessage("( > ᗜ < )🍟");
        // 显示能量光环
        setShowEnergyRing(true);
        setTimeout(() => setShowEnergyRing(false), 2000);
        interactionTimerRef.current = setTimeout(async () => {
             const response = await chatWithHeron("我给了你一根薯条。");
             setChatMessage(response);
             setState(PetState.TALKING);
        }, 2000);

    } else if (type === 'feed-shrimp') {
        setFoodType('shrimp');
        setState(PetState.EATING);
        playSound('eat');
        setFishCount(c => c + 1);
        // 显示能量光环
        setShowEnergyRing(true);
        setTimeout(() => setShowEnergyRing(false), 2000);
        
        // Unlock Bubbles if fed 3 shrimp
        let msg = "( ✧ ᗜ ✧ )🦐 !!!";
        if (fishCount >= 2) {
             msg = "🫧🦐🫧 (吐泡泡)";
             setShowBubbles(true);
             setTimeout(() => setShowBubbles(false), 8000); // Bubbles for 8 seconds
        }

        setChatMessage(msg);
        
        interactionTimerRef.current = setTimeout(async () => {
             const response = await chatWithHeron("我给了你一只鲜虾！");
             setChatMessage(response);
             setState(PetState.HAPPY);
             setTimeout(() => {
                if (stateRef.current === PetState.HAPPY) {
                     setState(PetState.IDLE);
                     stateRef.current = PetState.IDLE;
                     pickNewAction();
                }
             }, 3000);
        }, 2000);

    } else if (type === 'feed-fish') {
        setFoodType('fish');
        // Enhanced Fish Eating Animation
        setState(PetState.EATING);
        playSound('eat');
        setChatMessage("🐟 !!!"); 
        // 显示能量光环
        setShowEnergyRing(true);
        setTimeout(() => setShowEnergyRing(false), 2500);
        
        // First phase: Eating animation (1.5s)
        interactionTimerRef.current = setTimeout(async () => {
            // Second phase: Happy spin after eating
            setState(PetState.SPINNING);
            playSound('spin');
            setChatMessage("(◕ᴗ◕✿) 鱼好好吃~");
            
            setTimeout(async () => {
                const response = await chatWithHeron("鱼");
                setChatMessage(response);
                setState(PetState.HAPPY);
                
                setTimeout(() => {
                    setState(PetState.IDLE);
                    stateRef.current = PetState.IDLE;
                    pickNewAction();
                }, 2000);
            }, 1000); // Spin for 1s
       }, 1500); // Eating for 1.5s
    }
  };

  // Chat message auto-dismiss
  useEffect(() => {
    if (chatMessage) {
        const t = setTimeout(() => {
            setChatMessage(null);
            if (stateRef.current === PetState.TALKING) {
                setState(PetState.IDLE);
                stateRef.current = PetState.IDLE; 
                pickNewAction();
            }
        }, 4000 + (chatMessage.length * 50)); 
        return () => clearTimeout(t);
    }
  }, [chatMessage, pickNewAction]);

  if (isHidden) {
      return (
          <div 
            className="fixed bottom-4 right-4 cursor-pointer p-2 bg-white rounded-full shadow-lg border border-gray-300 hover:scale-110 transition-transform z-50"
            onClick={handleWakeUp}
            title="唤醒夜鹭"
          >
              <span className="text-2xl">🐧</span>
          </div>
      );
  }

  return (
    <>
      {/* 拖拽拖尾特效 */}
      {dragTrail.map((pos, index) => (
        <div
          key={index}
          className="fixed pointer-events-none z-40"
          style={{
            left: pos.x + 75,
            top: pos.y + 70,
            width: 30 - index * 3,
            height: 30 - index * 3,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(147, 197, 253, ${0.5 - index * 0.05}) 0%, transparent 70%)`,
            animation: 'trail-fade 0.5s ease-out forwards',
            animationDelay: `${index * 30}ms`
          }}
        />
      ))}
      
      <div 
        ref={petRef}
        className="fixed z-50 cursor-grab active:cursor-grabbing no-select"
        style={{ 
          left: position.x, 
          top: position.y,
          touchAction: 'none',
          pointerEvents: 'auto'
        }}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
      >
        {/* 点击波纹特效 */}
        {clickRipples.map(ripple => (
          <div
            key={ripple.id}
            className="absolute pointer-events-none"
            style={{
              left: ripple.x - 15,
              top: ripple.y - 15,
              width: 30,
              height: 30,
              borderRadius: '50%',
              border: '2px solid rgba(96, 165, 250, 0.6)',
              animation: 'ripple-expand 0.8s ease-out forwards'
            }}
          />
        ))}
        
        {/* 能量光环特效 */}
        {showEnergyRing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div 
              className="w-40 h-40 rounded-full border-4 border-yellow-300"
              style={{ 
                animation: 'energy-ring 1.5s ease-out infinite',
                boxShadow: '0 0 20px rgba(251, 191, 36, 0.5), inset 0 0 20px rgba(251, 191, 36, 0.3)'
              }}
            />
            <div 
              className="absolute w-32 h-32 rounded-full border-2 border-amber-200"
              style={{ 
                animation: 'energy-ring 1.5s ease-out 0.3s infinite',
                boxShadow: '0 0 15px rgba(251, 191, 36, 0.4)'
              }}
            />
          </div>
        )}

        {/* Chat Bubble */}
        {chatMessage && (
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 bg-white border-2 border-gray-800 rounded-3xl p-4 text-sm font-bold shadow-xl animate-bounce z-20 text-center text-gray-800 pointer-events-none">
                <p>{chatMessage}</p>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b-2 border-r-2 border-gray-800 rotate-45"></div>
            </div>
        )}

        {/* Action Menu (Visible on Right Click) */}
        <div 
            className={`absolute -right-16 top-0 flex flex-col gap-2 transition-all duration-200 origin-top-left ${showMenu ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'}`}
            onMouseDown={(e) => e.stopPropagation()} 
            onClick={(e) => e.stopPropagation()}     
            onDoubleClick={(e) => e.stopPropagation()}
        >
             <button onClick={(e) => { e.stopPropagation(); handleInteraction('toilet'); }} className="bg-white hover:bg-amber-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="上厠所">🚽</button>
             <button onClick={(e) => { e.stopPropagation(); handleInteraction('feed-fries'); }} className="bg-white hover:bg-yellow-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="喂薯条">🍟</button>
             <button onClick={(e) => { e.stopPropagation(); handleInteraction('feed-fish'); }} className="bg-white hover:bg-blue-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="喂鱼">🐟</button>
             <button onClick={(e) => { e.stopPropagation(); handleInteraction('feed-shrimp'); }} className="bg-white hover:bg-red-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="喂虾">🦐</button>
             <button onClick={(e) => { e.stopPropagation(); handleInteraction('sleep'); }} className="bg-white hover:bg-indigo-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="睡觉">🌙</button>
             <button onClick={(e) => { e.stopPropagation(); handleInteraction('dance'); }} className="bg-white hover:bg-pink-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="跳舞">💃</button>
             
             {/* Accessory Button */}
             <div className="relative">
               <button onClick={(e) => { e.stopPropagation(); setShowAccessoryMenu(!showAccessoryMenu); setShowThemeMenu(false); setShowSizeMenu(false); }} className="bg-white hover:bg-pink-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="换装">👒</button>
               {showAccessoryMenu && (
                 <div className="absolute left-12 top-0 bg-white rounded-lg shadow-lg border p-2 min-w-[160px] z-50">
                   <div className="text-xs font-bold text-gray-500 mb-1">帽子</div>
                   <div className="flex gap-1 mb-2">
                     <button onClick={() => setAccessories(a => ({...a, hat: 'none'}))} className={`w-8 h-8 rounded border ${accessories.hat === 'none' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>❌</button>
                     <button onClick={() => setAccessories(a => ({...a, hat: 'santa'}))} className={`w-8 h-8 rounded border ${accessories.hat === 'santa' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>🎅</button>
                     <button onClick={() => setAccessories(a => ({...a, hat: 'party'}))} className={`w-8 h-8 rounded border ${accessories.hat === 'party' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>🎉</button>
                     <button onClick={() => setAccessories(a => ({...a, hat: 'tophat'}))} className={`w-8 h-8 rounded border ${accessories.hat === 'tophat' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>🎩</button>
                     <button onClick={() => setAccessories(a => ({...a, hat: 'crown'}))} className={`w-8 h-8 rounded border ${accessories.hat === 'crown' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>👑</button>
                   </div>
                   <div className="text-xs font-bold text-gray-500 mb-1">围巾</div>
                   <div className="flex gap-1 mb-2">
                     <button onClick={() => setAccessories(a => ({...a, scarf: 'none'}))} className={`w-8 h-8 rounded border ${accessories.scarf === 'none' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>❌</button>
                     <button onClick={() => setAccessories(a => ({...a, scarf: 'red'}))} className={`w-8 h-8 rounded border bg-red-500 ${accessories.scarf === 'red' ? 'border-blue-500 ring-2 ring-blue-300' : 'border-gray-200'}`}></button>
                     <button onClick={() => setAccessories(a => ({...a, scarf: 'green'}))} className={`w-8 h-8 rounded border bg-green-500 ${accessories.scarf === 'green' ? 'border-blue-500 ring-2 ring-blue-300' : 'border-gray-200'}`}></button>
                     <button onClick={() => setAccessories(a => ({...a, scarf: 'rainbow'}))} className={`w-8 h-8 rounded border ${accessories.scarf === 'rainbow' ? 'border-blue-500 ring-2 ring-blue-300' : 'border-gray-200'}`} style={{background: 'linear-gradient(to right, red, orange, yellow, green, blue, purple)'}}>🌈</button>
                   </div>
                   <div className="text-xs font-bold text-gray-500 mb-1">眼镜</div>
                   <div className="flex gap-1 mb-2">
                     <button onClick={() => setAccessories(a => ({...a, glasses: 'none'}))} className={`w-8 h-8 rounded border ${accessories.glasses === 'none' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>❌</button>
                     <button onClick={() => setAccessories(a => ({...a, glasses: 'sunglasses'}))} className={`w-8 h-8 rounded border ${accessories.glasses === 'sunglasses' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>🕶️</button>
                     <button onClick={() => setAccessories(a => ({...a, glasses: 'hearts'}))} className={`w-8 h-8 rounded border ${accessories.glasses === 'hearts' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>💕</button>
                   </div>
                 </div>
               )}
             </div>
             
             {/* Theme Button */}
             <div className="relative">
               <button onClick={(e) => { e.stopPropagation(); setShowThemeMenu(!showThemeMenu); setShowAccessoryMenu(false); setShowSizeMenu(false); }} className="bg-white hover:bg-purple-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="主题">🎨</button>
               {showThemeMenu && (
                 <div className="absolute left-12 top-0 bg-white rounded-lg shadow-lg border p-2 min-w-[120px] z-50">
                   <div className="text-xs font-bold text-gray-500 mb-1">季节主题</div>
                   <div className="flex flex-col gap-1">
                     <button onClick={() => { setTheme('default'); setShowThemeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${theme === 'default' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>默认</button>
                     <button onClick={() => { setTheme('christmas'); setShowThemeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${theme === 'christmas' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>🎄 圣诞节</button>
                     <button onClick={() => { setTheme('newyear'); setShowThemeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${theme === 'newyear' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>🎆 新年</button>
                     <button onClick={() => { setTheme('halloween'); setShowThemeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${theme === 'halloween' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>🎃 万圣节</button>
                     <button onClick={() => { setTheme('spring'); setShowThemeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${theme === 'spring' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>🌸 春天</button>
                   </div>
                 </div>
               )}
             </div>
             
             {/* Size Button */}
             <div className="relative">
               <button onClick={(e) => { e.stopPropagation(); setShowSizeMenu(!showSizeMenu); setShowAccessoryMenu(false); setShowThemeMenu(false); }} className="bg-white hover:bg-green-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="大小">📐</button>
               {showSizeMenu && (
                 <div className="absolute left-12 top-0 bg-white rounded-lg shadow-lg border p-2 min-w-[100px] z-50">
                   <div className="text-xs font-bold text-gray-500 mb-1">大小</div>
                   <div className="flex flex-col gap-1">
                     <button onClick={() => { setPetSize('small'); setShowSizeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${petSize === 'small' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>小</button>
                     <button onClick={() => { setPetSize('medium'); setShowSizeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${petSize === 'medium' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>中</button>
                     <button onClick={() => { setPetSize('large'); setShowSizeMenu(false); }} className={`px-2 py-1 rounded text-left text-sm ${petSize === 'large' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>大</button>
                   </div>
                 </div>
               )}
             </div>
             
             <button onClick={(e) => { e.stopPropagation(); handleInteraction('hide'); }} className="bg-white hover:bg-gray-200 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="隐藏">🙈</button>
             <button onClick={(e) => { e.stopPropagation(); handleExit(); }} className="bg-white hover:bg-red-100 w-10 h-10 rounded-full shadow border border-gray-300 flex items-center justify-center text-xl" title="退出">❌</button>
        </div>

      {/* Container for Waddle/Rotate */}
      <div 
        className="group"
        style={{ transform: `rotate(${waddleOffset}deg)`, transition: 'transform 0.1s linear' }}
      >
          <NightHeron 
            state={state} 
            direction={direction} 
            isBlinking={isBlinking} 
            pupilOffset={pupilOffset}
            foodType={foodType}
            onPartMouseDown={handlePartMouseDown}
            showBattery={lowBattery}
            showBubbles={showBubbles}
            accessories={accessories}
            theme={theme}
            scale={petSize === 'small' ? 0.7 : petSize === 'large' ? 1.3 : 1}
          />
      </div>
      </div>
    </>
  );
};

export default DesktopPet;