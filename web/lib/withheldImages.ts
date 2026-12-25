/**
 * Pages whose current picture has wrong or garbled labels (found in the
 * December 2026 page check). The picture section is left out until a corrected
 * picture is ready; delete the slug here once it is.
 */
export const WITHHELD_OVERVIEW_IMAGES = new Set([
  "treatments/partial-knee-replacement",
  "treatments/meniscal-surgery",
  "treatments/patellar-stabilisation",
  "treatments/cartilage-procedures",
  "treatments/pain-management",
  "treatments/preparing-for-surgery",
  "treatments/recovery-faqs",
  "conditions/patellofemoral-pain",
]);

/** Condition pages whose comparison picture is withheld; the comparison table still shows. */
export const WITHHELD_COMPARISON_IMAGES = new Set(["patellofemoral-pain"]);

/**
 * Treatment pages where the conservative/interventional comparison fits the
 * topic and has accurate pictures.
 */
export const TREATMENT_COMPARISON_SLUGS = new Set([
  "physiotherapy",
  "knee-arthroscopy",
  "cartilage-procedures",
  "osteotomy",
  "revision-knee-replacement",
]);
