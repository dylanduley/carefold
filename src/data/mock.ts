import { faker } from '@faker-js/faker/locale/en';

faker.seed(2026);

export type EncounterClass = 'wellness' | 'ambulatory' | 'outpatient' | 'urgentcare' | 'emergency' | 'inpatient';
type PatientStatus = 'Active' | 'New' | 'Inactive';
type LabFlag = 'Normal' | 'High' | 'Low' | 'Critical';
export type AppointmentStatus = 'Scheduled' | 'Confirmed' | 'Checked in' | 'Completed' | 'No-show';
export type MessageStatus = 'Open' | 'In progress' | 'Waiting on patient' | 'Closed';
export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type Severity = 'Info' | 'Warning' | 'Critical';

export const ENCOUNTER_CLASS_LABEL: Record<EncounterClass, string> = {
  wellness: 'Wellness',
  ambulatory: 'Office visit',
  outpatient: 'Outpatient',
  urgentcare: 'Urgent care',
  emergency: 'Emergency',
  inpatient: 'Inpatient',
};
export const ENCOUNTER_CLASSES = Object.keys(ENCOUNTER_CLASS_LABEL) as EncounterClass[];
export const PATIENT_STATUSES: PatientStatus[] = ['Active', 'New', 'Inactive'];
export const MESSAGE_STATUSES: MessageStatus[] = ['Open', 'In progress', 'Waiting on patient', 'Closed'];
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];

export interface Provider {
  id: string;
  name: string;
  credential: string;
  specialty: string;
  email: string;
  phone: string;
  site: string;
  joined: Date;
  status: 'Active' | 'On leave';
}

export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  sex: 'Female' | 'Male';
  birthDate: Date;
  email: string;
  phone: string;
  city: string;
  state: string;
  providerId: string;
  since: Date;
  status: PatientStatus;
}

interface Condition {
  id: string;
  patientId: string;
  code: string;
  description: string;
  start: Date;
  stop: Date | null;
  chronic: boolean;
}

interface Medication {
  id: string;
  patientId: string;
  description: string;
  reason: string;
  start: Date;
  stop: Date | null;
}

interface Allergy {
  id: string;
  patientId: string;
  code: string;
  description: string;
  category: 'Food' | 'Medication' | 'Environment';
  reaction: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
}

export interface Immunization {
  id: string;
  patientId: string;
  code: string;
  description: string;
  date: Date;
}

export interface Encounter {
  id: string;
  patientId: string;
  providerId: string;
  encounterClass: EncounterClass;
  code: string;
  description: string;
  reason: string | null;
  start: Date;
  durationMin: number;
}

interface Vital {
  encounterId: string;
  patientId: string;
  date: Date;
  systolic: number;
  diastolic: number;
  heartRate: number;
  weightKg: number;
  bmi: number;
}

export interface LabResult {
  id: string;
  patientId: string;
  providerId: string;
  encounterId: string;
  date: Date;
  code: string;
  test: string;
  value: number;
  units: string;
  low: number | null;
  high: number | null;
  flag: LabFlag;
  reviewed: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  providerId: string;
  start: Date;
  durationMin: number;
  type: string;
  status: AppointmentStatus;
}

export interface Message {
  id: string;
  patientId: string;
  providerId: string;
  subject: string;
  category: string;
  priority: Priority;
  status: MessageStatus;
  created: Date;
}

interface AccessEvent {
  id: string;
  time: Date;
  user: string;
  action: string;
  patientId: string | null;
  severity: Severity;
  ip: string;
  location: string;
}

interface Notification {
  id: string;
  title: string;
  body: string;
  time: Date;
  read: boolean;
  to?: string;
}

interface Release {
  version: string;
  date: Date;
  items: { tag: 'New' | 'Improved' | 'Fixed'; text: string }[];
}

const DAY = 24 * 3600 * 1000;
const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * DAY);
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const addYears = (d: Date, n: number) => {
  const r = new Date(d);
  r.setFullYear(r.getFullYear() + n);
  return r;
};
const atHour = (d: Date, hour: number, minute = 0) => {
  const r = new Date(d);
  r.setHours(hour, minute, 0, 0);
  return r;
};
const round1 = (n: number) => Math.round(n * 10) / 10;
const later = (a: Date, b: Date) => (a > b ? a : b);

export const ageOn = (birth: Date, on: Date = now) => Math.floor((on.getTime() - birth.getTime()) / (365.25 * DAY));

const STATES = ['NY', 'NJ', 'PA', 'MA', 'CT', 'OH', 'IL', 'MI', 'NC', 'GA', 'FL', 'TX', 'CO', 'AZ', 'CA', 'WA'];
const SITES = ['Riverside', 'Northgate', 'Lakeview'];
const fakePhone = () => `(${faker.number.int({ min: 201, max: 989 })}) 555-01${faker.string.numeric(2)}`;

const PROVIDER_ROLES: [string, string][] = [
  ['Family Medicine', 'MD'],
  ['Internal Medicine', 'MD'],
  ['Family Medicine', 'DO'],
  ['Pediatrics', 'MD'],
  ['Family Medicine', 'NP'],
  ['Internal Medicine', 'NP'],
  ['Family Medicine', 'PA'],
  ['Geriatrics', 'MD'],
  ['Pediatrics', 'NP'],
  ['Internal Medicine', 'DO'],
];

export const providers: Provider[] = PROVIDER_ROLES.map(([specialty, credential], i) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    id: `PR-${201 + i}`,
    name: `${firstName} ${lastName}`,
    credential,
    specialty,
    email: faker.internet.exampleEmail({ firstName, lastName }).toLowerCase(),
    phone: fakePhone(),
    site: SITES[i % SITES.length],
    joined: faker.date.past({ years: 12 }),
    status: i === 6 ? 'On leave' : 'Active',
  };
});

const pediatricProviders = providers.filter((p) => p.specialty === 'Pediatrics');
const adultProviders = providers.filter((p) => p.specialty !== 'Pediatrics' && p.status === 'Active');

export const patients: Patient[] = Array.from({ length: 120 }, (_, i) => {
  const sex = faker.helpers.arrayElement<Patient['sex']>(['Female', 'Male']);
  const firstName = faker.person.firstName(sex === 'Female' ? 'female' : 'male');
  const lastName = faker.person.lastName();
  const [min, max] = faker.helpers.weightedArrayElement<[number, number]>([
    { weight: 15, value: [1, 17] },
    { weight: 30, value: [18, 39] },
    { weight: 35, value: [40, 64] },
    { weight: 20, value: [65, 92] },
  ]);
  const birthDate = faker.date.birthdate({ mode: 'age', min, max });
  const status = faker.helpers.weightedArrayElement<PatientStatus>([
    { weight: 8, value: 'Active' },
    { weight: 1, value: 'New' },
    { weight: 1, value: 'Inactive' },
  ]);
  const earliest = later(birthDate, addYears(now, -12));
  const since =
    status === 'New' ? faker.date.recent({ days: 90 }) : faker.date.between({ from: earliest, to: daysAgo(120) });
  const age = ageOn(birthDate);
  return {
    id: `PT-${1001 + i}`,
    mrn: String(482100 + i * 37).padStart(7, '0'),
    firstName,
    lastName,
    sex,
    birthDate,
    email: faker.internet.exampleEmail({ firstName, lastName }).toLowerCase(),
    phone: fakePhone(),
    city: faker.location.city(),
    state: faker.helpers.arrayElement(STATES),
    providerId: faker.helpers.arrayElement(age < 18 ? pediatricProviders : adultProviders).id,
    since,
    status,
  };
});

interface ChronicSpec {
  code: string;
  description: string;
  minAge: number;
  p: number;
  meds: string[];
}

const CHRONIC: ChronicSpec[] = [
  { code: '59621000', description: 'Essential hypertension', minAge: 30, p: 0.3, meds: ['Lisinopril 10 MG Oral Tablet', 'Amlodipine 5 MG Oral Tablet'] },
  { code: '55822004', description: 'Hyperlipidemia', minAge: 35, p: 0.25, meds: ['Simvastatin 20 MG Oral Tablet'] },
  { code: '44054006', description: 'Diabetes mellitus type 2', minAge: 35, p: 0.13, meds: ['Metformin 500 MG Extended Release Oral Tablet'] },
  { code: '15777000', description: 'Prediabetes', minAge: 25, p: 0.15, meds: [] },
  { code: '162864005', description: 'Body mass index 30+ - obesity', minAge: 18, p: 0.2, meds: [] },
  { code: '195967001', description: 'Asthma', minAge: 4, p: 0.1, meds: ['Albuterol 0.09 MG/ACTUAT Metered Dose Inhaler', 'Fluticasone 0.044 MG/ACTUAT Metered Dose Inhaler'] },
  { code: '35489007', description: 'Depressive disorder', minAge: 16, p: 0.1, meds: ['Sertraline 50 MG Oral Tablet'] },
  { code: '53741008', description: 'Coronary heart disease', minAge: 50, p: 0.07, meds: ['Aspirin 81 MG Oral Tablet', 'Simvastatin 20 MG Oral Tablet'] },
  { code: '64859006', description: 'Osteoporosis', minAge: 55, p: 0.08, meds: ['Alendronate 70 MG Oral Tablet'] },
  { code: '271737000', description: 'Anemia', minAge: 12, p: 0.05, meds: ['Ferrous sulfate 325 MG Oral Tablet'] },
];

export const CHRONIC_CONDITIONS = CHRONIC.map(({ code, description }) => ({ code, description }));

interface AcuteSpec {
  code: string;
  description: string;
  encounterClass: EncounterClass;
  med: string;
}

const ACUTE: AcuteSpec[] = [
  { code: '444814009', description: 'Viral sinusitis', encounterClass: 'ambulatory', med: 'Acetaminophen 325 MG Oral Tablet' },
  { code: '43878008', description: 'Streptococcal sore throat', encounterClass: 'urgentcare', med: 'Amoxicillin 500 MG Oral Capsule' },
  { code: '10509002', description: 'Acute bronchitis', encounterClass: 'ambulatory', med: 'Acetaminophen 325 MG Oral Tablet' },
  { code: '233604007', description: 'Pneumonia', encounterClass: 'urgentcare', med: 'Azithromycin 250 MG Oral Tablet' },
  { code: '44465007', description: 'Sprain of ankle', encounterClass: 'urgentcare', med: 'Ibuprofen 400 MG Oral Tablet' },
  { code: '65966004', description: 'Fracture of forearm', encounterClass: 'emergency', med: 'Ibuprofen 400 MG Oral Tablet' },
];

export const conditions: Condition[] = [];
export const medications: Medication[] = [];
const acuteEpisodes: { patientId: string; spec: AcuteSpec; start: Date }[] = [];

let conditionSeq = 0;
let medicationSeq = 0;

for (const p of patients) {
  const age = ageOn(p.birthDate);
  const ageFactor = age >= 65 ? 1.6 : age >= 40 ? 1 : 0.5;
  const has = new Set<string>();

  for (const spec of CHRONIC) {
    if (age < spec.minAge) continue;
    if (spec.code === '15777000' && has.has('44054006')) continue;
    if (!faker.datatype.boolean({ probability: Math.min(0.9, spec.p * ageFactor) })) continue;
    has.add(spec.code);
    const onsetFloor = later(addYears(p.birthDate, spec.minAge), addYears(now, -15));
    const start = faker.date.between({ from: onsetFloor, to: daysAgo(45) });
    conditions.push({
      id: `CN-${++conditionSeq}`,
      patientId: p.id,
      code: spec.code,
      description: spec.description,
      start,
      stop: null,
      chronic: true,
    });

    spec.meds.forEach((med, k) => {
      if (k > 0 && !faker.datatype.boolean({ probability: 0.4 })) return;
      if (medications.some((m) => m.patientId === p.id && m.description === med)) return;
      const medStart = addDays(start, faker.number.int({ min: 0, max: 30 }));
      const stopped = faker.datatype.boolean({ probability: 0.1 });
      medications.push({
        id: `MD-${++medicationSeq}`,
        patientId: p.id,
        description: med,
        reason: spec.description,
        start: medStart,
        stop: stopped ? addDays(medStart, faker.number.int({ min: 90, max: 700 })) : null,
      });
    });
  }

  const acuteCount = faker.helpers.weightedArrayElement([
    { weight: 5, value: 0 },
    { weight: 4, value: 1 },
    { weight: 2, value: 2 },
  ]);
  for (let k = 0; k < acuteCount; k++) {
    const spec = faker.helpers.arrayElement(ACUTE);
    const start = faker.date.between({ from: later(p.since, daysAgo(1000)), to: daysAgo(3) });
    const stop = addDays(start, faker.number.int({ min: 7, max: spec.code === '65966004' ? 56 : 21 }));
    conditions.push({
      id: `CN-${++conditionSeq}`,
      patientId: p.id,
      code: spec.code,
      description: spec.description,
      start,
      stop: stop < now ? stop : null,
      chronic: false,
    });
    medications.push({
      id: `MD-${++medicationSeq}`,
      patientId: p.id,
      description: spec.med,
      reason: spec.description,
      start,
      stop: addDays(start, 10),
    });
    acuteEpisodes.push({ patientId: p.id, spec, start });
  }
}

const hasCondition = (patientId: string, code: string) =>
  conditions.some((c) => c.patientId === patientId && c.code === code && !c.stop);

const ALLERGY_CATALOG: Omit<Allergy, 'id' | 'patientId'>[] = [
  { code: '91936005', description: 'Penicillin', category: 'Medication', reaction: 'Hives', severity: 'Moderate' },
  { code: '91935009', description: 'Peanuts', category: 'Food', reaction: 'Anaphylaxis', severity: 'Severe' },
  { code: '300913006', description: 'Shellfish', category: 'Food', reaction: 'Hives', severity: 'Moderate' },
  { code: '417532002', description: 'Fish', category: 'Food', reaction: 'Swelling of lips', severity: 'Moderate' },
  { code: '300916003', description: 'Latex', category: 'Environment', reaction: 'Contact dermatitis', severity: 'Mild' },
  { code: '418689008', description: 'Grass pollen', category: 'Environment', reaction: 'Allergic rhinitis', severity: 'Mild' },
  { code: '232347008', description: 'Animal dander', category: 'Environment', reaction: 'Sneezing', severity: 'Mild' },
  { code: '419474003', description: 'Mold', category: 'Environment', reaction: 'Wheezing', severity: 'Moderate' },
];

export const allergies: Allergy[] = [];
let allergySeq = 0;
for (const p of patients) {
  const count = faker.helpers.weightedArrayElement([
    { weight: 13, value: 0 },
    { weight: 5, value: 1 },
    { weight: 2, value: 2 },
  ]);
  for (const a of faker.helpers.arrayElements(ALLERGY_CATALOG, count)) {
    allergies.push({ id: `AL-${++allergySeq}`, patientId: p.id, ...a });
  }
}

export const encounters: Encounter[] = [];
export const vitals: Vital[] = [];
export const labResults: LabResult[] = [];
export const immunizations: Immunization[] = [];
let encounterSeq = 0;
let labSeq = 0;
let immunizationSeq = 0;

function addEncounter(e: Omit<Encounter, 'id'>) {
  const encounter = { id: `EN-${10000 + ++encounterSeq}`, ...e };
  encounters.push(encounter);
  return encounter;
}

const visitTime = (d: Date) =>
  atHour(d, faker.number.int({ min: 8, max: 16 }), faker.helpers.arrayElement([0, 15, 30, 45]));

const bodies = new Map<string, { heightCm: number; weightKg: number }>();
for (const p of patients) {
  const age = ageOn(p.birthDate);
  if (age < 18) {
    bodies.set(p.id, { heightCm: Math.min(175, 75 + age * 6), weightKg: 9 + age * 3.2 });
    continue;
  }
  const heightCm =
    p.sex === 'Female' ? faker.number.int({ min: 152, max: 178 }) : faker.number.int({ min: 163, max: 193 });
  const bmi = hasCondition(p.id, '162864005')
    ? faker.number.float({ min: 30.5, max: 39 })
    : faker.number.float({ min: 19.5, max: 29.5 });
  bodies.set(p.id, { heightCm, weightKg: bmi * (heightCm / 100) ** 2 });
}

function recordVitals(p: Patient, e: Encounter) {
  const body = bodies.get(p.id)!;
  const age = ageOn(p.birthDate, e.start);
  const htn = hasCondition(p.id, '59621000');
  const treated =
    htn && medications.some((m) => m.patientId === p.id && m.reason === 'Essential hypertension' && m.start < e.start);
  const bump = htn ? (treated ? 12 : 26) : 0;
  const systolic = Math.round((age < 18 ? 104 : 114 + age * 0.15) + bump + faker.number.int({ min: -8, max: 8 }));
  const diastolic = Math.round((age < 18 ? 64 : 72) + bump / 2 + faker.number.int({ min: -6, max: 6 }));
  const weightKg = round1(body.weightKg + faker.number.float({ min: -2, max: 2 }));
  vitals.push({
    encounterId: e.id,
    patientId: p.id,
    date: e.start,
    systolic,
    diastolic,
    heartRate: faker.number.int({ min: age < 12 ? 80 : 60, max: age < 12 ? 110 : 92 }),
    weightKg,
    bmi: round1(weightKg / (body.heightCm / 100) ** 2),
  });
}

interface LabSpec {
  code: string;
  test: string;
  units: string;
  low: number | null;
  high: number | null;
  decimals: number;
  value: (p: Patient) => number;
}

const between = (min: number, max: number) => faker.number.float({ min, max });

const BASIC_PANEL: LabSpec[] = [
  {
    code: '2339-0',
    test: 'Glucose',
    units: 'mg/dL',
    low: 70,
    high: 99,
    decimals: 0,
    value: (p) =>
      hasCondition(p.id, '44054006')
        ? between(128, 210)
        : hasCondition(p.id, '15777000')
          ? between(100, 125)
          : between(74, 98),
  },
  {
    code: '2160-0',
    test: 'Creatinine',
    units: 'mg/dL',
    low: 0.6,
    high: 1.3,
    decimals: 2,
    value: () => (faker.datatype.boolean({ probability: 0.08 }) ? between(1.35, 1.9) : between(0.7, 1.15)),
  },
  { code: '2823-3', test: 'Potassium', units: 'mmol/L', low: 3.5, high: 5.1, decimals: 1, value: () => between(3.6, 5) },
  {
    code: '718-7',
    test: 'Hemoglobin',
    units: 'g/dL',
    low: 12,
    high: 17.5,
    decimals: 1,
    value: (p) =>
      hasCondition(p.id, '271737000')
        ? between(9.2, 11.6)
        : p.sex === 'Female'
          ? between(12.2, 15.2)
          : between(13.6, 17),
  },
  {
    code: '6690-2',
    test: 'White blood cell count',
    units: '10*3/uL',
    low: 4,
    high: 11,
    decimals: 1,
    value: () => (faker.datatype.boolean({ probability: 0.07 }) ? between(11.2, 14.5) : between(4.5, 10.2)),
  },
];

const LIPID_PANEL: LabSpec[] = [
  {
    code: '2093-3',
    test: 'Total cholesterol',
    units: 'mg/dL',
    low: null,
    high: 199,
    decimals: 0,
    value: (p) => (hasCondition(p.id, '55822004') ? between(205, 268) : between(150, 198)),
  },
  {
    code: '18262-6',
    test: 'LDL cholesterol',
    units: 'mg/dL',
    low: null,
    high: 99,
    decimals: 0,
    value: (p) => (hasCondition(p.id, '55822004') ? between(118, 175) : between(70, 112)),
  },
  { code: '2085-9', test: 'HDL cholesterol', units: 'mg/dL', low: 40, high: null, decimals: 0, value: () => between(34, 72) },
  {
    code: '2571-8',
    test: 'Triglycerides',
    units: 'mg/dL',
    low: null,
    high: 149,
    decimals: 0,
    value: (p) => (hasCondition(p.id, '55822004') ? between(150, 260) : between(70, 148)),
  },
];

const A1C: LabSpec = {
  code: '4548-4',
  test: 'Hemoglobin A1c',
  units: '%',
  low: 4,
  high: 5.6,
  decimals: 1,
  value: (p) => (hasCondition(p.id, '44054006') ? between(6.4, 9) : between(5.7, 6.4)),
};

function flagFor(value: number, low: number | null, high: number | null): LabFlag {
  if (high !== null && value > high) return 'High';
  if (low !== null && value < low) return 'Low';
  return 'Normal';
}

function recordLabs(p: Patient, e: Encounter) {
  const specs = [...BASIC_PANEL];
  if (ageOn(p.birthDate) >= 35 || hasCondition(p.id, '55822004')) specs.push(...LIPID_PANEL);
  if (hasCondition(p.id, '44054006') || hasCondition(p.id, '15777000')) specs.push(A1C);
  const ageDays = (now.getTime() - e.start.getTime()) / DAY;
  const reviewed = ageDays > 7 || faker.datatype.boolean({ probability: 0.35 });
  for (const s of specs) {
    const value = Number(s.value(p).toFixed(s.decimals));
    labResults.push({
      id: `LB-${50000 + ++labSeq}`,
      patientId: p.id,
      providerId: e.providerId,
      encounterId: e.id,
      date: e.start,
      code: s.code,
      test: s.test,
      value,
      units: s.units,
      low: s.low,
      high: s.high,
      flag: flagFor(value, s.low, s.high),
      reviewed,
    });
  }
}

function addImmunization(patientId: string, code: string, description: string, date: Date) {
  if (date > now) return;
  immunizations.push({ id: `IM-${++immunizationSeq}`, patientId, code, description, date });
}

export const fluSeasonStart = (yearsBack = 0) => {
  const year = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return new Date(year - yearsBack, 8, 1);
};

for (const p of patients) {
  const age = ageOn(p.birthDate);
  const active = p.status !== 'Inactive';
  const offset = faker.number.int({ min: 0, max: 360 });
  const lastActive = active ? now : faker.date.between({ from: daysAgo(900), to: daysAgo(400) });

  const skippedLatest = faker.datatype.boolean({ probability: 0.2 });
  for (let y = 0; y < 3; y++) {
    if (y === 0 && skippedLatest) continue;
    const date = visitTime(new Date(lastActive.getTime() - (y * 365 + offset) * DAY));
    if (date < p.since || date > now) continue;
    const child = ageOn(p.birthDate, date) < 18;
    const e = addEncounter({
      patientId: p.id,
      providerId: p.providerId,
      encounterClass: 'wellness',
      code: child ? '410620009' : '162673000',
      description: child ? 'Well child visit' : 'General examination of patient',
      reason: null,
      start: date,
      durationMin: faker.helpers.arrayElement([30, 40, 45]),
    });
    recordVitals(p, e);
    if (age >= 18) recordLabs(p, e);
  }

  for (const c of conditions.filter((x) => x.patientId === p.id && x.chronic)) {
    for (let y = 0; y < 2; y++) {
      const back = y * 365 + faker.number.int({ min: 30, max: 330 });
      const date = visitTime(new Date(lastActive.getTime() - back * DAY));
      if (date < c.start || date < p.since || date > now) continue;
      const e = addEncounter({
        patientId: p.id,
        providerId: p.providerId,
        encounterClass: 'ambulatory',
        code: '185349003',
        description: 'Encounter for check up',
        reason: c.description,
        start: date,
        durationMin: faker.helpers.arrayElement([15, 20, 30]),
      });
      recordVitals(p, e);
    }
    if (c.code === '53741008' && faker.datatype.boolean({ probability: 0.3 })) {
      addEncounter({
        patientId: p.id,
        providerId: p.providerId,
        encounterClass: 'inpatient',
        code: '32485007',
        description: 'Hospital admission',
        reason: c.description,
        start: visitTime(faker.date.between({ from: later(c.start, daysAgo(700)), to: daysAgo(20) })),
        durationMin: faker.number.int({ min: 2, max: 5 }) * 1440,
      });
    }
  }

  for (const ep of acuteEpisodes.filter((x) => x.patientId === p.id)) {
    const cls = ep.spec.encounterClass;
    addEncounter({
      patientId: p.id,
      providerId: cls === 'ambulatory' ? p.providerId : faker.helpers.arrayElement(adultProviders).id,
      encounterClass: cls,
      code: cls === 'emergency' ? '50849002' : '185345009',
      description: cls === 'emergency' ? 'Emergency room admission' : 'Encounter for symptom',
      reason: ep.spec.description,
      start: visitTime(ep.start),
      durationMin:
        cls === 'emergency' ? faker.number.int({ min: 120, max: 300 }) : faker.number.int({ min: 20, max: 60 }),
    });
  }

  if (age >= 1) {
    for (let y = 0; y < 3; y++) {
      if (!faker.datatype.boolean({ probability: 0.65 })) continue;
      const date = visitTime(addDays(fluSeasonStart(y), faker.number.int({ min: 0, max: 75 })));
      if (date < p.since || date > lastActive) continue;
      addImmunization(p.id, '140', 'Influenza, seasonal, injectable, preservative free', date);
      addEncounter({
        patientId: p.id,
        providerId: p.providerId,
        encounterClass: 'outpatient',
        code: '33879002',
        description: 'Administration of vaccine',
        reason: null,
        start: date,
        durationMin: 15,
      });
    }
  }

  if (age < 18) {
    addImmunization(p.id, '08', 'Hep B, adolescent or pediatric', addDays(p.birthDate, 1));
    addImmunization(p.id, '20', 'DTaP', addDays(p.birthDate, 183));
    addImmunization(p.id, '10', 'IPV', addDays(p.birthDate, 183));
    addImmunization(p.id, '03', 'MMR', addDays(p.birthDate, 366));
    addImmunization(p.id, '21', 'Varicella', addDays(p.birthDate, 366));
  }
  if (age >= 12 && age <= 26 && faker.datatype.boolean({ probability: 0.5 })) {
    const from = addYears(p.birthDate, 11);
    addImmunization(p.id, '62', 'HPV, quadrivalent', faker.date.between({ from, to: later(addYears(from, 1), daysAgo(30)) }));
  }
  if (age >= 19 && faker.datatype.boolean({ probability: 0.75 })) {
    addImmunization(p.id, '113', 'Td (adult), preservative free', faker.date.between({ from: addYears(now, -10), to: daysAgo(30) }));
  }
  if (age >= 50 && faker.datatype.boolean({ probability: 0.45 })) {
    addImmunization(p.id, '187', 'Zoster vaccine, recombinant', faker.date.between({ from: addYears(now, -5), to: daysAgo(30) }));
  }
  if (age >= 65 && faker.datatype.boolean({ probability: 0.7 })) {
    addImmunization(p.id, '133', 'Pneumococcal conjugate PCV 13', faker.date.between({ from: addYears(now, -6), to: daysAgo(30) }));
  }
  if (age >= 5 && faker.datatype.boolean({ probability: 0.55 })) {
    addImmunization(p.id, '208', 'COVID-19, mRNA, preservative free', faker.date.between({ from: daysAgo(420), to: daysAgo(20) }));
  }
}

const activeAdults = patients.filter((p) => p.status !== 'Inactive' && ageOn(p.birthDate) >= 18);
for (const p of faker.helpers.arrayElements(activeAdults, 16)) {
  const e = addEncounter({
    patientId: p.id,
    providerId: p.providerId,
    encounterClass: 'ambulatory',
    code: '185349003',
    description: 'Encounter for check up',
    reason: conditions.find((c) => c.patientId === p.id && c.chronic)?.description ?? null,
    start: visitTime(daysAgo(faker.number.int({ min: 1, max: 12 }))),
    durationMin: 20,
  });
  recordVitals(p, e);
  recordLabs(p, e);
}

const criticalEdits: [string, number][] = [
  ['Potassium', 6.3],
  ['Glucose', 342],
  ['Hemoglobin', 6.8],
];
for (const [test, value] of criticalEdits) {
  const target = labResults.find((l) => !l.reviewed && l.test === test && l.flag !== 'Critical');
  if (target) {
    target.value = value;
    target.flag = 'Critical';
  }
}

encounters.sort((a, b) => b.start.getTime() - a.start.getTime());
labResults.sort((a, b) => b.date.getTime() - a.date.getTime());
vitals.sort((a, b) => a.date.getTime() - b.date.getTime());
immunizations.sort((a, b) => b.date.getTime() - a.date.getTime());

const APPOINTMENT_TYPES = [
  'Annual physical',
  'Follow-up',
  'Sick visit',
  'Medication review',
  'Telehealth',
  'Vaccination',
  'New patient visit',
];

const nextWeekday = (d: Date) => {
  const r = new Date(d);
  while (r.getDay() === 0 || r.getDay() === 6) r.setDate(r.getDate() + 1);
  return r;
};

export const appointments: Appointment[] = [];
let appointmentSeq = 0;
const schedulable = patients.filter((p) => p.status !== 'Inactive');
const todaysProviders = adultProviders.slice(0, 3);
const clinicNow = now.getHours() >= 8 && now.getHours() < 17 ? now : atHour(now, 11, 10);

faker.helpers.arrayElements(schedulable, 14).forEach((p, i) => {
  const start = atHour(now, 8 + Math.floor(i / 2), (i % 2) * 30);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  let status: AppointmentStatus;
  if (end < clinicNow) status = faker.datatype.boolean({ probability: 0.88 }) ? 'Completed' : 'No-show';
  else if (start <= clinicNow) status = 'Checked in';
  else status = faker.datatype.boolean({ probability: 0.7 }) ? 'Confirmed' : 'Scheduled';
  appointments.push({
    id: `AP-${7000 + ++appointmentSeq}`,
    patientId: p.id,
    providerId: ageOn(p.birthDate) < 18 ? p.providerId : todaysProviders[i % todaysProviders.length].id,
    start,
    durationMin: 30,
    type: p.status === 'New' ? 'New patient visit' : faker.helpers.arrayElement(APPOINTMENT_TYPES.slice(0, 6)),
    status,
  });
});

for (const p of faker.helpers.arrayElements(schedulable, 70)) {
  const day = nextWeekday(addDays(now, faker.number.int({ min: 1, max: 90 })));
  const start = atHour(day, faker.number.int({ min: 8, max: 16 }), faker.helpers.arrayElement([0, 30]));
  const soon = (start.getTime() - now.getTime()) / DAY <= 3;
  appointments.push({
    id: `AP-${7000 + ++appointmentSeq}`,
    patientId: p.id,
    providerId: p.providerId,
    start,
    durationMin: faker.helpers.arrayElement([20, 30, 40]),
    type: p.status === 'New' ? 'New patient visit' : faker.helpers.arrayElement(APPOINTMENT_TYPES.slice(0, 6)),
    status: soon && faker.datatype.boolean({ probability: 0.7 }) ? 'Confirmed' : 'Scheduled',
  });
}
appointments.sort((a, b) => a.start.getTime() - b.start.getTime());

const MESSAGE_SUBJECTS: [string, string][] = [
  ['Refill request', 'Refill request'],
  ['Refill request', 'Running low on medication'],
  ['Question', 'Question about side effects'],
  ['Results', 'Question about recent lab results'],
  ['Scheduling', 'Request to reschedule appointment'],
  ['Records', 'Send records to a specialist'],
  ['Question', 'Headaches for the past week'],
  ['Forms', 'School physical form'],
  ['Referral', 'Referral to physical therapy'],
  ['Question', 'Can I get the flu shot at my next visit?'],
];

export const messages: Message[] = Array.from({ length: 42 }, (_, i) => {
  const p = faker.helpers.arrayElement(schedulable);
  const [category, subject] = faker.helpers.arrayElement(MESSAGE_SUBJECTS);
  return {
    id: `MS-${3300 + i}`,
    patientId: p.id,
    providerId: p.providerId,
    subject,
    category,
    priority: faker.helpers.weightedArrayElement<Priority>([
      { weight: 4, value: 'Low' },
      { weight: 4, value: 'Medium' },
      { weight: 2, value: 'High' },
      { weight: 1, value: 'Urgent' },
    ]),
    status: faker.helpers.weightedArrayElement<MessageStatus>([
      { weight: 3, value: 'Open' },
      { weight: 3, value: 'In progress' },
      { weight: 2, value: 'Waiting on patient' },
      { weight: 4, value: 'Closed' },
    ]),
    created: faker.date.recent({ days: 30 }),
  };
}).sort((a, b) => b.created.getTime() - a.created.getTime());

const ACCESS_ACTIONS: [string, Severity, boolean][] = [
  ['Opened patient chart', 'Info', true],
  ['Opened patient chart', 'Info', true],
  ['Signed in', 'Info', false],
  ['Signed out', 'Info', false],
  ['Printed visit summary', 'Info', true],
  ['Sent message to patient', 'Info', true],
  ['Failed sign-in attempt', 'Warning', false],
  ['Exported patient list (CSV)', 'Warning', false],
  ['Viewed restricted note', 'Warning', true],
  ['User role changed to Admin', 'Warning', false],
  ['Emergency access to restricted chart', 'Critical', true],
  ['Account locked after 5 failed attempts', 'Critical', false],
];

export const accessLog: AccessEvent[] = Array.from({ length: 64 }, (_, i) => {
  const [action, severity, withPatient] = faker.helpers.arrayElement(ACCESS_ACTIONS);
  return {
    id: `EV-${9000 + i}`,
    time: faker.date.recent({ days: 14 }),
    user: faker.helpers.arrayElement(providers).email,
    action,
    patientId: withPatient ? faker.helpers.arrayElement(patients).id : null,
    severity,
    ip: faker.internet.ipv4(),
    location: `${faker.location.city()}, ${faker.helpers.arrayElement(STATES)}`,
  };
}).sort((a, b) => b.time.getTime() - a.time.getTime());

export const providerById = new Map(providers.map((p) => [p.id, p]));
export const patientById = new Map(patients.map((p) => [p.id, p]));

export const patientName = (id: string) => {
  const p = patientById.get(id);
  return p ? `${p.firstName} ${p.lastName}` : 'Unknown patient';
};

export const providerName = (id: string) => {
  const p = providerById.get(id);
  return p ? `${p.name}, ${p.credential}` : 'Unassigned';
};

export const isToday = (d: Date) => d.toDateString() === now.toDateString();

export const monthly = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
  const inMonth = (date: Date) => date.getFullYear() === d.getFullYear() && date.getMonth() === d.getMonth();
  const list = encounters.filter((e) => inMonth(e.start));
  return {
    month: d.toLocaleString('en-US', { month: 'short' }),
    year: d.getFullYear(),
    office: list.filter((e) => ['wellness', 'ambulatory', 'outpatient'].includes(e.encounterClass)).length,
    urgent: list.filter((e) => ['urgentcare', 'emergency', 'inpatient'].includes(e.encounterClass)).length,
    newPatients: patients.filter((p) => inMonth(p.since)).length,
  };
});

export function clinicStats() {
  return {
    activePatients: patients.filter((p) => p.status !== 'Inactive').length,
    visits30: encounters.filter((e) => e.start >= daysAgo(30)).length,
    toReview: labResults.filter((l) => !l.reviewed).length,
    abnormalToReview: labResults.filter((l) => !l.reviewed && l.flag !== 'Normal').length,
    openMessages: messages.filter((m) => m.status !== 'Closed').length,
    appointmentsToday: appointments.filter((a) => isToday(a.start)).length,
  };
}

const critical = labResults.find((l) => l.flag === 'Critical' && !l.reviewed) ?? labResults[0];
const urgentMessage = messages.find((m) => m.priority === 'Urgent' && m.status !== 'Closed') ?? messages[0];

export const notifications: Notification[] = [
  {
    id: 'n1',
    title: 'Critical lab result',
    body: `${critical.test} ${critical.value} ${critical.units} for ${patientName(critical.patientId)}.`,
    time: hoursAgo(1),
    read: false,
    to: `/patients/${critical.patientId}`,
  },
  {
    id: 'n2',
    title: 'Urgent patient message',
    body: `${patientName(urgentMessage.patientId)}: ${urgentMessage.subject}.`,
    time: hoursAgo(3),
    read: false,
    to: '/inbox',
  },
  {
    id: 'n3',
    title: 'Monthly quality report ready',
    body: 'Blood pressure and diabetes control rates for last month are in Reports.',
    time: daysAgo(1),
    read: true,
    to: '/reports?tab=quality',
  },
  {
    id: 'n4',
    title: 'Flu vaccine stock running low',
    body: 'Riverside has about 40 doses left this week.',
    time: daysAgo(2),
    read: true,
  },
  {
    id: 'n5',
    title: 'Scheduled maintenance',
    body: 'The portal will be briefly unavailable Sunday 2:00–2:30 AM ET.',
    time: daysAgo(4),
    read: true,
  },
];

export const changelog: Release[] = [
  {
    version: '0.4.0',
    date: daysAgo(3),
    items: [
      { tag: 'New', text: "Today's schedule with one-click check-in" },
      { tag: 'Improved', text: 'Patient search now matches MRN' },
      { tag: 'Fixed', text: 'Vitals chart no longer skips visits without a weight' },
    ],
  },
  {
    version: '0.3.0',
    date: daysAgo(16),
    items: [
      { tag: 'New', text: 'Access log with severity filters' },
      { tag: 'Improved', text: 'Provider cards show panel size and pending results' },
      { tag: 'Fixed', text: 'Immunizations now list newest first' },
    ],
  },
  {
    version: '0.2.0',
    date: daysAgo(34),
    items: [
      { tag: 'New', text: 'Inbox for patient messages and refill requests' },
      { tag: 'Improved', text: 'Collapsible sidebar remembers your preference' },
    ],
  },
];
