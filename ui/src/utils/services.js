// `name` must match the backend's service enum exactly.
const base = [
  [
    'Company Registration',
    'CAC',
    'Incorporate a limited liability company, from name reservation to your certificate of incorporation.',
  ],
  [
    'Business Name Registration',
    'CAC',
    'Register a sole proprietorship or enterprise name and get your business name certificate.',
  ],
  [
    'Foundation / NGO Registration',
    'CAC',
    'Incorporate trustees for a foundation or non-profit, with constitution and objectives drafted for you.',
  ],
  [
    'Club Registration',
    'CAC',
    'Formal incorporation for social, sports, or interest clubs seeking legal recognition.',
  ],
  [
    'Association Registration',
    'CAC',
    'Register trustees for professional bodies, cooperatives, and community associations.',
  ],
  [
    'Tax Clearance Certificate',
    'FIRS',
    'Obtain your TCC for individuals or companies, verified and ready for tenders or applications.',
  ],
  [
    'Tax Clearance Registration',
    'FIRS',
    'Get set up correctly with FIRS so future clearance renewals are fast and straightforward.',
  ],
  [
    'TIN Application',
    'FIRS',
    'Secure a Tax Identification Number for individuals, companies, or enterprises.',
  ],
  [
    'Filing of Annual Returns',
    'CAC',
    'Keep your company in good standing with timely, accurate yearly returns to the CAC.',
  ],
  [
    'Other CAC Filing',
    'CAC',
    'Director changes, registered address updates, share allotments, and other post-incorporation filings.',
  ],
]
export const SERVICES = base.map(([name, agency, desc], i) => ({
  name,
  agency,
  desc,
  code: `FILE / ${String(i + 1).padStart(2, '0')}`,
}))
export const PLATFORMS = [
  { value: 'meet', label: 'Google Meet' },
  { value: 'zoom', label: 'Zoom' },
  { value: 'skype', label: 'Skype' },
]
