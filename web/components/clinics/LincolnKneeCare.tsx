import React from "react";
import Link from "next/link";

const headingClass = "font-serif text-2xl font-bold text-deep-navy mb-3";
const textClass = "text-base text-text-secondary leading-relaxed";
const linkClass = "font-bold text-clinical-teal hover:underline";

/** Sections written for people searching for knee care in Lincoln. */
export function LincolnKneeCare() {
  return (
    <>
      <section>
        <h2 className={headingClass}>Knee pain treatment in Lincoln</h2>
        <div className={`${textClass} space-y-4`}>
          <p>
            It is worth having your knee checked if pain has lasted more than a few weeks, keeps
            coming back, wakes you at night or stops you doing the things you enjoy. The same goes
            for a knee that <Link href="/symptoms/swollen-knee" className={linkClass}>swells</Link>,{" "}
            <Link href="/symptoms/locked-knee" className={linkClass}>locks</Link> or{" "}
            <Link href="/symptoms/knee-giving-way" className={linkClass}>gives way</Link>.
          </p>
          <p>
            At your appointment, Mr Pacheco will ask about your symptoms, examine your knee and look
            at any scans you already have. If you need an X-ray or MRI scan, he will explain why and
            how to arrange it.
          </p>
          <p>
            Treatment often starts without surgery. Depending on the cause, this may mean{" "}
            <Link href="/treatments/physiotherapy" className={linkClass}>physiotherapy and exercise</Link>,{" "}
            <Link href="/treatments/weight-management" className={linkClass}>help with weight</Link>,{" "}
            <Link href="/treatments/pain-management" className={linkClass}>pain relief</Link> or a{" "}
            <Link href="/injections" className={linkClass}>knee injection</Link>.
          </p>
        </div>
      </section>

      <section>
        <h2 className={headingClass}>Knee surgery and knee replacement in Lincoln</h2>
        <div className={`${textClass} space-y-4`}>
          <p>
            If you need an operation, you can have it at Lincoln Private Hospital. For arthritis, that
            may be a{" "}
            <Link href="/treatments/partial-knee-replacement" className={linkClass}>partial</Link> or{" "}
            <Link href="/treatments/total-knee-replacement" className={linkClass}>total knee replacement</Link>.
            For a sports injury, it may be{" "}
            <Link href="/treatments/acl-reconstruction" className={linkClass}>ACL reconstruction</Link> or{" "}
            <Link href="/treatments/meniscal-surgery" className={linkClass}>meniscal surgery</Link>.
          </p>
          <p>
            Before you decide, Mr Pacheco will talk through whether an operation is likely to help,
            what the alternatives are, the risks and what recovery involves. All the operations he
            offers are listed below.
          </p>
        </div>
      </section>
    </>
  );
}
