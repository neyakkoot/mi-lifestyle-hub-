
/*******************************************************
 * MI LIFESTYLE HUB
 * CUSTOMER & TEAM LEAD MANAGEMENT SYSTEM
 * Google Apps Script Backend
 *******************************************************/

const CONFIG = {
  SPREADSHEET_ID: '1gil6EJxtF1CEQ0BstQa6zEPb0iYSjAf3i2S353086sY',
  SHEET_NAME: 'தாள்1',

  ADMIN_EMAIL: 'Sathiyarajkkt@gmail.com',

  PRICE_LIST_URL: 'https://share.google/NED2u3p8d3LeXwgxD',

  WHATSAPP_NUMBER: '916369413436',

  MAX_TEXT: 500
};

// Google Sheet Column Headings
const HEADERS = [
  'Created At',
  'Name',
  'WhatsApp',
  'City',
  'Interest',
  'Occupation',
  'Email',
  'Lead Type',
  'Source',
  'Referral',
  'Message',
  'Status',
  'Admin Notes',
  'Next Follow-up'
];


/*******************************************************
 * GET REQUEST
 *******************************************************/

function doGet() {

  return ContentService
    .createTextOutput(
      'Mi Lifestyle Hub Backend is Active'
    )
    .setMimeType(ContentService.MimeType.TEXT);

}


/*******************************************************
 * POST REQUEST
 *******************************************************/

function doPost(e) {

  try {

    const p = (e && e.parameter)
      ? e.parameter
      : {};

    const lead = validateLead_(p);

    const lock = LockService.getScriptLock();

    lock.waitLock(15000);

    try {

      const sheet = getLeadSheet_();

      sheet.appendRow([

        new Date(),

        safeCell_(lead.name),

        safeCell_(lead.whatsapp),

        safeCell_(lead.city),

        safeCell_(lead.interest),

        safeCell_(lead.occupation),

        safeCell_(lead.email),

        safeCell_(lead.leadType),

        safeCell_(lead.source),

        safeCell_(lead.referral),

        safeCell_(lead.message),

        'New',

        '',

        ''

      ]);

    } finally {

      lock.releaseLock();

    }

    // Admin Notification
    sendAdminNotice_(lead);

    // Customer Welcome Email
    if (lead.email) {

      sendWelcome_(lead);

    }

    return ContentService
      .createTextOutput('Success')
      .setMimeType(ContentService.MimeType.TEXT);

  } catch (err) {

    console.error(err.stack || err);

    return ContentService
      .createTextOutput(
        'Submission could not be processed.'
      )
      .setMimeType(ContentService.MimeType.TEXT);

  }

}


/*******************************************************
 * GOOGLE SHEET INITIALIZATION
 *******************************************************/

function getLeadSheet_() {

  const ss = SpreadsheetApp.openById(
    CONFIG.SPREADSHEET_ID
  );

  let sheet = ss.getSheetByName(
    CONFIG.SHEET_NAME
  );

  if (!sheet) {

    sheet = ss.insertSheet(
      CONFIG.SHEET_NAME
    );

  }

  if (sheet.getLastRow() === 0) {

    sheet.getRange(
      1,
      1,
      1,
      HEADERS.length
    ).setValues([HEADERS]);

  } else {

    const firstCell = sheet
      .getRange(1, 1)
      .getDisplayValue()
      .trim();

    // Preserve all existing enquiry records.
    if (firstCell !== HEADERS[0]) {

      sheet.insertRowBefore(1);

      sheet.getRange(
        1,
        1,
        1,
        HEADERS.length
      ).setValues([HEADERS]);

    } else if (
      sheet.getLastColumn() < HEADERS.length
    ) {

      sheet.getRange(
        1,
        1,
        1,
        HEADERS.length
      ).setValues([HEADERS]);

    }

  }

  sheet.setFrozenRows(1);

  return sheet;

}


/*******************************************************
 * VALIDATION
 *******************************************************/

function validateLead_(p) {

  const name = clean_(p.name, 100);

  const whatsapp = clean_(p.whatsapp, 25);

  const city = clean_(p.city, 100);

  const email = clean_(p.email, 150)
    .toLowerCase();

  const interest = clean_(p.interest, 120);

  if (
    !name ||
    !whatsapp ||
    !city ||
    !email ||
    !interest
  ) {

    throw new Error(
      'Required fields are missing.'
    );

  }

  if (
    !/^[0-9+()\s-]{10,20}$/.test(whatsapp)
  ) {

    throw new Error(
      'Invalid WhatsApp number.'
    );

  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {

    throw new Error(
      'Invalid email address.'
    );

  }

  const allowedTypes = [
    'product',
    'business',
    'both'
  ];

  const submittedType = clean_(
    p.leadType,
    20
  );

  const leadType = allowedTypes.includes(
    submittedType
  )
    ? submittedType
    : (
        interest.includes('இரண்டும்')
          ? 'both'
          : (
              interest.includes('தொழில்')
                ? 'business'
                : 'product'
            )
      );

  return {

    name: name,

    whatsapp: whatsapp,

    city: city,

    email: email,

    interest: interest,

    leadType: leadType,

    occupation: clean_(
      p.occupation,
      120
    ),

    source: clean_(
      p.source || 'website',
      80
    ),

    referral: clean_(
      p.referral,
      100
    ),

    message: clean_(
      p.message,
      CONFIG.MAX_TEXT
    )

  };

}


/*******************************************************
 * CLEAN USER INPUT
 *******************************************************/

function clean_(value, max) {

  return String(
    value == null ? '' : value
  )
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

}


/*******************************************************
 * GOOGLE SHEET FORMULA PROTECTION
 *******************************************************/

function safeCell_(value) {

  const s = String(
    value == null ? '' : value
  );

  return /^[=+\-@]/.test(s)
    ? "'" + s
    : s;

}


/*******************************************************
 * ADMIN EMAIL NOTIFICATION
 *******************************************************/

function sendAdminNotice_(lead) {

  const subject =
    'புதிய Mi Lifestyle விசாரணை: ' +
    lead.name;

  const body = [

    'புதிய விசாரணை பதிவு செய்யப்பட்டுள்ளது.',

    '',

    'பெயர்: ' + lead.name,

    'WhatsApp: ' + lead.whatsapp,

    'மின்னஞ்சல்: ' + lead.email,

    'ஊர்: ' + lead.city,

    'ஆர்வம்: ' + lead.interest,

    'வகை: ' + lead.leadType,

    'பணி / படிப்பு: ' + lead.occupation,

    'Source: ' + lead.source,

    'Referral: ' + lead.referral,

    'கூடுதல் தகவல்: ' + lead.message

  ].join('\n');

  MailApp.sendEmail(
    CONFIG.ADMIN_EMAIL,
    subject,
    body
  );

}


/*******************************************************
 * CUSTOMER WELCOME EMAIL
 *******************************************************/

function sendWelcome_(lead) {

  const subject =
    'நல்வரவு ' +
    lead.name +
    ' — Mi Lifestyle Hub விசாரணை';

  const body = [

    'வணக்கம் ' + lead.name + ',',

    '',

    'Mi Lifestyle தயாரிப்புகள் மற்றும் வணிக வாய்ப்பு குறித்து விசாரித்தமைக்கு நன்றி.',

    '',

    '1. அதிகாரப்பூர்வ தயாரிப்பு விலைப்பட்டியல்:',

    CONFIG.PRICE_LIST_URL,

    '',

    '2. WhatsApp தொடர்புக்கு:',

    'https://wa.me/' +
    CONFIG.WHATSAPP_NUMBER,

    '',

    'தயாரிப்புகள், தகுதி, விதிமுறைகள் மற்றும் செலவுகள் தொடர்பான விவரங்களைச் சரிபார்த்துப் புரிந்துகொண்டு முடிவெடுக்கவும்.',

    '',

    'வருமானம் அல்லது மருத்துவப் பலன் உறுதி செய்யப்படாது.',

    '',

    'அன்புடன்,',

    'முனைவர் த. சத்தியராஜ்',

    'கோயம்புத்தூர்'

  ].join('\n');

  MailApp.sendEmail(
    lead.email,
    subject,
    body
  );

}
