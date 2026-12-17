// `name` must match the backend's service enum exactly.
const base = [
  [
    "Company Registration",
    "CAC",
    "Incorporate a limited liability company, from name reservation to your certificate of incorporation.",
  ],
  [
    "Business Name Registration",
    "CAC",
    "Register a sole proprietorship or enterprise name and get your business name certificate.",
  ],
  [
    "Foundation / NGO Registration",
    "CAC",
    "Incorporate trustees for a foundation or non-profit, with constitution and objectives drafted for you.",
  ],
  [
    "Club Registration",
    "CAC",
    "Formal incorporation for social, sports, or interest clubs seeking legal recognition.",
  ],
  [
    "Association Registration",
    "CAC",
    "Register trustees for professional bodies, cooperatives, and community associations.",
  ],
  [
    "Tax Clearance Certificate",
    "FIRS",
    "Obtain your TCC for individuals or companies, verified and ready for tenders or applications.",
  ],
  [
    "Tax Clearance Registration",
    "FIRS",
    "Get set up correctly with FIRS so future clearance renewals are fast and straightforward.",
  ],
  [
    "TIN Application",
    "FIRS",
    "Secure a Tax Identification Number for individuals, companies, or enterprises.",
  ],
  [
    "Filing of Annual Returns",
    "CAC",
    "Keep your company in good standing with timely, accurate yearly returns to the CAC.",
  ],
  [
    "Other CAC Filing",
    "CAC",
    "Director changes, registered address updates, share allotments, and other post-incorporation filings.",
  ],

  [
    "General Legal Services",
    "Legal Services",
    "Professional legal advice, representation, documentation, and other legal services across various areas of law.",
  ],
  [
    "Real Estate Consultancy",
    "Real Estate",
    "Professional advice and guidance on real estate transactions, investments, and property-related matters.",
  ],
  [
    "Property Management",
    "Real Estate",
    "Management of residential and commercial properties, including tenant relations, maintenance, and property administration.",
  ],
  [
    "Realtor",
    "Real Estate",
    "Assistance with buying, selling, leasing, and renting residential and commercial properties.",
  ],
  [
    "Oil and Gas Law",
    "Legal Services",
    "Legal advisory and support on oil and gas transactions, regulatory compliance, contracts, and industry-related disputes.",
  ],
  [
    "Entertainment Law",
    "Legal Services",
    "Legal support for artists, creatives, entertainers, and entertainment businesses, including contracts and intellectual property matters.",
  ],
  [
    "Family Law",
    "Legal Services",
    "Legal assistance with marriage, divorce, child custody, adoption, maintenance, and other family-related matters.",
  ],
  [
    "Property Law",
    "Legal Services",
    "Legal advice and representation on property ownership, title verification, conveyancing, land disputes, and transactions.",
  ],
  [
    "Criminal/Civil Law",
    "Legal Services",
    "Legal representation and advisory services in criminal proceedings and civil disputes.",
  ],
  [
    "Election Petition",
    "Legal Services",
    "Legal representation and advisory services relating to election disputes and election petition proceedings.",
  ],
  [
    "Immigration Law",
    "Legal Services",
    "Assistance with immigration applications, permits, residency matters, and immigration-related legal issues.",
  ],
  [
    "Commercial Law",
    "Legal Services",
    "Legal advisory and documentation for business transactions, commercial agreements, and corporate disputes.",
  ],

  [
    "NDPC Registration (Nigeria Data Protection Commission)",
    "Regulatory Registration",
    "Assistance with Nigeria Data Protection Commission registration and applicable data protection compliance requirements.",
  ],
  [
    "SCUML (Special Control Unit Against Money Laundering)",
    "Regulatory Registration",
    "Assistance with registration with the Special Control Unit Against Money Laundering and related compliance requirements.",
  ],
  [
    "Trademark Registration",
    "Intellectual Property",
    "Register and protect your brand name, logo, or other eligible trademark with the appropriate authority.",
  ],
  [
    "NSITF (Nigeria Social Insurance Trust Fund)",
    "Regulatory Registration",
    "Assistance with registration and compliance with the Nigeria Social Insurance Trust Fund.",
  ],
  [
    "ITF (Industrial Training Fund)",
    "Regulatory Registration",
    "Assistance with Industrial Training Fund registration and applicable employer compliance requirements.",
  ],
  [
    "PENCOM (National Pension Commission)",
    "Regulatory Registration",
    "Assistance with National Pension Commission registration and applicable pension compliance requirements.",
  ],
];
export const SERVICES = base.map(([name, agency, desc], i) => ({
  name,
  agency,
  desc,
  code: `FILE / ${String(i + 1).padStart(2, "0")}`,
}));
export const PLATFORMS = [
  { value: "meet", label: "Google Meet" },
  { value: "zoom", label: "Zoom" },
  { value: "skype", label: "Skype" },
];
