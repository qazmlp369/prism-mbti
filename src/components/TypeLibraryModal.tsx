import { useEffect, useState } from 'react';
import { COGNITIVE_FUNCTIONS, TYPE_FUNCTION_STACKS, type MbtiBaseType } from '../data/cognitive';
import { getPortraitUrl } from '../data/portraits';
import { ALL_MBTI_TYPES, GROUP_THEMES, MBTI_PROFILES, type TemperamentGroup } from '../data/types';

interface TypeLibraryModalProps {
  initialType: MbtiBaseType | null;
  onClose: () => void;
}

const GROUPS: TemperamentGroup[] = ['NT', 'NF', 'SJ', 'SP'];

export function TypeLibraryModal({ initialType, onClose }: TypeLibraryModalProps) {
  const [selected, setSelected] = useState<MbtiBaseType>(initialType ?? 'INTJ');

  useEffect(() => {
    if (initialType) setSelected(initialType);
  }, [initialType]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const profile = MBTI_PROFILES[selected];
  const theme = GROUP_THEMES[profile.group];
  const stack = TYPE_FUNCTION_STACKS[selected];
  const primaryFns = [stack.dominant, stack.auxiliary, stack.tertiary, stack.inferior];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="16 型人格全景画册图鉴"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="library-dialog">
        <div className="library-head">
          <div>
            <h2>16 型人格动漫人物画册</h2>
            <p>按四大阵营浏览 16 种独立动漫人设、核心画像与荣格功能栈</p>
          </div>
          <button type="button" className="modal-close-btn" aria-label="关闭图鉴" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="library-body">
          <aside className="library-sidebar" aria-label="人格列表">
            {GROUPS.map((g) => {
              const gt = GROUP_THEMES[g];
              const list = ALL_MBTI_TYPES.filter((t) => MBTI_PROFILES[t].group === g);
              return (
                <div key={g} className="library-group">
                  <div className="library-group-label" style={{ color: gt.accent }}>
                    {gt.name}
                  </div>
                  <div className="library-type-pills">
                    {list.map((code) => (
                      <button
                        key={code}
                        type="button"
                        className={`lib-type-btn ${selected === code ? 'active' : ''}`}
                        style={
                          selected === code
                            ? { background: gt.accent, color: '#FFFFFF', borderColor: gt.accent }
                            : undefined
                        }
                        onClick={() => setSelected(code)}
                      >
                        <img
                          src={getPortraitUrl(code)}
                          alt=""
                          loading="lazy"
                          className="lib-type-avatar"
                        />
                        <div className="lib-type-text">
                          <strong>{code}</strong>
                          <span>{MBTI_PROFILES[code].name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </aside>

          <div className="library-detail">
            <div className="lib-detail-banner" style={{ background: theme.gradient }}>
              <div className="lib-detail-banner-text">
                <span className="lib-detail-group">
                  {theme.name} · {profile.rarity}
                </span>
                <div className="lib-detail-title-row">
                  <h3>{profile.code}</h3>
                  <div>
                    <strong>{profile.name}</strong>
                    <span>{profile.englishName}</span>
                  </div>
                </div>
                <p>{profile.oneLiner}</p>
              </div>
              <div className="lib-detail-portrait">
                <img src={getPortraitUrl(selected)} alt={`${profile.code} ${profile.name} 动漫立绘`} />
              </div>
            </div>

            <div className="lib-detail-content">
              <p className="lib-portrait">{profile.portrait}</p>

              <div className="lib-section">
                <h4>荣格前四认知功能栈</h4>
                <div className="lib-fn-row">
                  {primaryFns.map((code, idx) => (
                    <div key={code} className="lib-fn-chip">
                      <span className="lib-fn-idx">{idx + 1}</span>
                      <strong style={{ color: theme.accent }}>{code}</strong>
                      <span>{COGNITIVE_FUNCTIONS[code].name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lib-section">
                <h4>日常真实写照</h4>
                <ul className="lib-list">
                  {profile.dailyTruths.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>

              <div className="lib-section">
                <h4>高压反噬与自救提示</h4>
                <p className="lib-stress-note">
                  <strong>反噬表现：</strong>
                  {profile.stressGrip.symptom}
                </p>
                <p className="lib-stress-note">
                  <strong>自救建议：</strong>
                  {profile.stressGrip.recovery}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
