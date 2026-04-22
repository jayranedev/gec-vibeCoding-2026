// 30 realistic dummy leads for demo
export const STAGES = ['New', 'Contacted', 'Qualified', 'Closed'];

export const SOURCES = [
  'Google Ads',
  'Instagram',
  'Website',
  'Referral',
  'LinkedIn',
  'Facebook',
  'Email Campaign',
];

export const SERVICES = [
  'Web Development',
  'SEO',
  'App Development',
  'Branding',
  'Social Media Marketing',
  'UI/UX Design',
  'Content Marketing',
  'PPC Management',
  'Email Marketing',
  'Video Production',
];

export const dummyLeads = [
  { id: '1', name: 'Rahul Sharma', email: 'rahul.sharma@gmail.com', phone: '9876543210', source: 'Instagram', service: 'Web Development', stage: 'New', notes: 'Interested in e-commerce website', created_at: '2025-04-01T10:00:00Z', updated_at: '2025-04-01T10:00:00Z' },
  { id: '2', name: 'Priya Mehta', email: 'priya.mehta@outlook.com', phone: '9876543211', source: 'Google Ads', service: 'SEO', stage: 'Contacted', notes: 'Wants to rank for local keywords', created_at: '2025-04-02T09:30:00Z', updated_at: '2025-04-03T14:00:00Z' },
  { id: '3', name: 'Amit Verma', email: 'amit.verma@yahoo.com', phone: '9876543212', source: 'Website', service: 'App Development', stage: 'Qualified', notes: 'Food delivery app project, budget ₹5L', created_at: '2025-04-03T11:15:00Z', updated_at: '2025-04-05T16:00:00Z' },
  { id: '4', name: 'Sneha Jain', email: 'sneha.jain@gmail.com', phone: '9876543213', source: 'Referral', service: 'Branding', stage: 'Closed', notes: 'Complete rebrand for her bakery', created_at: '2025-04-04T08:45:00Z', updated_at: '2025-04-10T12:00:00Z' },
  { id: '5', name: 'Vikram Singh', email: 'vikram.singh@gmail.com', phone: '9876543214', source: 'LinkedIn', service: 'Social Media Marketing', stage: 'New', notes: 'B2B SaaS company, wants LinkedIn strategy', created_at: '2025-04-05T14:20:00Z', updated_at: '2025-04-05T14:20:00Z' },
  { id: '6', name: 'Ananya Reddy', email: 'ananya.r@gmail.com', phone: '9876543215', source: 'Google Ads', service: 'PPC Management', stage: 'Contacted', notes: 'Monthly budget ₹50k for Google Ads', created_at: '2025-04-06T10:30:00Z', updated_at: '2025-04-07T11:00:00Z' },
  { id: '7', name: 'Karan Patel', email: 'karan.patel@outlook.com', phone: '9876543216', source: 'Instagram', service: 'UI/UX Design', stage: 'New', notes: 'Redesign for fintech dashboard', created_at: '2025-04-07T09:00:00Z', updated_at: '2025-04-07T09:00:00Z' },
  { id: '8', name: 'Deepika Nair', email: 'deepika.nair@gmail.com', phone: '9876543217', source: 'Website', service: 'Content Marketing', stage: 'Qualified', notes: 'Needs blog + newsletter strategy', created_at: '2025-04-08T13:00:00Z', updated_at: '2025-04-10T15:30:00Z' },
  { id: '9', name: 'Rohan Gupta', email: 'rohan.gupta@gmail.com', phone: '9876543218', source: 'Referral', service: 'Web Development', stage: 'Closed', notes: 'Portfolio website delivered', created_at: '2025-04-09T11:00:00Z', updated_at: '2025-04-15T10:00:00Z' },
  { id: '10', name: 'Meera Iyer', email: 'meera.iyer@yahoo.com', phone: '9876543219', source: 'Facebook', service: 'Email Marketing', stage: 'Contacted', notes: 'Wants automated drip campaigns', created_at: '2025-04-10T08:15:00Z', updated_at: '2025-04-11T09:00:00Z' },
  { id: '11', name: 'Arjun Kapoor', email: 'arjun.kapoor@gmail.com', phone: '9876543220', source: 'Google Ads', service: 'Video Production', stage: 'New', notes: 'Product launch video + ads', created_at: '2025-04-11T15:00:00Z', updated_at: '2025-04-11T15:00:00Z' },
  { id: '12', name: 'Nisha Agarwal', email: 'nisha.a@gmail.com', phone: '9876543221', source: 'Instagram', service: 'Branding', stage: 'Qualified', notes: 'Fashion brand identity design', created_at: '2025-04-12T10:30:00Z', updated_at: '2025-04-14T12:00:00Z' },
  { id: '13', name: 'Siddharth Das', email: 'sid.das@outlook.com', phone: '9876543222', source: 'LinkedIn', service: 'SEO', stage: 'Contacted', notes: 'Enterprise SEO for 500+ pages', created_at: '2025-04-13T12:00:00Z', updated_at: '2025-04-14T10:00:00Z' },
  { id: '14', name: 'Pooja Mishra', email: 'pooja.mishra@gmail.com', phone: '9876543223', source: 'Website', service: 'App Development', stage: 'Closed', notes: 'Fitness tracking app launched', created_at: '2025-04-14T09:00:00Z', updated_at: '2025-04-20T11:00:00Z' },
  { id: '15', name: 'Rajesh Kumar', email: 'rajesh.k@gmail.com', phone: '9876543224', source: 'Google Ads', service: 'Web Development', stage: 'New', notes: 'Real estate listing platform', created_at: '2025-04-15T14:30:00Z', updated_at: '2025-04-15T14:30:00Z' },
  { id: '16', name: 'Kavita Sharma', email: 'kavita.s@yahoo.com', phone: '9876543225', source: 'Referral', service: 'Social Media Marketing', stage: 'Contacted', notes: 'Restaurant chain social media', created_at: '2025-04-16T11:00:00Z', updated_at: '2025-04-17T13:00:00Z' },
  { id: '17', name: 'Manish Tiwari', email: 'manish.t@gmail.com', phone: '9876543226', source: 'Facebook', service: 'PPC Management', stage: 'Qualified', notes: 'E-commerce store running FB ads', created_at: '2025-04-17T10:00:00Z', updated_at: '2025-04-19T15:00:00Z' },
  { id: '18', name: 'Divya Bhatt', email: 'divya.bhatt@gmail.com', phone: '9876543227', source: 'Instagram', service: 'UI/UX Design', stage: 'New', notes: 'Mobile app UX redesign', created_at: '2025-04-18T09:30:00Z', updated_at: '2025-04-18T09:30:00Z' },
  { id: '19', name: 'Aakash Joshi', email: 'aakash.j@outlook.com', phone: '9876543228', source: 'LinkedIn', service: 'Content Marketing', stage: 'Closed', notes: 'Quarterly content plan delivered', created_at: '2025-04-19T12:00:00Z', updated_at: '2025-04-25T10:00:00Z' },
  { id: '20', name: 'Shruti Pandey', email: 'shruti.p@gmail.com', phone: '9876543229', source: 'Google Ads', service: 'SEO', stage: 'Contacted', notes: 'Local bakery wants Google My Business', created_at: '2025-04-20T08:00:00Z', updated_at: '2025-04-21T10:00:00Z' },
  { id: '21', name: 'Nikhil Chopra', email: 'nikhil.c@gmail.com', phone: '9876543230', source: 'Website', service: 'Web Development', stage: 'New', notes: 'Healthcare portal project', created_at: '2025-04-21T13:00:00Z', updated_at: '2025-04-21T13:00:00Z' },
  { id: '22', name: 'Ritu Saxena', email: 'ritu.s@yahoo.com', phone: '9876543231', source: 'Referral', service: 'Branding', stage: 'Qualified', notes: 'Tech startup brand guidelines', created_at: '2025-04-22T10:15:00Z', updated_at: '2025-04-24T12:00:00Z' },
  { id: '23', name: 'Gaurav Malhotra', email: 'gaurav.m@gmail.com', phone: '9876543232', source: 'Instagram', service: 'Video Production', stage: 'Contacted', notes: 'YouTube channel launch', created_at: '2025-04-23T11:00:00Z', updated_at: '2025-04-24T09:00:00Z' },
  { id: '24', name: 'Swati Kulkarni', email: 'swati.k@gmail.com', phone: '9876543233', source: 'Google Ads', service: 'Email Marketing', stage: 'Closed', notes: 'Product launch email campaign done', created_at: '2025-04-24T09:30:00Z', updated_at: '2025-04-30T11:00:00Z' },
  { id: '25', name: 'Tushar Rane', email: 'tushar.r@outlook.com', phone: '9876543234', source: 'Facebook', service: 'Social Media Marketing', stage: 'New', notes: 'NGO awareness campaign', created_at: '2025-04-25T14:00:00Z', updated_at: '2025-04-25T14:00:00Z' },
  { id: '26', name: 'Pallavi Deshmukh', email: 'pallavi.d@gmail.com', phone: '9876543235', source: 'LinkedIn', service: 'App Development', stage: 'Qualified', notes: 'HR management SaaS app', created_at: '2025-04-26T10:00:00Z', updated_at: '2025-04-28T14:00:00Z' },
  { id: '27', name: 'Harsh Vardhan', email: 'harsh.v@gmail.com', phone: '9876543236', source: 'Website', service: 'PPC Management', stage: 'Contacted', notes: 'Travel agency Google Ads', created_at: '2025-04-27T08:30:00Z', updated_at: '2025-04-28T10:00:00Z' },
  { id: '28', name: 'Aditi Chawla', email: 'aditi.c@yahoo.com', phone: '9876543237', source: 'Referral', service: 'UI/UX Design', stage: 'Closed', notes: 'Banking app redesign completed', created_at: '2025-04-28T12:00:00Z', updated_at: '2025-05-05T09:00:00Z' },
  { id: '29', name: 'Varun Dhawan', email: 'varun.d@gmail.com', phone: '9876543238', source: 'Instagram', service: 'Web Development', stage: 'New', notes: 'Personal portfolio + blog', created_at: '2025-04-29T15:00:00Z', updated_at: '2025-04-29T15:00:00Z' },
  { id: '30', name: 'Neha Saxena', email: 'neha.s@outlook.com', phone: '9876543239', source: 'Google Ads', service: 'Content Marketing', stage: 'Qualified', notes: 'SaaS company blog strategy', created_at: '2025-04-30T10:00:00Z', updated_at: '2025-05-02T13:00:00Z' },
];

export const getSourceBadgeClass = (source) => {
  const map = {
    'Google Ads': 'badge-google',
    'Instagram': 'badge-instagram',
    'Website': 'badge-website',
    'Referral': 'badge-referral',
    'LinkedIn': 'badge-linkedin',
    'Facebook': 'badge-facebook',
  };
  return map[source] || 'badge-other';
};

export const getStageColor = (stage) => {
  const map = {
    'New': '#3b82f6',
    'Contacted': '#f59e0b',
    'Qualified': '#8b5cf6',
    'Closed': '#10b981',
  };
  return map[stage] || '#64748b';
};

export const getStageClass = (stage) => {
  const map = {
    'New': 'stage-new',
    'Contacted': 'stage-contacted',
    'Qualified': 'stage-qualified',
    'Closed': 'stage-closed',
  };
  return map[stage] || '';
};

export const getColHeaderClass = (stage) => {
  const map = {
    'New': 'col-header-new',
    'Contacted': 'col-header-contacted',
    'Qualified': 'col-header-qualified',
    'Closed': 'col-header-closed',
  };
  return map[stage] || '';
};
