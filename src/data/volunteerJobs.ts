import { EXTERNAL_LINKS } from './siteData';

export interface VolunteerRole {
  slug: string;
  title: string;
  location: string;
  jobType: string;
  summary: string;
  about: string[];
  sections: { heading: string; bullets: string[] }[];
  requirements: string[];
  signupUrl: string;
  extraUrl?: { label: string; url: string };
}

export const VOLUNTEER_LISTINGS: { slug: string; title: string; location: string }[] = [
  {
    slug: 'director-or-fundraising-(remote-volunteer)',
    title: 'Director or Fundraising (Remote Volunteer)',
    location: 'Remote',
  },
  {
    slug: 'rescue-operations-coordinator',
    title: 'Rescue Operations Coordinator',
    location: 'Remote',
  },
  {
    slug: 'blog-manager-(remote)',
    title: 'Blog Manager (Remote)',
    location: 'Remote USA',
  },
  {
    slug: 'rescue-programs-manager-(remote)',
    title: 'Rescue Programs Manager (Remote)',
    location: 'Remote USA',
  },
  {
    slug: 'paws-on-the-ground-rescue-committee',
    title: 'Paws on the Ground Rescue Committee',
    location: 'Los Angeles, CA, USA',
  },
  {
    slug: 'rescue-care-coordinator',
    title: 'Rescue Care Coordinator',
    location: 'Remote USA',
  },
  {
    slug: 'foster',
    title: 'Foster',
    location: 'Marina del Rey, CA, USA',
  },
  {
    slug: 'foster',
    title: 'Foster',
    location: 'El Segundo, CA, USA',
  },
  {
    slug: 'foster',
    title: 'Foster',
    location: 'Santa Monica, CA, USA',
  },
  {
    slug: 'stewardship-coordinator-(remote)-',
    title: 'Stewardship Coordinator (Remote)',
    location: 'Remote USA',
  },
];

export const VOLUNTEER_ROLES: VolunteerRole[] = [
  {
    slug: 'director-or-fundraising-(remote-volunteer)',
    title: 'Director or Fundraising (Remote Volunteer)',
    location: 'Remote',
    jobType: 'Volunteer',
    summary:
      'Lead our fundraising strategy, donor relations, corporate partnerships, and peer-to-peer campaigns remotely.',
    about: [
      "We're looking for an enthusiastic dog rescue advocate to head our 2025 Fundraising initiatives as our Director of Fundraising.",
      'If you have experience with 501c3 fundraising and bringing innovative ideas to the table - you may be the perfect leader for our rescue engine. This is a remote volunteer position which is a great way to get involved WITHOUT committing to a set weekly schedule onsite.',
      'You will work directly with the Founder/Executive Director and board members to plan and achieve the fundraising goals of the organization.',
      'This role requires fundraising experience or extensive experience dealing with donors directly. The ideal candidate is an experienced team leader, reliable with excellent communication and organizational skills.',
    ],
    sections: [
      {
        heading: 'Responsibilities: Creating an overall Fundraising Plan',
        bullets: [
          'Evaluating our past and current fundraising campaigns with feedback to optimize results.',
          'Determining concepts, gathering and formatting information, writing necessary drafts, and obtaining approvals.',
          'Strategies for: Donor Relations management, Corporate partnerships, Peer-to-Peer campaign management and P.R. methods.',
          'Assessing the needs and/or processes to manage a general fundraising team.',
          'Develop strategies to encourage new or increased contributions.',
        ],
      },
      {
        heading: 'Strategic Management',
        bullets: [
          'Plan, manage and execute fundraising events online and within the local community.',
          'Advise on ongoing fundraising activities and resource needs.',
          'Partner with other core teams to advance fundraising goals.',
          'Monitor progress of fundraising drives and refine the Fundraising Plan.',
        ],
      },
    ],
    requirements: [
      'Fundraising experience or extensive experience dealing with donors directly.',
      'Strong leadership, communication, and organizational skills.',
    ],
    signupUrl: EXTERNAL_LINKS.volunteerForm,
  },
  {
    slug: 'rescue-operations-coordinator',
    title: 'Rescue Operations Coordinator',
    location: 'Remote',
    jobType: 'Volunteer',
    summary:
      "For the operational data savvy volunteer to work on our internal Salesforce system tracking each dog's journey through adoption.",
    about: [
      "We are a foster-based, all volunteer-run dog rescue based in Los Angeles, seeking an operational data savvy volunteer for everything Salesforce when it comes to the rescue dog's journey through adoption.",
      "Running a dog rescue takes a team of volunteers to keep everything organized! This volunteer position requires very little time weekly (maybe 2-3 hours every week).",
      'This is a great way to be proactive and part of saving lives at risk from the comfort of your own home!',
    ],
    sections: [
      {
        heading: 'Key areas of your role',
        bullets: [
          'Collaborate with the Operations Manager and Executive Director in developing and refining our Salesforce systems to enhance our programs.',
          'Keeping databases updated by maintaining meticulous records to track dogs rescue journey from intake through adoption.',
          'Maintaining weekly Dashboards for the Board.',
        ],
      },
    ],
    requirements: [
      'Time commitment: 2-3 hours every week.',
      'Expert with Salesforce.',
      'Proficiency in Google Suite - Drive, Docs, Sheets & Forms.',
      'Expert in email and calendar functioning.',
    ],
    signupUrl: EXTERNAL_LINKS.volunteerForm,
  },
  {
    slug: 'blog-manager-(remote)',
    title: 'Blog Manager (Remote)',
    location: 'Remote USA',
    jobType: 'Volunteer',
    summary:
      'Write monthly educational updates and stories for our website and eNewsletters behind the scenes.',
    about: [
      'As a non-profit that is led by the community, for the community, we need your help in engaging the community around the importance of rescuing dogs. This is an ideal opportunity for someone who wants to help behind the scenes virtually!',
      'We are looking for a blog writer who has worked on successful blogs before to help us write monthly updates for our website and eNewsletters.',
      'This volunteer role has the potential to significantly improve our campaigns and rescue efforts, and thus will directly impact how many people we can reach and educate.',
    ],
    sections: [
      {
        heading: 'Key responsibilities',
        bullets: [
          'Availability to post monthly on various topics of your choosing.',
          'Good communication skills with the core rescue team bi-weekly to finalize topics.',
        ],
      },
    ],
    requirements: [
      'Proven writing experience for blogs.',
      'Experience with branding and marketing strategies is a plus.',
      'A genuine interest in rescue doggos!',
      'Understanding or willingness to learn about animal welfare.',
    ],
    signupUrl: EXTERNAL_LINKS.volunteerForm,
  },
  {
    slug: 'rescue-programs-manager-(remote)',
    title: 'Rescue Programs Manager (Remote)',
    location: 'Remote USA',
    jobType: 'Volunteer',
    summary:
      'Coordinate the internal flow of dogs through our rescue programs alongside the Executive Director and Operations Manager.',
    about: [
      "If you're someone who's reliable, self-directed, and a little obsessed with keeping things organized... this might be your kind of role.",
      "You'll work directly with the Executive Director and in close collaboration with our Operations Manager to help manage the internal flow of dogs through our rescue programs—from tracking progress and routing submissions to ensuring updates are visible and accurate across our internal systems.",
      "You don't need nonprofit experience, but you do need sound judgment, follow-through, and the ability to think like a systems person.",
    ],
    sections: [
      {
        heading: 'Time Commitment',
        bullets: [
          '~2-4 hours/week (flexible & remote).',
          'Check for updates and assignments 1-2 times a week.',
          'Join biweekly virtual leadership calls.',
        ],
      },
      {
        heading: "You'll Help With",
        bullets: [
          'Launch and Lead 1-2 new programs.',
          'Manage dogs progress through programs with their rescue coordinators.',
          'Routing new inquiries to the appropriate volunteer teams.',
          'Flagging time-sensitive or urgent needs.',
          'Organizing records and submitted updates.',
          'Maintaining efficiency, data, timelines and internal notes current.',
        ],
      },
    ],
    requirements: [
      'Time commitment: 2-3 hours every week.',
      'Expert with Salesforce or CRMs alike.',
      'Proficiency in Google Suite - Drive, Docs, Sheets & Forms.',
      'Expert in email and calendar functioning.',
    ],
    signupUrl: EXTERNAL_LINKS.volunteerForm,
  },
  {
    slug: 'paws-on-the-ground-rescue-committee',
    title: 'Paws on the Ground Rescue Committee',
    location: 'Los Angeles, CA, USA',
    jobType: 'Volunteer',
    summary:
      'Hands-on weekend shelter pull, veterinary transport, and foster drop-off missions across Los Angeles.',
    about: [
      'We are a foster-based, 100% volunteer-run dog rescue based in Los Angeles. Running a dog rescue takes a team of volunteers to venture to city animal shelters to rescue dogs or meet up with families looking to surrender their dogs so they don’t enter the shelter system.',
      "Becoming a member of the Paws on the Ground Rescue Committee is a great way to be hands-on and a part of saving lives at risk at each deployment. Typically 1 day on the weekend once a month.",
      'Training and shadowing for your first rescue missions will be provided. POLAR covers all expenses and supplies during the rescue mission.',
      'Preferred Locations: Culver City, Santa Monica, Venice, Marina del Rey, Playa Vista, El Segundo, Manhattan Beach, Long Beach.',
    ],
    sections: [
      {
        heading: 'Key areas we are seeking assistance in',
        bullets: [
          'Email and/or call with our executive director and local shelter staff liaisons regarding dogs we are looking to rescue or rehome.',
          'Depending on the situation, transport the rescue dog to our partner veterinarian on the west side for their initial exam then to their foster home.',
          'Relay your field notes, pictures and videos to our remote volunteers to update the dog’s information and assessment.',
        ],
      },
    ],
    requirements: [
      'Must be able to bend, stoop, hike, walk, kneel, and lift.',
      'Must be able to lift an average of 15-30 pounds if needed.',
      "Must be at least 21 years old with a valid driver's license.",
      'Consent to a background check for this volunteer position.',
      'Proficiency in emails and calendar functioning.',
    ],
    signupUrl: EXTERNAL_LINKS.volunteerForm,
  },
  {
    slug: 'rescue-care-coordinator',
    title: 'Rescue Care Coordinator',
    location: 'Remote USA',
    jobType: 'Volunteer',
    summary:
      'Guide surrendering families with compassion, intake calls, care plans, and rehoming transitions remotely.',
    about: [
      'Paws of L.A. Rescue is a foster-based, volunteer-run dog rescue based in Los Angeles, CA. As a Rescue Care Coordinator you will be providing communication, our resources, and a commitment to surrendering families, while our adoption team finds the perfect forever home for these dogs.',
      'Our rehoming program is aimed at reducing the number of dogs surrendered to the stressful environment of shelters while supporting both the surrendering and adopting families through the transition.',
    ],
    sections: [
      {
        heading: 'Responsibilities',
        bullets: [
          "Conduct Intake calls to better understand the dog's needs.",
          'Approve their enrollment into one of our Programs.',
          'Establish the Care Plan and if necessary, assign Tasks to the team.',
          'Ensure accurate, timely documentation using our Case Management System.',
          'Remain the primary contact for the families until the dog is adopted/rehomed.',
        ],
      },
    ],
    requirements: [
      'Autonomous and collaborative remote communicator.',
      'Able to commit 2-3 hours per week remotely.',
      'Proficient in Google Suite (email & calendar functions).',
      'Expert with Salesforce or CRMs alike.',
      'Experience in staff recruitment or project management is a plus.',
    ],
    signupUrl: EXTERNAL_LINKS.volunteerForm,
  },
  {
    slug: 'foster',
    title: 'Foster',
    location: 'Marina del Rey, CA, USA',
    jobType: 'Volunteer',
    summary:
      'Open your heart and home temporarily to a rescue dog in need. No cost to you—we cover supplies, food, and medical needs.',
    about: [
      "We're looking for volunteers open to fostering a dog in need from the comfort of their loving home! Our rescue covers the cost of supplies, food and medical needs while the pup is in your home. :-)",
      "You can note your desired age, needs and activity level of the dog you think could be a good fit for your home. Then we'll follow up to discuss your preferences and time constraints.",
    ],
    sections: [
      {
        heading: 'Benefits to Volunteer as a Foster',
        bullets: [
          'Foster homes literally save lives—the number of dogs we rescue depends solely on available foster homes.',
          'Increase your knowledge of animal welfare while saving a life.',
          'Join a network of volunteers and community leaders fighting neglect, abuse, and overpopulation.',
        ],
      },
      {
        heading: 'Desirable qualifications',
        bullets: [
          'You LOVE dogs!',
          'You have a safe and loving home environment.',
          'You are confident in your dog handling skills and/or open to learning.',
          'You like communicating updates to your dedicated Foster Coordinator.',
        ],
      },
    ],
    requirements: [
      'MUST LIVE IN THE LOS ANGELES AREA (email info@pawsoflarescue.org otherwise).',
      'IF RENTING, have the knowledge and written consent of your landlord.',
      'MUST BE 25+: Applicant must be at least 25 years old and head of household.',
      'Be willing to coordinate meet and greets with potential adopters.',
    ],
    signupUrl: EXTERNAL_LINKS.fosterForm,
    extraUrl: { label: 'Foster Inquiry Form', url: EXTERNAL_LINKS.fosterInquiry },
  },
  {
    slug: 'stewardship-coordinator-(remote)-',
    title: 'Stewardship Coordinator (Remote)',
    location: 'Remote USA',
    jobType: 'Volunteer',
    summary:
      'Write personalized thank-you letters and help track donor/volunteer appreciation gifts remotely.',
    about: [
      'The Stewardship Coordinator will create customized handwritten thank you letters and assist with database updates for end of year thank you gifts.',
      'This is an ideal opportunity for someone who wants to help behind the scenes virtually with flexibility!',
      'We provide stamps and card sets - all we need is a passionate volunteer that loves to write.',
    ],
    sections: [
      {
        heading: 'Key responsibilities',
        bullets: [
          'Producing donor stewardship letters and materials.',
          'Sending personalized letters to our volunteers (thank yous, congratulatory, holiday & condolences).',
          'Using the CRM database to track progress and preparing online materials for mailings.',
          'Assisting with end of the year gift processing and tracking.',
        ],
      },
    ],
    requirements: [
      'Enthusiastic about rescue dogs and our mission.',
      'Experience in administrative support, donor and/or customer relations.',
      'Proficient in Google Sheets & Google Docs.',
      'Familiarity with CRM/online database management (training provided).',
      'Ability to maintain confidentiality of sensitive information.',
    ],
    signupUrl: EXTERNAL_LINKS.volunteerForm,
  },
];

export const HIGHLIGHTED_VOLUNTEER_CARDS = [
  {
    title: 'Foster Coordinator',
    subtitle: '(Remote)',
    description:
      'Coordinate committed fosters with incoming rescue dogs and screen new foster applicants to support our life saving missions.',
    bg: 'bg-[#f4f4f4]',
    to: '/volunteerjobs/rescue-programs-manager-(remote)',
  },
  {
    title: 'Rescue Coordinator',
    subtitle: '(Remote)',
    description:
      "For the operational data savvy volunteer to work on our internal system when it comes to the rescue dog's journey through adoption.",
    bg: 'bg-[#faf6f1]',
    to: '/volunteerjobs/rescue-operations-coordinator',
  },
  {
    title: 'Chapter Lead',
    subtitle: '(West LA)',
    description:
      'Grow your marketing experience & engage locals around the importance of fostering dogs. You can dedicate ~5 hours per week the next 3 months.',
    bg: 'bg-[#bbe8eb]',
    to: '/volunteerjobs/paws-on-the-ground-rescue-committee',
  },
  {
    title: 'Foster',
    subtitle: '(Los Angeles)',
    description:
      'Open your heart and home temporarily to a rescue dog in need. No cost to you, we cover the cost of supplies, food and medical needs',
    bg: 'bg-[#f4f4f4]',
    to: '/volunteerjobs/foster',
  },
] as const;

export function findRoleBySlug(rawSlug: string): VolunteerRole | undefined {
  const decoded = decodeURIComponent(rawSlug).toLowerCase();
  return (
    VOLUNTEER_ROLES.find((r) => r.slug.toLowerCase() === decoded) ??
    VOLUNTEER_ROLES.find((r) => r.slug.toLowerCase().replace(/-$/, '') === decoded.replace(/-$/, ''))
  );
}
