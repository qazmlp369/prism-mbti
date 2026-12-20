import { useEffect, useState } from 'react';

interface AnalyzingViewProps {
  onDone: () => void;
}

const STEPS = [
  '正在校准五维正反向连续谱得分…',
  '正在推导荣格八维认知功能栈与压力态…',
  '正在封存你的「潜意识作答观察档案」…',
];

export function AnalyzingView({ onDone }: AnalyzingViewProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStepIdx(1), 460);
    const t2 = window.setTimeout(() => setStepIdx(2), 920);
    const t3 = window.setTimeout(() => onDone(), 1480);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <div className="analyzing-page" role="status" aria-live="polite">
      <div className="prism-loader" aria-hidden="true">
        <div className="prism-ring" />
        <svg className="prism-svg" viewBox="0 0 120 120" fill="none">
          <path d="M60 18L22 92L60 74L98 92L60 18Z" stroke="url(#loaderGrad)" strokeWidth="2.4" fill="rgba(109,40,217,0.08)" />
          <path d="M60 18V74" stroke="url(#loaderGrad)" strokeWidth="1.6" strokeDasharray="3 3" />
          <defs>
            <linearGradient id="loaderGrad" x1="22" y1="18" x2="98" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="50%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <h2 className="analyzing-title">棱镜析光中</h2>
      <p className="analyzing-step">{STEPS[stepIdx]}</p>
    </div>
  );
}
