import { useState } from 'react';
import Dialog from './Dialog.jsx';

export default function ConfirmDialog({ title, message, confirmLabel = '삭제', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleConfirm() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <p>{message}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-line" onClick={onClose}>취소</button>
        <button type="button" className="btn btn-solid" disabled={busy} onClick={handleConfirm}>{confirmLabel}</button>
      </div>
    </Dialog>
  );
}
