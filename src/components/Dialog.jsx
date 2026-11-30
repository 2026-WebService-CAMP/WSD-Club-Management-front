import { useEffect, useId, useRef } from 'react';

/** 브라우저 기본 <dialog>를 사용해 포커스 가두기와 Esc 닫기를 처리한다. */
export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="btn-text" onClick={onClose}>닫기</button>
      </div>
      {children}
    </dialog>
  );
}
