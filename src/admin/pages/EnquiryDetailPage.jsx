import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];
const STATUS_COLORS = { New: '#3B82F6', Contacted: '#8B5CF6', 'In Progress': '#F59E0B', Converted: '#10B981', Closed: '#6B7280' };

const MSG_STATUS_STYLES = {
  SENT:    { bg: '#DCFCE7', color: '#16A34A', label: 'Sent' },
  PENDING: { bg: '#FEF9C3', color: '#A16207', label: 'Pending' },
  FAILED:  { bg: '#FEF2F2', color: '#DC2626', label: 'Failed' },
  RECEIVED:{ bg: '#EDE9FE', color: '#7C3AED', label: 'Received' },
};

function InfoRow({ label, value, teal }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 14 }}>
      <span style={{ fontSize: 11.5, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
      <span style={{ fontSize: 14, color: teal ? '#1F7A6E' : '#14264F', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{value || '—'}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || '#6B7280';
  return <span style={{ background: `${c}20`, color: c, padding: '4px 12px', borderRadius: 100, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>{status}</span>;
}

function MsgBadge({ status }) {
  const s = MSG_STATUS_STYLES[status] || MSG_STATUS_STYLES.SENT;
  return <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 100, fontSize: 11, fontWeight: 700, background: s.bg, color: s.color }}>{s.label}</span>;
}

const card = { background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(20,38,79,0.08)', border: '1px solid rgba(226,232,240,0.6)' };
const cardHeader = { padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 };
const cardTitle = { fontSize: 15, fontWeight: 700, color: '#14264F' };

export default function EnquiryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [enquiry, setEnquiry] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteLoading, setNoteLoading] = useState(false);
  const [noteError, setNoteError] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyErrors, setReplyErrors] = useState({});
  const [replySending, setReplySending] = useState(false);
  const [replyApiError, setReplyApiError] = useState('');

  const fetchEnquiry = async () => {
    try {
      const res = await api.get(`/api/contact/${id}`);
      setEnquiry(res.data);
      if (!replySubject && res.data.subject) setReplySubject(`Re: ${res.data.subject}`);
    } catch (err) {
      setLoadError(err.message || 'Could not load enquiry.');
    }
  };

  useEffect(() => { fetchEnquiry(); }, [id]);

  const handleStatusChange = async (status) => {
    if (status === 'Closed' && enquiry.status !== 'Closed') { setPendingClose(true); return; }
    applyStatus(status);
  };

  const applyStatus = async (status) => {
    setPendingClose(false);
    setStatusUpdating(true);
    try {
      await api.patch(`/api/contact/${id}/status`, { status });
      setEnquiry((e) => ({ ...e, status }));
      toast.success(`Status updated to "${status}".`);
    } catch (err) {
      toast.error('Could not update status: ' + (err.message || 'Unknown error'));
    } finally { setStatusUpdating(false); }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) { setNoteError('Note cannot be empty.'); return; }
    setNoteError('');
    setNoteLoading(true);
    try {
      const res = await api.post(`/api/contact/${id}/notes`, { noteText });
      setEnquiry((prev) => ({ ...prev, notes: [...(prev.notes || []), res.data] }));
      setNoteText('');
      toast.success('Note added.');
    } catch (err) {
      toast.error('Could not add note: ' + (err.message || 'Unknown error'));
    } finally { setNoteLoading(false); }
  };

  const validateReply = () => {
    const errs = {};
    if (!replySubject.trim()) errs.subject = 'Subject is required.';
    if (!replyBody.trim()) errs.body = 'Message is required.';
    return errs;
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    setReplyApiError('');
    const errs = validateReply();
    if (Object.keys(errs).length) { setReplyErrors(errs); return; }
    setReplyErrors({});
    setReplySending(true);
    try {
      const res = await api.post(`/api/contact/${id}/reply`, { subject: replySubject.trim(), bodyText: replyBody.trim() });
      setEnquiry((prev) => ({ ...prev, messages: [...(prev.messages || []), res.data] }));
      setReplyBody('');
      toast.success('Reply sent to ' + enquiry.email);
    } catch (err) {
      const msg = err.message || 'Failed to send reply.';
      setReplyApiError(msg);
      toast.error(msg);
    } finally { setReplySending(false); }
  };

  const inpStyle = (hasErr) => ({
    width: '100%', boxSizing: 'border-box', height: 42, padding: '0 14px',
    border: `1.5px solid ${hasErr ? '#FCA5A5' : '#E2E8F0'}`, borderRadius: 8,
    fontSize: 14, outline: 'none', color: '#14264F', fontFamily: 'inherit',
    background: hasErr ? '#FFF5F5' : '#fff',
  });

  if (loadError) return (
    <div>
      <button onClick={() => navigate('/admin/enquiries')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#55657D', fontSize: 13.5, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' }}>← Back to Enquiries</button>
      <div role="alert" style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '14px 18px', borderRadius: 10, fontSize: 14 }}>Could not load enquiry: {loadError}</div>
    </div>
  );

  if (!enquiry) return <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>Loading…</div>;

  const inboundUnread = (enquiry.messages || []).filter((m) => m.direction === 'INBOUND' && !m.isRead).length;

  return (
    <div>
      <style>{`
        .eq-grid {
          display: grid;
          grid-template-columns: minmax(0, 380px) 1fr;
          gap: 24px;
          align-items: start;
        }
        @media (max-width: 900px) {
          .eq-grid { grid-template-columns: 1fr; }
        }
        .eq-header-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .eq-status-select {
          height: 40px;
          padding: 0 32px 0 12px;
          border: 1.5px solid #E2E8F0;
          border-radius: 8px;
          font-size: 13.5px;
          color: #14264F;
          background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 10px center;
          appearance: none;
          cursor: pointer;
          font-family: inherit;
          outline: none;
          flex-shrink: 0;
        }
        .eq-msg-bubble {
          max-width: 80%;
          min-width: 0;
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        @media (max-width: 600px) {
          .eq-msg-bubble { max-width: 95%; }
          .eq-reply-actions { flex-direction: column; }
          .eq-reply-actions button { width: 100%; justify-content: center; }
        }
      `}</style>

      {/* Back link */}
      <button onClick={() => navigate('/admin/enquiries')}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#55657D', fontSize: 13.5, marginBottom: 16, display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'inherit', fontWeight: 600, padding: 0 }}>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={15} height={15}><polyline points="15 18 9 12 15 6" /></svg>
        Back to Enquiries
      </button>

      {/* Page header */}
      <div className="eq-header-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: '#E6F4F2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1F7A6E" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#14264F', letterSpacing: '-0.02em' }}>Enquiry #{enquiry.id}</div>
              <StatusBadge status={enquiry.status} />
              {inboundUnread > 0 && (
                <span style={{ background: '#3B82F6', color: '#fff', padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{inboundUnread} unread</span>
              )}
            </div>
            <div style={{ fontSize: 13, color: '#55657D', marginTop: 3, overflowWrap: 'anywhere' }}>{enquiry.fullName} — {enquiry.enquiryType}</div>
          </div>
        </div>
        <select value={enquiry.status} onChange={(e) => handleStatusChange(e.target.value)} disabled={statusUpdating} className="eq-status-select">
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Close confirmation */}
      {pendingClose && (
        <div style={{ background: '#FFFBEB', border: '1px solid #FCD34D', borderRadius: 10, padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ flex: 1, fontSize: 13.5, color: '#92400E', fontWeight: 500, minWidth: 180 }}>Close this enquiry? This marks it as resolved — you can reopen it at any time.</span>
          <button onClick={() => applyStatus('Closed')} style={{ padding: '7px 16px', background: '#6B7280', color: '#fff', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Yes, Close</button>
          <button onClick={() => setPendingClose(false)} style={{ padding: '7px 16px', background: '#fff', color: '#6B7280', border: '1px solid #D5DBE3', borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
        </div>
      )}

      {/* Two-column layout — collapses to 1 col below 900px via CSS class */}
      <div className="eq-grid">

        {/* LEFT column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Contact info */}
          <div style={card}>
            <div style={cardHeader}><span style={cardTitle}>Contact Information</span></div>
            <div style={{ padding: '20px 20px 6px' }}>
              <InfoRow label="Full Name" value={enquiry.fullName} />
              <InfoRow label="Email" value={enquiry.email} teal />
              <InfoRow label="Phone" value={enquiry.phone} />
              <InfoRow label="Organisation" value={enquiry.organization} />
              <InfoRow label="Submitted" value={new Date(enquiry.submittedAt).toLocaleString()} />
            </div>
          </div>

          {/* Original message */}
          <div style={card}>
            <div style={cardHeader}><span style={cardTitle}>Original Message</span></div>
            <div style={{ padding: '20px' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Subject</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#14264F', marginBottom: 16, overflowWrap: 'anywhere' }}>{enquiry.subject}</div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Message</div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: '#33435A', margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{enquiry.message}</p>
            </div>
          </div>

          {/* Internal notes */}
          <div style={card}>
            <div style={cardHeader}><span style={cardTitle}>Internal Notes ({enquiry.notes?.length || 0})</span></div>
            <div style={{ padding: '16px 20px' }}>
              <div style={{ maxHeight: 220, overflowY: 'auto', marginBottom: 16 }}>
                {!enquiry.notes?.length ? (
                  <p style={{ color: '#94A3B8', fontSize: 14, margin: 0 }}>No notes yet.</p>
                ) : enquiry.notes.map((n) => (
                  <div key={n.id} style={{ background: '#FEF3C7', borderLeft: '4px solid #C98A1B', borderRadius: 6, padding: '10px 14px', marginBottom: 10 }}>
                    <div style={{ fontSize: 11.5, color: '#C98A1B', fontWeight: 700, marginBottom: 4, overflowWrap: 'anywhere' }}>
                      {n.admin?.fullName || 'Admin'} · {new Date(n.createdAt).toLocaleString()}
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5, color: '#33435A', whiteSpace: 'pre-wrap', lineHeight: 1.5, overflowWrap: 'anywhere' }}>{n.noteText}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddNote}>
                <textarea
                  value={noteText}
                  onChange={(e) => { setNoteText(e.target.value); if (noteError) setNoteError(''); }}
                  placeholder="Add an internal note…"
                  rows={3}
                  disabled={noteLoading}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: `1.5px solid ${noteError ? '#FCA5A5' : '#E2E8F0'}`, borderRadius: 8, fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit', color: '#14264F', lineHeight: 1.5 }}
                />
                {noteError && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#DC2626' }}>{noteError}</p>}
                <button type="submit" disabled={noteLoading}
                  style={{ marginTop: 8, height: 36, padding: '0 18px', background: noteLoading ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: noteLoading ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                  {noteLoading ? 'Adding…' : 'Add Note'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* RIGHT: Email conversation */}
        <div style={card}>
          <div style={cardHeader}>
            <span style={cardTitle}>Email Conversation</span>
            <span style={{ fontSize: 12.5, color: '#94A3B8', whiteSpace: 'nowrap' }}>{(enquiry.messages || []).length} messages</span>
          </div>
          <div style={{ padding: 20, minHeight: 280 }}>
            {(!enquiry.messages || enquiry.messages.length === 0) ? (
              <div style={{ textAlign: 'center', paddingTop: 40 }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
                    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </div>
                <div style={{ fontSize: 14, color: '#94A3B8' }}>No emails yet. Use the reply form below to start the conversation.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 8 }}>
                {enquiry.messages.map((msg) => {
                  const isOut = msg.direction === 'OUTBOUND';
                  return (
                    <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isOut ? 'flex-end' : 'flex-start' }}>
                      <div className="eq-msg-bubble" style={{ background: isOut ? '#1F7A6E' : '#F1F5F9', borderRadius: isOut ? '14px 14px 4px 14px' : '14px 14px 14px 4px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: isOut ? 'rgba(255,255,255,0.9)' : '#14264F' }}>
                            {isOut ? (msg.admin?.fullName || 'TriCube Team') : enquiry.fullName}
                          </span>
                          <MsgBadge status={msg.status} />
                        </div>
                        <div style={{ fontSize: 11.5, color: isOut ? 'rgba(255,255,255,0.7)' : '#94A3B8', marginBottom: 6, overflowWrap: 'anywhere' }}>
                          Subject: {msg.subject}
                        </div>
                        <p style={{ margin: 0, fontSize: 13.5, color: isOut ? '#fff' : '#33435A', lineHeight: 1.65, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{msg.bodyText}</p>
                        {msg.status === 'FAILED' && msg.failureReason && (
                          <p style={{ margin: '8px 0 0', fontSize: 12, color: '#FCA5A5', overflowWrap: 'anywhere' }}>Error: {msg.failureReason}</p>
                        )}
                      </div>
                      <span style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 4, padding: '0 4px' }}>
                        {new Date(msg.sentAt || msg.createdAt).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reply form */}
          <div style={{ padding: '20px', borderTop: '1px solid #F1F5F9' }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#14264F', marginBottom: 14, overflowWrap: 'anywhere' }}>
              Reply to {enquiry.fullName} <span style={{ color: '#94A3B8', fontWeight: 400 }}>({enquiry.email})</span>
            </div>
            <form onSubmit={handleSendReply} noValidate>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#55657D', marginBottom: 5 }}>Subject</label>
                <input type="text" value={replySubject}
                  onChange={(e) => { setReplySubject(e.target.value); if (replyErrors.subject) setReplyErrors((p) => ({ ...p, subject: '' })); }}
                  disabled={replySending} style={inpStyle(replyErrors.subject)} />
                {replyErrors.subject && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#DC2626' }}>{replyErrors.subject}</p>}
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#55657D', marginBottom: 5 }}>Message</label>
                <textarea
                  value={replyBody} rows={5}
                  onChange={(e) => { setReplyBody(e.target.value); if (replyErrors.body) setReplyErrors((p) => ({ ...p, body: '' })); }}
                  disabled={replySending}
                  placeholder={`Write your reply to ${enquiry.fullName}…`}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: `1.5px solid ${replyErrors.body ? '#FCA5A5' : '#E2E8F0'}`, borderRadius: 8, fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit', lineHeight: 1.6, color: '#14264F' }}
                />
                {replyErrors.body && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#DC2626' }}>{replyErrors.body}</p>}
              </div>
              {replyApiError && (
                <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: 8, marginBottom: 12, fontSize: 13.5 }}>{replyApiError}</div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={replySending}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 24px', background: replySending ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: replySending ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={15} height={15}>
                    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  {replySending ? 'Sending…' : 'Send Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
