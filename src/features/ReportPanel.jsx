import { useState } from 'react';
import { activitiesApi } from '../api/activities.js';
import { Field } from '../components/Form.jsx';
import { useToast } from '../components/Toast.jsx';
import { TEXT_LIMIT } from '../lib/constants.js';
import { toActivityRequest } from './activityFields.js';
import ReportPreview from './ReportPreview.jsx';

/** 활동당 보고서 본문 1개 (Activity.reportContent) */
export default function ReportPanel({ activity, draft, onDraftChange, onSaved }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('write'); // write | preview
  const saved = activity.reportContent ?? '';
  const value = draft ?? saved;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      // 다른 곳에서 바뀐 필드를 덮어쓰지 않도록 최신 값을 읽은 뒤 저장한다.
      const latest = await activitiesApi.get(activity.id);
      await activitiesApi.update(activity.id, toActivityRequest(latest, { reportContent: value }));
      await onSaved();
      onDraftChange(null);
      toast('보고서를 저장했습니다.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="report" aria-label="활동 보고서">
      <div className="segment report-mode" role="group" aria-label="보고서 보기 방식">
        <button type="button" aria-pressed={mode === 'write'} onClick={() => setMode('write')}>작성</button>
        <button type="button" aria-pressed={mode === 'preview'} onClick={() => setMode('preview')}>미리보기</button>
      </div>
      <div className="fade-swap" key={mode}>
      {mode === 'write' ? (
        <Field label="보고서 본문" multiline rows={10} limit={TEXT_LIMIT} value={value} onChange={onDraftChange}
          placeholder="활동 내용과 결과를 기록하세요. 빈 줄로 문단을 나눌 수 있습니다." />
      ) : (
        <>
          <p className="hint report-preview-hint">회원에게 이렇게 보입니다.</p>
          <ReportPreview activity={activity} content={value} />
        </>
      )}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        {value !== saved && <span className="hint">저장하지 않은 변경이 있습니다.</span>}
        <button type="submit" className="btn btn-solid" disabled={busy || value === saved}>{busy ? '저장 중' : '보고서 저장'}</button>
      </div>
    </form>
  );
}
