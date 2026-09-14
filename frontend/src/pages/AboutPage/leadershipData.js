const comingSoon = 'Details coming soon.';

const baseProfile = {
  image: '',
  shortBio: comingSoon,
  sections: {
    About: comingSoon,
    Education: 'Education details to be added.',
    'Professional Journey': 'Professional journey to be added.',
    'Personal Story': 'Personal story coming soon.',
    Achievements: 'Achievements to be updated.',
    Vision: comingSoon,
  },
  socialLinks: [],
};

const createLeader = (name, designation, department, responsibility, sectionLabels = []) => ({
  ...baseProfile,
  name,
  designation,
  department,
  responsibility,
  sections: {
    ...baseProfile.sections,
    ...Object.fromEntries(sectionLabels.map((label) => [label, comingSoon])),
  },
});

export const leadershipData = [
  {
    ...createLeader('Ganesh Tatyabhau Ushire', 'Founder / Co-Founder', 'Founding Leadership', 'Founding vision, company direction, entrepreneurship, business model and platform ecosystem', ['Founder Story', 'Early Journey', 'Entrepreneurial Journey', 'Inspiration', 'Xstore Story', 'Challenges', 'Vision for Xstore', 'Future Goals']),
    featured: true,
  },
  createLeader('Dhanshree Mohite', 'Chief Executive Officer (CEO)', 'Executive Leadership', 'Complete Company Operations & Strategy', ['Life & Career Journey', 'Leadership Story', 'Responsibilities']),
  createLeader('Zubair Ansari', 'Chief Operating Officer (COO)', 'Executive Leadership', 'Day-to-Day Business Operations', ['Professional Journey', 'Operations Philosophy', 'Responsibilities']),
  createLeader('Avni', 'Chief Technology Officer (CTO)', 'Technology', 'Technology, Software & Engineering', ['Technology Journey', 'Engineering Philosophy', 'Responsibilities', 'Technical Vision']),
  createLeader('Yusuf Reja', 'Chief Financial Officer (CFO)', 'Finance Leadership', 'Finance, Investment & Accounting', ['Finance Philosophy', 'Responsibilities']),
  createLeader('Sejal Diveker', 'Chief Financial Officer (CFO)', 'Finance Leadership', 'Finance, Investment & Accounting', ['Finance Philosophy', 'Responsibilities']),
  createLeader('Umair Tamboli', 'Chief Marketing Officer (CMO)', 'Marketing Leadership', 'Marketing, Advertising & Brand'),
  createLeader('Akash Gade', 'Chief Marketing Officer (CMO)', 'Marketing Leadership', 'Marketing, Advertising & Brand'),
  createLeader('Vishal Sonwane', 'Chief Marketing Officer (CMO)', 'Marketing Leadership', 'Marketing, Advertising & Brand'),
  createLeader('Pankaj Bandre', 'Chief Marketing Officer (CMO)', 'Marketing Leadership', 'Marketing, Advertising & Brand'),
  createLeader('Karan Bandre', 'Chief Marketing Officer (CMO)', 'Marketing Leadership', 'Marketing, Advertising & Brand'),
  createLeader('Ashwini', 'Chief Product Officer (CPO)', 'Product', 'Product / App / Web Strategy'),
  createLeader('Swapnil Dhivare', 'Chief Product Officer (CPO)', 'Product', 'Product / App / Web Strategy'),
  createLeader('Momin Shoiab', 'CHRO / HR Head', 'People & Culture', 'Employees & HR Management', ['People Philosophy', 'Responsibilities', 'Culture Vision']),
  createLeader('Ashwini Hiray', 'Chief Strategy Officer (CSO)', 'Strategy', 'Business Growth & Long-Term Strategy', ['Strategic Journey', 'Business Philosophy', 'Responsibilities', 'Growth Strategy']),
];

export const leadershipGroups = [
  { label: 'Founding leadership', description: 'The people shaping Xstore’s purpose and direction.', members: leadershipData.filter((member) => member.department === 'Founding Leadership') },
  { label: 'Executive leadership', description: 'Company-wide operations, strategy and technology.', members: leadershipData.filter((member) => member.department === 'Executive Leadership' || member.department === 'Technology') },
  { label: 'Business leadership', description: 'Finance, product, marketing, people and long-term growth.', members: leadershipData.filter((member) => !['Founding Leadership', 'Executive Leadership', 'Technology'].includes(member.department)) },
];
