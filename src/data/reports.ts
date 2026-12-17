import {
  ageOn,
  CHRONIC_CONDITIONS,
  conditions,
  ENCOUNTER_CLASS_LABEL,
  ENCOUNTER_CLASSES,
  encounters,
  fluSeasonStart,
  immunizations,
  labResults,
  medications,
  patients,
  vitals,
} from './mock';

const DAY = 24 * 3600 * 1000;
const yearAgo = new Date(Date.now() - 365 * DAY);

const activePatients = patients.filter((p) => p.status !== 'Inactive');

const hasActive = (patientId: string, code: string) =>
  conditions.some((c) => c.patientId === patientId && c.code === code && !c.stop);

const AGE_GROUPS: [string, number, number][] = [
  ['0–17', 0, 17],
  ['18–39', 18, 39],
  ['40–64', 40, 64],
  ['65+', 65, 200],
];

export const ageGroups = AGE_GROUPS.map(([label, min, max]) => ({
  label,
  patients: activePatients.filter((p) => {
    const age = ageOn(p.birthDate);
    return age >= min && age <= max;
  }).length,
}));

export const conditionPrevalence = CHRONIC_CONDITIONS.map((c) => {
  const count = activePatients.filter((p) => hasActive(p.id, c.code)).length;
  return { ...c, count, share: activePatients.length ? count / activePatients.length : 0 };
}).sort((a, b) => b.count - a.count);

export const encountersByClass = ENCOUNTER_CLASSES.map((cls) => {
  const list = encounters.filter((e) => e.encounterClass === cls && e.start >= yearAgo);
  return {
    cls,
    label: ENCOUNTER_CLASS_LABEL[cls],
    count: list.length,
    avgMinutes: list.length ? Math.round(list.reduce((s, e) => s + e.durationMin, 0) / list.length) : 0,
  };
}).sort((a, b) => b.count - a.count);

export const populationSummary = {
  activePatients: activePatients.length,
  averageAge: Math.round(activePatients.reduce((s, p) => s + ageOn(p.birthDate), 0) / activePatients.length),
  withChronic: activePatients.filter((p) => conditions.some((c) => c.patientId === p.id && c.chronic && !c.stop)).length,
  visits12: encounters.filter((e) => e.start >= yearAgo).length,
};

const latestVital = (patientId: string) => [...vitals].reverse().find((v) => v.patientId === patientId);
const latestLab = (patientId: string, code: string) => labResults.find((l) => l.patientId === patientId && l.code === code);

interface Measure {
  id: string;
  name: string;
  description: string;
  numerator: number;
  denominator: number;
  target: number;
}

function measure(
  id: string,
  name: string,
  description: string,
  target: number,
  eligible: (patientId: string) => boolean,
  met: (patientId: string) => boolean,
): Measure {
  const denom = activePatients.filter((p) => eligible(p.id));
  return { id, name, description, target, denominator: denom.length, numerator: denom.filter((p) => met(p.id)).length };
}

export const qualityMeasures: Measure[] = [
  measure(
    'bp',
    'Blood pressure control',
    'Patients with hypertension whose latest reading is below 140/90',
    0.7,
    (id) => hasActive(id, '59621000') && Boolean(latestVital(id)),
    (id) => {
      const v = latestVital(id)!;
      return v.systolic < 140 && v.diastolic < 90;
    },
  ),
  measure(
    'a1c',
    'Diabetes: A1c below 8%',
    'Patients with type 2 diabetes whose latest A1c is below 8%',
    0.7,
    (id) => hasActive(id, '44054006') && Boolean(latestLab(id, '4548-4')),
    (id) => latestLab(id, '4548-4')!.value < 8,
  ),
  measure(
    'statin',
    'Statin for heart disease',
    'Patients with coronary heart disease on an active statin',
    0.8,
    (id) => hasActive(id, '53741008'),
    (id) => medications.some((m) => m.patientId === id && !m.stop && m.description.startsWith('Simvastatin')),
  ),
  measure(
    'flu',
    'Flu vaccine this season',
    'Patients age 1 and older vaccinated since September 1',
    0.6,
    (id) => ageOn(patients.find((p) => p.id === id)!.birthDate) >= 1,
    (id) => immunizations.some((i) => i.patientId === id && i.code === '140' && i.date >= fluSeasonStart()),
  ),
  measure(
    'wellness',
    'Annual wellness visit',
    'Patients seen for 12+ months who had a wellness visit in the last year',
    0.75,
    (id) => patients.find((p) => p.id === id)!.since < yearAgo,
    (id) => encounters.some((e) => e.patientId === id && e.encounterClass === 'wellness' && e.start >= yearAgo),
  ),
];

interface Coverage {
  code: string;
  vaccine: string;
  eligibility: string;
  eligible: number;
  covered: number;
}

function coverage(
  code: string,
  vaccine: string,
  eligibility: string,
  isEligible: (age: number) => boolean,
  since: Date | null,
): Coverage {
  const eligible = activePatients.filter((p) => isEligible(ageOn(p.birthDate)));
  const covered = eligible.filter((p) =>
    immunizations.some((i) => i.patientId === p.id && i.code === code && (!since || i.date >= since)),
  ).length;
  return { code, vaccine, eligibility, eligible: eligible.length, covered };
}

const tenYearsAgo = new Date(Date.now() - 3652 * DAY);

export const immunizationCoverage: Coverage[] = [
  coverage('140', 'Influenza (this season)', 'Age 1+', (a) => a >= 1, fluSeasonStart()),
  coverage('208', 'COVID-19 (last 12 months)', 'Age 5+', (a) => a >= 5, yearAgo),
  coverage('113', 'Td (last 10 years)', 'Age 19+', (a) => a >= 19, tenYearsAgo),
  coverage('187', 'Zoster, recombinant', 'Age 50+', (a) => a >= 50, null),
  coverage('133', 'Pneumococcal PCV13', 'Age 65+', (a) => a >= 65, null),
  coverage('62', 'HPV', 'Age 12–26', (a) => a >= 12 && a <= 26, null),
];
