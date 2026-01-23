import React from 'react';
import { PetState, Position, ClickPart, Accessories, SeasonTheme } from '../types';

interface NightHeronProps {
  state: PetState;
  direction: 'left' | 'right';
  scale?: number;
  isBlinking?: boolean;
  pupilOffset?: Position;
  foodType?: 'fries' | 'fish' | 'shrimp';
  onPartMouseDown?: (part: ClickPart) => void;
  showBattery?: boolean;
  showBubbles?: boolean;
  accessories?: Accessories;
  theme?: SeasonTheme;
}

const defaultAccessories: Accessories = {
  hat: 'none',
  scarf: 'none',
  glasses: 'none'
};

const NightHeron: React.FC<NightHeronProps> = ({ 
  state, 
  direction, 
  scale = 1, 
  isBlinking = false,
  pupilOffset = { x: 0, y: 0 },
  foodType = 'fries',
  onPartMouseDown,
  showBattery = false,
  showBubbles = false,
  accessories = defaultAccessories,
  theme = 'default'
}) => {
  // Default drawing is facing LEFT.
  const isLeft = direction === 'left';
  const isDragging = state === PetState.DRAGGING;
  const isSurprised = state === PetState.SURPRISED;
  const isEating = state === PetState.EATING;
  const isTalking = state === PetState.TALKING;
  const isYawning = state === PetState.YAWNING;
  const isSneezing = state === PetState.SNEEZING;
  const isAngry = state === PetState.ANGRY;
  const isHappy = state === PetState.HAPPY;
  const isRolling = state === PetState.ROLLING;
  const isShaking = state === PetState.SHAKING;
  const isPecking = state === PetState.PECKING;
  const isHungry = state === PetState.HUNGRY;
  const isSpinning = state === PetState.SPINNING;
  const isDancing = state === PetState.DANCING;
  const isToilet = state === PetState.TOILET;
  
  // Flip logic
  let transform = `scaleX(${isLeft ? 1 : -1}) scale(${scale})`;
  // Special transform for Rolling (Flip upside down)
  if (isRolling) {
      transform = `scaleX(${isLeft ? 1 : -1}) scale(${scale}) rotate(180deg) translate(0, -60px)`;
  }

  // Handle Part Mouse Down
  const handlePartMouseDown = (e: React.MouseEvent, part: ClickPart) => {
      // We do NOT stop propagation here. We want the parent to receive the mousedown 
      // to handle potential dragging, but we notify the parent WHICH part was touched.
      if (onPartMouseDown) onPartMouseDown(part);
  };

  // Body Animations - 优化的动作映射
  const getBodyClass = () => {
    switch (state) {
      case PetState.WALKING: return 'animate-[walk-waddle_0.4s_ease-in-out_infinite]'; 
      case PetState.SURPRISED: return 'animate-[surprised-bounce_0.5s_ease-out]'; 
      case PetState.YAWNING: return 'animate-[stretch_3s_ease-in-out_infinite]'; 
      case PetState.SNEEZING: return 'animate-[sneeze_1.2s_ease-in-out_forwards]';
      case PetState.ANGRY: return 'animate-[shake-hard_0.15s_ease-in-out_infinite]';
      case PetState.HAPPY: return 'animate-[happy-jump_0.5s_ease-in-out_infinite]';
      case PetState.SHAKING: return 'animate-[shake-feather_0.6s_ease-in-out_infinite]';
      case PetState.PECKING: return 'animate-[peck_0.25s_ease-in-out]';
      case PetState.SPINNING: return 'animate-[spin_0.4s_linear_infinite]';
      case PetState.SLEEPING: return 'animate-[sleep-breathing_3s_ease-in-out_infinite]';
      case PetState.HUNGRY: return 'animate-[hungry-pulse_2s_ease-in-out_infinite]';
      case PetState.EATING: 
        return foodType === 'fish' ? 'animate-[eat-fish-head_1.8s_ease-in-out_forwards]' : 'animate-[munch_0.2s_ease-in-out_infinite]';
      case PetState.TALKING: return 'animate-[satisfied-wiggle_0.8s_ease-in-out_infinite]';
      default: return 'animate-[wiggle_5s_ease-in-out_infinite]'; 
    }
  };

  // Eye Rendering - Night Heron red eyes
  const renderEye = () => {
    const eyeCx = 52;
    const eyeCy = 55;

    if (state === PetState.SLEEPING || isYawning || isSneezing) {
        return <path d="M42 55 Q 52 60 62 55" stroke="#1E293B" strokeWidth="3" fill="none" opacity="0.8" strokeLinecap="round"/>;
    }

    if (isHappy || isRolling || isSpinning) {
        return <path d="M42 57 Q 52 47 62 57" stroke="#1E293B" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    }
    
    if (isSurprised || isDragging || isHungry) {
        return (
            <g>
                <circle cx={eyeCx} cy={eyeCy} r="13" fill="#FEFCE8" stroke="#1E293B" strokeWidth="2" />
                <circle cx={eyeCx} cy={eyeCy} r="10" fill={isHungry ? "#F59E0B" : "#DC2626"} />
                <circle cx={eyeCx} cy={eyeCy} r="4" fill="#0F172A" />
                <circle cx={eyeCx - 3} cy={eyeCy - 3} r="2.5" fill="white" />
            </g>
        );
    }

    if (isAngry) {
        return (
             <g>
                <circle cx={eyeCx} cy={eyeCy} r="13" fill="#FEFCE8" stroke="#1E293B" strokeWidth="2"/>
                <circle cx={eyeCx} cy={eyeCy} r="10" fill="#DC2626"/>
                <circle cx={eyeCx + 1} cy={eyeCy + 1} r="4" fill="#0F172A" />
                <line x1="40" y1="45" x2="64" y2="51" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
             </g>
        );
    }

    if (isBlinking) {
        return <line x1="42" y1="55" x2="62" y2="55" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />;
    }
    
    // Normal eye - characteristic red iris of night heron
    const maxOffset = 4;
    const px = Math.max(-maxOffset, Math.min(maxOffset, pupilOffset.x * (isLeft ? 1 : -1))); 
    const py = Math.max(-maxOffset, Math.min(maxOffset, pupilOffset.y));

    return (
      <g>
         {/* Yellowish-white sclera */}
         <circle cx={eyeCx} cy={eyeCy} r="13" fill="#FEFCE8" stroke="#1E293B" strokeWidth="2"/>
         {/* Red iris - signature of night heron */}
         <circle cx={eyeCx} cy={eyeCy} r="10" fill="#DC2626"/>
         {/* Pupil with tracking */}
         <g transform={`translate(${px}, ${py})`}>
            <circle cx={eyeCx} cy={eyeCy} r="4" fill="#0F172A" />
            <circle cx={eyeCx - 2} cy={eyeCy - 2} r="2" fill="white" opacity="0.9" />
         </g>
      </g>
    );
  };

  return (
    <div 
      className="relative w-48 h-48 select-none"
      style={{ transform, transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
    >
      <style>{`
        @keyframes swallow {
          0% { transform: translate(0, 10px) scale(0.8); opacity: 0; }
          20% { transform: translate(0, 0) scale(1); opacity: 1; }
          50% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(-25px, -15px) scale(0.2) rotate(-30deg); opacity: 0; }
        }
        @keyframes munch {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-8deg); }
        }
        @keyframes munch-bottom {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(8deg); }
        }
        /* 优化的呆立待机动画 - 更自然的呆立摇摆+呼吸 */
        @keyframes wiggle {
           0%, 100% { transform: rotate(0deg) scaleY(1); }
           15% { transform: rotate(1.5deg) scaleY(1.01); }
           30% { transform: rotate(0.5deg) scaleY(1.02); }
           50% { transform: rotate(-1deg) scaleY(1.02); }
           70% { transform: rotate(-1.5deg) scaleY(1.01); }
           85% { transform: rotate(-0.5deg) scaleY(1); }
        }
        /* 呼吸动画 - 用于身体微微起伏 */
        @keyframes breathing {
          0%, 100% { transform: scaleY(1) scaleX(1); }
          50% { transform: scaleY(1.02) scaleX(0.99); }
        }
        /* 优化的伸展动画 */
        @keyframes stretch {
            0%, 100% { transform: scale(1) translateY(0) rotate(0deg); }
            25% { transform: scale(1.02, 0.98) translateY(2px) rotate(-2deg); }
            50% { transform: scale(0.98, 1.08) translateY(-8px) rotate(0deg); }
            75% { transform: scale(1.01, 1.02) translateY(-3px) rotate(1deg); }
        }
        @keyframes yawn-upper {
            0%, 100% { transform: rotate(0deg); }
            30% { transform: rotate(-20deg); }
            50% { transform: rotate(-40deg); }
            70% { transform: rotate(-35deg); }
        }
        @keyframes yawn-lower {
            0%, 100% { transform: rotate(0deg); }
            30% { transform: rotate(10deg); }
            50% { transform: rotate(25deg); }
            70% { transform: rotate(20deg); }
        }
        /* 优化的喷嚎动画 - 更夹张的动作 */
        @keyframes sneeze {
            0% { transform: rotate(0deg) translate(0,0) scale(1); }
            20% { transform: rotate(-10deg) translate(3px, 0) scale(1.02); }
            35% { transform: rotate(-20deg) translate(8px, -3px) scale(1.05); }
            45% { transform: rotate(25deg) translate(-15px, 8px) scale(0.95); }
            55% { transform: rotate(20deg) translate(-10px, 5px) scale(0.98); }
            70% { transform: rotate(10deg) translate(-5px, 2px) scale(1); }
            100% { transform: rotate(0deg) translate(0,0) scale(1); }
        }
        /* 优化的生气抱动 */
        @keyframes shake-hard {
            0%, 100% { transform: translate(0, 0) rotate(0deg) scale(1); }
            10% { transform: translate(-3px, -2px) rotate(-2deg) scale(1.02); }
            20% { transform: translate(4px, 0px) rotate(2deg) scale(0.98); }
            30% { transform: translate(-4px, 2px) rotate(-1deg) scale(1.01); }
            40% { transform: translate(3px, -1px) rotate(2deg) scale(0.99); }
            50% { transform: translate(-2px, 2px) rotate(-2deg) scale(1.02); }
            60% { transform: translate(4px, 1px) rotate(1deg) scale(0.98); }
            70% { transform: translate(-3px, -1px) rotate(-1deg) scale(1.01); }
            80% { transform: translate(2px, 2px) rotate(2deg) scale(0.99); }
            90% { transform: translate(-2px, -2px) rotate(-1deg) scale(1); }
        }
        /* 优化的开心跳跃 - 加入挤压拉伸效果 */
        @keyframes happy-jump {
            0%, 100% { transform: translateY(0) scaleX(1) scaleY(1); }
            15% { transform: translateY(2px) scaleX(1.1) scaleY(0.9); }
            30% { transform: translateY(-15px) scaleX(0.9) scaleY(1.15); }
            50% { transform: translateY(-18px) scaleX(0.95) scaleY(1.1); }
            70% { transform: translateY(-10px) scaleX(1) scaleY(1.05); }
            85% { transform: translateY(3px) scaleX(1.08) scaleY(0.92); }
        }
        /* 优化的抖毛动画 */
        @keyframes shake-feather {
            0%, 100% { transform: rotate(0deg) scale(1); }
            10% { transform: rotate(8deg) scale(1.03); }
            20% { transform: rotate(-6deg) scale(0.97); }
            30% { transform: rotate(6deg) scale(1.04); }
            40% { transform: rotate(-8deg) scale(0.96); }
            50% { transform: rotate(5deg) scale(1.05); }
            60% { transform: rotate(-5deg) scale(0.97); }
            70% { transform: rotate(4deg) scale(1.02); }
            80% { transform: rotate(-3deg) scale(0.99); }
            90% { transform: rotate(2deg) scale(1.01); }
        }
        /* 优化的啄键盘动画 */
        @keyframes peck {
            0%, 100% { transform: rotate(0deg) translateX(0) translateY(0); }
            20% { transform: rotate(-10deg) translateX(-5px) translateY(-3px); }
            40% { transform: rotate(-25deg) translateX(-15px) translateY(5px); }
            60% { transform: rotate(-20deg) translateX(-10px) translateY(2px); }
            80% { transform: rotate(-5deg) translateX(-3px) translateY(-1px); }
        }
        @keyframes fade-out-drop {
            0% { opacity: 0; transform: translate(0,0) scale(0.5); }
            50% { opacity: 1; transform: translate(-10px, 10px) scale(1); }
            100% { opacity: 0; transform: translate(-20px, 20px) scale(0.8); }
        }
        @keyframes pop-symbol {
            0% { opacity: 0; transform: scale(0) rotate(-10deg); }
            50% { opacity: 1; transform: scale(1.3) rotate(5deg); }
            75% { transform: scale(0.9) rotate(-3deg); }
            100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes float-up {
            0% { opacity: 1; transform: translateY(0) scale(1); }
            100% { opacity: 0; transform: translateY(-30px) scale(0.8); }
        }
        @keyframes bubble-float {
            0% { transform: translate(0, 0) scale(0.5); opacity: 0; }
            20% { opacity: 1; }
            100% { transform: translate(20px, -40px) scale(1.2); opacity: 0; }
        }
        /* 优化的转圈动画 - 加入缩放 */
        @keyframes spin {
            0% { transform: rotate(0deg) scale(1); }
            25% { transform: rotate(90deg) scale(1.05); }
            50% { transform: rotate(180deg) scale(1); }
            75% { transform: rotate(270deg) scale(1.05); }
            100% { transform: rotate(360deg) scale(1); }
        }
        /* 优化的跳舞动画 - 更欢快 */
        @keyframes dance-bounce {
            0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
            12% { transform: translateY(-8px) rotate(-8deg) scaleX(0.95) scaleY(1.05); }
            25% { transform: translateY(-20px) rotate(-15deg) scaleX(0.92) scaleY(1.1); }
            37% { transform: translateY(-12px) rotate(-5deg) scale(1); }
            50% { transform: translateY(0) rotate(0deg) scaleX(1.05) scaleY(0.95); }
            62% { transform: translateY(-8px) rotate(8deg) scaleX(0.95) scaleY(1.05); }
            75% { transform: translateY(-20px) rotate(15deg) scaleX(0.92) scaleY(1.1); }
            87% { transform: translateY(-12px) rotate(5deg) scale(1); }
        }
        /* 翅膀扇动动画 */
        @keyframes dance-wing {
            0%, 100% { transform: rotate(0deg) scaleX(1); }
            25% { transform: rotate(-35deg) scaleX(0.9); }
            50% { transform: rotate(5deg) scaleX(1.05); }
            75% { transform: rotate(35deg) scaleX(0.9); }
        }
        /* 腿部跳动 */
        @keyframes dance-leg {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            25% { transform: translateY(-8px) rotate(-5deg); }
            50% { transform: translateY(0) rotate(0deg); }
            75% { transform: translateY(-8px) rotate(5deg); }
        }
        /* 上厕所动画 */
        @keyframes toilet-squat {
            0%, 100% { transform: translateY(0) scaleY(1) scaleX(1); }
            30% { transform: translateY(5px) scaleY(0.95) scaleX(1.03); }
            50% { transform: translateY(10px) scaleY(0.88) scaleX(1.06); }
            70% { transform: translateY(6px) scaleY(0.92) scaleX(1.04); }
        }
        @keyframes toilet-strain {
            0%, 100% { transform: scale(1); }
            25% { transform: scale(1.03); }
            50% { transform: scale(1.06); }
            75% { transform: scale(1.02); }
        }
        /* 优化的吃鱼头部动画 */
        @keyframes eat-fish-head {
            0% { transform: rotate(0deg) translateY(0) scale(1); }
            10% { transform: rotate(-15deg) translateY(3px) scale(1.02); }
            20% { transform: rotate(-30deg) translateY(8px) scale(1); }
            35% { transform: rotate(-25deg) translateY(5px) scale(0.98); }
            50% { transform: rotate(25deg) translateY(-12px) scale(1.05); }
            60% { transform: rotate(35deg) translateY(-15px) scale(1.02); }
            75% { transform: rotate(40deg) translateY(-10px) scale(0.98); }
            85% { transform: rotate(20deg) translateY(-5px) scale(1); }
            100% { transform: rotate(0deg) translateY(0) scale(1); }
        }
        @keyframes fish-catch {
            0% { transform: translate(0, 30px) rotate(0deg) scale(0.8); opacity: 0; }
            15% { transform: translate(0, 0) rotate(-10deg) scale(1); opacity: 1; }
            30% { transform: translate(-5px, -5px) rotate(-20deg) scale(1.1); opacity: 1; }
            50% { transform: translate(-10px, -30px) rotate(60deg) scale(0.9); opacity: 1; }
            65% { transform: translate(-18px, -25px) rotate(120deg) scale(0.6); opacity: 1; }
            80% { transform: translate(-25px, -18px) rotate(180deg) scale(0.3); opacity: 0.7; }
            100% { transform: translate(-30px, -12px) rotate(240deg) scale(0); opacity: 0; }
        }
        @keyframes gulp-throat {
            0%, 30% { transform: scaleY(1) scaleX(1); }
            50% { transform: scaleY(1.2) scaleX(0.95); }
            70% { transform: scaleY(1.15) scaleX(0.97); }
            100% { transform: scaleY(1) scaleX(1); }
        }
        @keyframes satisfied-wiggle {
            0%, 100% { transform: rotate(0deg) translateX(0); }
            20% { transform: rotate(4deg) translateX(2px); }
            40% { transform: rotate(-3deg) translateX(-2px); }
            60% { transform: rotate(3deg) translateX(1px); }
            80% { transform: rotate(-2deg) translateX(-1px); }
        }
        @keyframes water-splash {
            0% { transform: scale(0) translateY(0); opacity: 1; }
            50% { transform: scale(1.8) translateY(-10px); opacity: 0.7; }
            100% { transform: scale(2.5) translateY(-20px); opacity: 0; }
        }
        /* 惊讶弹跳 */
        @keyframes surprised-bounce {
            0% { transform: translateY(0) scale(1); }
            20% { transform: translateY(-25px) scaleX(0.85) scaleY(1.2); }
            40% { transform: translateY(-20px) scaleX(0.9) scaleY(1.15); }
            60% { transform: translateY(-5px) scaleX(1.1) scaleY(0.9); }
            80% { transform: translateY(-10px) scaleX(0.95) scaleY(1.05); }
            100% { transform: translateY(0) scale(1); }
        }
        /* 行走摇摆 */
        @keyframes walk-waddle {
            0%, 100% { transform: rotate(-3deg) translateY(0); }
            50% { transform: rotate(3deg) translateY(-3px); }
        }
        /* 饥饿幽怨动画 */
        @keyframes hungry-pulse {
            0%, 100% { transform: scale(1); filter: brightness(1); }
            50% { transform: scale(1.03); filter: brightness(0.95); }
        }
        /* 睡觉呼吸 */
        @keyframes sleep-breathing {
            0%, 100% { transform: scaleY(1) scaleX(1); }
            50% { transform: scaleY(1.03) scaleX(0.98); }
        }
        /* 羽毛摇曳 */
        @keyframes feather-wave {
            0%, 100% { transform: rotate(0deg) translateX(0); }
            25% { transform: rotate(3deg) translateX(2px); }
            75% { transform: rotate(-3deg) translateX(-2px); }
        }
        /* === 新增特效动画 === */
        /* 粒子飘散 */
        @keyframes particle-float {
            0% { transform: translate(0, 0) scale(1); opacity: 1; }
            100% { transform: translate(var(--tx, 20px), var(--ty, -30px)) scale(0); opacity: 0; }
        }
        /* 爱心飘出 */
        @keyframes heart-float {
            0% { transform: translate(0, 0) scale(0) rotate(-15deg); opacity: 0; }
            20% { transform: translate(5px, -10px) scale(1.2) rotate(0deg); opacity: 1; }
            100% { transform: translate(25px, -50px) scale(0.5) rotate(15deg); opacity: 0; }
        }
        /* 星星闪烁 */
        @keyframes star-sparkle {
            0% { transform: scale(0) rotate(0deg); opacity: 0; }
            50% { transform: scale(1.2) rotate(180deg); opacity: 1; }
            100% { transform: scale(0) rotate(360deg); opacity: 0; }
        }
        /* 生气冒烟 */
        @keyframes angry-smoke {
            0% { transform: translateY(0) scale(0.5); opacity: 0.8; }
            100% { transform: translateY(-25px) scale(1.5); opacity: 0; }
        }
        /* 拖拽拖尾 */
        @keyframes trail-fade {
            0% { opacity: 0.6; transform: scale(1); }
            100% { opacity: 0; transform: scale(0.3); }
        }
        /* 点击波纹 */
        @keyframes ripple-expand {
            0% { transform: scale(0); opacity: 0.8; }
            100% { transform: scale(3); opacity: 0; }
        }
        /* 光晕脉冲 */
        @keyframes glow-pulse {
            0%, 100% { filter: drop-shadow(0 0 3px rgba(251, 191, 36, 0.3)); }
            50% { filter: drop-shadow(0 0 12px rgba(251, 191, 36, 0.6)); }
        }
        /* 羽毛飘动 - 头顶羽毛 */
        @keyframes plume-wave {
            0%, 100% { transform: rotate(0deg) translateY(0); }
            25% { transform: rotate(5deg) translateY(-2px); }
            50% { transform: rotate(0deg) translateY(-1px); }
            75% { transform: rotate(-5deg) translateY(-2px); }
        }
        /* 脖子伸缩 */
        @keyframes neck-stretch {
            0%, 100% { transform: scaleY(1) translateY(0); }
            50% { transform: scaleY(1.15) translateY(-5px); }
        }
        /* 尾羽摇摆 */
        @keyframes tail-wag {
            0%, 100% { transform: rotate(0deg) skewX(0deg); }
            30% { transform: rotate(8deg) skewX(3deg); }
            70% { transform: rotate(-8deg) skewX(-3deg); }
        }
        /* 睡觉气泡 */
        @keyframes sleep-bubble {
            0% { transform: translate(0, 0) scale(0.3); opacity: 0; }
            20% { opacity: 1; }
            80% { opacity: 0.8; }
            100% { transform: translate(15px, -40px) scale(1); opacity: 0; }
        }
        /* 动态阴影 - 仅透明度变化，避免穿模 */
        @keyframes shadow-breathe {
            0%, 100% { opacity: 0.15; }
            50% { opacity: 0.1; }
        }
        /* 能量光环 */
        @keyframes energy-ring {
            0% { transform: scale(0.8); opacity: 0; }
            50% { transform: scale(1.2); opacity: 0.6; }
            100% { transform: scale(1.5); opacity: 0; }
        }
        /* 脚印淡出 */
        @keyframes footprint-fade {
            0% { opacity: 0.4; }
            100% { opacity: 0; }
        }
        /* 灰尘飘起 */
        @keyframes dust-rise {
            0% { transform: translate(0, 0) scale(1); opacity: 0.5; }
            100% { transform: translate(var(--dx, 10px), -15px) scale(0.3); opacity: 0; }
        }
        /* 情绪粒子爆发 */
        @keyframes emotion-burst {
            0% { transform: translate(0, 0) scale(0); opacity: 1; }
            50% { transform: translate(var(--ex, 15px), var(--ey, -20px)) scale(1.2); opacity: 1; }
            100% { transform: translate(calc(var(--ex, 15px) * 1.5), calc(var(--ey, -20px) * 1.5)) scale(0.5); opacity: 0; }
        }
        /* 波纹扩散 */
        @keyframes water-ripple {
            0% { transform: scale(0.5); opacity: 0.5; }
            100% { transform: scale(2); opacity: 0; }
        }
        /* 双眼不同步眩眼 */
        @keyframes blink-left {
            0%, 45%, 55%, 100% { transform: scaleY(1); }
            50% { transform: scaleY(0.1); }
        }
        @keyframes blink-right {
            0%, 48%, 58%, 100% { transform: scaleY(1); }
            53% { transform: scaleY(0.1); }
        }
      `}</style>

      <svg viewBox="0 0 150 150" className={`w-full h-full drop-shadow-2xl ${getBodyClass()}`}>
        
        {/* Toilet (shown when on toilet) */}
        {isToilet && (
          <g transform="translate(45, 115)">
            {/* Toilet base */}
            <ellipse cx="30" cy="35" rx="32" ry="8" fill="#E5E7EB" />
            {/* Toilet bowl */}
            <path d="M 5 35 Q 5 10 30 10 Q 55 10 55 35" fill="#F3F4F6" stroke="#D1D5DB" strokeWidth="2" />
            {/* Toilet seat */}
            <ellipse cx="30" cy="12" rx="22" ry="6" fill="#E5E7EB" stroke="#D1D5DB" strokeWidth="1" />
            {/* Toilet hole */}
            <ellipse cx="30" cy="12" rx="16" ry="4" fill="#1F2937" />
            {/* Flush handle */}
            <rect x="52" y="15" width="8" height="3" rx="1" fill="#9CA3AF" />
            {/* Water drops effect */}
            <g style={{ animation: 'toilet-strain 0.5s ease-in-out infinite' }}>
              <text x="5" y="0" fontSize="8">💦</text>
              <text x="45" y="5" fontSize="6">💦</text>
            </g>
          </g>
        )}

        {/* Shadow - 动态阴影 */}
        {!isDragging && !isSurprised && !isRolling && !isSpinning && (
           <g>
             <ellipse cx="75" cy="140" rx="28" ry="5" fill="black" opacity="0.15" 
               style={{ animation: state === PetState.SLEEPING ? 'shadow-breathe 3s ease-in-out infinite' : 'shadow-breathe 5s ease-in-out infinite' }} />
             {/* 波纹效果 */}
             <ellipse cx="75" cy="142" rx="35" ry="3" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="1"
               style={{ animation: 'water-ripple 4s ease-out infinite' }} />
             <ellipse cx="75" cy="142" rx="35" ry="3" fill="none" stroke="rgba(0,0,0,0.03)" strokeWidth="1"
               style={{ animation: 'water-ripple 4s ease-out 2s infinite' }} />
           </g>
        )}
        
        {/* 行走时的灰尘/脚印效果 */}
        {state === PetState.WALKING && (
          <g>
            <circle cx="60" cy="142" r="3" fill="#D1D5DB" style={{ animation: 'dust-rise 0.8s ease-out infinite', '--dx': '-8px' } as any} />
            <circle cx="90" cy="142" r="2.5" fill="#E5E7EB" style={{ animation: 'dust-rise 0.8s ease-out 0.2s infinite', '--dx': '8px' } as any} />
            <circle cx="75" cy="143" r="2" fill="#D1D5DB" style={{ animation: 'dust-rise 0.6s ease-out 0.4s infinite', '--dx': '0px' } as any} />
          </g>
        )}

        {/* --- LEGS (Yellow like real night heron) --- */}
        <g transform={isDragging ? "translate(0, 15) rotate(15, 75, 100)" : ""}
           style={isDancing ? { animation: 'dance-leg 0.3s ease-in-out infinite' } : {}}>
             <path d="M65 120 L 65 135 L 58 140" stroke="#EAB308" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" 
               style={isDancing ? { animation: 'dance-leg 0.3s ease-in-out infinite', animationDelay: '0.15s' } : {}} />
             <path d="M85 120 L 85 135 L 78 140" stroke="#EAB308" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>

        {/* --- BODY GROUP --- */}
        <g transform={isSurprised ? "translate(0, -12)" : "translate(0, 0)"}
           style={isDancing ? { animation: 'dance-bounce 0.5s ease-in-out infinite', transformOrigin: '75px 120px' } : 
                  isToilet ? { animation: 'toilet-squat 1s ease-in-out infinite', transformOrigin: '75px 140px' } : {}}>
            
            {/* Body base - blue-gray like real night heron */}
            <ellipse cx="75" cy="95" rx="42" ry="35" fill="#64748B" />
            
            {/* Back/Wing - darker blue-gray */}
            <path 
                d="M 58 55 Q 120 55 120 95 Q 120 135 58 125 Q 78 95 58 55" 
                fill="#475569" 
                stroke="#334155" 
                strokeWidth="1"
                className="cursor-pointer"
                onMouseDown={(e) => handlePartMouseDown(e, 'wing')}
            />
            
            {/* Wing feather details */}
            <path d="M 85 70 Q 95 85 88 105" stroke="#334155" strokeWidth="1.5" fill="none" opacity="0.5" pointerEvents="none" />
            <path d="M 95 75 Q 102 90 95 110" stroke="#334155" strokeWidth="1.5" fill="none" opacity="0.4" pointerEvents="none" />
            
            {/* White belly/chest - characteristic of night heron */}
            <path 
                d="M 60 58 Q 28 68 28 95 Q 28 128 68 125 Q 58 98 60 58" 
                fill="#F8FAFC" 
                stroke="#E2E8F0"
                strokeWidth="1"
                className="cursor-pointer"
                onMouseDown={(e) => handlePartMouseDown(e, 'belly')}
            />

            {/* --- HEAD --- */}
            <g style={isSurprised ? { animation: 'neck-stretch 0.5s ease-out' } : {}}>
                {/* White ornamental plumes (2-3 long feathers) - 优化的飘动羽毛 */}
                <path d="M 80 38 Q 120 25 140 45" stroke="#F8FAFC" strokeWidth="3" fill="none" strokeLinecap="round" 
                  style={{ animation: 'plume-wave 3s ease-in-out infinite', transformOrigin: '80px 38px' }} pointerEvents="none" />
                <path d="M 82 40 Q 115 35 130 55" stroke="#F8FAFC" strokeWidth="2.5" fill="none" strokeLinecap="round" 
                  style={{ animation: 'plume-wave 4s ease-in-out 0.5s infinite', transformOrigin: '82px 40px' }} pointerEvents="none" />
                <path d="M 78 42 Q 105 45 115 65" stroke="#F1F5F9" strokeWidth="2" fill="none" strokeLinecap="round" 
                  style={{ animation: 'plume-wave 3.5s ease-in-out 1s infinite', transformOrigin: '78px 42px' }} pointerEvents="none" />

                {/* Black crown/cap - characteristic glossy black */}
                <path d="M 35 58 Q 35 22 70 22 Q 105 22 100 62 L 35 58 Z" fill="#1E293B" pointerEvents="none" />
                <path d="M 70 22 L 100 62 L 58 62 Z" fill="#0F172A" pointerEvents="none" />
                
                {/* Slight sheen on black cap */}
                <ellipse cx="65" cy="35" rx="12" ry="5" fill="#334155" opacity="0.3" pointerEvents="none" />

                {/* Black pointed beak */}
                {isEating || isTalking || isYawning || isPecking ? (
                   <g pointerEvents="none">
                     <path d="M 38 50 L 5 55 L 38 58 Z" fill="#0F172A" 
                        style={{ 
                            transformOrigin: '38px 54px', 
                            animation: isYawning ? 'yawn-upper 2.5s ease-in-out infinite' : 'munch 0.2s infinite' 
                        }} 
                     />
                     <path d="M 38 58 L 5 60 L 38 62 Z" fill="#1E293B" 
                        style={{ 
                            transformOrigin: '38px 58px', 
                            animation: isYawning ? 'yawn-lower 2.5s ease-in-out infinite' : 'munch-bottom 0.2s infinite' 
                        }} 
                     />
                   </g>
                ) : (
                   <g pointerEvents="none">
                     <path d="M 38 50 L 5 57 L 38 62 Z" fill="#0F172A" />
                     <path d="M 38 57 L 10 57 L 38 62 Z" fill="#1E293B" />
                   </g>
                )}

                {/* Red eye - characteristic of night heron */}
                {renderEye()}

                {/* Blush */}
                {(isTalking || isHappy || isSpinning || (isEating && foodType === 'fish')) && (
                    <ellipse cx="42" cy="70" rx="8" ry="4" fill="#FDA4AF" opacity="0.5" pointerEvents="none" />
                )}
            </g>

            {/* --- CLICK ZONES --- */}
            <circle cx="62" cy="45" r="35" fill="transparent" onMouseDown={(e) => handlePartMouseDown(e, 'head')} className="cursor-pointer" />
            <circle cx="92" cy="90" r="28" fill="transparent" onMouseDown={(e) => handlePartMouseDown(e, 'wing')} className="cursor-pointer" />
            <circle cx="48" cy="90" r="25" fill="transparent" onMouseDown={(e) => handlePartMouseDown(e, 'belly')} className="cursor-pointer" />

        </g>

        {/* --- EFFECTS --- */}
        {state === PetState.THINKING && (
             <text x="110" y="40" fontSize="40" fill="#111827" className="animate-bounce font-bold">?</text>
        )}
        
        {/* Angry Symbol + 冒烟特效 */}
        {isAngry && (
           <g>
             <g style={{ animation: 'pop-symbol 0.2s ease-out forwards' }}>
                 <path d="M 120 30 L 140 30 M 130 20 L 130 40 M 122 22 L 138 38 M 138 22 L 122 38" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
             </g>
             {/* 生气冒烟 */}
             <g transform="translate(90, 15)">
               <circle cx="0" cy="0" r="4" fill="#6B7280" style={{ animation: 'angry-smoke 1s ease-out infinite' }} />
               <circle cx="8" cy="5" r="3" fill="#9CA3AF" style={{ animation: 'angry-smoke 1.2s ease-out 0.3s infinite' }} />
               <circle cx="-5" cy="3" r="3.5" fill="#6B7280" style={{ animation: 'angry-smoke 1s ease-out 0.6s infinite' }} />
             </g>
           </g>
        )}

        {/* Happy Hearts + 爱心粒子特效 */}
        {isHappy && (
            <g>
              {/* 主爱心 */}
              <g style={{ animation: 'pop-symbol 0.5s ease-out infinite alternate' }}>
                  <path d="M 120 40 Q 125 35 130 40 Q 135 35 140 40 Q 140 50 130 60 Q 120 50 120 40" fill="#F472B6" stroke="none" />
              </g>
              {/* 飘散的小爱心 */}
              <g transform="translate(100, 50)">
                <path d="M 0 0 Q 2 -2 4 0 Q 6 -2 8 0 Q 8 4 4 8 Q 0 4 0 0" fill="#FDA4AF" style={{ animation: 'heart-float 2s ease-out infinite' }} />
              </g>
              <g transform="translate(130, 60)">
                <path d="M 0 0 Q 1.5 -1.5 3 0 Q 4.5 -1.5 6 0 Q 6 3 3 6 Q 0 3 0 0" fill="#FECDD3" style={{ animation: 'heart-float 2.5s ease-out 0.5s infinite' }} />
              </g>
              <g transform="translate(110, 30)">
                <path d="M 0 0 Q 1 -1 2 0 Q 3 -1 4 0 Q 4 2 2 4 Q 0 2 0 0" fill="#FCA5A5" style={{ animation: 'heart-float 3s ease-out 1s infinite' }} />
              </g>
              {/* 星星闪烁 */}
              <polygon points="140,35 141,38 144,38 142,40 143,43 140,41 137,43 138,40 136,38 139,38" fill="#FDE047" style={{ animation: 'star-sparkle 1.5s ease-in-out infinite' }} />
              <polygon points="105,45 106,47 108,47 107,48 107.5,50 105,49 102.5,50 103,48 102,47 104,47" fill="#FEF08A" style={{ animation: 'star-sparkle 2s ease-in-out 0.7s infinite' }} />
            </g>
        )}
        
        {/* Sleeping Zzz + 气泡特效 */}
        {state === PetState.SLEEPING && (
           <g>
             {/* 飘动的 Zzz */}
             <g className="animate-[float-up_2s_ease-in-out_infinite]">
                 <text x="120" y="40" fontSize="24" fill="#111827" fontWeight="bold">Z</text>
                 <text x="135" y="30" fontSize="18" fill="#111827" fontWeight="bold">z</text>
             </g>
             {/* 气泡特效 */}
             <g transform="translate(100, 55)">
               <circle cx="0" cy="0" r="5" fill="none" stroke="#93C5FD" strokeWidth="1.5" style={{ animation: 'sleep-bubble 3s ease-out infinite' }} />
               <circle cx="10" cy="5" r="3" fill="none" stroke="#BFDBFE" strokeWidth="1" style={{ animation: 'sleep-bubble 3.5s ease-out 1s infinite' }} />
               <circle cx="5" cy="-5" r="4" fill="none" stroke="#93C5FD" strokeWidth="1" style={{ animation: 'sleep-bubble 4s ease-out 2s infinite' }} />
             </g>
             {/* 小星星闪烁 */}
             <polygon points="130,55 131,57 133,57 131.5,58.5 132,61 130,59.5 128,61 128.5,58.5 127,57 129,57" fill="#FDE68A" opacity="0.6" style={{ animation: 'star-sparkle 3s ease-in-out infinite' }} />
           </g>
        )}

        {/* Low Battery Icon */}
        {showBattery && (
             <g transform="translate(100, 110)">
                 <rect x="0" y="0" width="30" height="15" rx="2" fill="white" stroke="#EF4444" strokeWidth="2" />
                 <rect x="30" y="4" width="3" height="7" fill="#EF4444" />
                 <rect x="2" y="2" width="6" height="11" fill="#EF4444" className="animate-pulse" />
             </g>
        )}

        {/* Fish Bubbles (Unlocked after 3 fish) */}
        {showBubbles && (
            <g transform="translate(10, 50)">
                 <g style={{ animation: 'bubble-float 2s ease-out infinite' }}>
                    {/* Small fish shape bubble */}
                    <path d="M 0 0 Q 5 -3 10 0 Q 5 3 0 0 M 10 0 L 13 2 M 10 0 L 13 -2" fill="none" stroke="#60A5FA" strokeWidth="1.5" />
                 </g>
                 <g style={{ animation: 'bubble-float 2.5s ease-out 1s infinite' }} transform="translate(10, 10)">
                    <circle cx="0" cy="0" r="3" stroke="#60A5FA" fill="none" />
                 </g>
            </g>
        )}

        {/* Sneeze Droplet */}
        {isSneezing && (
            <g style={{ animation: 'fade-out-drop 1.5s ease-out 0.6s forwards' }}>
                <path d="M 10 70 Q 15 65 20 70 Q 22 75 20 80 Q 15 85 10 80 Q 8 75 10 70" fill="#60A5FA" opacity="0" />
            </g>
        )}

        {/* Eating Particles */}
        {isEating && (
           <g>
             {foodType === 'fish' ? (
                // Enhanced Fish Eating Animation
                <g>
                    {/* 水花效果 */}
                    <g transform="translate(5, 65)">
                        <circle cx="0" cy="0" r="3" fill="#93C5FD" style={{ animation: 'water-splash 0.5s ease-out forwards' }} />
                        <circle cx="8" cy="5" r="2" fill="#BFDBFE" style={{ animation: 'water-splash 0.6s ease-out 0.1s forwards' }} />
                        <circle cx="-5" cy="8" r="2.5" fill="#93C5FD" style={{ animation: 'water-splash 0.5s ease-out 0.2s forwards' }} />
                    </g>
                    {/* 鱼本体 - 更大更生动 */}
                    <g style={{ animation: 'fish-catch 1.5s ease-in-out forwards' }}>
                        {/* 鱼身体 */}
                        <ellipse cx="20" cy="75" rx="15" ry="8" fill="#3B82F6" />
                        {/* 鱼尾巴 */}
                        <path d="M 5 75 L -5 65 L -5 85 Z" fill="#2563EB" />
                        {/* 鱼鳍 */}
                        <path d="M 18 67 Q 20 62 25 67" fill="#60A5FA" />
                        <path d="M 18 83 Q 20 88 25 83" fill="#60A5FA" />
                        {/* 鱼鳞纹理 */}
                        <path d="M 12 72 Q 15 75 12 78" stroke="#93C5FD" strokeWidth="1" fill="none" />
                        <path d="M 18 71 Q 21 75 18 79" stroke="#93C5FD" strokeWidth="1" fill="none" />
                        <path d="M 24 72 Q 27 75 24 78" stroke="#93C5FD" strokeWidth="1" fill="none" />
                        {/* 鱼眼睛 */}
                        <circle cx="30" cy="74" r="3" fill="white" />
                        <circle cx="31" cy="74" r="1.5" fill="#1E293B" />
                        <circle cx="31.5" cy="73.5" r="0.5" fill="white" />
                    </g>
                    {/* 小水滴飞溅 */}
                    <g>
                        <circle cx="-5" cy="60" r="1.5" fill="#60A5FA" style={{ animation: 'float-up 1s ease-out forwards' }} />
                        <circle cx="0" cy="55" r="1" fill="#93C5FD" style={{ animation: 'float-up 1.2s ease-out 0.2s forwards' }} />
                        <circle cx="5" cy="58" r="1.2" fill="#60A5FA" style={{ animation: 'float-up 1s ease-out 0.1s forwards' }} />
                    </g>
                </g>
             ) : foodType === 'shrimp' ? (
                // Shrimp Particle
                <g style={{ animation: 'swallow 0.8s ease-in-out forwards' }}>
                     <path d="M 15 75 Q 25 65 30 75 Q 25 85 15 75" fill="none" stroke="#F87171" strokeWidth="4" strokeLinecap="round" />
                     <circle cx="15" cy="75" r="2" fill="#F87171" />
                     <path d="M 30 75 L 35 80 M 30 75 L 35 70" stroke="#F87171" strokeWidth="2" />
                </g>
             ) : (
                // Fries Particle
                <g>
                    <circle cx="20" cy="65" r="4" fill="#F59E0B" className="animate-ping" />
                    <path d="M 15 75 L 25 55" stroke="#F59E0B" strokeWidth="3" className="animate-pulse" />
                    <circle cx="10" cy="50" r="2" fill="#FCD34D" />
                </g>
             )}
           </g>
        )}

        {/* === ACCESSORIES === */}
        
        {/* Hat Accessories */}
        {accessories.hat === 'santa' && (
          <g transform="translate(45, 0)">
            {/* Santa Hat */}
            <path d="M 10 25 Q 25 5 50 15 L 55 10 Q 60 8 58 15 L 50 20 Q 30 30 10 25" fill="#DC2626" />
            <ellipse cx="30" cy="28" rx="25" ry="5" fill="white" />
            <circle cx="58" cy="12" r="6" fill="white" />
          </g>
        )}
        {accessories.hat === 'party' && (
          <g transform="translate(50, 5)">
            {/* Party Hat */}
            <path d="M 20 30 L 30 0 L 40 30 Z" fill="#8B5CF6" />
            <path d="M 20 30 L 25 15 L 30 30" fill="#F59E0B" />
            <path d="M 30 30 L 35 15 L 40 30" fill="#10B981" />
            <circle cx="30" cy="0" r="5" fill="#FBBF24" />
          </g>
        )}
        {accessories.hat === 'tophat' && (
          <g transform="translate(40, -5)">
            {/* Top Hat */}
            <rect x="15" y="15" width="40" height="25" fill="#1F2937" rx="2" />
            <ellipse cx="35" cy="40" rx="28" ry="6" fill="#1F2937" />
            <rect x="20" y="32" width="30" height="4" fill="#EAB308" />
          </g>
        )}
        {accessories.hat === 'crown' && (
          <g transform="translate(42, 0)">
            {/* Crown */}
            <path d="M 10 30 L 15 10 L 25 20 L 35 5 L 45 20 L 55 10 L 60 30 Z" fill="#EAB308" />
            <circle cx="15" cy="12" r="3" fill="#EF4444" />
            <circle cx="35" cy="7" r="3" fill="#3B82F6" />
            <circle cx="55" cy="12" r="3" fill="#10B981" />
          </g>
        )}

        {/* Scarf Accessories */}
        {accessories.scarf !== 'none' && (
          <g transform="translate(30, 65)">
            {/* Scarf wrapped around neck */}
            <path d="M 5 0 Q 45 -5 85 0 Q 90 8 85 16 Q 45 20 5 16 Q 0 8 5 0" 
              fill={accessories.scarf === 'red' ? '#DC2626' : accessories.scarf === 'green' ? '#10B981' : 'url(#rainbow)'} />
            {/* Scarf hanging end */}
            <path d="M 75 14 Q 80 28 75 45 Q 70 52 65 45 Q 60 28 65 14" 
              fill={accessories.scarf === 'red' ? '#DC2626' : accessories.scarf === 'green' ? '#10B981' : 'url(#rainbow)'} />
            {/* Scarf end fringe */}
            <path d="M 65 45 L 63 52 M 68 45 L 68 52 M 72 45 L 74 52" 
              stroke={accessories.scarf === 'red' ? '#B91C1C' : accessories.scarf === 'green' ? '#059669' : '#8B5CF6'} 
              strokeWidth="2" fill="none" />
            {accessories.scarf === 'rainbow' && (
              <defs>
                <linearGradient id="rainbow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#EF4444" />
                  <stop offset="25%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#10B981" />
                  <stop offset="75%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
            )}
          </g>
        )}

        {/* Glasses Accessories */}
        {accessories.glasses === 'sunglasses' && (
          <g transform="translate(30, 48)">
            <ellipse cx="22" cy="8" rx="15" ry="10" fill="#1F2937" />
            <path d="M 37 8 L 50 5" stroke="#1F2937" strokeWidth="3" />
          </g>
        )}
        {accessories.glasses === 'hearts' && (
          <g transform="translate(30, 45)">
            <path d="M 15 10 Q 10 0 20 0 Q 25 0 25 8 Q 25 0 30 0 Q 40 0 35 10 Q 30 20 25 25 Q 20 20 15 10" fill="#EC4899" />
          </g>
        )}


        {/* === THEME EFFECTS === */}
        
        {/* SVG Filters for special effects */}
        <defs>
          {/* Glow effect filter */}
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          {/* Strong glow */}
          <filter id="glow-strong" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          {/* Sparkle gradient */}
          <radialGradient id="sparkle-gradient">
            <stop offset="0%" stopColor="white" stopOpacity="1"/>
            <stop offset="50%" stopColor="#FEF08A" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0"/>
          </radialGradient>
          {/* Fire gradient */}
          <radialGradient id="fire-gradient">
            <stop offset="0%" stopColor="#FEF08A"/>
            <stop offset="50%" stopColor="#F59E0B"/>
            <stop offset="100%" stopColor="#EF4444"/>
          </radialGradient>
          {/* Ice gradient */}
          <linearGradient id="ice-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE"/>
            <stop offset="100%" stopColor="#7DD3FC"/>
          </linearGradient>
          {/* Magic gradient */}
          <linearGradient id="magic-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EC4899"/>
            <stop offset="50%" stopColor="#8B5CF6"/>
            <stop offset="100%" stopColor="#3B82F6"/>
          </linearGradient>
        </defs>
        
        {/* Christmas Theme - Enhanced with Particles & Glow */}
        {theme === 'christmas' && (
          <g>
            <style>{`
              @keyframes snowfall-particle {
                0% { transform: translateY(-30px) translateX(0) rotate(0deg); opacity: 0; }
                10% { opacity: 1; }
                90% { opacity: 0.8; }
                100% { transform: translateY(180px) translateX(20px) rotate(720deg); opacity: 0; }
              }
              @keyframes sparkle-pulse {
                0%, 100% { transform: scale(0.5); opacity: 0.3; }
                50% { transform: scale(1.5); opacity: 1; }
              }
              @keyframes star-twinkle {
                0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.6; }
                50% { transform: scale(1.4) rotate(180deg); opacity: 1; }
              }
              @keyframes aurora {
                0%, 100% { opacity: 0.3; transform: translateX(0); }
                50% { opacity: 0.6; transform: translateX(10px); }
              }
            `}</style>
            
            {/* Aurora/Northern lights effect */}
            <ellipse cx="75" cy="-10" rx="80" ry="20" fill="url(#ice-gradient)" opacity="0.2" style={{ animation: 'aurora 4s ease-in-out infinite' }} />
            <ellipse cx="75" cy="0" rx="60" ry="15" fill="#A5F3FC" opacity="0.15" style={{ animation: 'aurora 5s ease-in-out 1s infinite' }} />
            
            {/* Glowing snowflakes with particle effect */}
            <g filter="url(#glow)">
              <text x="120" y="10" fontSize="18" fill="white" style={{ animation: 'snowfall-particle 4s linear infinite' }}>❄</text>
              <text x="30" y="-10" fontSize="16" fill="#E0F2FE" style={{ animation: 'snowfall-particle 5s linear 0.5s infinite' }}>❄</text>
              <text x="80" y="-20" fontSize="14" fill="white" style={{ animation: 'snowfall-particle 4.5s linear 1s infinite' }}>❄</text>
              <text x="140" y="0" fontSize="12" fill="#BAE6FD" style={{ animation: 'snowfall-particle 5.5s linear 1.5s infinite' }}>❄</text>
              <text x="5" y="-5" fontSize="15" fill="white" style={{ animation: 'snowfall-particle 4.2s linear 2s infinite' }}>❄</text>
              <text x="60" y="5" fontSize="10" fill="#E0F2FE" style={{ animation: 'snowfall-particle 6s linear 2.5s infinite' }}>❄</text>
            </g>
            
            {/* Sparkle particles */}
            <circle cx="130" cy="30" r="4" fill="url(#sparkle-gradient)" style={{ animation: 'sparkle-pulse 1.5s ease-in-out infinite' }} />
            <circle cx="15" cy="60" r="3" fill="url(#sparkle-gradient)" style={{ animation: 'sparkle-pulse 2s ease-in-out 0.3s infinite' }} />
            <circle cx="140" cy="90" r="2.5" fill="url(#sparkle-gradient)" style={{ animation: 'sparkle-pulse 1.8s ease-in-out 0.7s infinite' }} />
            <circle cx="5" cy="110" r="2" fill="url(#sparkle-gradient)" style={{ animation: 'sparkle-pulse 2.2s ease-in-out 1s infinite' }} />
            
            {/* Twinkling stars */}
            <g filter="url(#glow)">
              <polygon points="135,20 137,26 143,26 138,30 140,36 135,32 130,36 132,30 127,26 133,26" fill="#FEF08A" style={{ animation: 'star-twinkle 2s ease-in-out infinite' }} />
              <polygon points="10,80 11,83 14,83 12,85 13,88 10,86 7,88 8,85 6,83 9,83" fill="#FEF08A" style={{ animation: 'star-twinkle 2.5s ease-in-out 0.5s infinite' }} />
            </g>
            
            {/* Christmas decorations with glow */}
            <g filter="url(#glow)">
              <text x="128" y="142" fontSize="16">🎄</text>
              <text x="-3" y="135" fontSize="14">🎁</text>
            </g>
          </g>
        )}

        {/* New Year Theme - Fireworks & Magic Particles */}
        {theme === 'newyear' && (
          <g>
            <style>{`
              @keyframes firework-explode {
                0% { transform: scale(0); opacity: 1; }
                50% { transform: scale(1); opacity: 1; }
                100% { transform: scale(1.8); opacity: 0; }
              }
              @keyframes firework-trail {
                0% { transform: translateY(50px); opacity: 0; }
                30% { opacity: 1; }
                100% { transform: translateY(0); opacity: 0; }
              }
              @keyframes magic-particle {
                0% { transform: translate(0, 0) scale(1); opacity: 1; }
                100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
              }
              @keyframes confetti-fall {
                0% { transform: translateY(-30px) rotate(0deg) scale(1); opacity: 1; }
                100% { transform: translateY(180px) rotate(1080deg) scale(0.5); opacity: 0.2; }
              }
              @keyframes year-glow {
                0%, 100% { filter: brightness(1); transform: scale(1); }
                50% { filter: brightness(1.5); transform: scale(1.1); }
              }
            `}</style>
            
            {/* Firework explosion 1 */}
            <g transform="translate(125, 25)" filter="url(#glow-strong)">
              <g style={{ animation: 'firework-explode 2s ease-out infinite' }}>
                <circle cx="0" cy="0" r="4" fill="#EF4444" />
                <circle cx="12" cy="0" r="3" fill="#F59E0B" />
                <circle cx="-12" cy="0" r="3" fill="#10B981" />
                <circle cx="0" cy="12" r="3" fill="#3B82F6" />
                <circle cx="0" cy="-12" r="3" fill="#EC4899" />
                <circle cx="8" cy="8" r="2.5" fill="#8B5CF6" />
                <circle cx="-8" cy="-8" r="2.5" fill="#FEF08A" />
                <circle cx="8" cy="-8" r="2.5" fill="#F472B6" />
                <circle cx="-8" cy="8" r="2.5" fill="#34D399" />
              </g>
              {/* Trail */}
              <line x1="0" y1="0" x2="0" y2="30" stroke="url(#fire-gradient)" strokeWidth="2" style={{ animation: 'firework-trail 2s ease-out infinite' }} />
            </g>
            
            {/* Firework explosion 2 */}
            <g transform="translate(20, 45)" filter="url(#glow)">
              <g style={{ animation: 'firework-explode 2.5s ease-out 0.8s infinite' }}>
                <circle cx="0" cy="0" r="3" fill="#F59E0B" />
                <circle cx="10" cy="0" r="2.5" fill="#EF4444" />
                <circle cx="-10" cy="0" r="2.5" fill="#10B981" />
                <circle cx="0" cy="10" r="2.5" fill="#EC4899" />
                <circle cx="0" cy="-10" r="2.5" fill="#3B82F6" />
                <circle cx="7" cy="7" r="2" fill="#A855F7" />
                <circle cx="-7" cy="-7" r="2" fill="#FCD34D" />
              </g>
            </g>
            
            {/* Magic sparkles */}
            <g filter="url(#glow)">
              <circle cx="135" cy="70" r="3" fill="url(#magic-gradient)" style={{ animation: 'sparkle-pulse 1.5s ease-in-out infinite' }} />
              <circle cx="10" cy="95" r="2.5" fill="url(#magic-gradient)" style={{ animation: 'sparkle-pulse 2s ease-in-out 0.5s infinite' }} />
              <circle cx="140" cy="115" r="2" fill="url(#magic-gradient)" style={{ animation: 'sparkle-pulse 1.8s ease-in-out 1s infinite' }} />
            </g>
            
            {/* Confetti particles */}
            <rect x="130" y="-10" width="5" height="10" rx="1" fill="#EF4444" style={{ animation: 'confetti-fall 3s linear infinite' }} />
            <rect x="15" y="-20" width="4" height="8" rx="1" fill="#F59E0B" style={{ animation: 'confetti-fall 3.5s linear 0.5s infinite' }} />
            <rect x="75" y="-15" width="4" height="8" rx="1" fill="#10B981" style={{ animation: 'confetti-fall 4s linear 1s infinite' }} />
            <rect x="100" y="-5" width="3" height="6" rx="1" fill="#3B82F6" style={{ animation: 'confetti-fall 3.8s linear 1.5s infinite' }} />
            <rect x="45" y="-10" width="4" height="8" rx="1" fill="#EC4899" style={{ animation: 'confetti-fall 4.2s linear 2s infinite' }} />
            
            {/* Year display with glow */}
            <g filter="url(#glow-strong)" style={{ animation: 'year-glow 2s ease-in-out infinite' }}>
              <text x="105" y="145" fontSize="14" fill="#EAB308" fontWeight="bold">🎉 2026 🎊</text>
            </g>
          </g>
        )}

        {/* Halloween Theme - Spooky with Eerie Glow */}
        {theme === 'halloween' && (
          <g>
            <style>{`
              @keyframes bat-swoop {
                0%, 100% { transform: translate(0, 0) rotate(0deg) scaleX(1); }
                25% { transform: translate(15px, -10px) rotate(-15deg) scaleX(0.8); }
                50% { transform: translate(30px, 0) rotate(0deg) scaleX(1); }
                75% { transform: translate(15px, 10px) rotate(15deg) scaleX(0.8); }
              }
              @keyframes ghost-haunt {
                0%, 100% { transform: translateY(0) translateX(0) rotate(-5deg); opacity: 0.6; }
                25% { transform: translateY(-15px) translateX(5px) rotate(5deg); opacity: 0.9; }
                50% { transform: translateY(-5px) translateX(10px) rotate(-3deg); opacity: 0.7; }
                75% { transform: translateY(-10px) translateX(3px) rotate(3deg); opacity: 0.85; }
              }
              @keyframes pumpkin-flicker {
                0%, 100% { filter: brightness(1) drop-shadow(0 0 5px #F59E0B); }
                50% { filter: brightness(1.4) drop-shadow(0 0 15px #EF4444); }
              }
              @keyframes fog-drift {
                0%, 100% { transform: translateX(0); opacity: 0.3; }
                50% { transform: translateX(20px); opacity: 0.5; }
              }
              @keyframes eye-glow {
                0%, 100% { opacity: 0.5; }
                50% { opacity: 1; }
              }
            `}</style>
            
            {/* Fog effect */}
            <ellipse cx="75" cy="145" rx="90" ry="15" fill="#6B7280" opacity="0.25" style={{ animation: 'fog-drift 6s ease-in-out infinite' }} />
            <ellipse cx="75" cy="140" rx="70" ry="10" fill="#9CA3AF" opacity="0.2" style={{ animation: 'fog-drift 8s ease-in-out 2s infinite' }} />
            
            {/* Flying bats with trail */}
            <g filter="url(#glow)">
              <text x="115" y="25" fontSize="18" style={{ animation: 'bat-swoop 2.5s ease-in-out infinite' }}>🦇</text>
              <text x="0" y="50" fontSize="16" style={{ animation: 'bat-swoop 3s ease-in-out 0.5s infinite' }}>🦇</text>
              <text x="130" y="70" fontSize="14" style={{ animation: 'bat-swoop 3.5s ease-in-out 1s infinite' }}>🦇</text>
            </g>
            
            {/* Haunting ghosts */}
            <text x="5" y="90" fontSize="16" style={{ animation: 'ghost-haunt 4s ease-in-out infinite' }}>👻</text>
            <text x="135" y="105" fontSize="14" style={{ animation: 'ghost-haunt 3.5s ease-in-out 1s infinite' }}>👻</text>
            
            {/* Glowing pumpkins */}
            <g style={{ animation: 'pumpkin-flicker 1.5s ease-in-out infinite' }}>
              <text x="123" y="140" fontSize="20">🎃</text>
            </g>
            <g style={{ animation: 'pumpkin-flicker 2s ease-in-out 0.5s infinite' }}>
              <text x="-5" y="138" fontSize="16">🎃</text>
            </g>
            
            {/* Spooky eyes in the dark */}
            <g style={{ animation: 'eye-glow 2s ease-in-out infinite' }}>
              <circle cx="138" cy="5" r="2" fill="#EF4444" />
              <circle cx="145" cy="5" r="2" fill="#EF4444" />
            </g>
            <g style={{ animation: 'eye-glow 2.5s ease-in-out 0.7s infinite' }}>
              <circle cx="3" cy="25" r="1.5" fill="#EF4444" />
              <circle cx="8" cy="25" r="1.5" fill="#EF4444" />
            </g>
            
            {/* Spider web */}
            <g opacity="0.4">
              <path d="M 135 0 Q 145 10 142 20 Q 150 15 148 25" stroke="#9CA3AF" strokeWidth="0.5" fill="none" />
              <path d="M 140 0 L 145 15 M 145 0 L 148 12" stroke="#9CA3AF" strokeWidth="0.3" fill="none" />
              <text x="140" y="10" fontSize="10">🕷️</text>
            </g>
          </g>
        )}

        {/* Spring Theme - Magical Nature */}
        {theme === 'spring' && (
          <g>
            <style>{`
              @keyframes petal-dance {
                0% { transform: translate(0, -30px) rotate(0deg) scale(1); opacity: 0; }
                10% { opacity: 1; }
                100% { transform: translate(40px, 180px) rotate(720deg) scale(0.7); opacity: 0; }
              }
              @keyframes butterfly-dance {
                0%, 100% { transform: translate(0, 0) rotate(-10deg) scale(1); }
                25% { transform: translate(20px, -15px) rotate(15deg) scale(1.1); }
                50% { transform: translate(40px, 5px) rotate(-5deg) scale(0.95); }
                75% { transform: translate(20px, 15px) rotate(10deg) scale(1.05); }
              }
              @keyframes flower-bloom {
                0%, 100% { transform: scale(1) rotate(-3deg); filter: brightness(1); }
                50% { transform: scale(1.15) rotate(3deg); filter: brightness(1.2); }
              }
              @keyframes sunray {
                0%, 100% { opacity: 0.1; transform: scaleY(1); }
                50% { opacity: 0.25; transform: scaleY(1.2); }
              }
              @keyframes sparkle-nature {
                0%, 100% { transform: scale(0.8); opacity: 0.4; }
                50% { transform: scale(1.3); opacity: 1; }
              }
            `}</style>
            
            {/* Sun rays */}
            <g opacity="0.15">
              <rect x="60" y="-20" width="3" height="50" fill="#FEF08A" rx="1" style={{ animation: 'sunray 3s ease-in-out infinite' }} />
              <rect x="80" y="-25" width="2" height="45" fill="#FEF08A" rx="1" style={{ animation: 'sunray 3.5s ease-in-out 0.5s infinite' }} />
              <rect x="100" y="-15" width="2.5" height="40" fill="#FEF08A" rx="1" style={{ animation: 'sunray 4s ease-in-out 1s infinite' }} />
            </g>
            
            {/* Falling cherry blossom petals */}
            <g filter="url(#glow)">
              <text x="120" y="-10" fontSize="14" style={{ animation: 'petal-dance 5s linear infinite' }}>🌸</text>
              <text x="50" y="-20" fontSize="12" style={{ animation: 'petal-dance 6s linear 0.8s infinite' }}>🌸</text>
              <text x="25" y="-5" fontSize="13" style={{ animation: 'petal-dance 5.5s linear 1.6s infinite' }}>🌸</text>
              <text x="95" y="-25" fontSize="11" style={{ animation: 'petal-dance 6.5s linear 2.4s infinite' }}>🌸</text>
              <text x="140" y="-15" fontSize="12" style={{ animation: 'petal-dance 5.2s linear 3.2s infinite' }}>🌸</text>
              <text x="70" y="-8" fontSize="10" style={{ animation: 'petal-dance 7s linear 4s infinite' }}>🌸</text>
            </g>
            
            {/* Dancing butterflies */}
            <g filter="url(#glow)">
              <text x="125" y="35" fontSize="16" style={{ animation: 'butterfly-dance 4s ease-in-out infinite' }}>🦋</text>
              <text x="0" y="65" fontSize="14" style={{ animation: 'butterfly-dance 5s ease-in-out 1.5s infinite' }}>🦋</text>
            </g>
            
            {/* Blooming flowers */}
            <g style={{ animation: 'flower-bloom 3s ease-in-out infinite' }}>
              <text x="128" y="140" fontSize="16">🌼</text>
            </g>
            <g style={{ animation: 'flower-bloom 3.5s ease-in-out 0.5s infinite' }}>
              <text x="-3" y="132" fontSize="14">🌷</text>
            </g>
            <g style={{ animation: 'flower-bloom 4s ease-in-out 1s infinite' }}>
              <text x="140" y="125" fontSize="12">🌻</text>
            </g>
            
            {/* Nature sparkles */}
            <circle cx="135" cy="55" r="2.5" fill="#86EFAC" filter="url(#glow)" style={{ animation: 'sparkle-nature 2s ease-in-out infinite' }} />
            <circle cx="10" cy="100" r="2" fill="#FDE047" filter="url(#glow)" style={{ animation: 'sparkle-nature 2.5s ease-in-out 0.5s infinite' }} />
            <circle cx="140" cy="85" r="1.5" fill="#F9A8D4" filter="url(#glow)" style={{ animation: 'sparkle-nature 3s ease-in-out 1s infinite' }} />
            
            {/* Ground elements */}
            <text x="5" y="147" fontSize="12">🌱</text>
            <text x="135" y="150" fontSize="10">🌿</text>
            <text x="20" y="148" fontSize="8">🌾</text>
          </g>
        )}

      </svg>
    </div>
  );
};

export default NightHeron;