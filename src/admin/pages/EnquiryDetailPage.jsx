import React, { useEffect, useState } from 'react';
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

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: '12px', padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
      <span style={{ width: '130px', flexShrink: 0, fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em', paddingTop: '2px' }}>{label}</span>
      <span style={{ flex: 1, fontSize: '14px', color: '#14264F', wordBreak: 'break-word' }}>{value || '—'}</span>
    </div>
  );
}

function MsgStatusBadge({ status }) {
  const s = MSG_STATUS_STYLES[status] || MSG_STATUS_STYLES.SENT;
  return (
    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '100px', fontSize: '11px', fontWeight: 700, background: s.bg, color: s.color }}>
      {s.label}
    </span>
  );
}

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

  // Email reply
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyErrors, setReplyErrors] = useState({});
  const [replySending, setReplySending] = useState(false);
  const [replyApiError, setReplyApiError] = useState('');

  const fetchEnquiry = async () => {
    try {
      const res = await api.get(`/api/contact/${id}`);
      setEnquiry(res.data);
      if (!replySubject && res.data.subject) {
        setReplySubject(`Re: ${res.data.subject}`);
      }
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
    } finally {
      setStatusUpdating(false);
    }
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
    } finally {
      setNoteLoading(false);
    }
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
    } finally {
      setReplySending(false);
    }
  };

  if (loadError) return (
    <div>
      <button onClick={() => navigate('/admin/enquiries')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '14px', marginBottom: '16px', display: 'block' }}>
        {'←'} Back to Enquiries
      </button>
      <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '16px', borderRadius: '10px', fontSize: '14px' }}>
        Could not load enquiry: {loadError}
      </div>
    </div>
  );

  if (!enquiry) return <div style={{ padding: '20px', color: '#94A3B8' }}>Loading{'…'}</div>;

  const inboundUnread = (enquiry.messages || []).filter((m) => m.direction === 'INBOUND' && !m.isRead).length;

  return (
    <div>
      {/* Close confirmation banner */}
      {pendingClose && (
        <div style={{ background: '#FFFBEB', border: '1px solid #FCD34D', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ flex: 1, fontSize: '14px', color: '#92400E', fontWeight: 500 }}>
            Close this enquiry? This marks it as resolved {'—'} you can reopen it at any time.
          </span>
          <button onClick={() => applyStatus('Closed')} style={{ padding: '7px 16px', background: '#6B7280', color: '#fff', border: 'none', borderRadius: '7px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Yes, Close</button>
          <button onClick={() => setPendingClose(false)} style={{ padding: '7px 16px', background: '#fff', color: '#6B7280', border: '1px solid #D5DBE3', borderRadius: '7px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button onClick={() => navigate('/admin/enquiries')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          {'←'} Back
        </button>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#14264F', margin: 0 }}>
          Enquiry #{enquiry.id} {'—'} {enquiry.fullName}
        </h1>
        <span style={{ background: (STATUS_COLORS[enquiry.status] || '#64748B') + '20', color: STATUS_COLORS[enquiry.status] || '#64748B', padding: '4px 12px', borderRadius: '100px', fontSize: '12px', fontWeight: 700 }}>
          {enquiry.status}
        </span>
        {inboundUnread > 0 && (
          <span style={{ background: '#3B82F6', color: '#fff', padding: '3px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: 700 }}>
            {inboundUnread} unread {inboundUnread === 1 ? 'reply' : 'replies'}
          </span>
        )}
      </div>

      {/* Top grid: contact + message + status + notes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        {/* Contact Details */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#14264F', marginBottom: '12px' }}>Contact Details</h2>
          <InfoRow label="Full Name" value={enquiry.fullName} />
          <InfoRow label="Email" value={enquiry.email} />
          <InfoRow label="Phone" value={enquiry.phone} />
          <InfoRow label="Organization" value={enquiry.organization} />
          <InfoRow label="Enquiry Type" value={enquiry.enquiryType} />
          <InfoRow label="Subject" value={enquiry.subject} />
          <InfoRow label="Submitted" value={new Date(enquiry.submittedAt).toLocaleString()} />
        </div>

        {/* Original Message */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#14264F', marginBottom: '12px' }}>Original Message</h2>
          <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#33435A', margin: 0, whiteSpace: 'pre-wrap' }}>{enquiry.message}</p>
        </div>

        {/* Status Management */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#14264F', marginBottom: '16px' }}>Update Status</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {STATUSES.map((s) => (
              <button key={s} disabled={statusUpdating || enquiry.status === s} onClick={() => handleStatusChange(s)}
                style={{
                  padding: '10px 16px', textAlign: 'left', border: `2px solid ${enquiry.status === s ? STATUS_COLORS[s] : '#E2E8F0'}`,
                  borderRadius: '8px', background: enquiry.status === s ? (STATUS_COLORS[s] + '15') : '#fff',
                  color: enquiry.status === s ? STATUS_COLORS[s] : '#55657D',
                  fontWeight: enquiry.status === s ? 700 : 400, fontSize: '14px',
                  cursor: statusUpdating || enquiry.status === s ? 'default' : 'pointer', transition: 'all 0.15s',
                }}>
                {enquiry.status === s ? '✓ ' : ''}{s}
                {s === 'Closed' && enquiry.status !== 'Closed' && <span style={{ fontSize: '11px', color: '#94A3B8', marginLeft: '8px' }}>will confirm</span>}
              </button>
            ))}
          </div>
          {statusUpdating && <p style={{ margin: '12px 0 0', fontSize: '13px', color: '#94A3B8' }}>Updating{'…'}</p>}
        </div>

        {/* Internal Notes */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#14264F', marginBottom: '16px' }}>
            Internal Notes ({enquiry.notes?.length || 0})
          </h2>
          <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '16px' }}>
            {!enquiry.notes?.length ? (
              <p style={{ color: '#94A3B8', fontSize: '14px' }}>No notes yet.</p>
            ) : enquiry.notes.map((n) => (
              <div key={n.id} style={{ background: '#F8FAFC', borderRadius: '8px', padding: '12px 14px', marginBottom: '10px', borderLeft: '3px solid #1F7A6E' }}>
                <p style={{ margin: '0 0 6px', fontSize: '14px', color: '#33435A', whiteSpace: 'pre-wrap' }}>{n.noteText}</p>
                <span style={{ fontSize: '12px', color: '#94A3B8' }}>
                  {n.admin?.fullName || 'Admin'} {'·'} {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddNote}>
            <textarea
              value={noteText} onChange={(e) => { setNoteText(e.target.value); if (noteError) setNoteError(''); }}
              placeholder={'Add an internal note…'} rows={3} disabled={noteLoading}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: `1px solid ${noteError ? '#FCA5A5' : '#D5DBE3'}`, borderRadius: '8px', fontSize: '14px', resize: 'vertical', outline: 'none' }}
            />
            {noteError && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#DC2626' }}>{noteError}</p>}
            <button type="submit" disabled={noteLoading}
              style={{ marginTop: '8px', padding: '8px 20px', background: noteLoading ? '#94A3B8' : '#1F7A6E', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: noteLoading ? 'not-allowed' : 'pointer' }}>
              {noteLoading ? 'Adding…' : 'Add Note'}
            </button>
          </form>
        </div>
      </div>

      {/* Email Conversation */}
      <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#14264F', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          Email Conversation
          <span style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 400 }}>({(enquiry.messages || []).length} messages)</span>
        </h2>

        {/* Timeline */}
        {(!enquiry.messages || enquiry.messages.length === 0) ? (
          <p style={{ color: '#94A3B8', fontSize: '14px', marginBottom: '24px' }}>
            No emails sent yet. Use the reply form below to start the conversation.
          </p>
        ) : (
          <div style={{ marginBottom: '24px' }}>
            {enquiry.messages.map((msg) => {
              const isOut = msg.direction === 'OUTBOUND';
              return (
                <div key={msg.id} style={{
                  display: 'flex', flexDirection: 'column',
                  alignItems: isOut ? 'flex-end' : 'flex-start',
                  marginBottom: '16px',
                }}>
                  <div style={{
                    maxWidth: '80%', background: isOut ? '#EEF2FF' : '#F0FDF4',
                    border: `1px solid ${isOut ? '#C7D2FE' : '#BBF7D0'}`,
                    borderRadius: isOut ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    padding: '14px 16px',
                  }}>
                    {/* Message header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: isOut ? '#3730A3' : '#15803D' }}>
                        {isOut ? (msg.admin?.fullName || 'TriCube Team') : enquiry.fullName}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94A3B8' }}>{'→'} {isOut ? enquiry.email : 'TriCube'}</span>
                      <MsgStatusBadge status={msg.status} />
                    </div>
                    {/* Subject */}
                    <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 600 }}>Subject:</span> {msg.subject}
                    </div>
                    {/* Body */}
                    <p style={{ margin: 0, fontSize: '14px', color: '#33435A', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>{msg.bodyText}</p>
                    {/* Failure reason */}
                    {msg.status === 'FAILED' && msg.failureReason && (
                      <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#DC2626', background: '#FEF2F2', padding: '6px 10px', borderRadius: '6px' }}>
                        Error: {msg.failureReason}
                      </p>
                    )}
                  </div>
                  {/* Timestamp */}
                  <span style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px', padding: '0 4px' }}>
                    {new Date(msg.sentAt || msg.createdAt).toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Reply Composer */}
        <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#14264F', marginBottom: '14px' }}>
            Reply to {enquiry.fullName} <span style={{ color: '#64748B', fontWeight: 400 }}>({enquiry.email})</span>
          </h3>
          <form onSubmit={handleSendReply} noValidate>
            {/* Subject */}
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '5px' }}>Subject</label>
              <input
                type="text" value={replySubject}
                onChange={(e) => { setReplySubject(e.target.value); if (replyErrors.subject) setReplyErrors((p) => ({ ...p, subject: '' })); }}
                disabled={replySending}
                style={{ width: '100%', boxSizing: 'border-box', height: '40px', padding: '0 12px', border: `1px solid ${replyErrors.subject ? '#FCA5A5' : '#D5DBE3'}`, borderRadius: '8px', fontSize: '14px', outline: 'none' }}
              />
              {replyErrors.subject && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#DC2626' }}>{replyErrors.subject}</p>}
            </div>

            {/* Body */}
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '5px' }}>Message</label>
              <textarea
                value={replyBody} rows={6}
                onChange={(e) => { setReplyBody(e.target.value); if (replyErrors.body) setReplyErrors((p) => ({ ...p, body: '' })); }}
                disabled={replySending}
                placeholder={`Write your reply to ${enquiry.fullName}…`}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: `1px solid ${replyErrors.body ? '#FCA5A5' : '#D5DBE3'}`, borderRadius: '8px', fontSize: '14px', resize: 'vertical', outline: 'none', lineHeight: 1.6 }}
              />
              {replyErrors.body && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#DC2626' }}>{replyErrors.body}</p>}
            </div>

            {replyApiError && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' }}>
                {replyApiError}
              </div>
            )}

            <button type="submit" disabled={replySending}
              style={{ padding: '10px 24px', background: replySending ? '#94A3B8' : '#14264F', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: replySending ? 'not-allowed' : 'pointer' }}>
              {replySending ? 'Sending…' : '✉ Send Reply'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
