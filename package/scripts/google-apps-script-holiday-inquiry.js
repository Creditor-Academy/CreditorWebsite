/**
 * ============================================================================
 * CREDITOR ACADEMY - CONTACT FORM TO GOOGLE SHEETS INTEGRATION
 * ============================================================================
 *
 * Fields Recorded in Google Sheet (Separate Columns A-J):
 *   A. Submitted At (Generated automatically on receipt)
 *   B. Full Name
 *   C. Email
 *   D. Phone
 *   E. Purpose
 *   F. Message (Clean user message only)
 *   G. Preferred Contact (Email / Phone Call / Text / SMS)
 *   H. Counselor (Brittney / Angiza / Rupali, if selected)
 *   I. Assigned Team
 *   J. Status (New / Replied / Closed)
 * ============================================================================
 */

const SPREADSHEET_ID_OR_URL = '';
const SHEET_TAB_NAME = 'Contact submissions';

const EXPECTED_HEADERS = [
  'Submitted At',
  'Full Name',
  'Email',
  'Phone',
  'Purpose',
  'Message',
  'Preferred Contact',
  'Counselor',
  'Assigned Team',
  'Status',
];

const FIELD_LIMITS = {
  NAME: 200,
  EMAIL: 254,
  PHONE: 50,
  PURPOSE: 100,
  MESSAGE: 5000,
  SHORT: 150,
};

// Email notifications are handled by the Next.js API (/api/contact-inquiry) via Nodemailer
// as the single source of truth. Apps Script handles Google Sheets storage + safe Gmail drafts.
const ENABLE_GMAIL_DRAFTS = true;
// Keep disabled by default; Payment/Billing inquiries are NEVER auto-sent even if enabled.
const AUTO_SEND_CUSTOMER_REPLIES = false;

/**
 * Staff/department emails are stored in Apps Script Properties (Project Settings > Script Properties)
 * rather than hard-coded in source:
 *   DAILY_SUMMARY_RECIPIENT, RUPALI_EMAIL, BRITTNEY_EMAIL, ANGIZA_EMAIL,
 *   EBOOK_EMAIL, BILLING_EMAIL, SUPPORT_EMAIL
 */
function getStaffConfig_() {
  const props = PropertiesService.getScriptProperties();
  return {
    dailySummaryRecipient: props.getProperty('DAILY_SUMMARY_RECIPIENT') || '',
    rupali: props.getProperty('RUPALI_EMAIL') || '',
    brittney: props.getProperty('BRITTNEY_EMAIL') || '',
    angiza: props.getProperty('ANGIZA_EMAIL') || '',
    ebook: props.getProperty('EBOOK_EMAIL') || '',
    billing: props.getProperty('BILLING_EMAIL') || '',
    support: props.getProperty('SUPPORT_EMAIL') || '',
  };
}

function setupContactSheet() {
  const spreadsheet = resolveSpreadsheet_();
  const sheet = ensureHeadersExist_(resolveTargetSheet_(spreadsheet));

  // Add Status dropdown validation (New, Replied, Closed) on Status column
  const headerMap = getHeaderMap_(sheet);
  if (headerMap.status) {
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['New', 'Replied', 'Closed'], true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(2, headerMap.status, Math.max(sheet.getMaxRows() - 1, 1), 1).setDataValidation(rule);
  }

  PropertiesService.getScriptProperties().setProperty(
    'CONTACT_SPREADSHEET_ID',
    spreadsheet.getId()
  );
  Logger.log('Setup completed! Target Sheet: ' + spreadsheet.getUrl() + ' (Tab: ' + sheet.getName() + ')');
}

/**
 * Run this function ONCE in Apps Script to schedule the Daily Summary email at 6:00 PM daily.
 */
function setupDailySummaryTrigger() {
  const existing = ScriptApp.getProjectTriggers();
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === 'sendDailyInquirySummary') {
      ScriptApp.deleteTrigger(existing[i]);
    }
  }
  ScriptApp.newTrigger('sendDailyInquirySummary')
    .timeBased()
    .everyDays(1)
    .atHour(18)
    .create();
  Logger.log('Daily inquiry summary trigger scheduled for 6:00 PM.');
}

function doGet() {
  return createJsonResponse_({
    ok: true,
    status: 'ONLINE',
    message: 'Creditor Academy Contact Form endpoint is operational.',
  });
}

function doPost(e) {
  try {
    const spreadsheet = resolveSpreadsheet_();
    const sheet = ensureHeadersExist_(resolveTargetSheet_(spreadsheet));

    let params = {};
    if (e && e.parameter && Object.keys(e.parameter).length > 0) {
      params = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      try {
        params = JSON.parse(e.postData.contents);
      } catch (err) {
        const pairs = e.postData.contents.split('&');
        for (let i = 0; i < pairs.length; i++) {
          const kv = pairs[i].split('=');
          if (kv[0]) params[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
        }
      }
    }

    const name = sanitizeInput_(params.name || params['Full Name'], FIELD_LIMITS.NAME);
    const email = sanitizeInput_(params.email || params['Email'], FIELD_LIMITS.EMAIL);
    const phone = sanitizeInput_(params.phone || params['Phone'], FIELD_LIMITS.PHONE);
    const purpose = sanitizeInput_(params.purpose || params['Purpose'], FIELD_LIMITS.PURPOSE) || 'General Query';
    const message = sanitizeInput_(params.message || params['Message'], FIELD_LIMITS.MESSAGE);
    const preferredContact = sanitizeInput_(params.preferredContact || params['Preferred Contact'], FIELD_LIMITS.SHORT) || 'Email';
    const counselor = sanitizeInput_(params.counselor || params['Counselor'], FIELD_LIMITS.SHORT);
    const assignedTeam = sanitizeInput_(params.assignedTeam || params['Assigned Team'], FIELD_LIMITS.SHORT) || 'Athena / Paul\'s Team';
    const status = sanitizeInput_(params.status || params['Status'], FIELD_LIMITS.SHORT) || 'New';

    if (!name || !email || !phone) {
      return createJsonResponse_({
        ok: false,
        error: 'Missing required fields: Full Name, Email, and Phone are mandatory.',
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return createJsonResponse_({ ok: false, error: 'Invalid email address format.' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    try {
      const headerMap = getHeaderMap_(sheet);
      const totalCols = Math.max(sheet.getLastColumn(), EXPECTED_HEADERS.length);
      const newRow = new Array(totalCols).fill('');

      newRow[headerMap.timestamp - 1] = new Date();
      newRow[headerMap.name - 1] = preventFormulaInjection_(name);
      newRow[headerMap.email - 1] = preventFormulaInjection_(email);
      newRow[headerMap.phone - 1] = preventFormulaInjection_(phone);
      newRow[headerMap.purpose - 1] = preventFormulaInjection_(purpose);
      newRow[headerMap.message - 1] = preventFormulaInjection_(message);
      newRow[headerMap.preferredContact - 1] = preventFormulaInjection_(preferredContact);
      newRow[headerMap.counselor - 1] = preventFormulaInjection_(counselor);
      newRow[headerMap.assignedTeam - 1] = preventFormulaInjection_(assignedTeam);
      newRow[headerMap.status - 1] = preventFormulaInjection_(status);

      sheet.appendRow(newRow);
    } finally {
      lock.releaseLock();
    }

    let draftCreated = false;
    const draftErrors = [];

    // Customer confirmation and team alert emails are sent once by Nodemailer in /api/contact-inquiry.
    // Apps Script only records the lead in Google Sheets and optionally creates a safe Gmail draft.
    if (ENABLE_GMAIL_DRAFTS) {
      try {
        draftCreated = createGrokBotReplyDraft_(name, email, phone, purpose, message, preferredContact, counselor);
      } catch (draftErr) {
        console.error('Grok Bot draft error (non-blocking):', draftErr);
        draftErrors.push('draft: ' + (draftErr && draftErr.message ? draftErr.message : String(draftErr)));
      }
    }

    return createJsonResponse_({
      ok: true,
      message: 'Contact submission successfully recorded.',
      draftCreated: draftCreated,
      draftErrors: draftErrors,
    });
  } catch (error) {
    console.error('Submission Processing Error: ', error);
    return createJsonResponse_({
      ok: false,
      error: error && error.message ? error.message : String(error),
    });
  }
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Grok Bot Workflow:
 * Creates a safe Gmail reply draft in the script owner's inbox based on inquiry category.
 *
 * Security rules:
 * - Does NOT search Gmail using visitor-provided email addresses.
 * - Payment / Billing inquiries never create a customer-addressed draft. Billing follow-up
 *   is handled manually by the team to prevent any risk of exposing payment data to a
 *   spoofed or mistyped visitor email address.
 * - AUTO_SEND_CUSTOMER_REPLIES is kept disabled by default; it never applies to billing.
 */
function createGrokBotReplyDraft_(name, email, phone, purpose, message, preferredContact, counselor) {
  // Payment/Billing: skip draft entirely — the team handles billing replies manually.
  // This prevents any risk of sending account-related information to a visitor-submitted
  // email address that cannot be verified at submission time.
  const purposeLower = String(purpose || '').toLowerCase();
  const isSensitivePayment =
    purposeLower.indexOf('payment') !== -1 ||
    purposeLower.indexOf('billing') !== -1 ||
    purposeLower.indexOf('receipt') !== -1;
  if (isSensitivePayment) {
    return false;
  }

  const counselorUrlMap = {
    brittney: 'https://calendar.app.google/7nkMp75xqrSQDTHh6',
    angiza: 'https://calendar.app.google/GLeoPnEo4HTN7fcX6',
    rupali: 'https://calendar.app.google/5e8799ndTgtYtTKcA',
  };

  let replyBody = '';

  if (purpose.indexOf('Login') !== -1) {
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thanks for reaching out about your login access. Please try these quick steps:\n' +
      '1. Go to the Creditor Academy login page.\n' +
      '2. Click "Forgot your password?" and enter your registered email (' + email + ').\n' +
      '3. Check your inbox and Spam/Junk folder for the password reset link.\n\n' +
      'If you still cannot log in, reply to this email and our support team will assist you right away.\n\n' +
      'Best regards,\nCreditor Academy Support';
  } else if (purpose.indexOf('eBook') !== -1) {
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thank you for requesting our eBook / Free Trial! Our team has received your request and will share your access details shortly.\n\n' +
      'If you would also like a quick 1-on-1 walkthrough, you can book a time here:\n' +
      counselorUrlMap.rupali + '\n\n' +
      'Best regards,\nCreditor Academy Team';
  } else if (purpose.indexOf('Meeting') !== -1) {
    const cLower = (counselor || 'rupali').toLowerCase();
    const chosenUrl = counselorUrlMap[cLower] || counselorUrlMap.rupali;
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thank you for booking a call with Creditor Academy! Here is your direct calendar link with ' + (counselor || 'our advisor') + ' in case you need to confirm or reschedule:\n' +
      chosenUrl + '\n\n' +
      'Looking forward to speaking with you!\n\n' +
      'Best regards,\nCreditor Academy Team';
  } else {
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thank you for reaching out to Creditor Academy! We received your inquiry' +
      (preferredContact === 'Phone Call' ? ' and our team will reach out by phone at ' + phone : '') +
      '.\n\n' +
      'If you would like to pick a convenient time to talk directly, you can book here:\n' +
      counselorUrlMap.rupali + '\n\n' +
      'Best regards,\nCreditor Academy Team';
  }

  const subject = 'Re: Your Creditor Academy Inquiry (' + purpose + ')';
  if (AUTO_SEND_CUSTOMER_REPLIES && !isSensitivePayment) {
    GmailApp.sendEmail(email, subject, replyBody);
  } else {
    GmailApp.createDraft(email, subject, replyBody);
  }
  return true;
}

/**
 * Daily Summary Report:
 * Counts New, Replied, and Closed inquiries from the Sheet and emails Rupali.
 */
function sendDailyInquirySummary() {
  const spreadsheet = resolveSpreadsheet_();
  const sheet = resolveTargetSheet_(spreadsheet);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;

  const headerMap = getHeaderMap_(sheet);
  const values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();

  let total = values.length;
  let newCount = 0;
  let repliedCount = 0;
  let closedCount = 0;
  let todayCount = 0;
  const todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const openItems = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const rowDate = row[(headerMap.timestamp || 1) - 1];
    const rowName = row[(headerMap.name || 2) - 1] || 'Unknown';
    const rowEmail = row[(headerMap.email || 3) - 1] || '';
    const rowPurpose = row[(headerMap.purpose || 5) - 1] || 'General';
    const rowStatus = String(row[(headerMap.status || 10) - 1] || 'New').trim().toLowerCase();

    if (rowDate instanceof Date) {
      const dStr = Utilities.formatDate(rowDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      if (dStr === todayStr) todayCount++;
    }

    if (rowStatus === 'replied') {
      repliedCount++;
    } else if (rowStatus === 'closed') {
      closedCount++;
    } else {
      newCount++;
      openItems.push('<li><strong>' + escapeHtml_(rowName) + '</strong> (' + escapeHtml_(rowEmail) + ') &mdash; ' + escapeHtml_(rowPurpose) + '</li>');
    }
  }

  const staffConfig = getStaffConfig_();
  const recipient = staffConfig.dailySummaryRecipient || Session.getEffectiveUser().getEmail();
  if (!recipient) return;

  const summaryHtml =
    '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;background:#f1f5f9;padding:24px;color:#0f172a;">' +
    '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">' +
    '<div style="background:linear-gradient(135deg,#0f172a,#1e3a8a);padding:20px 24px;color:#ffffff;">' +
    '<div style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#93c5fd;font-weight:700;">Creditor Academy &bull; Daily Summary</div>' +
    '<h2 style="margin:6px 0 0;font-size:20px;font-weight:700;">Website Inquiries Report (' + todayStr + ')</h2>' +
    '</div>' +
    '<div style="padding:22px 24px;">' +
    '<table style="width:100%;border-collapse:separate;border-spacing:8px;margin-bottom:16px;"><tr>' +
    '<td style="background:#eff6ff;padding:12px;border-radius:10px;text-align:center;"><div style="font-size:20px;font-weight:700;color:#1d4ed8;">' + todayCount + '</div><div style="font-size:11px;color:#64748b;">Today</div></td>' +
    '<td style="background:#fef3c7;padding:12px;border-radius:10px;text-align:center;"><div style="font-size:20px;font-weight:700;color:#b45309;">' + newCount + '</div><div style="font-size:11px;color:#64748b;">New / Open</div></td>' +
    '<td style="background:#ecfdf5;padding:12px;border-radius:10px;text-align:center;"><div style="font-size:20px;font-weight:700;color:#047857;">' + repliedCount + '</div><div style="font-size:11px;color:#647857;">Replied</div></td>' +
    '<td style="background:#f1f5f9;padding:12px;border-radius:10px;text-align:center;"><div style="font-size:20px;font-weight:700;color:#334155;">' + closedCount + '</div><div style="font-size:11px;color:#64748b;">Closed (' + total + ' total)</div></td>' +
    '</tr></table>' +
    (openItems.length > 0
      ? '<div style="font-size:13px;font-weight:700;margin-bottom:8px;">Still-Open Inquiries:</div><ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6;color:#334155;">' + openItems.slice(-15).join('') + '</ul>'
      : '<p style="font-size:13px;color:#047857;font-weight:600;">All inquiries are replied/closed!</p>') +
    '</div>' +
    '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: recipient,
    subject: '[Daily Summary] ' + todayCount + ' New Today | ' + newCount + ' Open Inquiries (' + todayStr + ')',
    htmlBody: summaryHtml,
  });
}

function resolveSpreadsheet_() {
  let spreadsheetId = PropertiesService.getScriptProperties().getProperty('CONTACT_SPREADSHEET_ID');
  if (spreadsheetId) {
    try { return SpreadsheetApp.openById(spreadsheetId); } catch (e) { }
  }

  let ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss && SPREADSHEET_ID_OR_URL && SPREADSHEET_ID_OR_URL.trim() !== '') {
    const raw = SPREADSHEET_ID_OR_URL.trim();
    const idMatch = raw.match(/\/d\/([a-zA-Z0-9-_]+)/);
    ss = SpreadsheetApp.openById(idMatch ? idMatch[1] : raw);
  }

  if (!ss) throw new Error('Target spreadsheet could not be found.');
  try { PropertiesService.getScriptProperties().setProperty('CONTACT_SPREADSHEET_ID', ss.getId()); } catch (e) { }
  return ss;
}

function resolveTargetSheet_(spreadsheet) {
  return spreadsheet.getSheetByName(SHEET_TAB_NAME) || spreadsheet.getSheets()[0];
}

function ensureHeadersExist_(sheet) {
  if (sheet.getLastRow() === 0 || sheet.getLastColumn() === 0) {
    sheet.appendRow(EXPECTED_HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, EXPECTED_HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#F1F5F9');
    sheet.setFrozenRows(1);
    return sheet;
  }

  const existing = sheet
    .getRange(1, 1, 1, sheet.getLastColumn())
    .getDisplayValues()[0]
    .map(function (h) { return String(h).trim().toLowerCase(); });

  let nextCol = sheet.getLastColumn() + 1;
  EXPECTED_HEADERS.forEach(function (expected) {
    if (existing.indexOf(expected.toLowerCase()) === -1) {
      const cell = sheet.getRange(1, nextCol);
      cell.setValue(expected);
      cell.setFontWeight('bold');
      cell.setBackground('#F1F5F9');
      nextCol++;
    }
  });

  return sheet;
}

function getHeaderMap_(sheet) {
  const headers = sheet
    .getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1))
    .getDisplayValues()[0]
    .map(function (header) { return String(header).trim().toLowerCase(); });

  const aliases = {
    timestamp: ['submitted at', 'timestamp', 'date', 'time'],
    name: ['full name', 'name', 'student name', 'client name'],
    email: ['email', 'email address'],
    phone: ['phone', 'phone number', 'contact', 'mobile'],
    purpose: ['purpose', 'inquiry type', 'reason', 'service type', 'category'],
    message: ['message', 'inquiry', 'notes', 'query'],
    preferredContact: ['preferred contact', 'contact preference'],
    counselor: ['counselor', 'advisor'],
    assignedTeam: ['assigned team', 'team'],
    status: ['status'],
  };

  const headerMap = {};
  Object.keys(aliases).forEach(function (key) {
    const idx = headers.findIndex(function (h) { return aliases[key].indexOf(h) !== -1; });
    if (idx !== -1) {
      headerMap[key] = idx + 1;
    }
  });

  return headerMap;
}

function sanitizeInput_(value, maxLength) {
  return String(value || '').trim().slice(0, maxLength);
}

function preventFormulaInjection_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function createJsonResponse_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
