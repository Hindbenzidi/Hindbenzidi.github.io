// Scientific content lives here, separate from layout components.
// Keep verified facts from CONTENT.md; never invent publication data.

export const profile = {
  name: 'Hind Benzidi',
  role: 'Computational Materials Scientist',
  intro:
    'I combine atomistic simulations, spectroscopy and machine learning to understand and design functional materials and interfaces.',
} as const;

// The six research directions (Hind, 2026-12-21). Images: visuals/lib/*.py → public/images/directions/.
// Descriptions are short drafts: Hind to review.
// Directions: wording checked against the publications below and Master CV 2027 (2026-12-21).
export const research = [
  { id: 'energy-storage', title: 'Energy Storage Materials', image: '/images/directions/energy_storage.webp',
    description: 'Hydrides, electrodes and solid electrolytes for storing hydrogen and charge.' },
  { id: 'catalysis', title: 'Catalysis & Sustainable Energy', image: '/images/directions/catalysis.webp',
    description: 'Catalyst surfaces for water electrolysis, hydrogen production and CO₂ conversion.' },
  { id: 'quantum', title: 'Quantum Materials & Optoelectronics', image: '/images/directions/quantum.webp',
    description: 'How light drives electrons and phase transitions in functional materials.' },
  { id: 'spectroscopy', title: 'Spectroscopy & Thermal Science', image: '/images/directions/spectroscopy.webp',
    description: 'Vibrations, heat and Raman signatures, from spectra to temperature.' },
  { id: 'nanomaterials', title: 'Nanomaterials & Materials Engineering', image: '/images/directions/nanomaterials.webp',
    description: '2D sheets, nanostructures, doping and strain to tune material properties.' },
  { id: 'ai-computational', title: 'AI & Computational Innovation', image: '/images/directions/ai_computational.webp',
    description: 'Simulation methods and machine-learning models that speed up materials discovery.' },
] as const;

export const researchDirections = [
  { id: 'energy-storage', label: 'Energy Storage Materials' },
  { id: 'catalysis', label: 'Catalysis & Sustainable Energy' },
  { id: 'quantum', label: 'Quantum Materials & Optoelectronics' },
  { id: 'spectroscopy', label: 'Spectroscopy & Thermal Science' },
  { id: 'nanomaterials', label: 'Nanomaterials & Materials Engineering' },
  { id: 'ai-computational', label: 'AI & Computational Innovation' },
] as const;
export type DirectionId = (typeof researchDirections)[number]['id'];

export const publications: Array<{
  title: string;
  authors: string;
  journal: string;
  year: string;
  doi?: string;
  /** Hind is a corresponding author — shows a "Corresponding author" badge. */
  corresponding?: boolean;
  /** Hind shares first authorship — shows a "Co-first author" badge. */
  coFirst?: boolean;
  /** Research direction ids (see researchDirections). */
  directions?: DirectionId[];
  /** Map tags: mapFields = field ids in src/data/phenomena.json (field panel papers); mapProcesses is legacy (old 3D map). */
  mapFields?: string[];
  mapProcesses?: string[];
  /** Not yet published, e.g. 'Under revision'. Shown as a badge; never ranked with published top-journal papers. */
  status?: string;
}> = [
  { title: 'Water-hydroxide trapping in cobalt tungstate for proton exchange membrane water electrolysis', authors: 'Ram R., Xia L., Benzidi H., Guha A., Golovanova V., Garzón Manjón A., García de Arquer F. P., López N.', journal: 'Science', year: '2024', doi: '10.1126/science.adk9849', coFirst: true, directions: ['catalysis'], mapFields: ['hydrogen-production'], mapProcesses: ['redox'] },
  { title: 'Beyond Photothermal Heating: Hot Electrons in Plasmonic Control of Rubidium Vapour Density', authors: 'Perek-Jennings C., Benzidi H., Kerrigan B., Tian X., et al., López N., Rusimova K. R., Valev V. K.', journal: 'Advanced Science', year: '2026', status: 'Accepted', directions: ['quantum', 'nanomaterials'], mapFields: ['quantum-photonic'], mapProcesses: ['excitation'] },
  { title: 'In situ synthesis of deep defects enables high-rate carbon-efficient CO₂ electrolysis', authors: 'Kadam S. R., Guha A., Wang K., Chen J., Benzidi H., Ram R., et al., López N., García de Arquer F. P.', journal: 'Nature Synthesis', year: '2026', status: 'Under revision', directions: ['catalysis'], mapFields: ['co2-conversion'], mapProcesses: ['redox'] },
  { title: 'Spatially equalized self-healing of Mn via interhalogen shuttling for high current durable proton exchange membrane water electrolysis', authors: 'Ram R., Haldar P., Benzidi H., Pinilla-Sánchez A., Guha A., et al., López N., García de Arquer F. P.', journal: 'Nature', year: '2026', status: 'Under revision', directions: ['catalysis'], mapFields: ['hydrogen-production'], mapProcesses: ['redox'] },
  { title: 'In Situ Synthesis of Deep Defects Enables High-Rate Carbon-Efficient CO₂ Electrolysis', authors: 'Kadam S. R., Guha A., Chen J., Benzidi H., Ram R., López N., Llorens Rauret D., Garzón Manjón A., Arbiol J., García de Arquer F. P.', journal: 'Electrochemical Society Meeting Abstracts 249 (conference abstract)', year: '2026', directions: ['catalysis'], mapFields: ['co2-conversion'], mapProcesses: ['redox'] },
  { title: 'Arsenene monolayer as an outstanding anode material for (Li/Na/Mg)-ion batteries', authors: 'Benzidi H., Lakhal M., Garara M., Abdellaoui M., Benyoussef A., El Kenz A.', journal: 'Physical Chemistry Chemical Physics', year: '2019', doi: '10.1039/c9cp03230d', corresponding: true, directions: ['energy-storage', 'nanomaterials'], mapFields: ['batteries'], mapProcesses: ['binding', 'conduction'] },
  { title: 'Hydrogen storage properties of perovskite-type MgCoH₃ under strain effect', authors: 'Garara M., Benzidi H., Abdellaoui M., Lakhal M., Benyoussef A., et al.', journal: 'Materials Chemistry and Physics', year: '2020', doi: '10.1016/j.matchemphys.2020.123417', directions: ['energy-storage'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
  { title: 'Metal (boro-)hydrides for high energy density storage and relevant emerging technologies', authors: 'Bannenberg L. J., Heere M., Benzidi H., Montero J., Dematteis E. M., et al.', journal: 'International Journal of Hydrogen Energy', year: '2020', doi: '10.1016/j.ijhydene.2020.08.119', directions: ['energy-storage'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
  { title: 'Phosphorene: A promising candidate for H₂ storage at room temperature', authors: 'Garara M., Benzidi H., Lakhal M., Loulidi M., Ez-Zahraouy H., Benyoussef A., et al.', journal: 'International Journal of Hydrogen Energy', year: '2019', doi: '10.1016/j.ijhydene.2019.07.194', directions: ['energy-storage', 'nanomaterials'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
  { title: 'First-principles study of strain effect on structural and dehydrogenation properties of LiBH₄', authors: 'Benzidi H., Lakhal M., Benyoussef A., Hamedoun M., Loulidi M., et al.', journal: 'International Journal of Hydrogen Energy', year: '2017', doi: '10.1016/j.ijhydene.2017.06.068', directions: ['energy-storage'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
  { title: 'All-optical seeding of a light-induced phase transition with correlated disorder', authors: 'Johnson A. S., Pastor E., Batlle-Porro S., Benzidi H., Katayama T., García de Arquer F. P., López N., Wall E. S.', journal: 'Nature Physics', year: '2024', doi: '10.1038/s41567-024-02474-4', directions: ['quantum', 'spectroscopy'], mapFields: ['quantum-photonic'], mapProcesses: ['excitation', 'phase'] },
  { title: 'Improved thermodynamic properties of doped LiBH₄ for hydrogen storage: First-principles calculation', authors: 'Benzidi H., Lakhal M., Abdellaoui M., Garara M., Benyoussef A., Loulidi M., et al.', journal: 'International Journal of Hydrogen Energy', year: '2019', doi: '10.1016/j.ijhydene.2019.04.241', corresponding: true, directions: ['energy-storage'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
  { title: 'The hydrogen storage properties of Mg-intermetallic-hydrides by ab initio calculations and kinetic Monte Carlo simulations', authors: 'Abdellaoui M., Lakhal M., Benzidi H., Mounkachi O., Benyoussef A., et al.', journal: 'International Journal of Hydrogen Energy', year: '2020', doi: '10.1016/j.ijhydene.2018.04.225', directions: ['energy-storage', 'ai-computational'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
  { title: 'Enhancing hydrogen storage properties of perovskite-type MgNiH₃ by cobalt doping (MgCoₓNi₁₋ₓH₃)', authors: 'Abdellaoui M., Lakhal M., Benzidi H., Garara M., Benyoussef A., El Kenz A., et al.', journal: 'Applied Physics A', year: '2019', doi: '10.1007/s00339-019-3052-4', directions: ['energy-storage'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
  { title: 'Vibrational and thermodynamic properties of LiBH₄ polymorphs from first-principles calculations', authors: 'Benzidi H., Garara M., Lakhal M., Abdellaoui M., Benyoussef A., Loulidi M., El Kenz A.', journal: 'International Journal of Hydrogen Energy', year: '2018', doi: '10.1016/j.ijhydene.2018.02.042', corresponding: true, directions: ['energy-storage', 'spectroscopy'], mapFields: ['hydrogen-storage'], mapProcesses: ['phase', 'vibration'] },
  { title: 'First-principles study of closo-dodecaborates M₂B₁₂H₁₂ (M = Li, Na, K) as solid-state electrolyte materials', authors: 'Akrouchi A., Benzidi H., Al-Shami A., Benyoussef A., El Kharbachi A., et al.', journal: 'Physical Chemistry Chemical Physics', year: '2021', doi: '10.1039/d1cp03215a', directions: ['energy-storage'], mapFields: ['batteries'], mapProcesses: ['conduction'] },
  { title: 'Magnetic behavior of Mn-doped silicon carbide nanosheet', authors: 'Houmad M., Dakir O., Benzidi H., Mounkachi O., El Kenz A., Benyoussef A.', journal: 'International Journal of Modern Physics B', year: '2017', doi: '10.1142/s0217979217501636', directions: ['nanomaterials', 'quantum'], mapFields: ['quantum-photonic'], mapProcesses: [] },
  { title: 'Efficient and Stable Hydrogen Evolution from HI Splitting Using a Robust 2D Tin-Iodide Perovskite', authors: 'Jain S. M., Das Adhikari S., Mesa C. A., Benzidi H., González-Acosta J. M., et al.', journal: 'The Journal of Physical Chemistry C', year: '2026', doi: '10.1021/acs.jpcc.5c07925', directions: ['catalysis', 'nanomaterials'], mapFields: ['hydrogen-production'], mapProcesses: ['redox', 'excitation'] },
  { title: 'Local Description with Lewis Structures at the Hückel Level', authors: 'Carissan Y., Hagebaum-Reignier D., Goudard N., Benzidi H., Humbel S.', journal: 'Comprehensive Computational Chemistry (Elsevier)', year: '2024', doi: '10.1016/b978-0-12-821978-2.00036-2', directions: ['ai-computational'] },
  { title: 'Compression effect on electronic properties and hydrogen desorption of LiBH₄: first-principles study', authors: 'Benzidi H., Mounkachi O., Lakhal M., Benyoussef A., El Kenz A.', journal: 'IRSEC', year: '2016', doi: '10.1109/irsec.2016.7984054', directions: ['energy-storage'], mapFields: ['hydrogen-storage'], mapProcesses: ['binding'] },
];

export const links = [
  { label: 'ORCID', href: 'https://orcid.org/0000-0002-9705-2389' },
  { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=77fHElsAAAAJ&hl=en' },
  { label: 'GitHub', href: 'https://github.com/Hindbenzidi' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/hindbenzidi/' },
  { label: 'ICIQ', href: 'https://iciq.org/staff/benzidi-hind/' },
] as const;

export const navItems = [
  { label: 'About', href: '/about' },
  { label: 'Research', href: '/research' },
  { label: 'Projects', href: '/projects' },
  { label: 'Publications', href: '/publications' },
  // { label: 'Software', href: '/software' }, // hidden for now (Hind, 2026-12-21); page still exists at /software
  { label: 'CV', href: '/cv' },
] as const;
