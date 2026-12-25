export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  displayDate: string;
  categories: string[];
  excerpt: string;
  cover: string;
  videoUrl?: string;
  links?: { label: string; url: string }[];
  paragraphs: string[];
}

export interface ResourceCategory {
  label: string;
  slug: string;
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  { label: 'All Resources', slug: 'all' },
  { label: 'Ask Gizmo', slug: 'ask-gizmo' },
  { label: '"Tips & Tricks" Video Tutorials', slug: 'tipsandtricksvideotutorials' },
  { label: 'Events', slug: 'events' },
  { label: 'Happily Ever Afters', slug: 'happilyeverafters' },
  { label: 'My Foster Story', slug: 'my-foster-story' },
];

export const CATEGORY_SLUG_TO_LABEL: Record<string, string> = {
  'ask-gizmo': 'Ask Gizmo',
  tipsandtricksvideotutorials: '"Tips & Tricks" Video Tutorials',
  events: 'Events',
  happilyeverafters: 'Happily Ever Afters',
  'my-foster-story': 'My Foster Story',
};

export const BLOG_POSTS: BlogPost[] = [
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
    "videoUrl": "",
    "paragraphs": [
      "Gizmo, what are some common foster concerns? ~ Emma",
      "Hi Emma! Glad you asked.Fostering a dog is a rewarding experience that helps animals in need while giving them a safe, temporary home. However,it also comes with challenges. The good news is that when you foster with Paws of L.A. Rescue , you’re not alone! We provide ongoing support, resources, and guidance to help make fostering a smooth and successful experience. Gizmo here will give you 5 common foster concerns and how we support you in handling them.",
      "1. Behavioral Issues",
      "Many foster dogs have unknown pasts, which can lead to behavioral challenges such as fearfulness, separation anxiety, or aggression . How Paws of L.A. Rescue Supports You:",
      "We Provide Resources: If your foster dog is struggling with behavioral issues, we can connect you with an experienced trainer to guide you through the process.",
      "Create a Safe Space : We recommend setting up a quiet, comfortable area where the dog can retreat and feel secure.",
      "Use Positive Reinforcement : Reward good behavior with treats and praise to encourage confidence and trust.",
      "Be Patient : Allow the dog time to adjust; avoid overwhelming them with too much interaction too soon.",
      "2. House Training and Basic Obedience",
      "Not all foster dogs are house-trained, and some may not know basic commands like “sit” or “stay.”",
      "How Paws of L.A. Rescue Supports You:",
      "Guidance on Training Methods : We offer tips and resources for positive reinforcement training.",
      "Establish a Routine : Take the dog outside regularly, especially after meals and naps, to reinforce house training.",
      "Supervise and Limit Access : Use baby gates and work on crate training to prevent accidents.",
      "Use Consistent Cues : Teach basic cues using clear, simple words partnered with positive reinforcement.",
      "3. Health Concerns",
      "Foster dogs may arrive with medical issues such as parasites, infections, or malnutrition.",
      "We Handle Vet Appointments : You won’t be on your own for medical needs; we coordinate and cover necessary vet visits.",
      "Provide Medications and Guidance : If your foster dog requires medication, we’ll ensure you have clear instructions.",
      "Monitor Their Diet : With their vet, we can recommend the best diet and vitamins for their needs and provide support in managing nutritional care.",
      "Look for Signs of Illness : If you notice anything concerning, we are one phone call or group chat away to help guide you on what to do next.",
      "4. Integration with Other Pets and Family Members",
      "Introducing a foster dog to resident pets or children can be challenging if done too quickly or without supervision.",
      "We Offer Guidance on Introductions : Whether it’s meeting resident pets or children, we’ll walk you through the safest process.",
      "Supervise All Meeting: We recommend monitoring interactions closely, especially between the foster dog and young children or other pets.",
      "Respect Boundaries : Avoid forcing interactions; allow the dog to approach at their own pace.",
      "Use Positive Reinforcement : Reward calm, friendly behavior to encourage positive relationships.",
      "5. Emotional Attachment and Letting Go",
      "One of the hardest parts of fostering is saying goodbye when the dog finds a permanent home. However! We haven't come across an adopter that is not willing to stay in touch with the foster family to check in with the dog.",
      "We Keep You Updated : If you’d like, we can provide updates from the adopters so you know your foster dog is doing well.",
      "Focus on the Mission : Remind yourself that fostering saves lives and helps dogs transition to loving homes.",
      "Celebrate Their New Home : Knowing they’re going to a caring family can ease the emotional challenge.",
      "Foster Again : Helping another dog in need can make parting with one a little easier.",
      "Final Thoughts",
      "Fostering a dog can be challenging, but with patience, consistency, and support, these concerns can be managed effectively. The joy of seeing a foster dog thrive and find their forever home makes all the effort worthwhile. If you’re considering fostering, remember that you’re making a life-changing difference for a dog in need. You can always apply to become a foster with our friends at Paws of L.A. Rescue.",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Did this remind you of something you'd like to Ask Gizmo?",
      "Go for it and ask him HERE ! Or...",
      "· email us: info@pawsoflarescue.org"
    ]
  },
  {
    "slug": "reasonstoadoptaseniordog",
    "title": "Four Reasons to Adopt a Senior Dog",
    "date": "2023-03-06",
    "displayDate": "Mar 6, 2023",
    "categories": [],
    "excerpt": "Senior dogs are often overlooked at the shelter. But, they can be great companions! Here are five reasons you should adopt a senior dog.",
    "cover": "/images/post-reasonstoadoptaseniordog.webp",
    "videoUrl": "",
    "paragraphs": [
      "Typically, senior dogs are often overlooked at the shelter. But, they can be great companions! Here are five reasons you should adopt a senior dog.",
      "1. They’ll know the Ropes",
      "Older dogs typically know how to behave in a home. Older dogs will have the instant-knowledge of good home manners. A senior dog has likely been through the home training so they won’t chew up your shoes or your furniture when you’re not looking! Older dogs can easily transition into their forever home.",
      "Most senior dogs do not require intensive training or expensive training classes that a puppy would need. They will know the ropes for leash etiquette and potty training outside the home",
      "2. Less Supervision",
      "While a puppy requires constant attention and care, a senior dog can typically be left alone. Senior dogs will be content while you go out for your errands or work. Senior dogs have had their time to be hyper puppies, now they just want to relax! If you find yourself having a busy schedule but still wanting a fun four-legged friend, a senior dog would be perfect for your lifestyle.",
      "3. Laid Back Life",
      "If you find your lifestyle to be more laid back, a senior dog would be the perfect addition. Senior dogs have had their puppy years to be hyper-active. While they will always enjoy a brisk walk, they also value their time to relax with you on the couch and provide plenty of cuddles!",
      "4. So Much Love to Give",
      "Senior dogs still have plenty of love to give! Adopting a senior dog provides them with the opportunity to continue to show their love and appreciation in their golden years. In return, you get the experience of joy and love from your new companion.",
      "Are you interested in adopting a senior dog? Fill out an adoption application with Paws of L.A. Rescue to find your new forever-friend.",
      "Tags:",
      "Rescue Dog",
      "Los Angeles",
      "Shelter Dog",
      "Los Angeles Shelter",
      "Frosted Face",
      "L.A. Shelter",
      "Salt and Pepper",
      "Senior Dog"
    ]
  },
  {
    "slug": "indooractivities",
    "title": "Fun Indoor Activities For Dogs to Try This Winter",
    "date": "2023-02-23",
    "displayDate": "Feb 23, 2023",
    "categories": [],
    "excerpt": "Winter is a tough time for us and our pups. It gets dark early, it’s cold, and rainy. It might affect your walk schedule or usual outdoor excursions. \nHere are some indoor activities to keep your pup active this winter season.\nPuzzle games...",
    "cover": "/images/post-indooractivities.webp",
    "videoUrl": "",
    "paragraphs": [
      "Winter is a tough time for us and our pups. It gets dark early, it’s cold, and rainy. It might affect your walk schedule or usual outdoor excursions.",
      "But, just because the weather is bad doesn't mean the fun has to stop! Here are some indoor activities to keep your pup active this winter season.",
      "Puzzle games",
      "Keep your dog's mind sharp and active while you’re both cooped up inside with puzzle games. Puzzle games encourage your dog to use their brain and “hunt” for their food.",
      "Simple items like The Kong Toy can be filled with their favorite kibble or treat to keep your pup active and curious. If you do not have puzzle toys, simply set up three or more plastic cups with treats underneath one of them. Have your dog sniff to find out which one it is. You can make it more challenging by switching around the cups to keep your pup entertained!",
      "Treat Hide and Seek",
      "Play a rainy day classic with your dog, hide and seek! But, with a twist. Hide your dog’s favorite treat around your home and see if your dog can sniff around to find it.",
      "Lure them into the game with one treat in a familiar spot. Once they learn how to play the game, you can put more treats in more rooms and then let the hunt begin!",
      "Indoor Agility Course",
      "Setting up an agility course is the best way to tucker out any hyper dog when the weather is rough. Use basic household items like brooms, cushions, chairs, and blankets to create your course. Make sure everything is set up safely for your dog! Once you’ve set up your course, have your pup start at the beginning.",
      "Motivate them by leading them through the exercise with a treat and many verbal praises along the way!",
      "Work on Basic Skills",
      "Bad weather and stuck inside? While you have the time, work on key training commands with you and your dog. You can start with the simple ones , sit, lay down, or stay.",
      "One skill you will want to refresh are important recall cues that ensure you can get your dogs attention at any moment. These are commands like “come” or “watch”. You can even make it a game for the pup, call for them from different rooms of your home and when they come reward them with plenty of praise or treats.",
      "Teach or Practice New Tricks",
      "They say you can’t teach an old dog new tricks, but this simply isn’t true! While you’re cooped up inside with your dog, revisit or teach some classic tricks like how to shake hands or fetch.",
      "You can also get crafty with useful tricks like how to get your dog to put away toys or close doors behind them.",
      "Be sure to keep your dog active and sharp during these winter months with these indoor activities. But, remember don’t stop their daily walks because of bad weather! Get the appropriate winter or rain gear for yourself and your pup.",
      "Do you have any fun indoor activities to share? Reach out to us on Instagram or Facebook and let us know!",
      "Tags:",
      "Rescue Dog",
      "Los Angeles",
      "Dog Tips",
      "Free Activities",
      "Dog Training"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Fostering provides life-changing experiences for rescue dogs in need. But, in return it is also an enriching and rewarding experience for the foster parent.",
      "Fostering dogs gives a temporary space for dogs awaiting their forever home. While it is temporary, you take on the responsibility to provide them with all the love and support that they need.",
      "Have you been considering fostering a dog? Here are our top reasons to foster a pup in need.",
      "1. Helps the Rescue Dog Find Their Forever Home",
      "Fostering dogs provides an array of benefits to rescue dogs including the chance to learn how to socialize and navigate a household setting. Unfortunately, some rescue’s past has left them fearful and anxious. You can help them heal and build confidence by providing them with a safe and supportive environment with plenty of needed resources. Fostering a dog provides them with contact with humans and fellow canine friends that can help them to gain trust in others and important social skills. This valuable experience helps foster dogs get adopted faster and find their forever homes.",
      "2. Prevents Overcrowding in Shelters",
      "Fostering a dog gets them out of the shelter and into a loving home. With 3.1 million dogs entering U.S. animal shelters nationwide every year, it’s important to get more and more rescues into loving homes. It also helps make space in the shelter for new rescues coming in each day. When you decide to foster, you choose to help a dog in need.",
      "3. It’s The Best Practice Being a Dog Parent",
      "If you are interested in rescuing a dog one day, fostering is a great way to experience what it’s like to be a dog parent. You get to experience all the different aspects of dog ownership from daily walks to getting to the groomer. Then when you decide to rescue a pup of your own, you will be fully prepared for whatever comes your way.",
      "4. It’s Fun!",
      "Overall, fostering a dog is an enjoyable experience. Dogs are a great addition to people’s lives and can even improve your mood !",
      "You’ll have the chance to save a life, but you’ll also have the opportunity to get to know",
      "your foster pup and all of their charming quirks. You’ll get all the best parts of owning a dog including playing in the park and daily snuggles. You might even get to meet your new best friend.",
      "5. It’s Free!",
      "Paws of LA Rescue takes care of all food, supplies, vet care and training expenses for your foster pup while they await for their forever home. All you need to do is provide a temporary loving home to a pup in need.",
      "Have you been considering becoming a foster parent? Consider filling out an application with Paws of L.A. Rescue or donating to our cause to save a life.",
      "Tags:",
      "Rescue Dog",
      "Los Angeles",
      "Nonprofit",
      "Foster",
      "My Foster Story"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Again, our friends at FitDog selected us as their charity of choice for their annual Valentine's Day Dog Photoshoot . Another 2 days of furry friends raising money for rescue dogs!",
      "After the photoshoot, each participant received on edited digital photo. All proceeds raised went directly to our rescue dogs.",
      "Thank you FitDog and the talented Meghan Rowland for dedicating your time and talents to help use save more dogs by taking these loving pictures and creating the sweetest backdrop.",
      "Check out Meghan's work and reach out to her to book a private session!",
      "Meghan Rowland",
      "Many thanks to our holiday models supporting our cause for the paws and FitDog for hosting a successful fundraising event! Take a look below at some of the love.",
      "Don't forget to give Fit Dog a follow on Instagram and Facebook !",
      "Did you miss our the photoshoot Fundraiser? Follow us to hear about the next event!",
      "Tags:",
      "Rescue Dog",
      "Los Angeles",
      "Nonprofit",
      "Fundraiser",
      "Events"
    ]
  },
  {
    "slug": "post-tipsforsocializing",
    "title": "Useful Tips for Socializing Your Rescue Dog",
    "date": "2023-02-07",
    "displayDate": "Feb 7, 2023",
    "categories": [],
    "excerpt": "Your new family member will need for you to 1. Establish trust, 2. Get active...",
    "cover": "/images/post-post-tipsforsocializing.webp",
    "videoUrl": "",
    "paragraphs": [
      "Rescuing a dog is an incredible experience that can bring a new source of love and joy to the life of you and your family forever. You may be eager to introduce your new furry best friend to your loved ones or hit the dog park for some outdoor fun. But, the road to achieving a confident and social pup is a long yet rewarding one.",
      "Some rescues have missed their critical years of socialization, which has left them anxious and scared. They also may be timid as they adjust to their new forever home. But, you can help them to ease their worries! Guide your rescue to become comfortable socializing with others with these useful tips.",
      "1. Establish and Build Trust",
      "Building companionship with your dog is a vital first step in the journey to socialization. Before any outside interactions can take place, your dog must feel comfortable and safe around you and in their new home. According to the three days, three-week, three-month rule , your rescue most likely will not feel truly comfortable in your home until around the three-month mark.",
      "As you get to know your dog, It's important to know how they respond to certain situations. A good place to start is by understanding their body language when they get scared. Do their ears flatten? Does their tail go between their legs? The more you understand your dog’s negative reactions, the better you can address their stressors and can help them in social interactions. It’s crucial to establish attention-grabbing commands with your rescue such as “come”, “watch”, or othe r recall cues before your dog meets anyone new. This will ensure you can get your dog's attention in any situation. It’s also essential to know what rewards your do",
      "g will respond to. Do they like treats? A soothing toy? Ear scritches? Before you can socialize your rescue, you must get to know them first.",
      "2. Get Active with Daily Walks",
      "Let your rescue pup experience all the sights,",
      "smells, and sounds within your neighborhood to help them gain confidence when going to new places. Walking your dog is a great way to help them create positive or neutral interactions with new people and dogs.",
      "At first, you can start by allowing your dog to see new friends from a distance and ease them into interacting once you and your pup are more comfortable. If you see your dog becoming stressed, you can remove them from the situation entirely. When interactions go well, be sure to keep a stash of treats or toys to reward and reinforce positive behavior during these walks.",
      "3. Keep Encounters Short and Sweet",
      "While your rescue is still adjusting to meeting new friends, it’s important to keep interactions brief. Allow your pup to greet other dogs and people with a quick sniff. Keep these interactions short, aim for no longer than 30 seconds. Anything longer might cause your dog to become overwhelmed or stressed. It’s also best to keep them on-leash during these early interactions.",
      "Communicate with other dog owners at all times. Use the universal human hand signal for “stop” if you or your dog get nervous. Never yell if the interactions go poorly, instead remove them from the situation immediately.",
      "4. Set Realistic Goals",
      "The most important goal is getting your dog comfortable with everyday life. From going to the vet, to daily walks, to seeing other people and furry friends, it’s best that your dog navigates through life feeling confident and secure. Set goals for your dog to ease them into social interactions.",
      "Do you want to introduce your dog to your best friend? Try out a friend's secured backyard? Make a schedule for your dog’s socialization and give about a week’s space between each new person or pup. For example, if you would love a playdate between you and your best friend’s dog, first introduce your rescue to your friend to help your rescue become comfortable with the new person. Then, slowly introduce your dog to the fellow canine friend. Once your dog has established a friendly relationship, you can set up the playdate. If you want to eventually get your rescue comfortable in a new space such as a friend’s secure backyard, you can have your pup first watch and sniff from outside the gates. Help them to build confidence by rewarding good behavior. This helps to make interactions positive and encouraging. Keep reading your dog's body language to determine if they are ready. Once they get used to the sights, smells, and energy of the new area you can have your rescue eventually join in on the doggie-fun.",
      "5. Stay Positive and Patient",
      "Patience is key! You may not always know the full extent of your rescue’s history and all of their reactions. So take the time and energy to get to know your new pup.",
      "Don’t overwhelm them with too many new things at once! Flooding your dog can create fear. If your dog is not reacting the way you want them to, stay positive and keep encouraging them by rewarding good behaviors. Stay optimistic even when your dog is not achieving the goals on your timeline.",
      "Rescuing a dog is a life-changing experience. The journey to socializing your pup may require time and effort, but it’s always worth the hard work. With these tips you can begin socializing your rescue dog to help them become a happy and secure pup. Remember to always stay positive throughout this journey. Your rescue will go at their own pace. While it may take some dogs three months, others need four, five, or even more. The most important thing for you and your rescue is to provide a nurturing and safe environment.",
      "Need any more tips? Have any socialization stories to share? Follow our Instagram or Facebook and share your stories with us!",
      "Tags:",
      "Rescue Dog",
      "Los Angeles",
      "Dog Tips",
      "Dog Safety"
    ]
  },
  {
    "slug": "dogfriendlyactivites-losangeles",
    "title": "5 Fun and Free Dog-Friendly Activities in Los Angeles",
    "date": "2023-01-22",
    "displayDate": "Jan 22, 2023",
    "categories": [],
    "excerpt": "Los Angeles isn’t always the best place for our four-legged friends, with its busy traffic and endless highways. However, once you look...",
    "cover": "/images/post-dogfriendlyactivites-losangeles.webp",
    "videoUrl": "",
    "paragraphs": [
      "Los Angeles isn’t always the best place for our four-legged friends, with its busy traffic and endless highways. However, once you look for it, the opportunities for a fun and nature-filled day with your pup are endless! If you are looking for free and quality dog-friendly sites in Los",
      "1. Fun in the Sun at Rosie’s Dog Beach :",
      "Surf, sand, sun, and your pup by your side. Head over to Rosie’s Dog Beach for some off-leash fun. With 4-acres of sandy beach, there is plenty of space for your dog to play, mingle, and splash in the ocean. This beach offers street parking, restrooms, cleaning stations, and doggie bags for all you and your pup’s needs. Operating hours from 6 am to 8 pm every day so you can make the most out of a morning outing or go for some after-work fun.",
      "Location: Ocean Blvd., between Granada Avenue. and Roycroft Avenue.",
      "Hours: 6 am-8 pm every day.",
      "On-leash or Off-leash?: Off-leash",
      "2. Get Active at Runyon Canyon:",
      "One of the most popular spots for dog lovers who love to stay active. There are plentiful hiking trails and a dog park for you and your pup to explore.",
      "Runyon Canyon has off-leash areas and doggie bags stations aplenty. Those looking for a relaxing stroll can check out the 1.65-mile loop. Or, if you’re looking to appreciate beautiful LA scenery with your pup, check out the East Ridge Trail; this area provides stunning views of Griffith Park and the Hollywood Sign.",
      "Location: 2000 N Fuller Ave, Los Angeles, CA 90046",
      "Hours: 6 am–6:30 pm",
      "3. Explore Old Zoo Picnic Area at Griffith Park :",
      "One of the more obscure gems of Los Angeles lies upon the ruins of the now-defunct zoo grounds within Griffith Park. It has since become a picnic area with a large grassy space for dogs to let loose. You can also explore all the abandoned zoo exhibits from the bear grotto to the lion's den with your furry pal.",
      "Location: Griffith Park Drive, Griffith Park, Los Angeles, CA 90027",
      "Hours: 10 am to 10 pm",
      "4. Enjoy the day at Echo Park Lake :",
      "An iconic spot on Los Angeles’s east side that provides a relaxing day for dogs and owners alike. Dogs must remain on-leash as they explore the quick stroll around the lake. There are plenty of doggie bag stations to",
      "clean up, grassy areas to frolic, and geese for your dog to bark at.",
      "Location: 751 Echo Park Ave., Los Angeles, CA 90026",
      "Hours: 5 am to 10:30 pm",
      "On-leash or Off-leash?: On-leash",
      "5. Take in L.A. at Mount Hollywood Trail at Griffith Park :",
      "While this is a more challenging hike and takes more than 2 hours to complete, it’s the perfect route to tucker out even the most hyper of dogs. The trail provides a breathtaking view of the city including the Hollywood Sign, downtown Los Angeles, and the San Gabriel Mountains. It can be the perfect photo op for you and your canine friend!",
      "Location: 4730 Crystal Springs Dr, Los Angeles, CA 90027",
      "So, grab your non-retractable leash, sneakers, water, and hit the town! Be sure to follow the guidelines for on-leash or off-leash etiquette. When off-leash it’s most important that your dog knows the Recall Cue and is fully vaccinated and fixed. Always be aware of your dog's emotional state and body language: Is their hair raised? How does their tail, mouth, and ears look? If your dog is anxious or scared, you can remove them from the stressful situation.",
      "Always communicate and cooperate with other dog parents when your pup is making a new friend. Use the universal human hand signal to “stop”, to the other dog parent if space is needed. Remember, shouting can only make a situation worse. Majority of dog fights break out due to lack of communication, education, and training. So when out, be a responsible owner and advocate for your dog. In case of emergencies, we advise using a GPS collar like Fi Collar when your dog is at an off-leash area. It’s always better to be safe so you and your pup can have some relaxing fun!",
      "Los Angeles offers an array of fun activities, and this list is just the start. Do you have a favorite spot that was not mentioned? Reach out to us on Instagram or Facebook and let us know your hidden gems.",
      "Tags:",
      "Los Angeles",
      "Free Activities",
      "Dog Friendly"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Another festive day of fundraising for the pups in need with our partners at the top Santa Monica taproom, L.A. Draught for our \"Holiday Dog Photoshoot.\"",
      "After the Winter Wonderland themed photoshoot, each participant received on edited digital photo. All proceeds raised went directly to our rescue dogs.",
      "Our furry friends had fun activities, including a yummy Puppuccino station and created Clay Paw Imprints. 🐾",
      "They also took home a goodie bag with @petco baked treats, @maxandneo collar + leash and @nulopetfood food samples. Thank you to our quality sponsors!",
      "Thank you Rich for dedicating your time and talents once more to help us save more dogs by taking pictures (and editing) for the day.",
      "Check out Rich's work and reach out to him directly to book a private session! --> Marc Madison",
      "Thank you @hishamdahud for creating the below video recap of the day!",
      "Who’s ready for another FUNdraiser? 🙃",
      "Many thanks to our cute models supporting our cause for the paws and L.A. Draught for hosting yet another successful fundraising event! Take a look below at some of the L.A. Winter festiveness!",
      "Don't forget to give L.A. Draught a follow on Instagram and Facebook !",
      "Did you miss our Holiday Photoshoot? Follow us on Social Media to hear about the next event!",
      "Tags:",
      "Rescue Dog",
      "Los Angeles",
      "Nonprofit",
      "Fundraiser",
      "CBD",
      "Events"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Gizmo, what's so wrong with retractable leashes? ~ Marwa",
      "Hi Marwa! Glad you asked. With an oversaturated market of leash brands, many dog parents are unaware that retractable leashes are considered old school dog products and highly dangerous, but these products continue being promoted as relevant and \"safe\". I don't agree with their place on the market or the use of retractable leashes, so I asked our knowledgeable CPDT-KA, BSc, Jessica Powell, Owner of Proud Paws Dog Training about her take on retractable leashes. I hope it's an eye opening read for all!",
      "My friends at Paws of L.A. Rescue use only Nylon leashes with their rescue dogs, and have worked with dogs with a past of only being on retractable leashes. These dogs end up with additional training to help show them what an enjoyable and positive walk for everyone can truly look like.",
      "Jessica, a Certified Professional Dog Trainer and Behavior Consultant has kindly walked us through what is really wrong with this type of \"leash\":",
      "Two things always cross my mind when I see a dog on a retractable/flexi-leash...",
      "1) what a shame that dog and their human aren't having a connected walk together and, 2) how unsafe.",
      "As a previous reactive dog parent, I always dreaded the sight of one of these dogs approaching us, trying to see if the human's attention was on them or on their phone and there are some tragic stories of little dogs meeting their end with a coyote because the leash has allowed them to wander too far.",
      "What's wrong with retractable leashes:",
      "Actually teaches the OPPOSITE of a connected, attentive and engaged dog on walks.",
      "Teaches the dog that pulling allows them access to everything in their environment.",
      "Causes an abrupt pull on the dog when shortening, which can result in injury to the spine/trachea.",
      "Dog meets the world and every possible hazard BEFORE the human. This includes UNCONSENTED greetings with people/dogs.",
      "Can scare/startle/hurt the dog if dropped, causing them to try to run away from the leash and the human!",
      "No ability to make clean, coordinated direction changes OR to handle your leash effectively in an emergency.",
      "Tripping/tangling hazard for anyone that comes between the human and their dog. In turn, will cause skin burns and slicing to dogs body.",
      "Can cause skin burns and slicing to human hands and legs.",
      "Your walking equipment can be a huge compliment or a huge detriment to your training... and yes you are training whether you realize it or not.",
      "proudpawsdogtraining.com",
      "Follow Jessica on Facebook and Instagram !",
      "Paws of L.A. Rescue was not compensated by Proud Paws Dog Training to publish this blog post.",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Did this remind you of something you'd like to Ask Gizmo?",
      "Go for it and ask him HERE ! Or...",
      "· email us: info@pawsoflarescue.org",
      "· private message us on www.facebook.com/PawsofLArescue",
      "· direct message us on www.instagram.com/pawsoflarescue",
      "I'll be strolling around (on my Nylon leash) until your next question!",
      "Ask Gizmo"
    ]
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
    "videoUrl": "https://video.wixstatic.com/video/db6629_65a62480086c4ef3bf9f867774ced169/1080p/mp4/file.mp4",
    "paragraphs": [
      "All October long The Mermaid had a special Cocktails for a Cause menu where a part of proceeds were dedicated to our rescue efforts!",
      "The creative and spooky cocktail menu featured Redemption Whiskey ( @redemptionwhiskey ) and were absolutely delicious! To top it, this month was one of their most successful fundraisers!",
      "Thank you to The Mermaid for choosing a Cause for the Paws!",
      "Check out the video below of the Happy Hour we hosted at The Mermaid with a lot of our day one supporters!",
      "Again, big thank you to The Mermaid team and all who came out to support our mission to rescue dogs!",
      "Don't forget to give The Mermaid a follow on Instagram !",
      "Follow us on Social Media to hear about the next fundraiser!",
      "Events"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "It was spooktacular day of fundraising for the pups in need! We partnered up again with our fave Santa Monica taproom, L.A. Draught for our \"Howl-oween Dog Photoshoot.\"",
      "After the photoshoot, each participant received on edited digital photo. All proceeds raised went directly to our rescue dogs.",
      "We had some special surprises for our furry participants including take home canvases where they were each brought out their artistic side 😜, treats from the treat boo-ffet, Nylabones, @luxepets_llc tags, & @talkingwiththedogs discount!",
      "Thank you Marc for dedicating your time and talents AGAIN to help us save more dogs by taking pictures for the day. Check out Marc's work and reach out to him directly to book a private session! --> Marc Madison",
      "Thank you @hishamdahud for creating this spooktacular recap of the day!",
      "Many thanks to our cute models supporting our cause for the paws and L.A. Draught for hosting yet another successful fundraising event! Take a look below at some of the spookiness!",
      "Don't forget to give L.A. Draught a follow on Instagram and Facebook !",
      "Did you miss our Howloween Photoshoot? Follow us on Social Media to hear about the next event!",
      "Tags:",
      "Rescue Dog",
      "Los Angeles",
      "Nonprofit",
      "Fundraiser",
      "Events"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Gizmo, what's the hype around CBD? ~ Emma",
      "Greetings Emma! There are many brands out there to choose from and not many veterinarians will discuss CBD yet since the California Veterinary Medical Board , has not yet allowed vets to prescribe CBD products. If you’re considering giving CBD to your dog, still speak with your vet, and you may want to also speak with a veterinarian who has knowledge of CBD. Either way, we think it won't hurt to ask your vet about the benefits of a treatment plan you're interested in trying.",
      "A more recent fave of mine is a company called... Dope Dog!",
      "My friends at Paws of L.A. Rescue have seen the benefits of Dope Dog oils and treats with their rescue dogs, most recently with their tiny chihuahuas, Bruno and Miley. Bruno had tons of stress and anxiety even when leaving the shelter and adjusting to his foster home. While gently easing him on Dope Dog oils daily, his fosters noticed a huge sigh of relief slowly coming over this little guy. Miley had a lot of anxiety when meeting new dogs or introduced to new spaced. Both Bruno and Miley were much calmer during positive reinforcement training and not on high alert all of the time while taking Dope Dog CBD oils and/or treats.",
      "Miley & her foster brother keeping a close eye on yummy Dope Dog Calming Crunchies",
      "Dogs are responsive to CBD as they have the highest concentration of cannabinoid receptors in their brain and bodies compared to other animals, even humans.",
      "Dope Dog’s CBD products are effective in bringing balance to pets suffering from a variety of ailments including separation anxiety, arthritis, inflammation, pain, mobility issues, cancer, end-of-life discomfort, epilepsy, and more.",
      "Dope Dog takes pride in creating products with quality human-grade ingredients, including lab-tested CBD, derived from US-grown hemp.",
      "\"Co Founders, Michael and Erin created Dope Dog because of the issues their own dogs faced. With no holistic products on the market to help James' post-surgery joint pain or Zoey's back discomfort, they knew they needed to bring a quality wellness product line for dogs to life. After extensive research, they created a CBD product line that dogs love.”",
      "Dope Dropper Calm 1200",
      "dope.dog",
      "Follow Dope Dog on Facebook and Instagram !",
      "Paws of L.A. Rescue was not compensated by Dope Dog to publish this review and blog post.",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Did this remind you of something you'd like to Ask Gizmo?",
      "Go for it and ask him HERE ! Or...",
      "· email us: info@pawsoflarescue.org",
      "· private message us on www.facebook.com/PawsofLArescue",
      "· direct message us on www.instagram.com/pawsoflarescue",
      "I'll be relaxing until your next question.... See ya!",
      "Tags:",
      "Rescue Dog",
      "CBD",
      "CBD Treats for Dogs",
      "CBD Oil",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Our friends at FitDog selected us as their charity of choice for their annual \" Valentine's Day Dog Photoshoot .\" It was two days of furry love bugs raising money for rescue dogs!",
      "After the photoshoot, each participant received on edited digital photo. All proceeds raised went directly to our rescue dogs.",
      "Thank you FitDog and the talented Meghan Rowland for dedicating your time and talents to help use save more dogs by taking these adorable pictures. Check out Meghan's work and reach out to her to book a private session!",
      "Meghan Rowland",
      "Many thanks to our holiday models supporting our cause for the paws and FitDog for hosting a successful fundraising event! Take a look below at some of the love.",
      "Don't forget to give Fit Dog a follow on Instagram and Facebook !",
      "Did you miss our the photoshoot Fundraiser? Follow us to hear about the next event!",
      "Events"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "It was a festive day of fundraising for the pups in need! We partnered with our fave Santa Monica taproom, L.A. Draught for our \"Holiday Dog Photoshoot.\"",
      "After the photoshoot, each participant received on edited digital photo. All proceeds raised went directly to our rescue dogs.",
      "Thank you Marc and Rich for dedicating your time and talents to help use sane more dogs by taking these adorable pictures. Check out their work and reach out to them to book a private session!",
      "Richard Peraza",
      "Many thanks to our holiday models supporting our cause for the paws and L.A. Draught for hosting yet another successful fundraising event! Take a look below at some of the cheer that was had.",
      "Don't forget to give L.A. Draught a follow on Instagram and Facebook !",
      "Did you miss our Holiday Photoshoot? Follow us on Social Media to hear about the next event!",
      "Events"
    ]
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
    "videoUrl": "https://video.wixstatic.com/video/db6629_55220036a6a94c28b776298c911961fc/1080p/mp4/file.mp4",
    "links": [
      {
        "label": "Hertzko Self-Cleaning Slicker Brush (Amazon)",
        "url": "https://www.amazon.com/Hertzko-Self-Cleaning-Slicker-Brush/dp/B00ZGPI3OY"
      }
    ],
    "paragraphs": [
      "Credits: Luisiana Lin, James Daniel⁣⁣⁣⁣, Sylvia Wes",
      "Summer safety tips to keep your dog safe and healthy.",
      "Foxtails are a nuisance weed found commonly on trails and even certain parts of the city where overgrown grass can be located. Foxtails are a type of grass and can often look like a barley or wheat stalk. You might first notice these pesky plants as green lush \"weed\", often times with a purplish hue to them. In the summer, these plants dry out and the seeds become dangerous hitchhikers. You might find them stuck to your shoe or pants, even worse, your dog.",
      "When they are green these seeds are for the most part harmless. However, once the seeds have begun to dry (even just a little) it's time to do due diligence and keep away from them. In the summer, it's best to avoid narrow trails where escaping them can be difficult or impossible. Did you perhaps notice these green lush bushes growing in the spring near your home or on your favorite trail?",
      "It might be best to avoid that path or choose a different hiking spot. Keep your dog away from edges of paths where wild bushes tend to grow and keep them on trails. There are plenty of wide open trails to choose from in Los Angeles. Following leash laws help reduce your dog’s ability to run off trail and into a foxtail bush.",
      "After your hike....",
      "Do a thorough check on your dog to see if they might have picked up one of these pesky seeds. Common areas are ears, paws and underbelly. If your dog wandered off the trail into a suspicious overgrowth it would be wise to do an on trail inspection. This can help avoid dangerous happenstances such as: a foxtail embedding in their paw or traveling deep into the ear canal.",
      "Use this simple guide as a reference point if you suspect your dog might have a “foxtail problem”:",
      "Foxtails in paws",
      "Symptoms might include continual licking of the foot or pad, bumpy swelling between the toes, or a small hole. If you do notice an infection appearing in between your dog's toes or toe pads, a trip to the vet is in order. The wound will need to be cleaned and often lanced to help create and exit for the awn. Soaking it in antiseptic water can help the abscess forming to a point and expel the seed, medical treatment is strongly recommended.",
      "Foxtails in ears",
      "A foxtail in your dog's ear can occur when a foxtail travels into the ear canal toward the drum. Symptoms include: head tilting or head shaking. If the foxtail has traveled far enough, loss of balance and falling over may also occur. Get help immediately if you suspect your dog has a foxtail in their ear. Long term hearing damage can be caused from damage to the eardrum.",
      "Foxtails in eyes",
      "Running through a field unprotected can leave your dog susceptible to getting a foxtail anywhere on their head. Getting a foxtail in their eye, however could lead to serious ulcers and even blindness. Symptoms: excessive redness, Squinting, excessive discharge, an eye glued shut.",
      "Foxtails in noses",
      "Do you have an avid sniffer? Keeping these dogs on trail and out of thickets. Foxtails in your dog's nose can travel and exit through their eyes, causing irreparable damage to both. Symptoms to look out for are: Violent, explosive, serial sneezing with potential for bloody discharge. If you think your dog may have a foxtail in their nose, go to your nearest Vet for immediate medical attention.",
      "Foxtails in underbelly",
      "A dog’s soft underbelly is a prime location for foxtails to embed. They can become entangled in their fur and if left unattended find their way into your dog’s. If they travel far enough they can cause damage to muscle tissue and organs as they move through your dog’s body. Symptoms can include: a sore on their underbelly, abscess, a small hole indicating a puncture wound.",
      "Come prepared!",
      "Keep a brush in your car or dog walking bag. A slicker brush works best for this job as its fine dense teeth are designed for mat and undercoat removal. Foxtails can become entangled in your dog's fur making them not only hard to find but also difficult to remove. A slicker brush can help remove excess fur and undercoat that is already shedding due to summer heat. Furthermore, the fine teeth can capture a few foxtails of their own.",
      "Once you've done a full check at home, if you suspect more foxtails or if your dog seems sensitive or irritated in private areas, bring your dog to the vet. Removing foxtails in dogs before they become embedded will prevent dangerous infections, abscesses and more.",
      "Other preventative measures can be taken in the summer: regular visits to the groomer to keep up on shedding and keep sanitary areas clean and short can help prevent foxtails getting caught in mattes in your dog’s fur.",
      "Follow Sylvia on Instagram here",
      "Check out our video editor Lusiana's YouTube channel here",
      "& stay tuned on our IG TV for more tips & tricks with Sylvia!",
      "Tags:",
      "Dog Safety",
      "Dog Hiking Safety",
      "Foxtails",
      "Dog Hikes",
      "\"Tips & Tricks\" Video Tutorials"
    ]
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
    "videoUrl": "https://video.wixstatic.com/video/db6629_a4cd1edf88f44ed7b0e18e85f13382d7/1080p/mp4/file.mp4",
    "links": [
      {
        "label": "Center for Pet Safety",
        "url": "https://www.centerforpetsafety.org/"
      },
      {
        "label": "Sleepypod Clickit Sport (CPS Certified)",
        "url": "https://www.centerforpetsafety.org/cps-certified/sleepypod-clickit-sport/"
      }
    ],
    "paragraphs": [
      "Credits: Luisiana Lin, James Daniel⁣⁣⁣⁣, Sylvia Wes",
      "Did you know only 8 states have vehicle restraint laws? Whether you have a small pup at 11 pounds or big dog at 80 pounds, that is 80lbs projectile moving through a vehicle unrestrained.",
      "Check out the Center for Pet Safety on up to date crash test passing equipment",
      "For the smaller dogs: Gen7Pets Commuter Pet Carrier which passed the Center for Pet Safety crash test with flying colors.",
      "With the carrier, again desensitize your pup to make this carrier a safe space at home first. At home, leave the carrier open to allow your dog to explore and even leave some treats inside. After they’ve gone in voluntarily a few times, close/zip the door behind them when they go in, allowing them to hang out and drop some treats in!",
      "Sleepy Pod Harness:",
      "Crash tested safety harnesses, the Sleepy Pod Harness will require positive reinforcement training because your dog will not be able to move since they’re fastened in by the seat belt. So create a fun party with someone in the backseat with them while the car is moving offering treats and rewards while remaining calm in the seat belt. Ease them into this by keeping the first rides short between 5-15 minutes around the block.",
      "Follow Sylvia on Instagram here",
      "Check out our video editor Lusiana's YouTube channel here",
      "& stay tuned on our IG TV for more tips & tricks with Sylvia!",
      "Tags:",
      "Dog Tips",
      "Car Safety Tip",
      "Vehicle Safety for Dogs",
      "Dog Safety Tips",
      "\"Tips & Tricks\" Video Tutorials"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Gizmo, what's the deal with virtual vet appointments? ~ Amber",
      "Hey Amber! Easy...Getting Online Vet Care is Just an App Download Away.",
      "Online veterinary care is an incredibly effective way to get an answer, fast. Technology has come a long way. You can now connect instantly to a veterinarian through an app, 24/7. The peace of mind pet parents get from knowing they are chatting with a licensed veterinarian who can actually help them is priceless. I’ll let my friends at Airvet explain further…",
      "Telemedicine vs. Telehealth?",
      "Veterinary telehealth encompasses all uses of technology to deliver health information or care remotely. Examples of this include tele-triage and tele-advice. “Telemedicine” is a form of tele-health and may only be conducted within an existing veterinarian-client-patient relationship (VCPR), with the exception for advice given in an emergency care situation. Telemedicine allows veterinarians to diagnose and prescribe virtually, whereas telehealth does not allow veterinarians to diagnose or prescribe to a pet they have not seen in person. Telehealth is great for triage, specialist questions, and general advice because the pet owner is allowed to speak with virtual vets about any issues their pet may be having.",
      "Connect to a veterinarian 24/7",
      "The instant connection to licensed veterinarians is not only convenient, but it’s also essential to pet parents who cannot access affordable veterinary care easily. It’s important to choose a reliable service that connects you to a licensed veterinarian. Whether it’s a question about an odd new behavior, a scary looking rash, or helping your pet on their path to recovery from an illness, a licensed veterinarian can guide you to the right decision for you to make as a pet parent.",
      "Airvet is a virtual veterinary service that only connects you to a licensed veterinarian and they do it in seconds, 24/7. Check them out at airvet.com . The reliability of Airvet’s service gives peace of mind to pet parents when problems, big or small, pop up.",
      "Get peace of mind",
      "For some of us, being a pet owner really means being a pet parent . Like all parents, we want to protect our furry babies. But we need the right resources to be the best pet parents we can be, and sometimes we need answers immediately.",
      "With a virtual vet, you can ask any question you want, about any subject related to your pets. Whether it’s the right way to crate train a dog, the right diet for your dog with allergies, or a question about a concerning new behavior in your dog, a virtual vet can and should advise you! No car, no traffic, no cheesy lobby music - just you, your pet, and a professional vet.",
      "Is this a replacement for regular veterinary checkups?",
      "No, speaking to a virtual veterinarian is not a replacement for in-person care. In-person care is important to gather data on your pet like weight, blood pressure, and other vital signs. In addition, if your pet has any chronic conditions or needs medication, an in-person visit is needed to diagnose and prescribe medications. Yearly preventative appointments can catch issues before they snowball and get worse for your pet. An online or virtual visit is best for urgent questions or to confirm a diagnosis.",
      "Want to speak to a virtual vet right now? Download Airvet and use the code PAWSLA for 50% off your first call!",
      "Paws of L.A. Rescue was not compensated by Airvet to publish this blog post.",
      "Did ya wanna ask me something... Ask HERE !",
      "Talk soon!",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Well little Tina, you’ve truly taken us all on a windy road this year. Our soulful lady was dropped off at a shelter with a wound on her back and placed on a medical rescue only list. Off we went to pick her up.",
      "When her wound healed and she was spayed, the vet found a small mass. During this time she had to see a specialist to confirm if her luxated patella needed surgery. Did not! A couple of weeks later, that mass was removed. After THAT healed we continued with the plan to get her in consistent positive reinforcement training sessions. Never can, never will... can’t hold her down!!!!",
      "⁣⁣",
      "We already knew after her initial assessment she’d need someone to take it extra slow with. Tina was particularly fearful of dogs who gave her no space and just the sweetest girl with humans.",
      "Beautiful in every single way, she’d found her forever home with Annie, her foster-to-adopt momma, when Annie told us she’d work through anything and everything with Tina. She was her everything and was brought to tears her very first night with Tina.",
      "Happy forever after Tina, now known as Rhi Rhi (short for Rhiannon)! Your new chapter can only go up from here!",
      "\"Makes me that much stronger",
      "Makes me work a little bit harder",
      "It makes me that much wiser",
      "So thanks for making me a fighter\"",
      "~ Christina Aguilera",
      "Happily Ever Afters"
    ]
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
    "videoUrl": "https://video.wixstatic.com/video/db6629_95fc4bf2e1c740f8961ff8e7e176c09d/1080p/mp4/file.mp4",
    "links": [
      {
        "label": "Nylabone Healthy Edibles Chew Treats",
        "url": "https://www.nylabone.com/products/product-type/edible-chew-treats/healthy-edibles-all-natural-long-lasting-roast-beef-chew-treats"
      }
    ],
    "paragraphs": [
      "Credits: Luisiana Lin, James Daniel⁣⁣⁣⁣, Sylvia Wes",
      "Sitting around watching a show or did you just end a training lesson with your dog? End your day with a good Puppy Massage!",
      "A massage is meant to desensitize your dog (any age!) for basic handling like grooming, vets etc… Try doing this at least once a day like when you’re watching TV or right before bed.",
      "You’ll need a high value SAFE bone for your dog like a Nylabone to chew on while you start the massage.",
      "Take your pup into your lap or sit on the floor with them. Take the bone and gently place it in their mouth, but do not let go on your end. Every once in a while take it out and put it behind your back then bring it back to them, still holding on to the stick. This shows him that your hands and his favorite bone are in the same thing and they will return to him or her, so all is O.K.",
      "Food sharing helps your dog generalize their high value food reward in the same picture and that it’s not a bad thing to see your hand around food. This cuts down any resource guarding. So that high value rewards + your hand = good news!",
      "Eyes : With a flat palm rub around your dog's eyes. If you can, tap their face lightly. This helps with potential gunk that you’ll have to clean.",
      "Ears : Massage from the base to out of their ears and stick a finger inside of the ear gently rubbing in circular motion (T Touch) can release calming hormones to settle them down in stressful situations.",
      "Sort of like acupressure for dogs!",
      "Mouth : Rub your dog;s top lip and lift up and say “WOW NICE TEETH!” or “YAY!” Take a finger around his gum line to prepare sensitivity for teeth brushing at home and teeth cleanings.",
      "Legs : Rub their legs all the way down to paw, then squeeze paw and tap each toe pad and tap each toe nail. This helps stimulate nail clippings. Take a finger and stick inside toe pads, prime locations for foxtails.",
      "Tail : Swipe out tail and give it a soft tug then squeeze back of their thighs. This prepares the way they’ll be handled at the vet.",
      "Give yourself a pat on the back! You’ve now been creating non-traumatic incidents for everyday occurrences for your best friend! :)",
      "Check out our video editor Lusiana's YouTube channel here",
      "Follow Sylvia on Instagram here",
      "& stay tuned on our IG TV for more tips & tricks with Sylvia!",
      "\"Tips & Tricks\" Video Tutorials"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "With his mind on a family and a family on his mind - Snoop’s (& our) wish has come true! He’s officially found his forever home!",
      "Lise recently lost her dear fur baby Lucy, and was ready for a new four legged child to care for in her life. Although Snoop was in a Foster to Adopt situation with her, we all knew Snoop was pretty much home the moment they met.⁣",
      "Lise and her partner Michael knew this guy needed a ton of patience while he recovered from kennel cough plus adjusting to a new chapter. They gave him just that - plus an abundance of love (& outfits).",
      "Thank you Darcey ( @darceyk_updogla ) for evaluating Snoop, working with his family on his separation anxiety and leash behavior. He’s not reactive, but a little skeptical of other dogs. Thankfully Snoop has an entire support system to continue working on this so he carries on as a well behaved canine citizen!",
      "Snoop will keep his name, but instead go by his government name: Calvin! Thank you to all of his supporters far and wide! We are forever grateful. ⁣",
      "\"I hang out tough, I'm a real Boss",
      "Big Snoop Dogg, yeah he's so sharp \"",
      "~ Snoop Dogg",
      "Happily Ever Afters"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "We received a call from a Good Samaritan that these brothers were hanging outside at a friends farm 24/7 and needed homes. Concerned about the dogs being neglected and in summer heat, Paws of L.A. Rescue came to sweep these boys off their paws! ⁣",
      "It was quite the challenge and their story prior to our care is clouded. We know they were at the animal shelter in Riverside prior to their location of pick up/surrender and that they were puppies. Neither dog was very welcoming to humans, as we believe they didn’t have much human interaction previous to being in our care. We tirelessly tried to get them out from under the van - they were skittish and just wanted to be together. This dynamic duo was quite the pair!",
      "Weary to separate these brothers, it was recommended by Sylvia ( @dogupinthisbitch ), our Lead Behaviorist that they foster in separate homes. This was the best thing we could have done for these brothers, because they both shined into their own characters.⁣",
      "Simon’s separation anxiety with humans grew as he was supposed to be decompressing boarding. We knew his next home would need to have the experience to take on separation anxiety and the training commitment. There isn’t an easy overnight solution.",
      "After reviewing MANY applications for this guy, we found Charlie and Erika’s application. Charlie had experience with separation anxiety in previous rescue dogs he fostered, so this gave us the confidence to move forward as a Foster to Adopt situation first.",
      "Well… Señor Simon has gained quite the confidence and his playful, loving and goof ball attitude slowly came out! Simon isn’t 100% anxiety free, but he sure is on his way! He’s got a great family to help him see this through.⁣",
      "And Garfunkel, he doesn’t know it, but oh man, he was a rollercoaster of emotions. ⁣⁣Garfunkel came to us as the tinier and shyer brother. When his lab work came back showing high liver enzymes, we had several vet opinions regarding the health of this loving boy. Figuring out his next steps, we intensely raised what we could for testing. He was diagnosed with a shunt, but clinically he’s been doing wonderful.",
      "His foster parents Asia & Alfonso fell completely in love! Not only did they decide to adopt, they wanted to take care of his next steps of treatment. They understand all the options provided and know that our team is here to help in ANY way we can. To us, the perfect family is one that will treat our rescues like sentient beings and only as part of the family. He has that and more. Garfunkel is now Huitzilopotchtli, meaning Aztec god of the sun and the war. Huitz (for short) has a special trait: Dogs that otherwise wouldn’t get along with others, don’t seem to mind if Huitz is around one bit. Asia and Alfonso like to think he’s a healer in his own way.",
      "Congrats Simon & Garfunkel (now Huitz) you beautiful boys! You've both landed jackpot homes with Charlie & Erika and Asia & Alfonso by your side forever.⁣",
      "PUPpdate : Check out their reunion below. Can you tell them apart? :)",
      "Homeward bound",
      "Home where my thought's escapin'",
      "Home where my music's playin'",
      "Home where my love lies waitin'",
      "Silently for me",
      "~ Simon & Garfunkel",
      "Happily Ever Afters"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Giz, what's a pawfect gift for my dog's friends? ~Kelly",
      "Happy Pawlidays Kelly! Ready-to-gift dog presents are hard to come by. Well, Petphoria has solved this problem by creating ready-to-gift delicious dog treats that are beautifully crafted and 100% organic! These are not only great for the pawliday season coming up, but even for Adoptaversaries, Bark Mitzvahs or just because - ya know...us dogs are so darn perfect and we deserve a world of luxuries!",
      "On top of all this nom nom goodness, Petphoria is proud partners with The Eisenhower Center, a non-profit providing jobs with fair pay for people living with disabilities. They are committed to providing people living with disabilities the opportunity to learn basic job skills while providing luxury dog treats.",
      "Wait. I'm not done yet. Petphoria's products also come in a biodegradable paper tube and a fancy box!",
      "What more can you bark for?",
      "These crunchy treats are r eady-to-gift, 100% sourced and made in the USA, simple organic ingredients, come in a sustainable box - all while supporting fair job opportunities for people with disabilities.",
      "www. shoppetphoria .com",
      "Follow Petphoria on Facebook and Instagram !",
      "Paws of L.A. Rescue was not compensated by Petphoria to publish this review and blog post.",
      "I feel like you've been meaning to ask me something... Ask HERE ! Or...",
      "email: info@pawsoflarescue.org",
      "private message on Facebook",
      "direct message on I nstagram",
      "Don't forget to shop small this season! Chat soon!",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Listen up y’all. Cause this is it: It took almost 400 days of destiny lining up perfection for this Dutchess to land her forever family. ⁣⁣⁣",
      "If you’ve been part of our crew for some time, then you’re already familiar with the neglect Fergie suffered before coming into our care. Fergalicious is the most loving little senior chi, but for the longest time there was little love in return with just few adoption applications which didn’t fit the Fergalicious puzzle. ⁣⁣",
      "Finally, along came Whitney, Alie and their adorable senior rescue greyhound, Floyd. This dream team was looking to add a senior chihuahua to their pack. It was love at first meet & greet and we knew her glamorous lifestyle fit just right with this pack.⁣ ✨⁣⁣",
      "Thank you Jileen for bringing this girl into your home as her first foster in a heartbeat and caring for her like your own. ⁣⁣⁣",
      "tted their I’s and crossed their T’s.",
      "Alicia, thank you for stepping in to foster her during a PANDEMIC & giving Fergles your",
      "heart! Committing to vet appointments, after",
      "care instructions and creating a bath routine to keep her skin healthy is something we cannot thank enough times. ⁣⁣⁣",
      "400 days later, HAPPY FUREVER AFTER FERGIE FERG!! No post could ever exude the amount of joy we feel knowing you’re finally home Golden Girl. ⁣⁣⁣",
      "Thank you to her donors. We cannot continue to rescue dogs, especially seniors like Fergie without donor's generosity! More thank yous to this team over the year for your support and passion for saving sweet Fergie and allowing Paws of L.A. Rescue to work on landing Fergie her forever paradise ❤️: ⁣⁣⁣",
      "Mirtha, Alberto, Chris, Marc, Jileene, Alicia & Moses, Harold, Jeremy, Michelle & Leia! ⁣.",
      "\" Can you meet me halfway , right at the borderline",
      "Is where I'm gonna wait, for you",
      "I'll be looking out, night n' day",
      "Took my heart to the limit, and this is where I stay \"",
      "~ Black Eyed Peas",
      "Happily Ever Afters"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "In late June, we received a message of a family wanting to relinquish their 9 month old puppy. He’d accidentally killed the family’s bunny. Although devastating, we knew he could get by with a little help from his friends at Paws of L.A. Rescue.",
      "To raise a well behaved canine citizen, all family members must participate in training. Sadly, only one member of the family continued training instructions. As a result, Lennon developed unpleasant behaviors like jumping, mouthiness and very little confidence. With the family bunny gone, they grew resentment towards Lennon. 💔 Because he was left unsupervised with the bunny, can he really be at fault?",
      "The day we met Lennon, we knew he needed guidance and we were just the team to step in and provide it!",
      "We reviewed an application from a married couple, Luke and Sandra (who’d actually applied for Pawl Stanley) and noticed Luke had extensive Golden Retriever care. When asked if they were open to foster Lennon, they welcomed him with open arms! The intent was to adopt, given that bonds formed organically.",
      "Lennon in session with Jessica from Proud Paws Dog Training",
      "Luke and Sandra took his sad song and made it better! With the use of positive reinforcement techniques daily, Lennon’s progress sky rocketed. Our team had a hunch that this was a 100% match and by the end of the month Luke and Sandra dotted their I’s and crossed their T’s. It’s OFFICIAL!",
      "Life is very unpredictable these days, but it’s with certainty that these three will have memories longer than the road that stretches out ahead.",
      "Lennon (now going by Kubrick) won’t have a social media, but we’ll be sure to post updates! Thank you to Sylvia and Jessica for not only bringing this boy to us, but continuing to help train and check in so frequently.",
      "\"And when the broken-hearted people",
      "Living in the world agree",
      "There will be an answer",
      "Let it be\"",
      "~ The Beatles",
      "Happily Ever Afters"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Gizmo, what's a dog CBD brand you recommend? ~Ciarra",
      "Howdy Ciarra! That's an excellent question. There are many brands out there to choose from and not many veterinarians will discuss CBD yet since the California Veterinary Medical Board , has not yet allowed vets to prescribe CBD products . If you are considering giving CBD to your dog, still speak with your vet, and you may want to also speak with a veterinarian who has experience with CBD. Either way, I think it won't hurt to ask the vet benefits of a treatment plan you're interested in trying.",
      "One fave of mine is a Los Angeles based company called VETCBD .",
      "My friends at Paws of L.A. Rescue have witnessed first hand the benefits of VETCBD with their rescues dogs, especially their senior Fergie. As an elderly lady, she's had noticeable joint pains. Ever since gently easing her on VETCBD, they've noticed a gigantic pep in her step and clearly enjoying a life pain free! It's like watching a happier new chapter in her later years!",
      "VETCBD was founded and is formulated specifically for pets by veterinarian and founder, Dr. Tim Shu. Because their product is a tincture, the dose is specific for each patient depending on their weight, as developed by Dr. Shu.",
      "The key is to start low and go slow. Dosing guidelines are provided on the packaging, and you're recommended to start with a smaller amount to first see how your dog responds. The dose can be increased as needed in 0.25 ml increments to find the dose that provides your furry friend maximum benefits.",
      "VETCBD uses responsibly grown, locally sourced, full spectrum cannabis. Full spectrum cannabis refers to cannabis that produces a bouquet of beneficial cannabinoids in addition to CBD, such as CBC, CBG, and small amounts of THC. At low doses THC, in combination with CBD, is non-psychoactive and can provide additional relief from pain, muscle spasms, nausea and loss of",
      "appetite. Other cannabinoids such as CBC and CBG have been shown to be beneficial for reducing pain and inflammation. Full spectrum cannabis provides optimal therapeutic value from the actions of multiple cannabinoids working together.",
      "Dr. Shu's interest in animal health and welfare from an early age led him to Texas A&M University’s College of Veterinary Medicine, where he earned his doctorate in veterinary medicine. Prior to founding VETCBD, Dr. Shu practiced emergency, critical care, and general medicine, frequently working with low-income clients to provide optimal healthcare on restricted budgets.",
      "He founded VETCBD so pets could safely benefit from the multiple therapeutic uses of cannabis. By combining his expertise in veterinary medicine with his knowledge of medical cannabis, Dr. Shu formulates VETCBD products to be safe and effective for use in animals.",
      "\"We are veterinary professionals. Our mission has always been, and will always be, to improve the lives of the animals we share our world with.\"",
      "Their products are available for purchase exclusively through licensed California cannabis dispensaries. T he only requirement to enter and make a purchase is to be 21 years of age or older. Please visit their location finder HERE to find a dispensary near you.",
      "At this time, because of current law, they can not ship VETCBD outside of California. VETCBD is passionate about education, information, and medical cannabis advocacy. They expect and hope that in the near future laws change such that they can help pets and their owners across the country.",
      "Every batch of VETCBD products are tested by state-certified laboratories in accordance with California cannabis testing regulations to ensure quality and safety.",
      "www.vetcbd.com",
      "Follow VETCBD on Facebook and Instagram !",
      "Paws of L.A. Rescue was not compensated by VETCBD to publish this review and blog post.",
      "Did this remind you of something you've been meaning to ask me?",
      "Ask HERE ! Or...",
      "· email us: info@pawsoflarescue.org",
      "· private message us on www.facebook.com/PawsofLArescue",
      "· direct message us on www.instagram.com/pawsoflarescue",
      "I'll be practicing some dance moves like this until the next question! A u revoir!",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "I was very surprised with fostering. The best way to describe it is, watching a dog for a friend you haven’t met yet. The rescues make sure to match you with a foster where you and the dog can help each other grow and thrive. It can be hard to let them move on to another family, but it is so fulfilling knowing you changed the course of both the pups and their family's future by just a little bit of love in the right moment of transition.",
      "It changed my mind about the breeds I’m compatible with, I never thought I would ever love a chihuahua, but it let me see past breeds and see their individual personalities more.",
      "I was given the tiniest, scared and older Chihuahua, he charmed everyone and grew into this lovable and happy gentleman. Fostering is a wonderful way to change a sad story into a hopeful one for a dog. Most dogs just need a little love and safety to blossom past past traumas and fears. Fostering lets you be that fairy Godmother in that fairy tale. You get to put a little love in and help them get the confidence for their happy ending.",
      "Every dog needs a chance, just fostering for an emergency night or a month or two helping them learn some basic manners so they can find that perfect forever home, lets you be a little bit of light in a chaotic world.",
      "- Chalisse O.",
      "My Foster Story"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "I love fostering and getting to know new dogs. I have so much joy knowing that what we do makes a difference in a dogs life. I never realized how rewarding it was to see a scared fragile dog come out of its shell. They really do love unconditionally and enjoy being around humans.",
      "Biggie was such a great foster dog. He was very depressed at first, but eventually started wagging his tail and accepting comfort and love. We taught him new tricks and obedience. When he left us he was full of energy and happiness.",
      "People don’t realize how just a small step by fostering a dog can make such a big difference. Dogs don’t judge and have the biggest heart.",
      "All they need is just a little care, you would be surprised how much your foster dog will appreciate and love you.",
      "- Marc",
      "My Foster Story"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "¿Gizmo ¿Qué marca de productos para perros recomiendas, que los padres nuevos puedan pagar? ~ Cayley",
      "Hola Cayley! Eso es fácil. Yo creo que te interesaría conocer una compañía estupenda, es de mi amigo Kenric Hwang, y se llama Max & Neo Dog Gear ! No sólo te ofrecen productos de CALIDAD, como correas, collares y juguetes, sino que ofrecen mucho más. Te recomiendo que leas a continuación para que vea como Kenric desarrolló su compañía, pensando justamente en ayudar a los refugios para perros, como Paws of L.A. Rescue en todo EE.UU., Europa y Centro América!",
      "Estay seguro de que estarás satisfecho con la durabilidad de los productos Max & Neo. Además, el equipo de Paws of L.A. Rescue siempre esta seguro de que el cuidado de los perros esta en buenas manos, gracias a que ellos siempre están pensando en la seguridad y la durabilidad de sus productos.",
      "El collar Martingale Nylon Dog Collar es un collar para perros muy resistente, con cierre de nylon seguro con muchas características que normalmente no se encuentran en los martingales. El cierre especial de nylon con traba impide que se suelte accidentalmente la traba cuando agarran el collar. La seguridad ANTE TODO!.",
      "La traba impide que se suelte accidentalmente",
      "Bueno, yo voy a dejar que Kenric te cuente su increíble trayectoria:",
      "Yo comencé a recibir perros, para cuidarlos temporalmente, de uno de los refugios locales para perros. Enseguida, me quedo claro que los refugios para perros requerían muchos recursos, tanto de dinero como de tiempo.",
      "Biggie Smalls exhibe su collar de Max & Neo!",
      "Si bien yo no le podía dedicar todo el tiempo que yo quería, me parecía que podía donar dinero y artículos. Pero la sensación era que simplemente le estaba poniendo un parche a una herida que se volvía a abrir mes tras mes,",
      "porque el refugio volvería a necesitar más productos o más dinero. Entonces decidí tratar",
      "de encontrar una forma de resolver el problema de manera que los refugios tuvieran el equipo que necesitaban todos los meses. No quería sólo pedir donaciones, puesto que estoy convencido que uno puede agregar valor para el donante á para el refugio. Así surgió la compañía de productos Max & Neo.",
      "Muchas compañías comienzan y luego tratan de ver como pueden ayudar o donar parte de sus ingresos para ayudarles a conseguir ventas. Esta comenzó con la idea de donaciones primero, y luego ver cómo podía financiar las donaciones.",
      "\"Yo no estaba pensando en el tamaño de la compañía sino en la ayuda que podía proporcionar y veía que mientras más donaba más crecíamos. Todos quieren ayudar .\"",
      "Fabricamos y vendemos productos para perros de alta calidad y lo hacemos a un precio igual o menor que el de las tiendas al detalle. Cuando compran un producto de Max & Neo, están obteniendo un producto estupendo, a un precio estupendo Y, además, están ayudando a los refugios para perros. Al donar un producto cada vez que alguien hace una compra, podemos apoyar a los refugios, dándoles un suministro casi interminable de correas, collares, arneses, etc.",
      "Un argolla fácil de usar para etiquetas y amuletos",
      "Al final de cada mes, calculamos el número de productos vendidos y en base a ese número, decidimos a cuantos refugios les podemos donar ese mes. Enviamos las donaciones en cajas con 25 productos en cada caja. Entonces, si vendemos 5000 correas y collares en un mes, enviamos cajas a 200 refugios (200 x 25 = 5000).",
      "\"Max & Neo fue creado para donarle masivamente a los refugios.”",
      "Max & Neo le dona 1 a 1 a los refugios para perros. Por cada producto vendido donan un producto a un refugio.",
      "www.maxandneo.com",
      "Sígalos por Facebook e Instagram !",
      "Paws of L.A. Rescue no recibió ningún tipo de compensación por publicar esta información en nuestro blog .",
      "Psst Aunque Gizmo es muy inteligente y tiene información de primera mano, siempre es mejor que la última opinión, ya sea médica o legal, la de el medico o el abogado",
      "¿ Te acordaste de algo que quisieras preguntarle a Gizmo?",
      "¡Adelante! Pregúntale AQUI O...",
      "· Envíanos un correo electrónico a: info@pawsoflarescue.org",
      "· un mensaje privado en\" www.facebook.com/PawsofLArescue",
      "· un mensaje directo a: www.instagram.com/pawsoflarescue",
      "Esperaré pacientemente a que me envíes tu pregunta....adiós",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Gizmo, what's a dog supply brand you recommend that new dog parent's can support? ~ Cayley",
      "Hey Cayley! Easy. I think you'd be interested to learn about my pal Kenric Hwang's brilliant company called Max & Neo Dog Gear ! Not only do they have QUALITY products like leashes, collars, toys and much more, but read below about how Kenric built his company specifically to give back to rescues just like Paws of L.A. Rescue across the USA, Europe and Central America!",
      "PARA ESPAÑOL OPRIMA AQUÍ",
      "We're certain you'll be satisfied with the durability of Max & Neo products. PLUS, the Paws of L.A. Rescue team is always reassured the dogs in their care remain in safe and quality gear thanks to",
      "the giving paws at Max & Neo.",
      "Their Martingale Nylon Dog Collar is a heavy duty, locking, nylon clasp martingale dog collar with many features not normally found in martingales. The featured lockable nylon clasp prevents an accidental releasing of the latch when grabbing the collar. Safety FURst y'all",
      "Well, I'll let Kenric tell you his pawsome journey:",
      "I began fostering dogs from a local dog rescue. It became quickly apparent to me that running dog rescues required a lot of resources in both time and money.",
      "Biggie Smalls showing off his Max & Neo collar!",
      "While I could not devote as much time as I would have liked, I felt that I was able to donate items and money. But I also felt like I was just patching a wound that reopened every month when the rescue would need more supplies and/or money. So I set out to find a way to resolve the issue in a way that would provide rescues with the equipment that they needed each month. I did not just want to ask for donations as I believed that it is possible to provide value to both the donor and the rescue. This is how Max and Neo Dog Gear was born.",
      "A lot of companies start their company and then they figure they give back or donate a portion of proceeds to help them get sales. This was started with donations first, then I tried to figure out how to fund those donations.",
      "\"I didn’t think about how big it was going to get. The more we donate, the more we grow. Everyone wants to help.\"",
      "We manufacture and sell high quality dog products and sell them at the same or lower prices as retail stores. When you purchase a Max and Neo product, you are getting a great product and a great price AND you are helping dog rescues. By donating a product every time someone purchases a product, we can support and supply dog rescues with a virtually never ending supply of leashes, collars, harnesses, best, etc..",
      "At the end of every month, we tally up the number of products sold. Based on that number, we decide on how many rescues we can donate to for that month. We send out donation boxes with 25 items in each box. So, if we sell 5,000 leashes and collar in particular month. We will send out donation boxes to 200 rescues. (200 X 25 = 5,000).",
      "\"Max and Neo was created to Donate Massively to Rescues\"",
      "Max & Neo donates 1 to 1 for dog rescues. For every product sold they donate one to a dog rescue. They've donated over $5 million dollars worth to over 4,000 rescues.",
      "www.maxandneo.com",
      "Follow Max & Neo on Facebook and Instagram !",
      "Paws of L.A. Rescue was not compensated by Max and Neo to publish this review and blog post.",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Did this remind you of something you'd like to Ask Gizmo?",
      "Go for it and ask him HERE ! Or...",
      "· email us: info@pawsoflarescue.org",
      "· private message us on www.facebook.com/PawsofLArescue",
      "· direct message us on www.instagram.com/pawsoflarescue",
      "I shall patiently await your next question.... Adios!",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Fostering was an educational learning experience. An adventure!",
      "I didn’t expect to become attached to the dog I was caring for. We bonded, became good buddies!! I didn’t realize coming into it how hard it was going to be to say goodbye, but I knew my foster was going to the best possible home.",
      "It was exciting and eventful! I walked more, laughed more, hung outside more. He was a sweet boy and loved the entire family and our dog!",
      "It’s simple, the more you foster the more you’re a huge contributor to saving lives. It’s one less dog being dumped into a shelter or one less dog left to die in a shelter.",
      "Not only that, but you learn a lot about yourself and what you're capable of. You’ll realize you can do more and contribute more than you think. You have the love and it’s all they truly need.",
      "- Corinna P.",
      "My Foster Story"
    ]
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
    "videoUrl": "https://video.wixstatic.com/video/db6629_0e45d946e01345c09bde2d6bb0f63b56/1080p/mp4/file.mp4",
    "paragraphs": [
      "Tips & Tricks with Sylvia Wes:",
      "\"Go To Your Bed\" or \"Place\"",
      "Having your dog learn “go to your bed” or “place” is one of the most valuable tools in your doggy training tool kit. Here is a detailed step by step on how to train a “place” cue. Remember, this cue can be taken “on the road” and useful in numerous social settings such visiting a friend's house or sipping coffee outside on your favorite restaurant patio with your four legged bestie. Let’s get started!",
      "STEP 1: Introduce your bed or mat to your pup.",
      "Set it down in front of you and “mark” with a \"yes\" or “click” any interaction your pup as with the mat. This includes: sniffing, looking at, one paw on, all paws on all the way up to sitting on the mat.",
      "Do this step a few times",
      "STEP 2: Pick the bed/mat up set it down again and let’s get luring.",
      "Lure your pup with the treat onto the mat.",
      "Once they get all four paws on the mat, “mark/click” and the reward.",
      "Release your pup with your “Release cue” (i.e. ‘free’, ‘all done’, ‘finished’, ‘break’ )",
      "Repeat this step several times",
      "Key things to remember when practicing “Place”",
      "*Do not use your body to corral your pup onto the mat: Set the mat down in front of you in the same place every time and be sure to stand in the same position, relative to the mat anytime you’re working this exercise",
      "* Do not ask your pup for a “sit” or a “down” at anytime during this exercise. We want your pup to be focused on the mat, because this cue is really about the bed or mat, not about the “sit” or “down.”",
      "*This cue is about a chain of behaviors. We are trying to get your pup to chain together these behaviors: walk over to a mat, lay down on the mat, stay there until released.",
      "STEP 3: Start “Chaining” in a “Sit” behavior.",
      "Lure your pup over to the mat",
      "Get all four paws on the mat",
      "Take the treat up and over their head until they offer an “S-I-T”",
      "* REMEBER: do not say “sit” this isn’t about a sit command.",
      "“Mark/Click” the second their toosh hits the mat",
      "Offer them a “jackpot” or 3-5 food rewards",
      "Release them and walk away",
      "Repeat this several times",
      "STEP 4: Start Shaping the Hand signal",
      "The hand signal for this cue is the “presentation arm” (think YOU = Vanna White & BED = Brand new car!)",
      "Hide the treat behind your thumb and start using this “presentation arm” as a hand signal (refer to video for visual aid)",
      "By this point your dog should be walking onto the mat/bed and offering an automatic “S-I-T” on the mat/bed.",
      "Repeat until 90% or until dog offers automatic “sit” on mat using only handsignaql 9/10 times",
      "STEP 5: Start “Chaining” in a “down” behavior",
      "Use your hand signal with lure to get your pup onto the mat into their “auto sit\" *If your pup is not automatically sitting when they get onto the mat, go back to STEP 3",
      "Once your pup is seated, lower your hand toward the bed with the lure in it until your dog plops into their “down” position. *Having your dog know a “down” cue is a good prerequisite for this command. If you pup still doesn’t know “down” take a break from “place” to get a solid “down” going first then return here to STEP 5.",
      "“Mark/Click” The second your pup plops into a down and reward.",
      "Release your pup with their release cue and start again.",
      "Repeat this several times until your pup stops needing you to lower your hand down toward the mat/bed and willingly walks on and offers an automatic down. *Be sure to offer a “jackpot” reward for the first time they plop into their “down” automatically",
      "STEP 6: Start Moving further away from the Mat/Bed",
      "Start walking up to the mat stopping in the same place as before while offering your “hand signal”",
      "At this point your dog should have already chained together, walking onto and laying down on the mat/bed",
      "2. Gradually begin changing the distance between you and mat/bed."
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "This week Danielle asked: Which vaccines are my dogs supposed to be on?",
      "Hey Danielle! Giz here. I see you're unsure of what exactly and maybe when exactly dog vaccines, (even dewormers, flea meds, spay/neuter and microchipping) should be taken care of. Not to worry. I've got some answers from our friends at Beverly Oaks Animal Hospital ! Please always consult with your dog's veterinarian first.",
      "PARA ESPAÑOL OPRIMA AQUÍ",
      "If your dog is younger than 4 months we recommend the following vaccine/treatment protocol:",
      "DAPP vaccine , given every 3-4 weeks, starting as early as 6 weeks until your dog is about 16 weeks (expect at least 3-4 vaccines), then1 year later, then every 3 years. This is one of the most important vaccines for dogs as it covers most of the common infectious diseases, some than can be fatal, such as parvovirus.",
      "Rabies vaccine is good for 1 year and then every 3 years, if given near the due date (but not past it. You'll need to show proof at vet visits!) Rabies is a viral disease that is contagious to humans, though rare in California, it is required by law. Your dog must be at least 12 weeks old for this vaccine.",
      "Bordetella vaccine , given once if your dog will be around other dogs, will be groomed, go to the dog parks, etc. This is the most common bacterial cause of kennel cough (a doggy cold). Can be given any time during the booster series but recommended before exposure to other dogs, then once yearly.",
      "Influenza bivalent vaccine , given once, at any time in your dog’s life, then a booster after 2-4 weeks and then once yearly. This is a viral disease that also causes doggy cold. It is NOT contagious to people. It is recommended if your dog will be exposed to other dogs, such as in dog parks, doggy day care and boarding facilities.",
      "A dewormer (such as Pyrantel) is recommended at every vaccine appointment until your puppy has completed his vaccines.",
      "Flea Treatment is recommended all year round.",
      "Spay (for female dogs) and Neuter (for male dogs) is recommended once your pet has finished the vaccines. Ideally a female should be spayed before her first heat cycle to dramatically reduce her chance of breast tumors. Most dogs will have their first heat cycle by 8-12 months.",
      "Microchipping is HIGHLY recommended for all pets. This can be done at any time, but the easiest is at the time of the spay/neuter, while they are under anesthesia.",
      "Remember to feed your pet an age appropriate dog food, exercise daily, keep at a lean body weight and get a yearly check-up to help monitor for any changes.",
      "If your dog is older than 4 months we recommend the following vaccine/treatment protocol:",
      "Follow the same as above, but only give the DAPP twice, 3-4 weeks apart.",
      "Did this remind you of something you'd like to Ask Gizmo?",
      "Go for it and ask him HERE ! Or...",
      "· email us: info@pawsoflarescue.org",
      "· private message us on www.facebook.com/PawsofLArescue",
      "· direct message us on www.instagram.com/pawsoflarescue",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Looking forward to the next Q! Ciao!",
      "Follow us on Facebook and Instagram !",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Esta semana Danielle preguntó: ¿Qué vacunas tendría que administrarle a mi perro?",
      "Hola Danielle, Soy Giz. Veo que no estas segura de cuales son, exactamente, las vacunas que tendrías que administrarle a tu perro y cuándo (incluidos los antiparasitarios, medicina contra las pulgas, la esterilización y el microchip). No te preocupes. ¡Yo tengo algunas respuestas de nuestros amigos del Hospital Veterinario Beverly Oaks ! Pero, por favor, siempre consulta primero con el veterinario de tu perro.",
      "Protocolo de tratamiento/vacunas",
      "DAPP. Esta vacuna debe administrarse cada 3-4 semanas, comenzando desde la semana 6 y hasta que el perro cumpla las 16 semanas (calcule unas 3-4 vacunas). Luego al año y después cada 3 años. Esta es una de las vacunas más importante para los perros, ya que cubre la mayoría de las enfermedades infecciosas, algunas de las cuales pueden ser letales, como el parvovirus.",
      "Vacuna contra la Rabia s e administra y dura un año; en el futuro podrá ser una vacuna cada 3 años, si se administra cerca de la fecha de vencimiento (pero sin pasarse, depe presentar pruebas). La rabia es una enfermedad viral que puede contagiársele a los humanos, aunque es rara en California, lo exige la ley. La primera vacuna se debe administrar cuando el perro ya haya cumplido la semana 12.",
      "Vacuna contra Bordetella se administra si, en el futuro, su perro va a estar en contacto con otros perros, si lo van a acicalar, sI va a ir a parques de perros etc. Esta es la causa bacteriana más común de tos de la perrera (kennel cough) (un tos perruna). Esta se puede administrar en cualquier momento durante el periodo del refuerzo de vacunas, pero recomendamos hacerlo antes de que entren en contacto con otros peros y luego una vez al año.",
      "Vacuna contra la influenza bivalente se administra una vez y luego se refuerza a las 2-4 semanas, en cualquier momento de la vida del perro y luego cada año. Esta es una enfermedad viral que también puede causar tos de la perrera. NO es contagioso para los humanos. Se recomienda si su perro va a estar muy expuesto a otros perros, como en los parques de perros, guarderías de perros u hoteles de perros.",
      "Antiparasitario (como el Pyrantel) se recomienda cada vez que se le administren vacunas al perro, hasta que se complete la serie de vacunas.",
      "Tratamiento contra las pulgas se recomienda todo el año",
      "Esterilización (“spay” para las hembras y ”neuter” para los machos) se recomienda al concluir la serie de vacunas. Lo ideal sería esterilizar a la hembra antes de su primer ciclo de calor, así se reduce considerablemente el peligro de tumores mamarios. La mayoría de las perras tienen su primer ciclo de calor a los 8-12 meses",
      "Microchip se recomienda para todos los animales domésticos. Se puede hacer en cualquier momento pero lo más fácil es cuando los esterilizan, puesto que están bajo anestesia.",
      "Recuerde que debe darle a su animal doméstico el alimento apropiado para su edad, ejercitarlo a diario, mantenerlo en el peso apropiado y hacerle el examen anual para estar al tanto de posibles cambios,",
      "Si su perro tiene más de 4 meses recomendamos el siguiente protocolo de tratamiento/vacunas:",
      "Siga lo mismo que recomendamos aquí, pero solo se administra el DAPP dos veces con 3-4 meses entre una y otra",
      "Sígale la pista a las vacunas de su perro con la siguiente tabla.",
      "¿Te recordó esto de algo que quisieras preguntarle a Gizmo? ¡Adelante, pregúntale AQUÍ! O…",
      "· Envíanos un correo electrónico a: info@pawsoflarescue.org",
      "· un mensaje privado en: www.facebook.com/pawsofLArescue",
      "· un mensaje directo a: www.instagram.com/pawsoflarescue",
      "Pssst: Aunque Gizmo es muy inteligente y tiene experiencia en muchos campos, siempre es mejor que la última palabra, en el campo legal o médico, la de tu veterinario o abogado favorito.",
      "¡Esperamos tu próxima pregunta! Ciao!",
      "Síguenos en Facebook y en Instagram",
      "Ask Gizmo"
    ]
  },
  {
    "slug": "biggiesmalls-success-story",
    "title": "Biggie Smalls' Happily Ever After!",
    "date": "2020-05-04",
    "displayDate": "May 4, 2020",
    "categories": [],
    "excerpt": "How ya livin’ Biggie Smalls? It’s official... Biggie has been adopted!",
    "cover": "/images/post-biggiesmalls-success-story.webp",
    "videoUrl": "",
    "paragraphs": [
      "How ya livin’ Biggie Smalls? 🎤 It’s official... Biggie has been adopted!",
      "Biggie, is now the proud young brother to sweet Oscar, who’s senior furry brother Charles passed away earlier this year and fur son to Michelle & Mike. This family was ready for another furbaby in their lives and especially a bud for Oscar to cherish.",
      "Michelle was hypnotized by Mr. Smalls when she read he’d been overlooked at the shelter since he was an extremely timid boy. She has extensive experience with a shy dog and the family has the patience of angels!",
      "It was love at first social distancing sight. Then one-on-one with the whole family, it was even more clear he belonged to them. When you know, you just know & if you don’t know, now you know.",
      "Notoriously beautiful things can still manifest during surreal and trying times. Biggie, your story is one of them! May you help your new family continue to heal and give them your warm snuggles everyday.",
      "We LOVE YOU so much Big Puppa! We can’t wait to watch your new journey, mastering the art of fetch and of course sniffin’ & boopin’ more toes obsessively.Continue to spread love, it’s the rescue way.",
      "“Uh, damn right I like the life I live.",
      "'Cause I went from negative to positive. ”",
      "~ Biggie Smalls",
      "Happily Ever Afters"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "This week Maryanna asked: How necessary is a microchip or tracking your pet?",
      "Great question Maryanna. Gizmo knew just the right people to ask. His friends at Huan are experts in this field and they’ve broken it down for you...",
      "Knowing your pet’s whereabouts is incredibly important. A pet tracker can be incredibly useful for your peace of mind or in the worst case scenario to bring them back home. So what kind should you choose?",
      "Pet GPS?",
      "Microchip?",
      "Huan Smart Tag?",
      "Let’s dive in to all three and learn more. Click HERE .",
      "Did this remind you of something you'd like to Ask Gizmo?",
      "Go for it and ask him HERE ! Or...",
      "· email us: info@pawsoflarescue.org",
      "· private messenger on www.facebook.com/PawsofLArescue",
      "· direct message on www.instagram.com/pawsoflarescue",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "See you next time! Toodaloo!",
      "Follow us on Facebook and Instagram !",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Last week Paws of L.A. Rescue announced the launch of our new dog-centric advice column:",
      "“Ask Gizmo!\" Our wise mascot Gizmo is the dog parent's go-to resource for all your pup-related queries!",
      "For his opening week Gizmo selected a great question from Rosie to answer. He really thought his good friend Sylvia Wes aka @dogupinthisbitch could help Rosie out too! So she stepped up to the plate and answered.",
      "Sylvia is our lead dog behavior specialist and has been a professional in the dog industry for over 10 years. Check her out! www.dogupinthisbitch.com & follow her on Instagram: @dogupinthisbitch",
      "So let's get to it!:",
      "Rosie asked: Why do some dogs bark all the time or almost at anything?",
      "Sometimes it can feel like our dogs are just always barking. For some, it can seem as though they are barking at nothing at all. In order to understand why your dog is barking, it is important to identify the different types of barking there are and what your dog might be trying to communicate to you.",
      "Play Barking:",
      "This is a high pitched bark, often accompanied by your dog bringing you a toy or displaying a play bow. This type of bark will be repeated in a series and can almost be rhythmic. If your dog is displaying this, it’s simply their means of getting you to engage in some play with them. Can be acknowledged by the owner if the owner agrees to engage in play or has already been engaged in play up to this point.",
      "Attention Seeking Barking:",
      "This bark is a consistent pitched and delivered bark. Your dog will usually be at your feet or could even be by the door trying to get you to engage and get up and let them out. Often times this type of barking makes us say things like “What do you want? ”. It is very important to not reinforce or encourage this type of barking. If you suspect your dog is attention seeking barking, ignore them or leave the room.",
      "Territorial Barking:",
      "This is a repetitive intense bark that will likely increase in intensity and will most likely be mixed in with growls and other various huffs and puffs. Territorial barking is displayed when your dog feels as though someone or something has intruded on their property. This barking is typically derived from fear and insecurity and should generally be discouraged. If you have a dog exhibiting territorial barking behaviors, you may consider calling in a behavioral specialist.",
      "Alarm Barking:",
      "High Pitched and sequential barking, like an “alarm” sound. This type of barking is actually very useful as it is “protection based” and should definitely be acknowledged by the owner. If you know your dog is alarm barking and it is warranted, tell them “good job” and then call them into the kitchen or room you are in to reward them for a job well done. They are just letting you know something might be on your property. If you notice excessive alarm barking you can shift when your rewards happen to cut down on the amount and frequency of alarm barking and hone it back into a useful cue, as opposed to having your dog alerting to the mailman being nextdoor.",
      "Excitement Barking:",
      "Typically present when you just get home or someone new and exciting comes over. A high pitched exuberant bark, typically analysis of body language is useful to determine the difference between territorial and excitement barking. Excitement barking will typically be accompanied by jumping, spinning, and an overall loose floppy body language. Generally should be ignored by owner to curtail or stop excessive barking at slight environmental changes (i.e. someone returning home or friends coming over)",
      "Fearful Barking:",
      "Barking in sequence, typically one or two in a row and repeated. Low barking and low grumbles may also be associated. To identify Fearful barking, analysis of body language is useful. A low head and tight drawn lips will typically be present. Stiff tense body language and even raised hackles are all indicators of fear barking. Withdrawal, running away and excessive lip licking are also tell tale signs of fear based behavior. If your dog is exhibiting fear barking they might become a “bite risk” and it is recommended to consult a behavior specialist immediately.",
      "Some things to keep in mind; your dog can hear and smell much better than you ever could. This being said, while to us it might feel as though they are barking into thin air, they may actually be alerting to us that the mailman just pulled down our street.",
      "If you are unsure what kind of barking your dog is exhibiting, take a sec to look at their overall body language. If you see anything that seems tense, fearful or aggressive, get help right away. Many of these behaviors can be treated with the right timing, patience, stimulation and positive reinforcement without ever escalating.",
      "Did these questions get you thinking about some every day questions you have? Then...Ask Gizmo HERE ! Or..",
      "· email us: info@pawsoflarescue.org",
      "· private messenger on www.facebook.com/PawsofLArescue",
      "· direct message on www.instagram.com/pawsoflarescue",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, it is best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Until next week, friends :)",
      "Follow us on Facebook and Instagram !",
      "Ask Gizmo"
    ]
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
    "videoUrl": "",
    "paragraphs": [
      "Paws of L.A. Rescue is excited to announce the launch of our new dog-centric advice column:",
      "“Ask Gizmo!”",
      "Do you ever find yourself wondering things like...",
      "“Why on earth does my dog do that?”",
      "“What is the best way to introduce a new dog to my current fur buddy?”",
      "“I want a purebred dog. How can I adopt one?”",
      "Paws of L.A. Rescue’s wise mascot Gizmo is the dog parent's go-to resource for all your pup-related queries!",
      "Each week Gizmo will select a question to answer and post his expert advice on Paws of L.A. Rescue’s website and social media channels. So stay tuned!",
      "Have a doggie question or problem? Ask Gizmo!",
      "· email at info@pawsoflarescue.org",
      "· private messenger on www.facebook.com/PawsofLArescue",
      "· direct message on www.instagram.com/pawsoflarescue",
      "Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, he has yet to pass the bar or his vet exams. So best to get the final word on medical or legal related issues from your favorite vet or lawyer.",
      "Follow us on Facebook and Instagram !",
      "Ask Gizmo"
    ]
  },
  {
    "slug": "carlos-santana-s-happily-ever-after",
    "title": "Carlos Santana's Happily Ever After!",
    "date": "2020-02-03",
    "displayDate": "Feb 3, 2020",
    "categories": [],
    "excerpt": "Feb 3, 2020",
    "cover": "/images/post-carlos-santana-s-happily-ever-after.webp",
    "videoUrl": "",
    "paragraphs": [
      "As it often happens, friends of Paws of L.A. Rescue asked if we could help a little senior chi that was looking for a safe and loving place to call home. His owner who had loved him from the time he was little, found himself in a position where he had to give him up and his family did not want him either. With a heavy heart, he handed his tiny companion to a friend to care for. Unfortunately, he was also not in a good place to care for him either. One evening, by chance, our friends were walking their dogs and ran into this gentleman and they began to talk. This led to one phone call and it wasn’t long before he was safe in our loving arms.",
      "This tiny lad was taken to the vet to make sure he was medically sound. But his x-rays showed a broken heart. We promised to fix that with heaping amounts of love. We named him Santana. Carlos Santana.",
      "We had a wonderful foster family ready to take him in and as soon as he was ready to go, we bundled him up and transported him to a home where he would be loved, cherished and wanted until his forever home was found.",
      "We arrived and we instantly knew that Chalisse, Trevor and Santana would write beautiful music together. You see, they had recently lost their fur child and were deeply grieving. It was our hope that Santana would help heal their hearts and they, his. The updates we received were photos of one happy little boy. It wasn’t long before Santana’s tail began to wag once again. We would take him to his medical appointments where he would begrudgingly go but his joy was coming home to his foster home.",
      "We received applications and had a couple of meet and greets but for some reason, they weren't the right homes. The search continued.",
      "A little over a month ago, we received the best news! We had foster fails. They realized that Carlos was happy in their home. They loved him deeply and they wanted to make him a member of their family.",
      "Today, Carlos Santana knows he has found his forever home where they spoil him rotten. He goes to work with his mom and he makes sure all 7lbs. of him protects her and her heart. When they come home, he switches places to make sure his dad gets equal time of course.",
      "We want to thank our village for your donations and for your support! Thank you to Beverly and Marta for your love of animals and for bringing this special boy to us. And last but not least, thank you, Chalisse and Trevor, for opening your hearts and your home to this little musician! He will never replace your angel but he will bring a beautiful melody into your hearts.",
      "Dearest Carlitos, We are so happy that you are happy and home at last. Be a good boy. Take good care of your mom and dad and know that we love you forever and ever and then some!",
      "Love,",
      "Paws of L.A. Rescue Team",
      "\"Love of my life⁣⁣",
      "Angels above⁣⁣",
      "Sent you at last⁣⁣",
      "To stay always near me.⁣⁣",
      "Now we are one⁣⁣",
      "Never to part⁣⁣.\"",
      "⁣⁣",
      "~ Carlos Santana⁣",
      "Happily Ever Afters"
    ]
  },
  {
    "slug": "_fred",
    "title": "Fred Astaire's Happily Ever After!",
    "date": "2019-03-09",
    "displayDate": "Mar 9, 2019",
    "categories": [],
    "excerpt": "In November 2018, Paws of L.A. Rescue answered a plea for help. A little terrier trembled in fear as he sat awaiting his fate at Baldwin Park Shelter. We pulled him and within minutes of his freedom ride, he began to crash. He was diagnosed with pneumonia and the doctor was not sure he was going to make it.",
    "cover": "/images/post-fred.webp",
    "videoUrl": "",
    "paragraphs": [
      "In November 2018, Paws of L.A. Rescue answered a plea for help. A little terrier trembled in fear as he sat awaiting his fate at Baldwin Park Shelter. We pulled him and within minutes of his freedom ride, he began to crash. He was diagnosed with pneumonia and the doctor was not sure he was going to make it,but this little entertainer was meant to dance again, so together we began the fight for his life. With YOUR donations, this little boy survived and within a month, he left E.R. and into the sunset.",
      "Fred Astaire was a different dog after a couple of weeks with his foster mom. She patiently showed him the steps to a new dance called LIFE. All that was left was to find him THE perfect family. That’s when Jennifer and her family joined the cast. Their “resume” was perfect and was followed up by a phone call and a meet and greet. Fred let us, his agents, know that this was the role of a lifetime. One that he couldn’t turn down.",
      "So on a Saturday while Los Angeles was being soaked by pouring rain, he said goodbye to his foster mom and hello to his newly adopted family.",
      "We are grateful to each and every one of our donors! Because of you, Fred Astaire is ROCKIN’ OUT in his new home and to his new name: Freddie Mercury. Thank you Melissa for being his life coach and thank you to his new family for making the on-screen romance come true.",
      "Our dearest little Freddie Mercury, we are so honored to have been been a part of your life. You are OUR champion, my friend. You are the champion of the world!",
      "Follow his new adventures here!: @freddiethedoggo445",
      "Happily Ever Afters"
    ]
  }
];

export function findPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getPostsByCategorySlug(catSlug?: string): BlogPost[] {
  if (!catSlug || catSlug === 'all') return BLOG_POSTS;
  const label = CATEGORY_SLUG_TO_LABEL[catSlug.toLowerCase()];
  if (!label) return BLOG_POSTS;
  return BLOG_POSTS.filter((p) => p.categories.includes(label));
}
