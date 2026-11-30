import { useId, useState } from 'react';

export function Field({ label, required, multiline, limit, value, onChange, ...props }) {
  const id = useId();
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required && <em> 필수</em>}
      </label>
      <Input id={id} required={required} value={value} maxLength={limit} onChange={(e) => onChange(e.target.value)} {...props} />
      {limit && <small className="field-count">{value.length} / {limit}</small>}
    </div>
  );
}

/**
 * 입력값을 state로 관리하고 공백 검사 → 저장 순서로 처리하는 공통 폼.
 * 서버의 ApiError 메시지는 버튼 위에 표시한다.
 */
export function RecordForm({ initial, fields, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, initial?.[f.name] ?? ''])),
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const blank = fields.find((f) => f.required && !values[f.name].trim());
    if (blank) {
      setError(`${blank.label} 항목을 입력해 주세요.`);
      return;
    }
    const body = Object.fromEntries(
      fields.map((f) => {
        const text = values[f.name].trim();
        return [f.name, f.type === 'date' && !text ? null : text];
      }),
    );
    setBusy(true);
    setError('');
    try {
      await onSubmit(body);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {fields.map(({ name, ...field }) => (
        <Field key={name} {...field} value={values[name]} onChange={(v) => setValues((prev) => ({ ...prev, [name]: v }))} />
      ))}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-line" onClick={onCancel}>취소</button>
        <button type="submit" className="btn btn-solid" disabled={busy}>{busy ? '저장 중' : submitLabel}</button>
      </div>
    </form>
  );
}
