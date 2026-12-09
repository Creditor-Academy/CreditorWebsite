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

// Google Apps Script email notifications & Grok Bot Gmail automation
const ENABLE_APPS_SCRIPT_EMAILS = true;
// false = create Gmail Draft in Rupali's inbox for 1-tap approval; true = send automatically
const AUTO_SEND_CUSTOMER_REPLIES = false;
const DAILY_SUMMARY_RECIPIENT = 'rupali@creditoracademy.com';
const TEAM_EMAILS = {
  rupali: 'rupali@creditoracademy.com',
  brittney: 'brittney@creditoracademy.com',
  angiza: 'angiza@creditoracademy.com',
  ebook: 'farah@lmsathena.com',
  billing: 'rupali@creditoracademy.com',
  support: 'farah@lmsathena.com',
};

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

    let teamNotified = [];
    let customerNotified = false;
    let draftCreated = false;
    const emailErrors = [];

    if (ENABLE_APPS_SCRIPT_EMAILS) {
      try {
        teamNotified = notifyAssignedTeam_(name, email, phone, purpose, message, preferredContact, counselor, assignedTeam);
      } catch (teamMailErr) {
        console.error('Team email error (non-blocking):', teamMailErr);
        emailErrors.push('team: ' + (teamMailErr && teamMailErr.message ? teamMailErr.message : String(teamMailErr)));
      }
      try {
        sendCustomerCopy_(name, email, phone, purpose, message, preferredContact, counselor);
        customerNotified = true;
      } catch (custMailErr) {
        console.error('Customer copy email error (non-blocking):', custMailErr);
        emailErrors.push('customer: ' + (custMailErr && custMailErr.message ? custMailErr.message : String(custMailErr)));
      }
      try {
        draftCreated = createGrokBotReplyDraft_(name, email, phone, purpose, message, preferredContact, counselor);
      } catch (draftErr) {
        console.error('Grok Bot draft error (non-blocking):', draftErr);
        emailErrors.push('draft: ' + (draftErr && draftErr.message ? draftErr.message : String(draftErr)));
      }
    }

    return createJsonResponse_({
      ok: true,
      message: 'Contact submission successfully recorded.',
      teamNotified: teamNotified,
      customerNotified: customerNotified,
      draftCreated: draftCreated,
      emailErrors: emailErrors,
    });
  } catch (error) {
    console.error('Submission Processing Error: ', error);
    return createJsonResponse_({
      ok: false,
      error: error && error.message ? error.message : String(error),
    });
  }
}

function notifyAssignedTeam_(name, email, phone, purpose, message, preferredContact, counselor, assignedTeam) {
  const candidates = [];
  const cLower = (counselor || '').toLowerCase();

  if (purpose.indexOf('Meeting') !== -1) {
    if (cLower === 'brittney' && TEAM_EMAILS.brittney) {
      candidates.push(TEAM_EMAILS.brittney);
    } else if (cLower === 'angiza' && TEAM_EMAILS.angiza) {
      candidates.push(TEAM_EMAILS.angiza);
    } else if (cLower === 'rupali' && TEAM_EMAILS.rupali) {
      candidates.push(TEAM_EMAILS.rupali);
    } else if (TEAM_EMAILS.rupali) {
      candidates.push(TEAM_EMAILS.rupali);
    }
  } else if (purpose.indexOf('eBook') !== -1) {
    if (TEAM_EMAILS.ebook) candidates.push(TEAM_EMAILS.ebook);
  } else if (purpose.indexOf('Payment') !== -1) {
    if (TEAM_EMAILS.billing) candidates.push(TEAM_EMAILS.billing);
  } else {
    // Login / Password Issue, Call Me Back, General Query -> Support
    if (TEAM_EMAILS.support) candidates.push(TEAM_EMAILS.support);
  }

  // Fallback to script owner only if no department email is configured for that category
  if (candidates.length === 0) {
    const ownerEmail = Session.getEffectiveUser().getEmail();
    if (ownerEmail) candidates.push(ownerEmail);
  }

  const seen = {};
  const recipients = [];
  candidates.forEach(function (addr) {
    const clean = String(addr || '').trim();
    if (clean && !seen[clean.toLowerCase()]) {
      seen[clean.toLowerCase()] = true;
      recipients.push(clean);
    }
  });

  const toList = recipients.join(',');
  if (!toList) return [];

  const subject = '[Website Inquiry] ' + purpose + ' - ' + name;
  const plainBody =
    'New Inquiry Assigned To: ' + assignedTeam + (counselor ? ' (' + counselor + ')' : '') + '\n\n' +
    'Name: ' + name + '\n' +
    'Email: ' + email + '\n' +
    'Phone: ' + phone + '\n' +
    'Purpose: ' + purpose + '\n' +
    'Preferred Contact: ' + preferredContact + '\n' +
    'Message: ' + (message || 'N/A') + '\n';

  const htmlBody =
    '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;background:#f1f5f9;padding:24px 16px;color:#0f172a;">' +
      '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 6px 20px rgba(15,23,42,0.06);">' +
        '<div style="background:linear-gradient(135deg,#0f172a,#1e3a8a);padding:22px 28px;color:#ffffff;">' +
          '<div style="font-size:11px;text-transform:uppercase;letter-spacing:1.4px;color:#93c5fd;font-weight:700;">Creditor Academy &bull; New Website Inquiry</div>' +
          '<h2 style="margin:6px 0 0;font-size:20px;font-weight:700;color:#ffffff;">' + escapeHtml_(purpose) + '</h2>' +
        '</div>' +
        '<div style="padding:24px 28px 28px;">' +
          '<div style="display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600;margin-bottom:18px;">' +
            'Assigned To: ' + escapeHtml_(assignedTeam) + (counselor ? ' (' + escapeHtml_(counselor) + ')' : '') +
          '</div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:4px 18px;">' +
            '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
              '<tr><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;color:#64748b;width:135px;">Full Name</td><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">' + escapeHtml_(name) + '</td></tr>' +
              '<tr><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Email</td><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;"><a href="mailto:' + escapeHtml_(email) + '" style="color:#2563eb;text-decoration:none;font-weight:500;">' + escapeHtml_(email) + '</a></td></tr>' +
              '<tr><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Phone</td><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;"><a href="tel:' + escapeHtml_(phone) + '" style="color:#2563eb;text-decoration:none;font-weight:500;">' + escapeHtml_(phone) + '</a></td></tr>' +
              '<tr><td style="padding:11px 0;' + (counselor ? 'border-bottom:1px solid #e2e8f0;' : '') + 'color:#64748b;">Preferred Contact</td><td style="padding:11px 0;' + (counselor ? 'border-bottom:1px solid #e2e8f0;' : '') + 'color:#0f172a;">' + escapeHtml_(preferredContact) + '</td></tr>' +
              (counselor ? '<tr><td style="padding:11px 0;color:#64748b;">Advisor</td><td style="padding:11px 0;font-weight:600;color:#0f172a;">' + escapeHtml_(counselor) + '</td></tr>' : '') +
            '</table>' +
          '</div>' +
          '<div style="margin-top:16px;padding:14px 18px;background:#eff6ff;border-left:4px solid #2563eb;border-radius:10px;">' +
            '<div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#1e40af;font-weight:700;margin-bottom:4px;">Message</div>' +
            '<div style="font-size:14px;line-height:1.55;color:#1e293b;">' + escapeHtml_(message || 'No additional message provided.') + '</div>' +
          '</div>' +
          '<div style="margin-top:22px;">' +
            '<a href="mailto:' + escapeHtml_(email) + '?subject=' + encodeURIComponent('Re: ' + purpose + ' - Creditor Academy') + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:11px 22px;border-radius:10px;">Reply to ' + escapeHtml_(name) + ' &rarr;</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: toList,
    replyTo: email,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
  });

  return recipients;
}

function sendCustomerCopy_(name, email, phone, purpose, message, preferredContact, counselor) {
  let extraHelpPlain = '';
  let extraHelpHtml = '';
  if (purpose.indexOf('Login') !== -1) {
    extraHelpPlain =
      '\nQuick Login Help:\n' +
      'Go to the Creditor Academy login page, click "Forgot your password?", enter your registered email, and check your inbox/spam for the reset link.\n';
    extraHelpHtml =
      '<div style="margin:18px 0;padding:14px 16px;background:#eff6ff;border-left:4px solid #2563eb;border-radius:8px;">' +
        '<div style="font-size:13px;font-weight:700;color:#1e3a8a;margin-bottom:4px;">Quick Login Help — Forgot Your Password?</div>' +
        '<div style="font-size:13px;line-height:1.5;color:#334155;">Visit the Creditor Academy login page, click <strong>"Forgot your password?"</strong>, enter your registered email, and check your inbox/spam folder for the reset link.</div>' +
      '</div>';
  }

  const bookingSectionPlain =
    '\nNeed to schedule or reschedule a 1-on-1 counselor call?\n' +
    '- Brittney: https://calendar.app.google/7nkMp75xqrSQDTHh6\n' +
    '- Angiza: https://calendar.app.google/GLeoPnEo4HTN7fcX6\n' +
    '- Rupali: https://calendar.app.google/5e8799ndTgtYtTKcA\n';

  const plainBody =
    'Hi ' + name + ',\n\n' +
    'Thank you for reaching out to Creditor Academy. Here is a copy of your submitted request:\n\n' +
    'Purpose: ' + purpose + '\n' +
    'Preferred Contact: ' + preferredContact + '\n' +
    (counselor ? 'Selected Counselor: ' + counselor + '\n' : '') +
    'Phone: ' + phone + '\n' +
    'Message: ' + (message || 'N/A') + '\n' +
    extraHelpPlain +
    bookingSectionPlain +
    '\nOur team will follow up with you shortly.\n\n' +
    'Best regards,\nCreditor Academy Team\n';

  const htmlBody =
    '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;background:#f1f5f9;padding:24px 16px;color:#0f172a;">' +
      '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 6px 20px rgba(15,23,42,0.06);">' +
        '<div style="background:linear-gradient(135deg,#0f172a,#1e3a8a);padding:22px 28px;color:#ffffff;">' +
          '<div style="font-size:11px;text-transform:uppercase;letter-spacing:1.4px;color:#93c5fd;font-weight:700;">Creditor Academy &bull; Request Confirmation</div>' +
          '<h2 style="margin:6px 0 0;font-size:20px;font-weight:700;color:#ffffff;">We Received Your Request, ' + escapeHtml_(name) + '!</h2>' +
        '</div>' +
        '<div style="padding:24px 28px 28px;">' +
          '<p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">Thank you for contacting Creditor Academy. Here is a copy of your submission:</p>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:4px 18px;">' +
            '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
              '<tr><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;color:#64748b;width:135px;">Topic</td><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">' + escapeHtml_(purpose) + '</td></tr>' +
              '<tr><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Reply Via</td><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;">' + escapeHtml_(preferredContact) + '</td></tr>' +
              (counselor ? '<tr><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Advisor</td><td style="padding:11px 0;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">' + escapeHtml_(counselor) + '</td></tr>' : '') +
              '<tr><td style="padding:11px 0;' + (message ? 'border-bottom:1px solid #e2e8f0;' : '') + 'color:#64748b;">Phone</td><td style="padding:11px 0;' + (message ? 'border-bottom:1px solid #e2e8f0;' : '') + 'color:#0f172a;">' + escapeHtml_(phone) + '</td></tr>' +
              (message ? '<tr><td style="padding:11px 0;color:#64748b;">Message</td><td style="padding:11px 0;color:#0f172a;">' + escapeHtml_(message) + '</td></tr>' : '') +
            '</table>' +
          '</div>' +
          extraHelpHtml +
          '<div style="margin-top:20px;padding:18px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;">' +
            '<div style="font-size:13px;font-weight:700;color:#1e3a8a;margin-bottom:12px;">Book or Reschedule a 1-on-1 Call:</div>' +
            '<table style="width:100%;border-collapse:separate;border-spacing:8px 0;"><tr>' +
              '<td style="width:33.33%;padding:0;"><a href="https://calendar.app.google/7nkMp75xqrSQDTHh6" style="display:block;text-align:center;padding:10px 8px;background:#2563eb;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;border-radius:8px;">Brittney &rarr;</a></td>' +
              '<td style="width:33.33%;padding:0;"><a href="https://calendar.app.google/GLeoPnEo4HTN7fcX6" style="display:block;text-align:center;padding:10px 8px;background:#2563eb;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;border-radius:8px;">Angiza &rarr;</a></td>' +
              '<td style="width:33.33%;padding:0;"><a href="https://calendar.app.google/5e8799ndTgtYtTKcA" style="display:block;text-align:center;padding:10px 8px;background:#2563eb;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;border-radius:8px;">Rupali &rarr;</a></td>' +
            '</tr></table>' +
          '</div>' +
          '<p style="margin:20px 0 0;font-size:12px;color:#94a3b8;text-align:center;">Our team will follow up with you shortly. &mdash; Creditor Academy Team</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: email,
    subject: 'We received your Creditor Academy request (' + purpose + ')',
    body: plainBody,
    htmlBody: htmlBody,
  });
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
 * Creates a tailored Gmail reply draft (or auto-sends if AUTO_SEND_CUSTOMER_REPLIES = true)
 * in Rupali's Gmail based on inquiry category, including a Gmail payment receipt check.
 */
function createGrokBotReplyDraft_(name, email, phone, purpose, message, preferredContact, counselor) {
  let replyBody = '';
  const counselorUrlMap = {
    brittney: 'https://calendar.app.google/7nkMp75xqrSQDTHh6',
    angiza: 'https://calendar.app.google/GLeoPnEo4HTN7fcX6',
    rupali: 'https://calendar.app.google/5e8799ndTgtYtTKcA',
  };

  if (purpose.indexOf('Login') !== -1) {
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thanks for reaching out about your login access. Please try these quick steps:\n' +
      '1. Go to the Creditor Academy login page.\n' +
      '2. Click "Forgot your password?" and enter your registered email (' + email + ').\n' +
      '3. Check your inbox and Spam/Junk folder for the password reset link.\n\n' +
      'If you still cannot log in, reply to this email and our support team will assist you right away.\n\n' +
      'Best regards,\nRupali\nCreditor Academy';
  } else if (purpose.indexOf('eBook') !== -1) {
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thank you for requesting our eBook / Free Trial! I have forwarded your request to Farah on our team, and you will receive your access details shortly.\n\n' +
      'If you would also like a quick 1-on-1 walkthrough, you can book a time here:\n' +
      'https://calendar.app.google/5e8799ndTgtYtTKcA\n\n' +
      'Best regards,\nRupali\nCreditor Academy';
  } else if (purpose.indexOf('Payment') !== -1) {
    let receiptNote = 'Note for Rupali: No matching receipt email was found automatically in Gmail for ' + email + '. Please verify manually before sending.';
    try {
      const threads = GmailApp.search('"' + email + '" (receipt OR payment OR invoice OR tilled OR stripe)', 0, 3);
      if (threads && threads.length > 0) {
        receiptNote = 'Note for Rupali: Found ' + threads.length + ' matching payment/receipt thread(s) in Gmail for ' + email + ' (Latest subject: "' + threads[0].getFirstMessageSubject() + '").';
      }
    } catch (searchErr) {
      receiptNote = 'Note for Rupali: Could not search Gmail receipts (' + searchErr + ').';
    }

    replyBody =
      '[' + receiptNote + ']\n\n' +
      'Hi ' + name + ',\n\n' +
      'Thank you for contacting Creditor Academy Billing. We received your payment/receipt inquiry and are reviewing your account details.\n\n' +
      'We will follow up with your confirmation/receipt update shortly.\n\n' +
      'Best regards,\nRupali\nCreditor Academy';
  } else if (purpose.indexOf('Meeting') !== -1) {
    const cLower = (counselor || 'rupali').toLowerCase();
    const chosenUrl = counselorUrlMap[cLower] || counselorUrlMap.rupali;
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thank you for booking a call with Creditor Academy! Here is your direct calendar link with ' + (counselor || 'our advisor') + ' in case you need to confirm or reschedule:\n' +
      chosenUrl + '\n\n' +
      'Looking forward to speaking with you!\n\n' +
      'Best regards,\nRupali\nCreditor Academy';
  } else {
    replyBody =
      'Hi ' + name + ',\n\n' +
      'Thank you for reaching out to Creditor Academy! We received your inquiry' +
      (preferredContact === 'Phone Call' ? ' and our team will reach out by phone at ' + phone : '') +
      '.\n\n' +
      'If you would like to pick a convenient time to talk directly, you can book here:\n' +
      'https://calendar.app.google/5e8799ndTgtYtTKcA\n\n' +
      'Best regards,\nRupali\nCreditor Academy';
  }

  const subject = 'Re: Your Creditor Academy Inquiry (' + purpose + ')';
  if (AUTO_SEND_CUSTOMER_REPLIES) {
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

  const recipient = DAILY_SUMMARY_RECIPIENT || Session.getEffectiveUser().getEmail();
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
