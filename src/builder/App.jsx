import { useEffect, useMemo, useRef, useState } from 'react';
import { TEMPLATES, ACCENTS, renderPortfolio } from '../templates/index.js';
import { emptyDraft, sampleDraft, emptyItem, normalize, loadLocal, saveLocal, clearLocal, resizeImage } from './data.js';
import { downloadZip, downloadDraft } from './exportZip.js';
import { HOSTING_AFF_URL, SITE_NAME } from '../config.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Field({ label, hint, error, children }) {
  return (
    <label className={'field' + (error ? ' has-error' : '')}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}

function ListEditor({ title, items, fields, addLabel, onChange, onAdd, onRemove, onMove }) {
  return (
    <div className="list">
      {items.map((item, i) => (
        <div className="list-item" key={i}>
          <div className="list-item-head">
            <span>
              {title} {i + 1}
            </span>
            <div className="list-actions">
              <button type="button" className="icon-btn" onClick={() => onMove(i, -1)} disabled={i === 0} title="Đưa lên">
                ↑
              </button>
              <button type="button" className="icon-btn" onClick={() => onMove(i, 1)} disabled={i === items.length - 1} title="Đưa xuống">
                ↓
              </button>
              <button type="button" className="icon-btn danger" onClick={() => onRemove(i)} title="Xoá mục này">
                Xoá
              </button>
            </div>
          </div>
          <div className="grid-2">
            {fields.map((f) => (
              <Field key={f.key} label={f.label} hint={f.hint}>
                {f.multiline ? (
                  <textarea rows={3} value={item[f.key]} placeholder={f.placeholder} onChange={(e) => onChange(i, f.key, e.target.value)} />
                ) : (
                  <input value={item[f.key]} placeholder={f.placeholder} onChange={(e) => onChange(i, f.key, e.target.value)} />
                )}
              </Field>
            ))}
          </div>
        </div>
      ))}
      <button type="button" className="btn-ghost" onClick={onAdd}>
        + {addLabel}
      </button>
    </div>
  );
}

function AfterDownload({ onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className="after" onClose={onClose}>
      <h2>Đã tải xong</h2>
      <p>
        File ZIP có trang <code>index.html</code>, ảnh của bạn và một bản nháp <code>ho-so.json</code>. Giữ lại bản nháp để sau này sửa tiếp.
      </p>

      <h3>Đưa portfolio lên mạng</h3>
      <div className="after-options">
        <div className="after-opt main">
          <strong>Có tên miền riêng, ví dụ tenban.com</strong>
          <p>Gửi nhà tuyển dụng một địa chỉ ngắn, dễ nhớ. Cần mua tên miền và gói hosting nhỏ, sau đó tải các file lên là xong.</p>
          <a className="btn" href={HOSTING_AFF_URL} target="_blank" rel="sponsored noopener">
            Xem tên miền và hosting tại HostVN
          </a>
          <p className="disclose">
            Đây là link giới thiệu. Nếu bạn mua qua link này, chúng tôi nhận một khoản hoa hồng nhỏ để duy trì trang. Giá bạn trả không thay đổi.
          </p>
        </div>
        <div className="after-opt">
          <strong>Dùng thử miễn phí</strong>
          <p>
            Kéo thả thư mục đã giải nén vào <a href="https://app.netlify.com/drop" target="_blank" rel="noopener">Netlify Drop</a> để có link dạng
            <code>ten-ngau-nhien.netlify.app</code>.
          </p>
        </div>
      </div>
      <p>
        Chưa làm bao giờ? Xem <a href="/huong-dan/dua-portfolio-len-mang/">hướng dẫn từng bước</a>.
      </p>
      <p className="after-thanks">
        Trang này miễn phí. Nếu thấy hữu ích, bạn có thể <a href="/ung-ho/" target="_blank" rel="noopener">mời người làm một ly cà phê</a>.
      </p>
      <form method="dialog">
        <button className="btn-ghost">Đóng</button>
      </form>
    </dialog>
  );
}

export default function App() {
  const [draft, setDraft] = useState(() => {
    const d = loadLocal() || sampleDraft();
    // Link dạng /tao/?mau=hai-cot mở sẵn mẫu tương ứng
    const mau = new URLSearchParams(location.search).get('mau');
    if (mau && TEMPLATES.some((t) => t.id === mau)) d.template = mau;
    return d;
  });
  const [savedAt, setSavedAt] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [errors, setErrors] = useState({});
  const [view, setView] = useState('form'); // chỉ dùng trên điện thoại
  const [device, setDevice] = useState('desktop');
  const [busy, setBusy] = useState(false);
  const [showAfter, setShowAfter] = useState(false);
  const [notice, setNotice] = useState('');
  const fileRef = useRef(null);

  // Tự lưu vào trình duyệt
  const toSave = useDebounced(draft, 600);
  useEffect(() => {
    const ok = saveLocal(toSave);
    setSaveFailed(!ok);
    if (ok) setSavedAt(new Date());
  }, [toSave]);

  const previewDraft = useDebounced(draft, 250);
  const previewHtml = useMemo(() => renderPortfolio(previewDraft, previewDraft.basics.avatar), [previewDraft]);

  const edit = (fn) =>
    setDraft((d) => {
      const next = structuredClone(d);
      fn(next);
      next.isSample = false;
      return next;
    });

  const setBasic = (k, v) => {
    edit((d) => (d.basics[k] = v));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const listOps = (key) => ({
    onChange: (i, k, v) => edit((d) => (d[key][i][k] = v)),
    onAdd: () => edit((d) => d[key].push(emptyItem[key]())),
    onRemove: (i) =>
      edit((d) => {
        d[key].splice(i, 1);
        if (!d[key].length) d[key].push(emptyItem[key]());
      }),
    onMove: (i, dir) =>
      edit((d) => {
        const j = i + dir;
        [d[key][i], d[key][j]] = [d[key][j], d[key][i]];
      }),
  });

  function validate() {
    const e = {};
    const b = draft.basics;
    if (!b.name.trim()) e.name = 'Cần có họ tên';
    if (!b.title.trim()) e.title = 'Cần có nghề nghiệp hoặc vị trí';
    if (b.email.trim() && !EMAIL_RE.test(b.email.trim())) e.email = 'Email chưa đúng định dạng';
    setErrors(e);
    return !Object.keys(e).length;
  }

  async function onDownload() {
    if (!validate()) {
      setView('form');
      document.querySelector('.has-error input, .has-error textarea')?.focus();
      return;
    }
    setBusy(true);
    try {
      await downloadZip(draft);
      setShowAfter(true);
    } catch {
      setNotice('Không tạo được file ZIP. Thử lại hoặc dùng trình duyệt khác.');
    } finally {
      setBusy(false);
    }
  }

  async function onAvatar(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setBasic('avatar', await resizeImage(file));
    } catch (err) {
      setNotice(err.message);
    }
  }

  async function onImport(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = normalize(JSON.parse(await file.text()));
      if (!confirm('Thay nội dung đang có bằng bản nháp này?')) return;
      setDraft({ ...data, isSample: false });
      setErrors({});
      setNotice('Đã mở bản nháp.');
    } catch {
      setNotice('File này không phải bản nháp hợp lệ (cần file .json đã lưu từ trang này).');
    }
  }

  function onReset() {
    if (!draft.isSample && !confirm('Xoá toàn bộ nội dung đã nhập? Thao tác này không hoàn tác được.')) return;
    clearLocal();
    setDraft(emptyDraft());
    setErrors({});
  }

  const b = draft.basics;
  const time = savedAt?.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="builder" data-view={view}>
      <div className="toolbar">
        <div className="toolbar-status">
          {saveFailed ? (
            <span className="warn">Trình duyệt không cho lưu tự động. Hãy bấm "Lưu bản nháp".</span>
          ) : time ? (
            <span>Đã lưu trên máy này lúc {time}</span>
          ) : null}
        </div>
        <div className="toolbar-actions">
          <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()}>
            Mở bản nháp
          </button>
          <button type="button" className="btn-ghost" onClick={() => downloadDraft(draft)}>
            Lưu bản nháp
          </button>
          <button type="button" className="btn" onClick={onDownload} disabled={busy}>
            {busy ? 'Đang tạo…' : 'Tải portfolio (.zip)'}
          </button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onImport} />
        </div>
      </div>

      <div className="mobile-tabs" role="tablist">
        <button role="tab" aria-selected={view === 'form'} onClick={() => setView('form')}>
          Điền thông tin
        </button>
        <button role="tab" aria-selected={view === 'preview'} onClick={() => setView('preview')}>
          Xem trước
        </button>
      </div>

      {notice && (
        <p className="notice" role="status">
          {notice} <button className="link-btn" onClick={() => setNotice('')}>Ẩn</button>
        </p>
      )}

      <div className="panes">
        <form className="form-pane" onSubmit={(e) => e.preventDefault()} noValidate>
          {draft.isSample && (
            <div className="sample-note">
              Đây là nội dung mẫu để bạn hình dung. Sửa thẳng vào các ô bên dưới, hoặc{' '}
              <button type="button" className="link-btn" onClick={onReset}>
                xoá hết và bắt đầu từ ô trống
              </button>
              .
            </div>
          )}

          <fieldset>
            <legend>Giao diện</legend>
            <div className="tpl-list">
              {TEMPLATES.map((t) => (
                <label key={t.id} className={'tpl' + (draft.template === t.id ? ' on' : '')}>
                  <input type="radio" name="tpl" checked={draft.template === t.id} onChange={() => edit((d) => (d.template = t.id))} />
                  <strong>{t.name}</strong>
                  <span>{t.note}</span>
                </label>
              ))}
            </div>
            <div className="accents" role="radiogroup" aria-label="Màu nhấn">
              <span className="field-label">Màu nhấn</span>
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  role="radio"
                  aria-checked={draft.accent === a.value}
                  title={a.name}
                  className="swatch"
                  style={{ background: a.value }}
                  onClick={() => edit((d) => (d.accent = a.value))}
                />
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Thông tin chính</legend>
            <div className="avatar-row">
              {b.avatar ? <img src={b.avatar} alt="" className="avatar-thumb" /> : <div className="avatar-thumb empty">Ảnh</div>}
              <div>
                <label className="btn-ghost file-btn">
                  {b.avatar ? 'Đổi ảnh' : 'Chọn ảnh đại diện'}
                  <input type="file" accept="image/*" hidden onChange={onAvatar} />
                </label>
                {b.avatar && (
                  <button type="button" className="link-btn" onClick={() => setBasic('avatar', '')}>
                    Bỏ ảnh
                  </button>
                )}
                <p className="field-hint">Không bắt buộc. Ảnh được cắt vuông và chỉ nằm trên máy bạn.</p>
              </div>
            </div>
            <div className="grid-2">
              <Field label="Họ và tên *" error={errors.name}>
                <input value={b.name} onChange={(e) => setBasic('name', e.target.value)} placeholder="Nguyễn Văn A" autoComplete="name" />
              </Field>
              <Field label="Nghề nghiệp / vị trí *" error={errors.title}>
                <input value={b.title} onChange={(e) => setBasic('title', e.target.value)} placeholder="Lập trình viên Frontend" autoComplete="organization-title" />
              </Field>
              <Field label="Nơi ở">
                <input value={b.location} onChange={(e) => setBasic('location', e.target.value)} placeholder="Hà Nội" />
              </Field>
              <Field label="Email" error={errors.email}>
                <input type="email" value={b.email} onChange={(e) => setBasic('email', e.target.value)} placeholder="ban@gmail.com" autoComplete="email" />
              </Field>
              <Field label="Số điện thoại" hint="Để trống nếu không muốn công khai.">
                <input type="tel" value={b.phone} onChange={(e) => setBasic('phone', e.target.value)} autoComplete="tel" />
              </Field>
            </div>
            <Field label="Giới thiệu ngắn" hint="2–4 câu: bạn làm gì, giỏi điều gì, đang tìm cơ hội nào. Cách một dòng trống để tách đoạn.">
              <textarea rows={5} value={b.summary} onChange={(e) => setBasic('summary', e.target.value)} />
            </Field>
          </fieldset>

          <fieldset>
            <legend>Liên kết</legend>
            <ListEditor
              title="Liên kết"
              items={draft.links}
              addLabel="Thêm liên kết"
              fields={[
                { key: 'label', label: 'Tên', placeholder: 'GitHub, LinkedIn, Facebook…' },
                { key: 'url', label: 'Địa chỉ', placeholder: 'github.com/tenban' },
              ]}
              {...listOps('links')}
            />
          </fieldset>

          <fieldset>
            <legend>Kinh nghiệm làm việc</legend>
            <ListEditor
              title="Công việc"
              items={draft.experience}
              addLabel="Thêm công việc"
              fields={[
                { key: 'role', label: 'Vị trí', placeholder: 'Nhân viên kinh doanh' },
                { key: 'org', label: 'Công ty / tổ chức' },
                { key: 'start', label: 'Từ', placeholder: '06/2021' },
                { key: 'end', label: 'Đến', placeholder: 'nay' },
                { key: 'desc', label: 'Bạn đã làm gì', multiline: true, hint: 'Nên có con số cụ thể: tăng bao nhiêu, phụ trách mấy người…' },
              ]}
              {...listOps('experience')}
            />
          </fieldset>

          <fieldset>
            <legend>Dự án</legend>
            <ListEditor
              title="Dự án"
              items={draft.projects}
              addLabel="Thêm dự án"
              fields={[
                { key: 'name', label: 'Tên dự án' },
                { key: 'year', label: 'Năm', placeholder: '2024' },
                { key: 'url', label: 'Link (nếu có)', placeholder: 'github.com/… hoặc behance.net/…' },
                { key: 'desc', label: 'Mô tả', multiline: true },
              ]}
              {...listOps('projects')}
            />
          </fieldset>

          <fieldset>
            <legend>Kỹ năng</legend>
            <Field label="Danh sách kỹ năng" hint="Cách nhau bằng dấu phẩy.">
              <textarea rows={2} value={draft.skills} onChange={(e) => edit((d) => (d.skills = e.target.value))} placeholder="Excel, Tiếng Anh giao tiếp, Photoshop" />
            </Field>
          </fieldset>

          <fieldset>
            <legend>Học vấn</legend>
            <ListEditor
              title="Trường"
              items={draft.education}
              addLabel="Thêm trường / khoá học"
              fields={[
                { key: 'school', label: 'Trường / nơi học' },
                { key: 'degree', label: 'Ngành / bằng cấp' },
                { key: 'start', label: 'Từ' },
                { key: 'end', label: 'Đến' },
              ]}
              {...listOps('education')}
            />
          </fieldset>

          <fieldset>
            <legend>Khác</legend>
            <label className="check">
              <input type="checkbox" checked={draft.showCredit} onChange={(e) => edit((d) => (d.showCredit = e.target.checked))} />
              Hiện dòng nhỏ "Trang này được tạo bằng {SITE_NAME}" ở cuối trang
            </label>
            <p className="field-hint">Không bắt buộc, nhưng giúp trang miễn phí này có thêm người biết đến.</p>
          </fieldset>

          <div className="form-end">
            <button type="button" className="btn" onClick={onDownload} disabled={busy}>
              {busy ? 'Đang tạo…' : 'Tải portfolio (.zip)'}
            </button>
            <button type="button" className="link-btn" onClick={onReset}>
              Xoá hết, làm lại từ đầu
            </button>
          </div>
        </form>

        <div className="preview-pane">
          <div className="preview-bar">
            <span>Xem trước</span>
            <div className="seg">
              <button aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>
                Máy tính
              </button>
              <button aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>
                Điện thoại
              </button>
            </div>
          </div>
          <div className={'frame-wrap ' + device}>
            <iframe title="Xem trước portfolio" srcDoc={previewHtml} sandbox="" />
          </div>
        </div>
      </div>

      {showAfter && <AfterDownload onClose={() => setShowAfter(false)} />}
    </div>
  );
}
