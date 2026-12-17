interface HelpTopic {
  title: string;
  intro: string;
  tips: { title: string; body: string }[];
}

const TOPICS: Record<string, HelpTopic> = {
  overview: {
    title: 'Overview',
    intro: 'Shortcuts, key numbers and visit trends for the clinic.',
    tips: [
      { title: 'Shortcut cards', body: 'Each card shows a live count for that area. Click one to jump straight there.' },
      {
        title: 'Abnormal results',
        body: 'Results outside their reference range that nobody has reviewed yet. Critical results appear first on the Lab Results page.',
      },
      {
        title: 'Visit trends',
        body: 'Office visits include wellness, check-up and vaccine visits. Urgent & ER includes urgent care, emergency and hospital stays.',
      },
      { title: 'Release Notes', body: 'What changed in recent releases.' },
    ],
  },
  schedule: {
    title: "Today's Schedule",
    intro: 'Everyone booked for today, in time order.',
    tips: [
      { title: 'Check-in', body: 'Click Check in when the patient arrives and Complete when the visit ends. Changes reset when you refresh.' },
      { title: 'No-shows', body: 'Past appointments that were never checked in are marked No-show.' },
    ],
  },
  activity: {
    title: 'Access Log',
    intro: 'An audit trail of sign-ins and every time someone opened, printed or exported patient data.',
    tips: [
      {
        title: 'Severity',
        body: 'Info is routine activity. Warning needs a look, such as exports or role changes. Critical needs action now, such as emergency access to a restricted chart.',
      },
      { title: 'Filtering', body: 'Use the tabs to show one severity at a time.' },
    ],
  },
  patients: {
    title: 'Patients',
    intro: 'Everyone registered at the clinic, sorted by last name.',
    tips: [
      { title: 'Search', body: 'Search by name, email or MRN. Press / anywhere to jump to search.' },
      { title: 'Status', body: 'New patients registered in the last 90 days. Inactive patients have not been seen in over a year.' },
      { title: 'Chart', body: 'Click a row to open the patient chart.' },
    ],
  },
  chart: {
    title: 'Patient chart',
    intro: 'Problems, medications, allergies, vitals, labs, immunizations and visits for a single patient.',
    tips: [
      { title: 'Allergies', body: 'Allergies are listed at the top of the chart. Severe reactions are shown in red.' },
      { title: 'Codes', body: 'Problems and allergies use SNOMED CT codes, labs use LOINC and vaccines use CVX.' },
      { title: 'Notes', body: 'Add notes from calls and visits. Notes reset when you refresh.' },
    ],
  },
  appointments: {
    title: 'Appointments',
    intro: 'Upcoming visits across all providers, grouped by day.',
    tips: [
      { title: 'Time range', body: 'Switch between the next 7, 30 and 90 days.' },
      { title: 'Confirming', body: 'Mark a visit as confirmed once the patient replies to their reminder. Changes reset when you refresh.' },
    ],
  },
  encounters: {
    title: 'Encounters',
    intro: 'Every visit on record, newest first.',
    tips: [
      {
        title: 'Types',
        body: 'Wellness is a yearly checkup, Office visit is a follow-up or sick visit, and Outpatient covers short visits such as vaccines.',
      },
      { title: 'Filters', body: 'Search by patient, MRN or reason, or filter by visit type.' },
    ],
  },
  results: {
    title: 'Lab Results',
    intro: 'Results from the last 90 days, with critical and abnormal results first.',
    tips: [
      {
        title: 'Flags',
        body: 'High and Low are outside the reference range. Critical results are far enough outside it to need same-day follow-up.',
      },
      { title: 'Reviewing', body: 'Open a result to see its trend, then mark it or the whole panel as reviewed. Changes reset when you refresh.' },
    ],
  },
  inbox: {
    title: 'Inbox',
    intro: 'Messages from patients, such as refill requests, questions and forms.',
    tips: [
      { title: 'Status tabs', body: 'Open is new, In progress is being worked, Waiting on patient needs a reply from them.' },
      { title: 'Priority', body: 'Use the priority filter to handle Urgent and High messages first.' },
    ],
  },
  providers: {
    title: 'Providers',
    intro: 'Clinicians at each site, with their patient panel and open work.',
    tips: [
      { title: 'Panel', body: 'The number of active patients who list this provider as their primary care provider.' },
      { title: 'Open work', body: 'To review counts lab results waiting for sign-off. Messages counts open patient messages.' },
    ],
  },
  population: {
    title: 'Reports · Population',
    intro: 'Who the clinic serves: ages, chronic conditions and how patients use care.',
    tips: [
      { title: 'Chronic conditions', body: 'The five most common long-term conditions and the share of active patients who have each one.' },
      { title: 'Visits by type', body: 'All visits in the last 12 months, grouped by encounter type.' },
    ],
  },
  quality: {
    title: 'Reports · Quality',
    intro: 'How well the clinic is meeting common care goals.',
    tips: [
      { title: 'Rates', body: 'Each rate is the share of eligible patients who meet the goal. The dark line on each bar marks the target.' },
      { title: 'Blood pressure control', body: 'Counts patients with hypertension whose most recent reading was below 140/90.' },
    ],
  },
  immunizations: {
    title: 'Reports · Immunizations',
    intro: 'Vaccine coverage for patients who are eligible by age.',
    tips: [{ title: 'Time windows', body: 'Flu counts this season only, COVID-19 the last 12 months and Td the last 10 years.' }],
  },
  settings: {
    title: 'Settings',
    intro: 'Your profile, notification preferences, clinic details and security.',
    tips: [
      { title: 'Saving', body: 'Each tab has its own Save button. Changes reset when you refresh.' },
      { title: 'Profile', body: 'Changing your name or email updates the account menu right away.' },
      { title: 'Notifications', body: 'Turn each type on or off separately for email and in-app.' },
    ],
  },
  general: {
    title: 'Getting around',
    intro: 'Carefold is a demo clinic portal for patients, visits, results and messages.',
    tips: [
      { title: 'Navigation', body: 'Use the sidebar to move between areas. The button at the top-left collapses it.' },
      { title: 'Search', body: 'Press / to search patients by name or MRN.' },
    ],
  },
};

export function helpFor(pathname: string, search: string): HelpTopic {
  const tab = new URLSearchParams(search).get('tab');
  if (pathname === '/') {
    if (tab === 'schedule') return TOPICS.schedule;
    if (tab === 'activity') return TOPICS.activity;
    return TOPICS.overview;
  }
  if (pathname.startsWith('/patients/')) return TOPICS.chart;
  if (pathname.startsWith('/patients')) return TOPICS.patients;
  if (pathname.startsWith('/appointments')) return TOPICS.appointments;
  if (pathname.startsWith('/encounters')) return TOPICS.encounters;
  if (pathname.startsWith('/results')) return TOPICS.results;
  if (pathname.startsWith('/inbox')) return TOPICS.inbox;
  if (pathname.startsWith('/providers')) return TOPICS.providers;
  if (pathname.startsWith('/reports')) {
    if (tab === 'quality') return TOPICS.quality;
    if (tab === 'immunizations') return TOPICS.immunizations;
    return TOPICS.population;
  }
  if (pathname.startsWith('/settings')) return TOPICS.settings;
  return TOPICS.general;
}
