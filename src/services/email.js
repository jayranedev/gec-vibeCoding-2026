// Email tracking service — manages sent emails & reply tracking
// Emails are tied to lead_id (uses lead's email from DB)

import {
  isSupabaseConfigured,
  insertEmail as insertEmailDB,
  updateEmail as updateEmailDB,
  fetchEmailsByLead as fetchEmailsByLeadDB,
  fetchAllEmails as fetchAllEmailsDB,
} from './supabase';

const EMAIL_STORAGE_KEY = 'leadflow_emails';

function loadLocalEmails() {
  try {
    const stored = localStorage.getItem(EMAIL_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return [];
}

function saveLocalEmails(emails) {
  localStorage.setItem(EMAIL_STORAGE_KEY, JSON.stringify(emails));
}

// ==================== CRUD ====================

export async function sendEmail({ leadId, leadEmail, leadName, subject, body, tone, userId, userName }) {
  const email = {
    lead_id: leadId,
    user_id: userId || 'local-user',
    subject,
    body,
    tone: tone || 'professional',
    status: 'sent',
    reply_text: null,
    replied_at: null,
    sent_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    // These are for local display only (not stored in DB columns but useful for context)
    _lead_email: leadEmail,
    _lead_name: leadName,
    _sender_name: userName,
  };

  if (isSupabaseConfigured()) {
    // Strip local-only fields for DB insert
    const { _lead_email, _lead_name, _sender_name, ...dbEmail } = email;
    const result = await insertEmailDB(dbEmail);
    return result ? { ...result, _lead_email: leadEmail, _lead_name: leadName, _sender_name: userName } : null;
  }

  // localStorage fallback
  const localEmail = { ...email, id: crypto.randomUUID() };
  const emails = loadLocalEmails();
  emails.push(localEmail);
  saveLocalEmails(emails);
  return localEmail;
}

export async function recordReply(emailId, replyText) {
  const updates = {
    status: 'replied',
    reply_text: replyText,
    replied_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    return await updateEmailDB(emailId, updates);
  }

  // localStorage fallback
  const emails = loadLocalEmails();
  const idx = emails.findIndex(e => e.id === emailId);
  if (idx !== -1) {
    emails[idx] = { ...emails[idx], ...updates };
    saveLocalEmails(emails);
    return emails[idx];
  }
  return null;
}

export async function getEmailsForLead(leadId) {
  if (isSupabaseConfigured()) {
    return await fetchEmailsByLeadDB(leadId) || [];
  }
  return loadLocalEmails().filter(e => e.lead_id === leadId);
}

export async function getAllEmails() {
  if (isSupabaseConfigured()) {
    return await fetchAllEmailsDB() || [];
  }
  return loadLocalEmails();
}

// ==================== EMAIL STATS ====================

export function computeEmailStats(emails) {
  const total = emails.length;
  const sent = emails.filter(e => e.status === 'sent').length;
  const replied = emails.filter(e => e.status === 'replied').length;
  const replyRate = total > 0 ? ((replied / total) * 100).toFixed(1) : 0;
  return { total, sent, replied, replyRate };
}

// ==================== CONVERSATION CONTEXT FOR AI ====================

export function buildEmailContext(emails) {
  if (!emails || emails.length === 0) return '';
  
  return emails.map((email, i) => {
    let entry = `--- Email ${i + 1} (${new Date(email.sent_at).toLocaleDateString()}) ---\n`;
    entry += `Subject: ${email.subject}\n`;
    entry += `Tone: ${email.tone}\n`;
    entry += `Message:\n${email.body}\n`;
    if (email.status === 'replied' && email.reply_text) {
      entry += `\n📩 Lead Reply (${new Date(email.replied_at).toLocaleDateString()}):\n${email.reply_text}\n`;
    }
    return entry;
  }).join('\n');
}
