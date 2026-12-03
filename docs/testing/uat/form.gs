/**
 * NotaLah UAT Google Forms builder (#86). Source: forms/respondent-form.md, forms/expert-form.md, consent.md.
 *
 * How to run:
 * 1. Open https://script.google.com, choose New project and paste this whole file over the default code.
 * 2. Pick buildUatForm in the function list and press Run (authorise the Forms and Drive prompts once).
 * 3. Open the Execution log and copy the edit and published URLs.
 * 4. Optional, for the expert round: run buildExpertForm the same way.
 * 5. Preview each form, submit one test response, then delete it. Each run creates a new form.
 *
 * Collect no emails and require no sign-in: setRequireLogin is Workspace-only (skipped on personal accounts, whose forms
 * never require sign-in); a Workspace admin policy may force sign-in or limit-to-domain regardless of this script.
 */

var SUS = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to be able to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.'
];

var RESPONDENT_CONSENT =
  'NotaLah is a note-sharing platform built as a final-year project at Asia Pacific University of Technology & ' +
  'Innovation (APU) by Lim Qi Cai (TP072229@mail.apu.edu.my, +60 12-317 6838), supervised by Dr. Kuan Yikk Junn.\n\n' +
  'You will try a few tasks in the app (about 10 to 15 minutes) and answer this form. The software is being tested, ' +
  'not you.\n\n' +
  'No name, email address, student number or recording is collected. Your answers and comment are reported ' +
  'anonymously in the project report. With only one lecturer taking part, the lecturer\'s answers may be ' +
  'recognisable.\n\n' +
  'Taking part is voluntary. You may stop at any time before pressing Submit. After you submit, your answers cannot ' +
  'be identified and so cannot be withdrawn. If you use the AI slide assistant, the text you paste is sent to a ' +
  'third-party AI provider (Groq); do not paste personal information.';

var EXPERT_CONSENT =
  'NotaLah is a note-sharing platform built as a final-year project at APU by Lim Qi Cai ' +
  '(TP072229@mail.apu.edu.my, +60 12-317 6838), supervised by Dr. Kuan Yikk Junn. You are invited to try it with a ' +
  'lecturer account and give your professional view (about 15 to 20 minutes, in your own time).\n\n' +
  'With your consent, your name, position and organisation appear in the project report, with your ratings and ' +
  'comments, and you are thanked in the acknowledgements. You may take part without being named. Taking part is ' +
  'voluntary, unpaid, and you may withdraw by telling the researcher up to 11 December 2026. Do not enter personal ' +
  'or confidential information into the app. If you use the AI slide assistant, pasted text is sent to a third-party ' +
  'AI provider (Groq).';

function baseForm_(title, confirmation) {
  var f = FormApp.create(title);
  f.setCollectEmail(false);
  // Workspace-only setting; personal Google accounts throw "not supported" and never require sign-in anyway.
  try { f.setRequireLogin(false); } catch (e) { Logger.log("setRequireLogin skipped: " + e.message); }
  f.setLimitOneResponsePerUser(false);
  f.setProgressBar(true);
  f.setConfirmationMessage(confirmation);
  return f;
}

function log_(f) {
  Logger.log('Edit URL: ' + f.getEditUrl());
  Logger.log('Published URL: ' + f.getPublishedUrl());
}

function mc_(f, title, options, required) {
  return f.addMultipleChoiceItem().setTitle(title).setChoiceValues(options).setRequired(required !== false);
}

function scale_(f, title, required) {
  return f.addScaleItem().setTitle(title).setBounds(1, 5)
    .setLabels('Strongly disagree', 'Strongly agree').setRequired(required !== false);
}

function para_(f, title, required) {
  return f.addParagraphTextItem().setTitle(title).setRequired(!!required);
}

function sus_(f) {
  // One multiple-choice grid, as the pack specifies (respondent-form.md F, expert-form.md C).
  f.addGridItem().setTitle('Rate each statement: 1 = strongly disagree, 5 = strongly agree.')
    .setHelpText('Answer every row; choose 3 if unsure.')
    .setRows(SUS.map(function (s, i) { return (i + 1) + '. ' + s; }))
    .setColumns(['1', '2', '3', '4', '5'])
    .setRequired(true);
}

function taskGrid_(f, rows) {
  return f.addGridItem().setTitle('Tasks')
    .setRows(rows)
    .setColumns(['Done without help', 'Done with help', 'Not done', 'Not tried'])
    .setRequired(true);
}

function consentChoices_(item) {
  item.setChoices([
    item.createChoice('I agree', FormApp.PageNavigationType.CONTINUE),
    item.createChoice('I do not agree', FormApp.PageNavigationType.SUBMIT)
  ]);
}

function buildUatForm() {
  var f = baseForm_('NotaLah user acceptance test', 'Thank you for testing NotaLah.');

  // A. Consent (first page; "I do not agree" submits)
  f.addSectionHeaderItem().setTitle('A. Consent').setHelpText(RESPONDENT_CONSENT);
  var consent = f.addMultipleChoiceItem()
    .setTitle('I am 18 or over, I have read the above and I agree to take part.').setRequired(true);

  // B. About you
  f.addPageBreakItem().setTitle('B. About you');
  mc_(f, 'Gender', ['Male', 'Female', 'Prefer not to say']);
  mc_(f, 'Age group', ['18 to 22', '23 to 28', '29 to 39', '40 or over']);
  f.addTextItem().setTitle('Programme or field').setRequired(true);
  mc_(f, 'Year of study', ['Foundation or diploma', 'Year 1', 'Year 2', 'Year 3 or above', 'Postgraduate', 'Not a student']);
  var role = f.addMultipleChoiceItem().setTitle('Role during testing').setRequired(true);

  // C1-C3 task sections, one per role card
  var pC1 = f.addPageBreakItem().setTitle('C1. Your tasks (student)');
  taskGrid_(f, [
    'S1 Register, log in and complete my profile',
    'S4 Find notes by module code and by hashtag',
    'S3 Browse both feeds and comment on a note',
    'S2 Create, save and publish a note',
    'S5 Message the author of a note'
  ]);
  var pC2 = f.addPageBreakItem().setTitle('C2. Your tasks (lecturer)');
  taskGrid_(f, [
    'L1 Register as a lecturer and log in after approval',
    'L4 Filter search results to lecturer content',
    'S3L Browse both feeds',
    'L2 Super Like a student note with a remark',
    'L3 Comment on a note and see it pinned',
    'L5 Report a note'
  ]);
  var pC3 = f.addPageBreakItem().setTitle('C3. Your tasks (administrator)');
  taskGrid_(f, [
    'A1 Approve and reject lecturer applications',
    'A2 Resolve reported notes',
    'A3 Restrict and reinstate a user'
  ]);

  // D. Ranked feed vs newest-first
  var pD = f.addPageBreakItem().setTitle('D. Ranked feed and newest-first list')
    .setHelpText('Feed is ranked for you. Following shows newest first.');
  mc_(f, 'Which list did you look at first?', ['Feed', 'Following']);
  mc_(f, 'Which topic did you pick?', ['Operating Systems and Networks', 'Agile Software Development']);
  var counts = ['0', '1', '2', '3', '4', '5'];
  mc_(f, 'In Feed, skip the two notes you liked and take the first five others. How many were from your topic?', counts);
  mc_(f, 'The same count for Following.', counts);
  scale_(f, 'The notes shown first in Feed were relevant to my interests.');
  scale_(f, 'The notes shown first in Following were relevant to my interests.');
  scale_(f, 'I am satisfied with the notes Feed recommended.');
  scale_(f, 'I am satisfied with the notes Following showed.');
  mc_(f, 'Which would you rather use to find study notes?', ['Feed', 'Following', 'No preference']);
  f.addCheckboxItem().setTitle('In Feed, what should count for more?').setRequired(true)
    .setChoiceValues(['Notes on my topics', 'Newer notes', 'Lecturer-verified notes', 'Popular notes', 'Nothing, it is about right']);
  f.addCheckboxItem().setTitle('In Feed, did any note rank too high?').setRequired(true)
    .setChoiceValues(['Yes, mainly because it was popular', 'Yes, although it was old', 'Yes, although it was not on my topic', 'No']);

  // E. NotaLah
  var pE = f.addPageBreakItem().setTitle('E. NotaLah')
    .setHelpText('1 = strongly disagree, 5 = strongly agree.');
  scale_(f, 'NotaLah let me do my tasks and helps with finding, trusting and sharing study notes.');
  scale_(f, 'Pages, the feed and search responded quickly.');
  scale_(f, 'I trust that only the right people can change content, and how messages from strangers are handled.');
  scale_(f, 'I did not meet errors, crashes or wrong results.');
  scale_(f, 'A feed of short slide notes is a useful way to study.');
  scale_(f, 'Lecturer verification and "Why this note?" help me decide which notes to trust.');

  // F. SUS
  f.addPageBreakItem().setTitle('F. System Usability Scale');
  sus_(f);

  // G. Study apps
  f.addPageBreakItem().setTitle('G. Study apps');
  var apps = ['1', '2', '3', '4', '5 or more'];
  mc_(f, 'In a typical study session, how many separate apps do you use for notes, finding material, comments and messaging?', apps);
  mc_(f, 'If NotaLah did your notes, search, comments and messaging, how many apps would you still use, counting NotaLah?', apps);

  // H. Comment
  f.addPageBreakItem().setTitle('H. Comment');
  para_(f, 'What should be improved, or what did you like? Do not write your name.', false);

  // Branching, set once every page exists
  consentChoices_(consent);
  role.setChoices([
    role.createChoice('Student', pC1),
    role.createChoice('Lecturer', pC2),
    role.createChoice('Student acting as administrator', pC3)
  ]);
  // setGoToPage on a page break sets where the page BEFORE it goes on completion.
  pC2.setGoToPage(pD); // end of C1 (student) -> D
  pC3.setGoToPage(pD); // end of C2 (lecturer) -> D
  pD.setGoToPage(pE);  // end of C3 (administrator) -> E, skipping D

  log_(f);
}

function buildExpertForm() {
  var f = baseForm_('NotaLah expert review',
    'Thank you for your time and your expertise. Your review helps assess NotaLah for real teaching use.');

  // A. Consent
  f.addSectionHeaderItem().setTitle('A. Consent').setHelpText(EXPERT_CONSENT);
  var consent = f.addMultipleChoiceItem().setTitle('I have read the above and agree to take part.').setRequired(true);

  // Own page, so "I do not agree" submits without answering it
  f.addPageBreakItem().setTitle('A. Consent: how to refer to you');
  mc_(f, 'How may I refer to you?', ['By name, position and organisation, and thank me', 'By role only, do not name me']);

  // B. About you
  f.addPageBreakItem().setTitle('B. About you');
  f.addTextItem().setTitle('Name (leave blank if you chose role only)');
  f.addTextItem().setTitle('Position and organisation (position only if role only)').setRequired(true);
  mc_(f, 'Years of teaching or tutoring', ['Under 2', '2 to 5', '6 to 10', 'Over 10']);
  f.addTextItem().setTitle('Date and time you tested, with start and end time').setRequired(true);

  // C. SUS
  f.addPageBreakItem().setTitle('C. System Usability Scale')
    .setHelpText('Tasks to try first (lecturer card, about 10 minutes; use made-up details):\n' +
      'L1 Register a lecturer account and log in once it is approved.\n' +
      'L2 Super Like a student note with a short remark.\n' +
      'L3 Comment on a note and see your comment pinned.\n' +
      'L4 Search a module and turn on Lecturer content only.\n' +
      'L5 Report a note (an exercise: the note is not copied).');
  sus_(f);

  // D. Teaching use
  f.addPageBreakItem().setTitle('D. Teaching use');
  scale_(f, 'NotaLah would be useful for supporting my teaching.');
  para_(f, 'Why?');
  scale_(f, 'The notes and any AI-drafted slides I saw were accurate enough for students to study from.');
  para_(f, 'What worried you?');
  scale_(f, 'Lecturer verification (Super Like, pinned comment) is clear and would help students judge a note.');
  para_(f, 'What would you change?');
  scale_(f, 'The order of the ranked feed, with "Why this note?", is sensible for study use.');

  // E. Overall rating: the four course UAT categories (Objectives Met, Performance, Security, Error-Free), worded as
  // the respondent form's section E so the two sets can be compared.
  f.addPageBreakItem().setTitle('E. Overall rating')
    .setHelpText('1 = strongly disagree, 5 = strongly agree.');
  scale_(f, 'Objectives met: NotaLah let me do my tasks and helps with finding, trusting and sharing study notes.');
  scale_(f, 'Performance: pages, the feed and search responded quickly.');
  scale_(f, 'Security: I trust that only the right people can change content, and how messages from strangers are handled.');
  scale_(f, 'Error-free: I did not meet errors, crashes or wrong results.');

  // F. Comments
  f.addPageBreakItem().setTitle('F. Comments');
  para_(f, 'Any other comments or concerns.', false);

  consentChoices_(consent);

  log_(f);
}
