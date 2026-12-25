import { CONSULTANT_TITLE } from "@/data/consultant";
export interface ClinicLocation {
  id: string;
  name: string;
  /** Town/city, used in headings, search snippets and structured data. */
  town: string;
  /** County / region for structured data (addressRegion). */
  region: string;
  street: string;
  postcode: string;
  address: string;
  phone: string;
  email: string;
  services: string;
  parking: string;
  accessibility: string;
  facilities: string;
  availability: string;
  mapLink: string;
  bookingLink?: string;
  
  // Extended fields for ClinicInfoMapBlock (Pass 1)
  mapEmbedCode?: string;
  disabledAccess?: string;
  accessibleEntrance?: string;
  liftInformation?: string;
  receptionContact?: string;
  consultationNotes?: string;
  image?: string;

  /** When Mr Pacheco sees patients here, e.g. "Saturday mornings, from 23 January 2027". */
  clinicDays?: string;
  /** Short note shown with the town name until a new clinic opens, e.g. "from 23 January". Remove it afterwards. */
  opensLabel?: string;
  /** Opening paragraph for this clinic's own page. */
  pageIntro?: string;
  /** Set where patients book by ringing the hospital rather than through the website. */
  bookByPhone?: boolean;
  /** Set only once the hospital has approved Arthrosamid injections there. */
  offersArthrosamid?: boolean;
}

/** The area the clinic covers, for use mid-sentence. The clinic's name stays "Lincolnshire Knee Clinic". */
export const COVERAGE_AREA = "Lincolnshire and South Yorkshire";

export const clinicLocations: ClinicLocation[] = [
  {
    id: "st-hughs-hospital",
    name: "St Hugh's Hospital",
    town: "Grimsby",
    region: "Lincolnshire",
    street: "Peaks Lane",
    postcode: "DN32 9RP",
    address: "Peaks Lane, Grimsby, Lincolnshire, DN32 9RP",
    phone: "01472 251100",
    email: "info@lincsknee.com",
    services: "Consultations, Joint Injections, Surgical Procedures, Diagnostic Referrals",
    parking: "Patient parking available on-site.",
    accessibility: "Step-free access and disabled facilities.",
    facilities: "Private consulting rooms, modern theatre suites, and diagnostic imaging (X-ray, MRI, Ultrasound).",
    availability: "Please contact clinic for scheduling.",
    mapLink: "https://www.google.com/maps/search/?api=1&query=St+Hughs+Hospital+Peaks+Lane+Grimsby",
    bookingLink: "/book-appointment",
    mapEmbedCode: `<iframe width="100%" height="100%" style="border:0;" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=St%20Hugh%27s%20Hospital%20Peaks%20Lane%20Grimsby%20DN32%209RP&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=&amp;output=embed" title="St Hugh's Hospital Google Map Embed"></iframe>`,
    disabledAccess: "Full wheelchair access and ground-floor clinics.",
    accessibleEntrance: "Automatic main entrance doors with ramped access.",
    liftInformation: "Patient lift available to all clinical floors.",
    receptionContact: "01472 251100",
    consultationNotes: "Please check in at main reception on arrival. Bring any relevant MRI/X-ray discs.",
    offersArthrosamid: true
  },
  {
    id: "inspire-health-scunthorpe",
    name: "Inspire Health",
    town: "Scunthorpe",
    region: "North Lincolnshire",
    street: "74 Oswald Road",
    postcode: "DN15 7PG",
    address: "74 Oswald Road, Scunthorpe, North Lincolnshire, DN15 7PG",
    phone: "01724 413333",
    email: "info@lincsknee.com",
    services: "Consultations, Joint Injections, Diagnostic Referrals",
    parking: "On-site patient parking available.",
    accessibility: "Ground floor clinics with accessible access.",
    facilities: "Private consulting suites and clinical assessment rooms.",
    availability: "Please contact clinic for scheduling.",
    mapLink: "https://www.google.com/maps/search/?api=1&query=Inspire+Health+74+Oswald+Road+Scunthorpe",
    bookingLink: "/book-appointment",
    mapEmbedCode: `<iframe width="100%" height="100%" style="border:0;" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Inspire%20Health%2074%20Oswald%20Road%20Scunthorpe%20DN15%207PG&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=&amp;output=embed" title="Inspire Health Google Map Embed"></iframe>`,
    disabledAccess: "Ground floor access throughout.",
    accessibleEntrance: "Level threshold entry doors.",
    receptionContact: "01724 413333",
    consultationNotes: "Check in at the ground floor reception lobby. Accessible toilet facilities on-site.",
    offersArthrosamid: true
  },
  {
    id: "parkhill-hospital",
    name: "Park Hill Hospital",
    town: "Doncaster",
    region: "South Yorkshire",
    street: "Thorne Road",
    postcode: "DN2 5TH",
    address: "Thorne Road, Doncaster, South Yorkshire, DN2 5TH",
    phone: "01302 430235",
    email: "info@lincsknee.com",
    services: "Consultations, Joint Injections, Surgical Procedures, Diagnostic Referrals",
    parking: "On-site patient parking available.",
    accessibility: "Step-free access and disabled facilities.",
    facilities: "Private consulting suites, modern theatres, and diagnostic imaging referrals.",
    availability: "Please contact clinic for scheduling.",
    mapLink: "https://www.google.com/maps/search/?api=1&query=Park+Hill+Hospital+Thorne+Road+Doncaster",
    bookingLink: "/book-appointment",
    mapEmbedCode: `<iframe width="100%" height="100%" style="border:0;" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Park%20Hill%20Hospital%20Thorne%20Road%20Doncaster%20DN2%205TH&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=&amp;output=embed" title="Park Hill Hospital Google Map Embed"></iframe>`,
    disabledAccess: "Step-free patient routes and clinical rooms.",
    accessibleEntrance: "Flat accessible entry with automated doors.",
    liftInformation: "No lift required - all consulting rooms are ground level.",
    receptionContact: "01302 430235",
    consultationNotes: "Follow signs for Outpatients Reception. Free parking is registered at reception.",
    pageIntro: `Mr Ricardo J Pacheco, ${CONSULTANT_TITLE}, consults privately at Park Hill Hospital on Thorne Road in Doncaster, South Yorkshire. The hospital is run by Ramsay Health Care UK and is independent of Lincolnshire Knee Clinic. Services here: Consultations, Joint Injections, Surgical Procedures, Diagnostic Referrals.`
  },
  {
    id: "lincoln-private-hospital",
    name: "Lincoln Private Hospital",
    town: "Lincoln",
    region: "Lincolnshire",
    street: "Nettleham Road",
    postcode: "LN2 1QU",
    address: "Nettleham Road, Lincoln, Lincolnshire, LN2 1QU",
    phone: "01522 578000",
    email: "info@lincsknee.com",
    services: "Consultations, Joint Injections, Surgical Procedures, Diagnostic Referrals",
    parking: "On-site patient parking available.",
    accessibility: "Step-free access and disabled facilities.",
    facilities: "Private consulting rooms and diagnostic imaging referrals.",
    availability: "Saturday mornings, from 23 January 2027. Please call the hospital to book.",
    mapLink: "https://www.google.com/maps/search/?api=1&query=Lincoln+Private+Hospital+Nettleham+Road+Lincoln",
    bookingLink: "/book-appointment",
    mapEmbedCode: `<iframe width="100%" height="100%" style="border:0;" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Lincoln%20Private%20Hospital%20Nettleham%20Road%20Lincoln%20LN2%201QU&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=&amp;output=embed" title="Lincoln Private Hospital Google Map Embed"></iframe>`,
    disabledAccess: "Accessible parking bays and step-free routes.",
    accessibleEntrance: "Low-slope ramped access to main doors.",
    receptionContact: "01522 578000",
    clinicDays: "Saturday mornings, from 23 January 2027",
    opensLabel: "from 23 January",
    pageIntro:
      "From 23 January 2027, Mr Ricardo J Pacheco sees private patients with knee problems at Lincoln Private Hospital on Nettleham Road. Clinics are on Saturday mornings, which can suit people who find it hard to take time off during the week.",
    bookByPhone: true
  }
];

/** "St Hugh's Hospital, Grimsby" — name plus town, for headings and links. */
export function clinicTitle(clinic: ClinicLocation): string {
  return `${clinic.name}, ${clinic.town}`;
}

export function getClinicById(id: string): ClinicLocation | undefined {
  return clinicLocations.find((c) => c.id === id);
}

/** "Grimsby, Scunthorpe, Doncaster and Lincoln" */
export function clinicTownList(): string {
  const towns = clinicLocations.map((c) => c.town);
  return towns.length > 1
    ? `${towns.slice(0, -1).join(", ")} and ${towns[towns.length - 1]}`
    : towns[0] ?? "";
}

/**
 * Shared schema.org node for one location (used on /clinics and /clinics/[id]).
 * Named after Mr Pacheco, not the clinic: these are independent hospitals where
 * he consults, not branches of Lincolnshire Knee Clinic.
 */
export function clinicSchema(clinic: ClinicLocation, siteUrl: string) {
  return {
    "@type": "MedicalClinic",
    "@id": `${siteUrl}/clinics/${clinic.id}#clinic`,
    name: `Mr Ricardo J Pacheco at ${clinicTitle(clinic)}`,
    url: `${siteUrl}/clinics/${clinic.id}`,
    telephone: clinic.phone,
    email: clinic.email,
    medicalSpecialty: "Orthopedic",
    address: {
      "@type": "PostalAddress",
      streetAddress: clinic.street,
      addressLocality: clinic.town,
      addressRegion: clinic.region,
      postalCode: clinic.postcode,
      addressCountry: "GB",
    },
    hasMap: clinic.mapLink,
    parentOrganization: { "@id": `${siteUrl}/#organization` },
    availableService: clinic.services.split(",").map((name) => ({
      "@type": "MedicalProcedure",
      name: name.trim(),
    })),
  };
}
