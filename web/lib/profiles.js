// Listener details that Wix does not hold yet: languages, topics, hours, care score and price.
// These are MADE UP so the screens can be designed. Set to false before real customers see the site,
// and replace with real profile data when there is somewhere to keep it (see BACKEND.md).
export const SAMPLE_PROFILES = true;

const SAMPLES = [
  { langs: ['English', 'Hindi'], topics: ['Career', 'Relationships', 'Student life'], hours: '250+', care: '4.5/5', price: '₹399' },
  { langs: ['English', 'Malayalam'], topics: ['Anxiety', 'Family', 'Work'], hours: '250+', care: '4.5/5', price: '₹399' },
  { langs: ['English', 'Tamil'], topics: ['Changes', 'Relationships', 'Work'], hours: '120+', care: '4.6/5', price: '₹399' },
];

export const sampleProfile = i => (SAMPLE_PROFILES ? SAMPLES[i % SAMPLES.length] : {});
