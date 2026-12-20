import { useEffect } from 'react';

interface PosterPreviewModalProps {
  dataUrl: string | null;
  loading: boolean;
  fileName: string;
  onDownload: () => void;
  onClose: () => void;
}

export function PosterPreviewModal({
  dataUrl,
  loading,
  fileName,
  onDownload,
  onClose,
}: PosterPreviewModalProps) {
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

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="高清人物人格海报预览"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="poster-dialog">
        <div className="poster-dialog-head">
          <div>
            <h2>高清人格典藏海报</h2>
            <p>手机端可直接长按图片保存到相册，电脑端点击下方一键下载 PNG</p>
          </div>
          <button type="button" className="modal-close-btn" aria-label="关闭预览" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="poster-preview-body">
          {loading || !dataUrl ? (
            <div className="poster-loading">正在绘制高定人物封面海报…</div>
          ) : (
            <img src={dataUrl} alt={`棱镜人格海报 ${fileName}`} className="poster-preview-img" />
          )}
        </div>

        <div className="poster-dialog-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            返回报告
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={loading || !dataUrl}
            onClick={onDownload}
          >
            下载高清 PNG 海报
          </button>
        </div>
      </div>
    </div>
  );
}
