export interface BlogPostSummary {
  slug: string;
  title: string;
  date: string;
  displayDate: string;
  categories: string[];
  excerpt: string;
  cover: string;
  hasVideo?: boolean;
  readMins: number;
}

export interface ResourceCategory {
  label: string;
  slug: string;
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  {
    "label": "All Resources",
    "slug": "all"
  },
  {
    "label": "Ask Gizmo",
    "slug": "ask-gizmo"
  },
  {
    "label": "\"Tips & Tricks\" Video Tutorials",
    "slug": "tipsandtricksvideotutorials"
  },
  {
    "label": "Events",
    "slug": "events"
  },
  {
    "label": "Happily Ever Afters",
    "slug": "happilyeverafters"
  },
  {
    "label": "My Foster Story",
    "slug": "my-foster-story"
  }
];

export const CATEGORY_SLUG_TO_LABEL: Record<string, string> = {
  "ask-gizmo": "Ask Gizmo",
  "tipsandtricksvideotutorials": "\"Tips & Tricks\" Video Tutorials",
  "events": "Events",
  "happilyeverafters": "Happily Ever Afters",
  "my-foster-story": "My Foster Story"
};

export const BLOG_POSTS_INDEX: BlogPostSummary[] = [
  {
    "slug": "gizmoanswered-fostering",
    "title": "What Are Some Common Foster Concerns? Gizmo answered.",
    "date": "2025-03-27",
    "displayDate": "Mar 27, 2025",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "When you foster with Paws of L.A. Rescue, you’re not alone!",
    "cover": "/images/post-gizmoanswered-fostering.webp",
    "hasVideo": false,
    "readMins": 4
  },
  {
    "slug": "reasonstoadoptaseniordog",
    "title": "Four Reasons to Adopt a Senior Dog",
    "date": "2023-03-06",
    "displayDate": "Mar 6, 2023",
    "categories": [],
    "excerpt": "Senior dogs are often overlooked at the shelter. But, they can be great companions! Here are four reasons you should adopt a senior dog.",
    "cover": "/images/post-reasonstoadoptaseniordog.webp",
    "hasVideo": false,
    "readMins": 2
  },
  {
    "slug": "indooractivities",
    "title": "Fun Indoor Activities For Dogs to Try This Winter",
    "date": "2023-02-23",
    "displayDate": "Feb 23, 2023",
    "categories": [],
    "excerpt": "Winter is a tough time for us and our pups. It gets dark early, it’s cold, and rainy. It might affect your walk schedule or usual outdoor excursions. \nHere are some indoor activities to keep your pup active this winter season.\nPuzzle games...",
    "cover": "/images/post-indooractivities.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "whyfosteradog",
    "title": "Five Reasons Why You Should Foster a Rescue Dog",
    "date": "2023-02-20",
    "displayDate": "Feb 20, 2023",
    "categories": [
      "My Foster Story"
    ],
    "excerpt": "Fostering dogs gives a temporary space for dogs awaiting their forever home. While it is temporary, you take on the responsibility to provide them with all the love and support that they need.",
    "cover": "/images/post-whyfosteradog.webp",
    "hasVideo": false,
    "readMins": 2
  },
  {
    "slug": "2023valentinesphotosfitdog",
    "title": "Valentine's Dog Photos at FitDog!",
    "date": "2023-02-14",
    "displayDate": "Feb 14, 2023",
    "categories": [
      "Events"
    ],
    "excerpt": "Again, our friends at FitDog selected us as their charity of choice for their annual Valentine's Day Dog Photoshoot with Meghan Rowland. Another 2 days of furry friends raising money for rescue dogs!",
    "cover": "/images/post-2023valentinesphotosfitdog.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "post-tipsforsocializing",
    "title": "Useful Tips for Socializing Your Rescue Dog",
    "date": "2023-02-07",
    "displayDate": "Feb 7, 2023",
    "categories": [],
    "excerpt": "Your new family member will need for you to 1. Establish trust, 2. Get active...",
    "cover": "/images/post-post-tipsforsocializing.webp",
    "hasVideo": false,
    "readMins": 5
  },
  {
    "slug": "dogfriendlyactivites-losangeles",
    "title": "5 Fun and Free Dog-Friendly Activities in Los Angeles",
    "date": "2023-01-22",
    "displayDate": "Jan 22, 2023",
    "categories": [],
    "excerpt": "Los Angeles isn’t always the best place for our four-legged friends, with its busy traffic and endless highways. However, once you look...",
    "cover": "/images/post-dogfriendlyactivites-losangeles.webp",
    "hasVideo": false,
    "readMins": 4
  },
  {
    "slug": "2022holidaydogphotos",
    "title": "Holiday Dog Photos at L.A. Draught!",
    "date": "2022-12-20",
    "displayDate": "Dec 20, 2022",
    "categories": [
      "Events"
    ],
    "excerpt": "Another festive day of fundraising for the pups in need with our partners at the top Santa Monica taproom, L.A. Draught for our \"Holiday...",
    "cover": "/images/post-2022holidaydogphotos.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "post-gizmoanswered-retractableleashes",
    "title": "You asked about retractable leashes! Gizmo answered.",
    "date": "2022-11-26",
    "displayDate": "Nov 26, 2022",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Jessica Powell, CPDT-KA, BSc and Owner of Proud Paws Dog Training walks us through what is wrong with retractable leashes.",
    "cover": "/images/post-post-gizmoanswered-retractableleashes.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "2022themermaidoctoberfundraiser",
    "title": "The Mermaid x Paws of L.A. Rescue!",
    "date": "2022-11-09",
    "displayDate": "Nov 9, 2022",
    "categories": [
      "Events"
    ],
    "excerpt": "All October month long The Mermaid had a special Cocktails for a Cause menu, where a part of proceeds were dedicated to our rescue efforts!",
    "cover": "/images/post-2022themermaidoctoberfundraiser.webp",
    "hasVideo": true,
    "readMins": 1
  },
  {
    "slug": "2022howloweenphotosladraught",
    "title": "Howl-oween Dog Photos at L.A. Draught!",
    "date": "2022-10-31",
    "displayDate": "Oct 31, 2022",
    "categories": [
      "Events"
    ],
    "excerpt": "It was spooktacular day of fundraising for the pups in need!  We partnered up again with our fave Santa Monica taproom, L.A. Draught for our \"Howl-oween Dog Photoshoot.\"",
    "cover": "/images/post-2022howloweenphotosladraught.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "gizmoanswered-dopedog",
    "title": "You asked about CBD Treats & Oils for dogs! Gizmo answered.",
    "date": "2022-02-20",
    "displayDate": "Feb 20, 2022",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Gizmo, what's the hype around CBD?",
    "cover": "/images/post-gizmoanswered-dopedog.webp",
    "hasVideo": false,
    "readMins": 2
  },
  {
    "slug": "2022valentinesphotosfitdog",
    "title": "Valentine's Dog Photos at FitDog!",
    "date": "2022-02-14",
    "displayDate": "Feb 14, 2022",
    "categories": [
      "Events"
    ],
    "excerpt": "Our friends at FitDog selected us as their charity of choice for their annual \"Valentine's Day Dog Photoshoot.\"",
    "cover": "/images/post-2022valentinesphotosfitdog.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "2021holidayphotosladraught",
    "title": "Holiday Dog Photos at L.A. Draught!",
    "date": "2021-12-28",
    "displayDate": "Dec 28, 2021",
    "categories": [
      "Events"
    ],
    "excerpt": "It was a festive day of fundraising for the pups in need!  We partnered with our fave Santa Monica taproom, L.A. Draught...",
    "cover": "/images/post-2021holidayphotosladraught.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "tnt-foxtails",
    "title": "Tips & Tricks with Sylvia Wes: Summer Safety - Foxtails",
    "date": "2021-06-27",
    "displayDate": "Jun 27, 2021",
    "categories": [
      "\"Tips & Tricks\" Video Tutorials"
    ],
    "excerpt": "Credits: Luisiana Lin, James Daniel⁣⁣⁣⁣, Sylvia Wes Summer safety tips to keep your dog safe and healthy. Foxtails are a nuisance weed...",
    "cover": "/images/post-tnt-foxtails.webp",
    "hasVideo": true,
    "readMins": 4
  },
  {
    "slug": "tnt-vehiclesafety",
    "title": "Tips & Tricks with Sylvia Wes: Vehicle Safety",
    "date": "2021-05-27",
    "displayDate": "May 27, 2021",
    "categories": [
      "\"Tips & Tricks\" Video Tutorials"
    ],
    "excerpt": "Did you know only 8 states have vehicle restraint laws? Whether you have a small pup at 11 pounds or big dog over 80 pounds, that is 80lbs projectile moving through a vehicle unrestrained. Check out the Center for Pet Safety on up to date crash test passing equipment.",
    "cover": "/images/post-tnt-vehiclesafety.webp",
    "hasVideo": true,
    "readMins": 1
  },
  {
    "slug": "gizmoanswered-airvet",
    "title": "You asked about veterinary telehealth! Gizmo answered.",
    "date": "2021-05-11",
    "displayDate": "May 11, 2021",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Getting Online Vet Care is Just an App Download Away. Online veterinary care is an incredibly effective way to get an answer, fast. Technology has come a long way. You can now connect instantly to a veterinarian through an app, 24/7. The peace of mind pet parents get from knowing they are chatting with a licensed veterinarian who can actually help them is priceless. I’ll let my friends at Airvet explain further…",
    "cover": "/images/post-gizmoanswered-airvet.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "tina-success-story",
    "title": "Tina's Happily Ever After!",
    "date": "2021-04-30",
    "displayDate": "Apr 30, 2021",
    "categories": [
      "Happily Ever Afters"
    ],
    "excerpt": "Well little Tina, you’ve truly taken us all on a windy road this year. Our soulful lady was dropped off at a shelter with a wound on her back and placed on a medical rescue only list. Off we went to pick her up. When her wound healed and she was spayed, the vet found a small mass. During this time she had to see a specialist to confirm if her luxated patella needed surgery. Did not! A couple of weeks later, that mass was removed. After THAT...",
    "cover": "/images/post-tina-success-story.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "tnt-puppymassage",
    "title": "Tips & Tricks with Sylvia Wes: Basic Handling & \"Puppy Massage\"",
    "date": "2021-02-15",
    "displayDate": "Feb 15, 2021",
    "categories": [
      "\"Tips & Tricks\" Video Tutorials"
    ],
    "excerpt": "Sitting around watching a show or did you just end a training lesson with your dog? End your day with a good Puppy Massage! A massage is meant to desensitize your dog (any age!) for basic handling like grooming, vets etc… Do this at least once a day like when you’re watching TV or right before bed.",
    "cover": "/images/post-tnt-puppymassage.webp",
    "hasVideo": true,
    "readMins": 2
  },
  {
    "slug": "snoop-success-story",
    "title": "Snoop's Happily Ever After!",
    "date": "2021-02-02",
    "displayDate": "Feb 2, 2021",
    "categories": [
      "Happily Ever Afters"
    ],
    "excerpt": "With his mind on a family and a family on his mind - Snoop’s (& our) wish has come true! He’s officially found his forever home! ⁣",
    "cover": "/images/post-snoop-success-story.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "simon-garfunkel-succes-story",
    "title": "Simon & Garfunkel's Happily Ever After!",
    "date": "2020-12-27",
    "displayDate": "Dec 27, 2020",
    "categories": [
      "Happily Ever Afters"
    ],
    "excerpt": "We received a call from a Good Samaritan that these brothers were hanging outside at a friends farm 24/7 and needed homes. Concerned about the dogs being neglected and in summer heat, Paws of L.A. Rescue came to sweep these boys off their paws! It was quite the challenge and their story prior to our care is clouded.",
    "cover": "/images/post-simon-garfunkel-succes-story.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "gizmoanswered-petphoria",
    "title": "Need a luxury dog gift idea? Gizmo's got you.",
    "date": "2020-12-22",
    "displayDate": "Dec 22, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "What's a pawfect gift for my dog's friends? Ready-to-gift dog presents are hard to come by. Well, Petphoria has solved this problem by creating ready-to-gift delicious dog treats that are beautifully crafted and 100% organic!",
    "cover": "/images/post-gizmoanswered-petphoria.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "fergie-success-story",
    "title": "Fergie's Happily Ever After!",
    "date": "2020-09-23",
    "displayDate": "Sep 23, 2020",
    "categories": [
      "Happily Ever Afters"
    ],
    "excerpt": "Sep 22, 2020",
    "cover": "/images/post-fergie-success-story.webp",
    "hasVideo": false,
    "readMins": 2
  },
  {
    "slug": "johnlennon-success-story",
    "title": "John Lennon's Happily Ever After!",
    "date": "2020-08-26",
    "displayDate": "Aug 26, 2020",
    "categories": [
      "Happily Ever Afters"
    ],
    "excerpt": "Last month, we received a message of a family wanting to relinquish their 9 month old puppy.  Although devastating, we knew he could get by with a little help from his friends at Paws of L.A. Rescue. The day we met Lennon, we knew he needed guidance and we were just the team to step in and provide it!",
    "cover": "/images/post-johnlennon-success-story.webp",
    "hasVideo": false,
    "readMins": 2
  },
  {
    "slug": "gizmoanswered-vetcbd",
    "title": "You asked about CBD for dogs! Gizmo answered.",
    "date": "2020-08-05",
    "displayDate": "Aug 5, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "That's an excellent question. There are many brands out there to choose from and not many veterinarians will discuss CBD yet since the California Veterinary Medical Board, has not yet allowed vets to prescribe CBD products. One fave of mine is a Los Angeles based company called VETCBD.",
    "cover": "/images/post-gizmoanswered-vetcbd.webp",
    "hasVideo": false,
    "readMins": 4
  },
  {
    "slug": "my-fosterfail-story",
    "title": "My #FosterFail Story",
    "date": "2020-07-26",
    "displayDate": "Jul 26, 2020",
    "categories": [
      "My Foster Story"
    ],
    "excerpt": "Jul 26, 2020",
    "cover": "/images/post-my-fosterfail-story.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "my-foster-story-seasoned-foster",
    "title": "My Foster Story as a Seasoned Foster",
    "date": "2020-07-20",
    "displayDate": "Jul 20, 2020",
    "categories": [
      "My Foster Story"
    ],
    "excerpt": "People don’t realize how just a small step by fostering a dog can make such a big difference. Dogs don’t judge and have the biggest heart.",
    "cover": "/images/post-my-foster-story-seasoned-foster.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "askgizmo-esp-max-neo",
    "title": "Preguntaste acerca de la marca favorita de productos para perros! Gizmo respondió.",
    "date": "2020-07-19",
    "displayDate": "Jul 19, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Yo creo que te interesaría conocer una compañía estupenda, es de mi amigo Kenric Hwang, y se llama Max & Neo Dog Gear! No sólo te ofrecen productos de CALIDAD, como correas, collares y juguetes, sino que ofrecen mucho más.",
    "cover": "/images/post-gizmoanswered-max-neo.webp",
    "hasVideo": false,
    "readMins": 4
  },
  {
    "slug": "gizmoanswered-max-neo",
    "title": "You asked about a favorite dog supply brand! Gizmo answered.",
    "date": "2020-07-19",
    "displayDate": "Jul 19, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Easy! I think you'd be interested to learn about my pal Kenrick Hwang's brilliant company called Max & Neo Dog Gear! Not only do they have QUALITY products, but read below about...",
    "cover": "/images/post-gizmoanswered-max-neo.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "my-foster-story-stanley",
    "title": "My Foster Story with Pawl Stanley!",
    "date": "2020-07-11",
    "displayDate": "Jul 11, 2020",
    "categories": [
      "My Foster Story"
    ],
    "excerpt": "Fostering was an educational learning experience. An adventure!",
    "cover": "/images/post-my-foster-story-stanley.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "tnt-place",
    "title": "Tips & Tricks with Sylvia Wes: \"Go To Your Bed\" or \"Place\"",
    "date": "2020-05-27",
    "displayDate": "May 27, 2020",
    "categories": [
      "\"Tips & Tricks\" Video Tutorials"
    ],
    "excerpt": "Having your dog learn “go to your bed” or “place” is one of the most valuable tools in your doggy training tool kit.  Here is a detailed step by step on how to train a “place” cue.  Remember, this cue can be taken “on the road” and useful in numerous social settings such visiting a friend's house!",
    "cover": "/images/post-tnt-place.webp",
    "hasVideo": true,
    "readMins": 4
  },
  {
    "slug": "gizmoanswered-vaccines",
    "title": "You asked for the 411 on Dog Vaccines. Gizmo Answered!",
    "date": "2020-05-18",
    "displayDate": "May 18, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Ever unsure of what exactly and when exactly dog vaccines, dewormers, flea meds, spay/neuter and microchipping should be taken care of? We've got the answers so you can easily keep track of your loved ones care! Please always consult with your vet first.",
    "cover": "/images/post-gizmoanswered-vaccines.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "vacunas",
    "title": "Las Vacunas Para Los Perros",
    "date": "2020-05-18",
    "displayDate": "May 18, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "¿Qué vacunas tendría que administrarle a mi perro?  Soy Giz. Veo que no estas segura de cuales son, exactamente, las vacunas que tendrías que administrarle a tu perro y cuándo (incluidos los antiparasitarios, medicina contra las pulgas, la esterilización y el microchip).",
    "cover": "/images/post-gizmoanswered-vaccines.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "biggiesmalls-success-story",
    "title": "Biggie Smalls' Happily Ever After!",
    "date": "2020-05-04",
    "displayDate": "May 4, 2020",
    "categories": [],
    "excerpt": "How ya livin’ Biggie Smalls? It’s official... Biggie has been adopted!",
    "cover": "/images/post-biggiesmalls-success-story.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "gizmoanswered-1",
    "title": "You asked about pet tracking. Gizmo Answered!",
    "date": "2020-02-28",
    "displayDate": "Feb 28, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Feb 28, 2020",
    "cover": "/images/post-gizmoanswered-1.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "gizmoansweredweek1",
    "title": "You Asked! Gizmo Answered!",
    "date": "2020-02-17",
    "displayDate": "Feb 17, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Last week Paws of L.A. Rescue announced the launch of our new dog-centric advice column: “Ask Gizmo!\" For his opening week Gizmo selected a great question from Rosie to answer, but he also brought his good friend Sylvia Wes!",
    "cover": "/images/post-gizmoansweredweek1.webp",
    "hasVideo": false,
    "readMins": 5
  },
  {
    "slug": "askgizmo",
    "title": "Ask Gizmo!",
    "date": "2020-02-10",
    "displayDate": "Feb 10, 2020",
    "categories": [
      "Ask Gizmo"
    ],
    "excerpt": "Feb 10, 2020",
    "cover": "/images/post-askgizmo.webp",
    "hasVideo": false,
    "readMins": 1
  },
  {
    "slug": "carlos-santana-s-happily-ever-after",
    "title": "Carlos Santana's Happily Ever After!",
    "date": "2020-02-03",
    "displayDate": "Feb 3, 2020",
    "categories": [],
    "excerpt": "Feb 3, 2020",
    "cover": "/images/post-carlos-santana-s-happily-ever-after.webp",
    "hasVideo": false,
    "readMins": 3
  },
  {
    "slug": "_fred",
    "title": "Fred Astaire's Happily Ever After!",
    "date": "2019-03-09",
    "displayDate": "Mar 9, 2019",
    "categories": [],
    "excerpt": "In November 2018, Paws of L.A. Rescue answered a plea for help. A little terrier trembled in fear as he sat awaiting his fate at Baldwin Park Shelter. We pulled him and within minutes of his freedom ride, he began to crash. He was diagnosed with pneumonia and the doctor was not sure he was going to make it.",
    "cover": "/images/post-fred.webp",
    "hasVideo": false,
    "readMins": 1
  }
];

export const POST_LANGUAGE_PAIRS: Record<
  string,
  { lang: 'es' | 'en'; label: string; slug: string }
> = {
  'gizmoanswered-vaccines': { lang: 'es', label: 'Leer en Español', slug: 'vacunas' },
  vacunas: { lang: 'en', label: 'Read in English', slug: 'gizmoanswered-vaccines' },
  'gizmoanswered-max-neo': { lang: 'es', label: 'Leer en Español', slug: 'askgizmo-esp-max-neo' },
  'askgizmo-esp-max-neo': { lang: 'en', label: 'Read in English', slug: 'gizmoanswered-max-neo' },
};

export function findPostSummaryBySlug(slug: string): BlogPostSummary | undefined {
  return BLOG_POSTS_INDEX.find((p) => p.slug === slug);
}

export function getPostsByCategorySlug(catSlug?: string): BlogPostSummary[] {
  if (!catSlug || catSlug === 'all') return BLOG_POSTS_INDEX;
  const label = CATEGORY_SLUG_TO_LABEL[catSlug.toLowerCase()];
  if (!label) return BLOG_POSTS_INDEX;
  return BLOG_POSTS_INDEX.filter((p) => p.categories.includes(label));
}
