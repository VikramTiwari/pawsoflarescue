export interface InlineAnchor {
  /** Exact substring to match (case-insensitive); links either the full match or `linkText` if set. */
  match: string;
  /** Optional inner substring inside `match` to become the clickable link (e.g. "here" inside "Instagram here"). */
  linkText?: string;
  /** External https:// URL or internal /route path. */
  url: string;
}

const SYLVIA_IG = 'https://www.instagram.com/dogupinthisbitch/';
const SYLVIA_WEB = 'https://www.dogupinthisbitch.com/';
const LUSIANA_YT = 'https://www.youtube.com/c/LusiLin';
const PAWS_IG = 'https://www.instagram.com/pawsoflarescue/';
const FITDOG_WEB = 'https://fitdog.com/';
const MEGHAN_WEB = 'https://www.meghanrowland.com/';
const LADRAUGHT_WEB = 'https://ladraught.com/';
const MARC_MADISON_WEB = 'https://marcmadisonstudios.com/';
const RICHARD_PERAZA_WEB = 'https://perazarichard.wixsite.com/richtakespix';
const VMB_PDF = 'https://www.vmb.ca.gov/forms_pubs/cannabis_discussion.pdf';
const MAX_NEO_COLLAR =
  'https://www.maxandneo.com/collections/dog-collars/products/martingale-all-nylon-dog-collar';

export const POST_INLINE_LINKS: Record<string, InlineAnchor[]> = {
  indooractivities: [
    {
      match: 'The Kong Toy',
      url: 'https://www.amazon.com/dp/B0002AR0HO/?coliid=I1HD0AL1S7UE66&colid=UA69ECEANCR6&ref_=gv_vv_lig_pi_dp&th=1',
    },
    { match: 'set up three or more plastic cups', url: 'https://www.instagram.com/reel/B-hysIgJZek/?hl=en' },
    { match: 'treat', url: 'https://www.thewildest.com/dog-nutrition/dog-training-treats' },
    { match: 'simple ones', url: 'https://www.dogupinthisbitch.com/training-vids' },
  ],
  whyfosteradog: [
    {
      match: '3.1 million dogs',
      url: 'https://www.aspca.org/helping-people-pets/shelter-intake-and-surrender/pet-statistics',
    },
    { match: 'improve your mood', url: 'https://hr.unm.edu/docs/ehp/mood-boosting-power-of-dogs.pdf' },
    { match: 'application', url: '/foster-application' },
    { match: 'donating', url: '/donate' },
  ],
  '2023valentinesphotosfitdog': [
    { match: 'FitDog', url: FITDOG_WEB },
    { match: "Valentine's Day Dog Photoshoot", url: 'https://www.instagram.com/p/CoqgzVppuHK/' },
    { match: 'Meghan Rowland', url: MEGHAN_WEB },
    { match: 'Follow us', url: PAWS_IG },
  ],
  'post-tipsforsocializing': [
    {
      match: 'three days, three-week, three-month rule',
      url: 'https://www.rescuedogs101.com/bringing-new-dog-home-3-3-3-rule/',
    },
  ],
  'dogfriendlyactivites-losangeles': [
    {
      match: 'Rosie’s Dog Beach',
      url: 'https://www.longbeach.gov/park/park-and-facilities/directory/rosies-dog-beach/',
    },
    { match: 'Runyon Canyon', url: 'https://www.laparks.org/runyon/' },
    { match: 'Griffith Park', url: 'https://www.laparks.org/griffithpark/' },
    { match: 'Echo Park Lake', url: 'https://www.laparks.org/aquatic/lake/echo-park-lake' },
    { match: 'Recall Cue', url: 'https://www.fitdog.com/classes/reliable-recall/' },
    { match: 'Fi Collar', url: 'https://tryfi.com/' },
  ],
  '2022holidaydogphotos': [
    { match: 'L.A. Draught', url: LADRAUGHT_WEB },
    { match: 'Marc Madison', url: RICHARD_PERAZA_WEB },
    { match: 'Social Media', url: PAWS_IG },
  ],
  '2022themermaidoctoberfundraiser': [
    { match: 'The Mermaid', url: 'https://themermaidla.com/' },
    { match: 'Social Media', url: PAWS_IG },
  ],
  '2022howloweenphotosladraught': [
    { match: 'L.A. Draught', url: LADRAUGHT_WEB },
    { match: 'Marc Madison', url: MARC_MADISON_WEB },
    { match: 'Social Media', url: PAWS_IG },
  ],
  'gizmoanswered-dopedog': [
    { match: 'California Veterinary Medical Board', url: VMB_PDF },
    { match: 'Dope Dog!', url: 'https://dope.dog/' },
  ],
  '2022valentinesphotosfitdog': [
    { match: 'FitDog', url: FITDOG_WEB },
    { match: "Valentine's Day Dog Photoshoot", url: 'https://www.instagram.com/p/CZ-oPZ_pK68/' },
    { match: 'Meghan Rowland', url: MEGHAN_WEB },
    { match: 'Follow us', url: PAWS_IG },
  ],
  '2021holidayphotosladraught': [
    { match: 'L.A. Draught', url: LADRAUGHT_WEB },
    { match: 'Marc Madison', url: MARC_MADISON_WEB },
    { match: 'Richard Peraza', url: RICHARD_PERAZA_WEB },
    { match: 'Social Media', url: PAWS_IG },
  ],
  'tnt-foxtails': [
    { match: 'Luisiana', url: LUSIANA_YT },
    { match: 'Sylvia Wes', url: SYLVIA_WEB },
    {
      match: 'slicker brush',
      url: 'https://www.amazon.com/Hertzko-Self-Cleaning-Slicker-Brush/dp/B00ZGPI3OY',
    },
    { match: 'Instagram here', linkText: 'here', url: SYLVIA_IG },
    { match: 'YouTube channel here', linkText: 'here', url: LUSIANA_YT },
  ],
  'tnt-vehiclesafety': [
    { match: 'Luisiana', url: LUSIANA_YT },
    { match: 'Sylvia Wes', url: SYLVIA_WEB },
    { match: 'Center for Pet Safety', url: 'https://www.centerforpetsafety.org/' },
    {
      match: 'Gen7Pets Commuter Pet Carrier',
      url: 'https://www.petmate.com/gen7pets-commuter-pet-carrier-car-seat-burgundy/product/G2519BU',
    },
    {
      match: 'Sleepy Pod Harness',
      url: 'https://www.centerforpetsafety.org/cps-certified/sleepypod-clickit-sport/',
    },
    { match: 'Instagram here', linkText: 'here', url: SYLVIA_IG },
    { match: 'YouTube channel here', linkText: 'here', url: LUSIANA_YT },
  ],
  'gizmoanswered-airvet': [{ match: 'Airvet', url: 'https://airvet.com/' }],
  'tnt-puppymassage': [
    { match: 'Luisiana', url: LUSIANA_YT },
    { match: 'Sylvia Wes', url: SYLVIA_WEB },
    {
      match: 'Nylabone',
      url: 'https://www.nylabone.com/products/product-type/edible-chew-treats/healthy-edibles-all-natural-long-lasting-roast-beef-chew-treats',
    },
    { match: 'Instagram here', linkText: 'here', url: SYLVIA_IG },
    { match: 'YouTube channel here', linkText: 'here', url: LUSIANA_YT },
  ],
  'gizmoanswered-petphoria': [
    { match: 'Petphoria', url: 'https://shoppetphoria.com/collections/pawducts' },
  ],
  'johnlennon-success-story': [
    { match: 'Sylvia', url: SYLVIA_WEB },
    { match: 'Jessica', url: 'https://www.proudpawsdogtraining.com/' },
  ],
  'gizmoanswered-vetcbd': [
    { match: 'California Veterinary Medical Board', url: VMB_PDF },
    { match: 'location finder HERE', linkText: 'HERE', url: 'https://vetcbd.com/locations' },
    { match: 'VETCBD', url: 'https://vetcbd.com/' },
  ],
  'askgizmo-esp-max-neo': [
    { match: 'Max & Neo Dog Gear', url: 'https://www.maxandneo.com/' },
    { match: 'Martingale Nylon Dog Collar', url: MAX_NEO_COLLAR },
  ],
  'gizmoanswered-max-neo': [
    { match: 'Max & Neo Dog Gear', url: 'https://www.maxandneo.com/' },
    { match: 'Martingale Nylon Dog Collar', url: MAX_NEO_COLLAR },
  ],
  'tnt-place': [{ match: 'Instagram here', linkText: 'here', url: SYLVIA_IG }],
  'gizmoanswered-vaccines': [
    { match: 'Beverly Oaks Animal Hospital', url: 'https://www.beverlyoaksvet.com/' },
  ],
  vacunas: [{ match: 'Beverly Oaks', url: 'https://www.beverlyoaksvet.com/' }],
  'gizmoanswered-1': [
    {
      match: 'Click HERE',
      linkText: 'HERE',
      url: 'https://gethuan.com/pet-trackers-which-should-you-choose/',
    },
  ],
};
