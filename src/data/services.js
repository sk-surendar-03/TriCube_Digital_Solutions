export const servicesData = [
  {
    num: '01',
    label: 'SERVICE 01',
    title: 'Cloud and Infrastructure',
    long: 'We plan and carry out moves to the cloud, build the platforms your teams deploy on, and run them day to day across public, private and hybrid environments.',
    points: [
      'Cloud migration and modernisation',
      'Platform and DevOps engineering',
      'Hybrid and private cloud operations'
    ]
  },
  {
    num: '02',
    label: 'SERVICE 02',
    title: 'Data and Artificial Intelligence',
    long: 'We build the data foundations that analytics and machine learning depend on, and take models from pilot into production use.',
    points: [
      'Data platforms and governance',
      'Analytics and reporting',
      'Machine learning in production'
    ]
  },
  {
    num: '03',
    label: 'SERVICE 03',
    title: 'Application Engineering',
    long: 'Custom software, legacy modernisation and integration, built and tested to enterprise standards and handed over with full documentation.',
    points: [
      'Custom software development',
      'Legacy application modernisation',
      'Systems integration and APIs'
    ]
  },
  {
    num: '04',
    label: 'SERVICE 04',
    title: 'Cybersecurity',
    long: 'We assess risk, protect identities and data, and detect and respond to threats, while supporting your regulatory and audit obligations.',
    points: [
      'Risk and compliance assessment',
      'Identity and access management',
      'Threat detection and response'
    ]
  },
  {
    num: '05',
    label: 'SERVICE 05',
    title: 'Enterprise Platforms',
    long: 'Implementation and optimisation of ERP, CRM and workflow platforms, configured around how your business actually operates.',
    points: [
      'ERP and CRM implementation',
      'Workflow automation',
      'Platform optimisation and support'
    ]
  },
  {
    num: '06',
    label: 'SERVICE 06',
    title: 'Managed Services',
    long: 'Round-the-clock operation and support of your applications and infrastructure, under service levels written into the contract.',
    points: [
      '24/7 monitoring and support',
      'Defined service levels',
      'Continuous improvement reporting'
    ]
  },
  {
    num: '07',
    label: 'SERVICE 07',
    title: 'Training and Education',
    long: 'Courses and professional training that build technology skills in individuals and in your own teams.',
    points: [
      'Courses in software, data, cloud and security',
      'Programmes for corporate teams',
      'Learning paths for individuals'
    ]
  }
];

export const findServiceIndexByQuery = (query) => {
  if (!query || typeof query !== 'string') return -1;
  const q = query.trim().toLowerCase();
  if (!q) return -1;

  // Direct keyword matching for the 7 practices
  const dictionary = [
    { index: 0, keywords: ['cloud and infrastructure', 'cloud', 'infrastructure', 'devops', 'migration', 'hybrid', 'aws', 'azure'] },
    { index: 1, keywords: ['data and artificial intelligence', 'data and ai', 'data', 'artificial intelligence', 'analytics', 'machine learning', 'ai', 'ml', 'reporting', 'governance'] },
    { index: 2, keywords: ['application engineering', 'application', 'engineering', 'custom software', 'legacy', 'api', 'apis', 'modernisation', 'modernization', 'software development', 'software'] },
    { index: 3, keywords: ['cybersecurity', 'cyber', 'security', 'identity', 'risk', 'compliance', 'threat', 'audit'] },
    { index: 4, keywords: ['enterprise platforms', 'enterprise', 'erp', 'crm', 'workflow', 'automation', 'platform'] },
    { index: 5, keywords: ['managed services', 'managed', '24/7', 'monitoring', 'support', 'operation'] },
    { index: 6, keywords: ['training courses', 'training and education', 'training', 'education', 'course', 'courses', 'learning', 'student', 'students', 'corporate training'] }
  ];

  for (const item of dictionary) {
    if (item.keywords.some(k => q.includes(k) || k.includes(q))) {
      return item.index;
    }
  }

  // Fallback search across title, description and points in servicesData
  return servicesData.findIndex((s) => {
    return s.title.toLowerCase().includes(q) ||
           s.long.toLowerCase().includes(q) ||
           s.points.some(p => p.toLowerCase().includes(q));
  });
};
