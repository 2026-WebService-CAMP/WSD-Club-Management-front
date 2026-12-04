import { useRef, useState } from 'react';
import { attachmentsApi } from '../api/attachments.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { Empty, ErrorState, Loading } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatSize } from '../lib/format.js';

export default function FilePanel({ activityId, readOnly = false }) {
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(() => attachmentsApi.list(activityId), [activityId]);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [removing, setRemoving] = useState(null);
  const input = useRef(null);

  async function handleUpload(event) {
    event.preventDefault();
    setBusy(true);
    setUploadError('');
    try {
      await attachmentsApi.upload(activityId, selected);
      toast(`파일 ${selected.length}개를 올렸습니다.`);
      setSelected([]);
      input.current.value = '';
      reload();
    } catch (e) {
      setUploadError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDownload(file) {
    try {
      const url = URL.createObjectURL(await attachmentsApi.download(file.id));
      const link = document.createElement('a');
      link.href = url;
      link.download = file.originalFilename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      toast(e.message);
    }
  }

  async function handleRemove() {
    await attachmentsApi.remove(removing.id);
    toast(`${removing.originalFilename} 파일을 삭제했습니다.`);
    reload();
  }

  return (
    <section aria-label="첨부파일">
      {!readOnly && (
      <form className="uploader" onSubmit={handleUpload}>
        <label className="drop">
          <strong>{selected.length ? `${selected.length}개 선택됨` : '파일 선택'}</strong>
          <span>{selected.length ? selected.map((f) => f.name).join(', ') : '여러 파일을 한 번에 선택할 수 있습니다.'}</span>
          <input ref={input} type="file" multiple className="sr-only" onChange={(e) => setSelected([...e.target.files])} />
        </label>
        <button type="submit" className="btn btn-solid" disabled={busy || selected.length === 0}>{busy ? '올리는 중' : '업로드'}</button>
      </form>
      )}
      {uploadError && <p className="form-error" role="alert">{uploadError}</p>}

      {error ? <ErrorState error={error} onRetry={reload} /> : loading && !data ? <Loading /> : data.length === 0 ? (
        <Empty title="첨부파일이 없습니다" />
      ) : (
        <ul className="roster">
          {data.map((file) => (
            <li key={file.id}>
              <div className="who">
                <strong>{file.originalFilename}</strong>
                <span>{formatSize(file.fileSize)}{file.contentType ? ` · ${file.contentType}` : ''}</span>
              </div>
              <div className="row-actions">
                <button type="button" className="btn btn-line" onClick={() => handleDownload(file)}>다운로드</button>
                {!readOnly && (
                  <button type="button" className="btn btn-line" onClick={() => setRemoving(file)}>삭제</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {!readOnly && removing && (
        <ConfirmDialog title="첨부파일 삭제" message={`${removing.originalFilename} 파일을 삭제할까요? 삭제한 파일은 되돌릴 수 없습니다.`}
          onConfirm={handleRemove} onClose={() => setRemoving(null)} />
      )}
    </section>
  );
}
