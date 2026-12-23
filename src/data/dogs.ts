export interface AdoptableDog {
  slug: string;
  name: string;
  shortSubtitle: string;
  age: string;
  weight: string;
  breed: string;
  locationNote?: string;
  attributes: string[];
  summaryParagraphs: string[];
  fullBioParagraphs: string[];
  thumbnail: string;
  gallery: string[];
  totalOriginalPhotos: number;
  applyUrl: string;
}

export const ADOPTABLE_DOGS: AdoptableDog[] = [
  {
    slug: 'mick-jagger',
    name: 'MICK JAGGER',
    shortSubtitle:
      'Sweet mellow Mick is ready for his forever home! He prefers someone who has a laid back life!',
    age: '6 y/o',
    weight: '38 lbs',
    breed: 'Terrier/Schnauzer Mix',
    locationNote:
      'Please note, Mick Jagger resides in Austin, TX now. If you are in Austin, too, fill out an application by clicking on the Apply Here button.',
    attributes: [
      'Vaccinated',
      'Neutered',
      'Microchipped',
      'House trained',
      'Good w/ other dogs',
      'Good on a leash',
    ],
    summaryParagraphs: [
      'Meet Mick Jagger! This mellow guy is a total homebody who enjoys a good stroll in a quiet neighborhood and to relax in a calm home.',
      'Mick is ready for a home to love him forever!',
      'Please note, Mick Jagger resides in Austin, TX now. If you are in Austin, too, fill out an application by clicking on the Apply Here button.',
    ],
    fullBioParagraphs: [
      "If you're looking for the world's most NOT NEEDY dog, you've found your guy!",
      'When we met Mick Jagger at the shelter, he was sitting as far away from us on the other side of the meeting area trembling. He slowly made his way up closer to get treats from the floor and sniff around us!',
      "We brought him to our trusted trainer's home where Mick developed so much more confidence, to walks up to strangers instead of running the other way. He walks well on leash, is fully crate trained and house trained. He's always been calm and friendly with other dogs - sniffs and moves along!",
      "Mick just wants to chill ALL day and wait for you to get home from your errands, rather than join you. You'll basically live in harmony with him and go about your day! Mick is his happiest in a calm home because noisy environments startle him.",
      "If you have a few friends over, he'll likely sniff around, then walk away to hang in the corner being the anti-social guy - but he likes it that way and you love him for that. Sure, he's shy around strangers, but will still be curious and walk up to a new human briefly. He's fine with their soft pets - if he gets a premium STINKY cheese in return! He's so gentle taking his treats!",
      'Are you that special someone ready to love Mick Jagger forever?',
      'Jagger resides in Austin, TX now. If you are in Austin, too, fill out an application by clicking on the button below.',
    ],
    thumbnail: '/images/mick-1.webp',
    gallery: [
      '/images/mick-1.webp',
      '/images/mick-3.webp',
      '/images/mick-2.webp',
      '/images/mick-4.webp',
      '/images/mick-5.webp',
      '/images/mick-6.webp',
      '/images/mick-7.webp',
      '/images/mick-8.webp',
      '/images/mick-9.webp',
    ],
    totalOriginalPhotos: 9,
    applyUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSdwn4Ca6SfP8p8vWSw9JxvVtjVL2Z2kGsxV_fDq5_wGmNkJtw/viewform',
  },
  {
    slug: 'lily-&-scarlett',
    name: 'LILY & SCARLETT',
    shortSubtitle:
      'Lily and Scarlett are looking for a home that enjoys cuddling and is willing to take them both in.',
    age: '9 y/o',
    weight: '~10 lbs',
    breed: 'Miniature Pinchers',
    attributes: [
      'House-trained',
      'Crate-trained',
      'Spayed',
      'Microchipped',
      'Good with other dogs',
      'Good with kids',
    ],
    summaryParagraphs: [
      'Greetings from Lily and Scarlett, 9 year old Miniature Pinchers. These pups have been with their current owner since they were babies but due to health issues, the owner is no longer able to care for them. These pups would do best with a family that enjoys cuddling and is willing to take them both in.',
    ],
    fullBioParagraphs: [
      'Meet Lily and Scarlett, a delightful 9-year-old Miniature Pinscher duo. These loving ladies have been cherished by their owner since they were puppies. However, due to health challenges, their owner is now seeking a new home where they can continue to thrive together.',
      "Lily and Scarlett are small, gentle dogs (around 10 lbs each) who adore snuggling under blankets in their crate. They're unbothered by storms or fireworks and are well-mannered, with no chewing habits. While they prefer a calm, low-key lifestyle over high-energy play, they do enjoy regular potty breaks, making them a great fit for a home where someone is available to take them out every few hours.",
      "If you're looking for cuddly companions and are ready to welcome both Lily and Scarlett into your life, they could be the perfect addition to your family. Interested in adopting? Apply today at www.pawsoflarescue.org/adopt!",
    ],
    thumbnail: '/images/lily-1.webp',
    gallery: [
      '/images/lily-1.webp',
      '/images/lily-2.webp',
      '/images/lily-3.webp',
      '/images/lily-4.webp',
      '/images/lily-5.webp',
    ],
    totalOriginalPhotos: 5,
    applyUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSdwn4Ca6SfP8p8vWSw9JxvVtjVL2Z2kGsxV_fDq5_wGmNkJtw/viewform',
  },
];

export function findDogBySlug(rawSlug: string): AdoptableDog | undefined {
  const decoded = decodeURIComponent(rawSlug).toLowerCase();
  return ADOPTABLE_DOGS.find((d) => d.slug.toLowerCase() === decoded);
}
