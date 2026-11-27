/**
 * Factual Public Health Awareness & Guidance Content
 * Grounded in World Health Organization (WHO) and U.S. Centers for Disease Control
 * and Prevention (CDC) public health guidelines.
 *
 * Educational use only — never replaces licensed clinical diagnosis or emergency care.
 */

export const SYMPTOM_ITEMS = [
  {
    id: 'difficulty_breathing',
    label: 'Difficulty breathing or shortness of breath',
    category: 'urgent',
    description: 'Trouble breathing, air hunger, or inability to speak full sentences.',
  },
  {
    id: 'fever',
    label: 'Fever or chills',
    category: 'common',
    description: 'Elevated body temperature (often >= 38.0°C / 100.4°F) or shivering.',
  },
  {
    id: 'cough',
    label: 'Cough',
    category: 'common',
    description: 'New or persistent dry or productive cough.',
  },
  {
    id: 'tiredness',
    label: 'Tiredness or fatigue',
    category: 'common',
    description: 'Unusual exhaustion, low energy, or body heaviness.',
  },
  {
    id: 'sore_throat',
    label: 'Sore throat',
    category: 'common',
    description: 'Scratchy, painful, or irritated throat, especially when swallowing.',
  },
  {
    id: 'loss_taste_smell',
    label: 'Loss of taste or smell',
    category: 'distinctive',
    description: 'Sudden reduction or loss of sense of smell (anosmia) or taste.',
  },
  {
    id: 'body_aches',
    label: 'Muscle or body aches',
    category: 'additional',
    description: 'Generalized aches, joint soreness, or headache.',
  },
  {
    id: 'chest_pain',
    label: 'Persistent chest pain or pressure',
    category: 'urgent',
    description: 'Ongoing tightness, pain, or pressure in the chest.',
  },
];

export function evaluateSymptomGuidance(selectedIds) {
  if (!selectedIds || selectedIds.length === 0) {
    return {
      level: 'none',
      title: 'Select any symptoms you are experiencing',
      summary:
        'Choose one or more symptoms on the left to view general WHO/CDC-aligned public health guidance.',
      steps: [
        'If you feel unwell or were recently exposed to someone with COVID-19, consider testing and monitoring your temperature.',
        'Seek immediate emergency care anytime severe breathing trouble or chest pain appears.',
      ],
    };
  }

  const hasUrgent =
    selectedIds.includes('difficulty_breathing') || selectedIds.includes('chest_pain');

  if (hasUrgent) {
    return {
      level: 'urgent',
      title: 'Seek Immediate Medical Care',
      summary:
        'You selected a potential emergency warning sign (difficulty breathing or persistent chest pain). Contact emergency medical services or go to the nearest urgent emergency department right away.',
      steps: [
        'Call your local emergency number (e.g., 911, 112, 999, or 108) and tell the dispatcher about your symptoms.',
        'If you have a pulse oximeter and readings drop below normal clinical thresholds (commonly < 92–94% or rapidly falling), seek urgent help immediately.',
        'Wear a well-fitting mask if possible around others or emergency responders to reduce transmission risk.',
      ],
    };
  }

  const hasDistinctiveOrMultiple =
    selectedIds.includes('loss_taste_smell') || selectedIds.length >= 2;

  if (hasDistinctiveOrMultiple) {
    return {
      level: 'moderate',
      title: 'Isolate, Test, and Consult a Healthcare Provider',
      summary:
        'Your selected symptoms are commonly associated with COVID-19 or other respiratory infections. Stay home away from others and consider a COVID-19 antigen or PCR test.',
      steps: [
        'Stay home and avoid close contact with household members—especially older adults or immunocompromised individuals.',
        'Contact a healthcare provider promptly if you are at higher risk for severe illness (age 65+, pregnancy, heart/lung disease, diabetes, or weakened immunity) to ask about early antiviral options.',
        'Rest, stay hydrated, monitor your temperature and breathing daily, and wear a well-fitting respirator/mask if you must be near others.',
      ],
    };
  }

  return {
    level: 'mild',
    title: 'Monitor Symptoms and Take Precautions',
    summary:
      'A single mild symptom can result from COVID-19, influenza, allergies, or another viral illness. Precaution and symptom monitoring are recommended.',
    steps: [
      'Consider taking a rapid antigen test and retesting in 48 hours if negative while symptoms continue.',
      'Wear a well-fitting mask in indoor shared spaces and improve indoor ventilation.',
      'Stay hydrated, rest, and seek medical advice if symptoms worsen, last several days, or new warning signs appear.',
    ],
  };
}

export const FIRST_AID_SECTIONS = [
  {
    id: 'when_symptoms_appear',
    title: '1. When COVID Symptoms Appear',
    tone: 'info',
    points: [
      'Stay home from work, school, and public gatherings to prevent spreading respiratory viruses.',
      'Take an authorized COVID-19 test (rapid antigen or PCR). If an initial rapid test is negative, follow test instructions for repeat testing 48 hours later.',
      'Notify recent close contacts so they can monitor for symptoms and test if needed.',
      'Track symptom onset date, daily temperature, and breathing comfort in a simple log.',
    ],
  },
  {
    id: 'home_care_isolation',
    title: '2. Home Care & Isolation Precautions',
    tone: 'default',
    points: [
      'Use a separate bedroom and bathroom when possible; keep doors closed and open windows to increase fresh air flow.',
      'Wear a well-fitting N95/KN95/FFP2 or surgical mask whenever sharing a room with household members.',
      'Do not share dishes, towels, bedding, or electronics; wash hands frequently with soap and water for at least 20 seconds.',
      'Clean high-touch surfaces (doorknobs, light switches, faucets, phones) daily with standard household disinfectant.',
    ],
  },
  {
    id: 'hydration_rest',
    title: '3. Hydration, Rest & Supportive Care',
    tone: 'success',
    points: [
      'Prioritize deep rest and sleep to support immune recovery.',
      'Drink fluids regularly—water, oral rehydration solutions, warm broth, or herbal tea—especially if you have a fever.',
      'Over-the-counter fever reducers/pain relievers (such as acetaminophen/paracetamol or ibuprofen) may help ease fever and aches if safe for you; always verify dosing with a pharmacist or doctor.',
      'Do not take antibiotics unless prescribed by a doctor for a confirmed secondary bacterial infection (antibiotics do not treat viruses).',
    ],
  },
  {
    id: 'contact_doctor',
    title: '4. When to Contact a Doctor',
    tone: 'warning',
    points: [
      'You are at higher risk for severe COVID-19 (older age, chronic lung/heart/kidney disease, diabetes, obesity, pregnancy, or weakened immune system)—early antiviral treatments work best within the first days of symptoms.',
      'Fever stays high or returns after seeming to improve, or symptoms worsen after day 5–7.',
      'You cannot keep fluids down, feel dizzy when standing, or experience persistent severe cough.',
    ],
  },
];

export const EMERGENCY_WARNING_SIGNS = [
  'Trouble breathing, shortness of breath at rest, or difficulty speaking full sentences',
  'Persistent pain or pressure in the chest',
  'New confusion or disorientation',
  'Inability to wake up or stay awake',
  'Pale, gray, or blue-colored skin, lips, or nail beds (depending on skin tone)',
];

export const PREPAREDNESS_PILLARS = [
  {
    id: 'hygiene',
    title: 'Hygiene & Handwashing',
    summary:
      'Consistent hand hygiene breaks transmission chains for respiratory and gastrointestinal pathogens.',
    bullets: [
      'Wash hands with soap and running water for at least 20 seconds after coughing, sneezing, using the restroom, and returning from public places.',
      'Use an alcohol-based hand sanitizer containing at least 60% alcohol when soap and water are unavailable.',
      'Cover coughs and sneezes with a tissue or flexed elbow, then dispose of tissues immediately and wash hands.',
    ],
  },
  {
    id: 'masks',
    title: 'Mask Recommendations',
    summary:
      'High-filtration respirators protect against airborne aerosols in crowded or poorly ventilated spaces.',
    bullets: [
      'Keep well-fitting respirators (N95, KN95, KF94, or FFP2) available for indoor surges, travel, or caregiving.',
      'Ensure the mask seals snugly over both nose and mouth with minimal air gaps along the cheeks.',
      'Replace disposable masks when damp, soiled, or damaged, and never share masks between individuals.',
    ],
  },
  {
    id: 'vaccination',
    title: 'Vaccination Awareness',
    summary:
      'Recommended vaccines remain one of the safest, most effective tools against severe disease and hospitalization.',
    bullets: [
      'Stay up to date with COVID-19 and seasonal influenza vaccines according to WHO and your national health authority guidance.',
      'Keep digital and paper immunization records accessible for family members and high-risk relatives.',
      'Discuss tailored booster timing with a clinician if you are older, pregnant, or immunocompromised.',
    ],
  },
  {
    id: 'outbreak_planning',
    title: 'Preparing for Future Outbreaks',
    summary:
      'Household readiness reduces panic, prevents supply shortages, and protects vulnerable loved ones.',
    bullets: [
      'Maintain a 2-week buffer of essential prescription medications, fever reducers, and basic first-aid supplies.',
      'Identify a designated isolation room and caregiver plan if someone in the household falls ill.',
      'Follow verified public health channels (WHO, CDC, local Ministry of Health) rather than unverified social media rumors.',
    ],
  },
];

export const PREPAREDNESS_CHECKLIST = [
  { id: 'chk_masks', category: 'Hygiene & PPE', label: 'N95 / KN95 / FFP2 masks stocked for every household member' },
  { id: 'chk_sanitizer', category: 'Hygiene & PPE', label: 'Alcohol-based hand sanitizer (>=60% alcohol) & liquid hand soap' },
  { id: 'chk_disinfectant', category: 'Hygiene & PPE', label: 'EPA/WHO-recommended household surface disinfectants & disposable gloves' },
  { id: 'chk_thermometer', category: 'Medical Supplies', label: 'Working digital thermometer and spare batteries' },
  { id: 'chk_oximeter', category: 'Medical Supplies', label: 'Fingertip pulse oximeter (optional helpful monitor for respiratory illness)' },
  { id: 'chk_tests', category: 'Medical Supplies', label: 'Unexpired rapid antigen test kits stored at proper temperature' },
  { id: 'chk_meds', category: 'Medical Supplies', label: '14–30 day supply of regular prescriptions and basic fever/pain relievers' },
  { id: 'chk_hydration', category: 'Home Essentials', label: 'Oral rehydration salts, electrolyte packets, and clean drinking water' },
  { id: 'chk_ventilation', category: 'Home Essentials', label: 'Plan for cross-ventilation or HEPA air purifier in shared rooms' },
  { id: 'chk_contacts', category: 'Communication Plan', label: 'Written list of doctor, local clinic, pharmacy, and emergency contacts' },
  { id: 'chk_records', category: 'Communication Plan', label: 'Up-to-date vaccination and allergy records for all family members' },
  { id: 'chk_support', category: 'Communication Plan', label: 'Backup caregiver / grocery delivery plan in case household must isolate' },
];

export const EDUCATION_TOPICS = {
  whatIs: {
    title: 'What is COVID-19?',
    lead: 'COVID-19 (Coronavirus Disease 2019) is an infectious respiratory illness caused by the SARS-CoV-2 virus, first identified in late 2019.',
    points: [
      'SARS-CoV-2 is an enveloped RNA coronavirus that primarily infects cells in the respiratory tract via spike proteins.',
      'Symptoms typically appear 2 to 14 days after exposure (often around 3–5 days with more recent variants) and range from mild cold-like illness to severe pneumonia.',
      'Some individuals experience persistent post-acute symptoms ("Long COVID") lasting weeks or months after initial recovery.',
      'Vaccination, prior immunity, and timely antiviral treatments significantly reduce the risk of severe outcomes.',
    ],
  },
  spread: {
    title: 'How Does It Spread?',
    lead: 'SARS-CoV-2 spreads mainly from person to person through infectious respiratory particles.',
    points: [
      'Airborne aerosols & droplets: Released when an infected person breathes, talks, sings, coughs, or sneezes.',
      'Close-range & indoor risk: Transmission risk is highest within 1–2 meters and in crowded, poorly ventilated indoor spaces where aerosols linger.',
      'Pre-symptomatic / asymptomatic spread: People can transmit the virus even 1–2 days before feeling sick or without noticeable symptoms.',
      'Contaminated surfaces (fomites): Less common than airborne spread, but touching eyes, nose, or mouth after touching contaminated surfaces remains possible.',
    ],
  },
  prevention: {
    title: 'How Can People Prevent Infection?',
    lead: 'Layered public health protections work best when combined—especially during community surges.',
    points: [
      'Stay up to date with recommended COVID-19 vaccinations to strengthen immune defense against severe illness.',
      'Improve indoor air quality by opening windows, using exhaust fans, or running HEPA filtration.',
      'Wear a well-fitting respirator (N95/KN95/FFP2) in crowded indoor spaces, healthcare settings, or around high-risk individuals.',
      'Stay home and test when sick, wash hands regularly, and avoid close contact with people who have respiratory symptoms.',
    ],
  },
};

export const MYTHS_VS_FACTS = [
  {
    id: 'myth_antibiotics',
    myth: 'Antibiotics can prevent or cure COVID-19.',
    fact: 'Antibiotics only treat bacterial infections—never viruses like SARS-CoV-2. Doctors prescribe them only if a bacterial co-infection develops.',
    source: 'WHO Mythbusters',
  },
  {
    id: 'myth_weather',
    myth: 'Hot weather or cold snow kills the COVID-19 virus in the body.',
    fact: 'Normal human body temperature remains around 36.5°C–37°C regardless of external weather. COVID-19 spreads in both hot/humid and cold climates.',
    source: 'WHO Mythbusters',
  },
  {
    id: 'myth_masks_co2',
    myth: 'Wearing medical masks causes oxygen deficiency or CO2 intoxication.',
    fact: 'Properly worn medical masks and respirators allow oxygen and carbon dioxide molecules to pass freely while filtering respiratory droplets and aerosols.',
    source: 'WHO Mythbusters',
  },
  {
    id: 'myth_garlic',
    myth: 'Eating garlic, drinking hot water, or spraying alcohol on skin cures COVID-19.',
    fact: 'While nutritious foods and hydration support general health, no food or household spray prevents or cures SARS-CoV-2 infection. Spraying alcohol on the body can harm mucous membranes.',
    source: 'WHO Mythbusters',
  },
  {
    id: 'myth_young',
    myth: 'Only older adults can get seriously ill from COVID-19.',
    fact: 'Older adults face the highest risk, but people of all ages—including healthy young adults—can develop severe disease or Long COVID.',
    source: 'WHO & CDC Guidance',
  },
  {
    id: 'myth_uv',
    myth: 'UV lamps should be used to sterilize hands or skin.',
    fact: 'Ultraviolet (UV) radiation can cause skin irritation and eye damage. Use soap and water or >=60% alcohol sanitizer for hand hygiene.',
    source: 'WHO Mythbusters',
  },
];

export const FAQS = [
  {
    q: 'How long should someone isolate after testing positive for COVID-19?',
    a: 'Follow your national or local public health authority guidance. Generally, stay home while you have fever and acute respiratory symptoms, and until fever-free for at least 24 hours without fever-reducing medicine and symptoms are clearly improving. Wear a well-fitting mask around others for several additional days.',
  },
  {
    q: 'What is the difference between a PCR test and a rapid antigen test?',
    a: 'PCR (molecular) tests detect viral genetic material in a lab and have very high sensitivity even at lower viral loads. Rapid antigen tests detect viral proteins in 15–30 minutes; if an antigen test is negative while you have symptoms, repeat testing 48 hours later improves accuracy.',
  },
  {
    q: 'Why do some countries show "0" or "Unavailable" for Recovered or Active cases?',
    a: 'Many national health agencies discontinued daily reporting of individual recovery counts after the acute emergency phase, shifting to weekly surveillance or hospitalization tracking. COVID-19 GUARDIAN reflects live API figures transparently without inventing missing numbers.',
  },
  {
    q: 'When are COVID-19 antiviral treatments used?',
    a: 'Oral or IV antivirals (such as nirmatrelvir/ritonavir or remdesivir) are prescribed by clinicians for individuals at higher risk of severe illness. They are most effective when started within 5 days of symptom onset.',
  },
  {
    q: 'What is Long COVID (Post-COVID-19 Condition)?',
    a: 'WHO defines Post-COVID-19 condition as symptoms—such as fatigue, shortness of breath, or cognitive dysfunction ("brain fog")—that persist or emerge 3 months after initial SARS-CoV-2 infection and last at least 2 months without an alternative diagnosis.',
  },
];

export const OFFICIAL_RESOURCES = [
  {
    name: 'World Health Organization (WHO) — COVID-19 Portal',
    region: 'Global',
    url: 'https://www.who.int/emergencies/diseases/novel-coronavirus-2019',
    description: 'Global epidemiological updates, technical guidance, vaccination recommendations, and WHO Mythbusters.',
  },
  {
    name: 'WHO Global COVID-19 Surveillance Dashboard',
    region: 'Global',
    url: 'https://data.who.int/dashboards/covid19/cases',
    description: 'Official WHO case, death, and vaccination reporting portal.',
  },
  {
    name: 'U.S. Centers for Disease Control and Prevention (CDC)',
    region: 'United States',
    url: 'https://www.cdc.gov/covid/',
    description: 'Clinical guidance, isolation recommendations, testing information, and emergency warning signs.',
  },
  {
    name: 'European Centre for Disease Prevention and Control (ECDC)',
    region: 'Europe',
    url: 'https://www.ecdc.europa.eu/en/covid-19',
    description: 'EU/EEA respiratory virus surveillance, variant tracking, and public health guidance.',
  },
  {
    name: 'UK National Health Service (NHS) — COVID-19 Advice',
    region: 'United Kingdom',
    url: 'https://www.nhs.uk/conditions/covid-19/',
    description: 'Symptoms, home recovery advice, vaccination eligibility, and NHS 111 guidance.',
  },
  {
    name: 'Ministry of Health and Family Welfare (MoHFW) India',
    region: 'India',
    url: 'https://www.mohfw.gov.in/',
    description: 'Official Government of India health advisories, state helpline directory, and public health updates.',
  },
];

export const EMERGENCY_NUMBERS = [
  { region: 'United States & Canada', number: '911', note: 'Medical, fire, and emergency dispatch' },
  { region: 'European Union / International Mobile', number: '112', note: 'EU-wide emergency services' },
  { region: 'United Kingdom', number: '999 / 111', note: '999 for life-threatening emergencies; 111 for urgent medical advice' },
  { region: 'India', number: '108 / 112 / 1075', note: '108 Ambulance, 112 Emergency, 1075 National Health Helpline' },
  { region: 'Australia', number: '000', note: 'Emergency ambulance and medical response' },
];
