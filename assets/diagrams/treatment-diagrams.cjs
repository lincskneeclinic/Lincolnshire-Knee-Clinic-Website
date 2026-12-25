/**
 * Draws the front-view knee diagrams used on the treatment pages, all in one
 * style, plus label-free crops for the treatments list page.
 *
 *   node assets/diagrams/treatment-diagrams.cjs [output folder]
 *
 * Needs Playwright with Chromium. All views show a right knee from the front,
 * so the outer side is on the left.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const web = path.join(__dirname, "../../web");
const out = path.resolve(process.argv[2] || path.join(web, "public/images/treatments"));
const font = fs.readFileSync(path.join(web, "node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2")).toString("base64");

const NAVY = "#052F4A", TEAL = "#007080", GREY = "#64748B", CORAL = "#C2410C";
const BONE = 'fill="#EFE3CB" stroke="#B59D6E" stroke-width="4.5" stroke-linejoin="round"';
const CART = 'fill="#A8D5E8" stroke="#5A9BB5" stroke-width="3"';
const MENISCUS = 'fill="#7FB4CA" stroke="#5A9BB5" stroke-width="3"';
const METAL = 'fill="#9AA5B1" stroke="#56616E" stroke-width="4" stroke-linejoin="round"';
const PLASTIC = `fill="#DDF3FD" stroke="${TEAL}" stroke-width="4.5" stroke-linejoin="round"`;

const thick = (d, width, fill, edge) =>
  `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${width + 6}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const femur = `<path ${BONE} d="M750,15 C748,190 730,260 640,335 C612,358 600,395 598,430 C594,515 620,562 707,562 C785,562 795,520 806,490 C816,455 850,455 860,490 C871,520 880,562 957,562 C1046,562 1072,515 1068,430 C1066,395 1054,358 1026,335 C935,260 918,190 915,15 Z"/>`;
const tibia = (top = 627) => `<path ${BONE} d="M612,${top} H1054 C1072,${top + 2} 1076,660 1068,685 C1060,708 1045,718 1030,735 C960,810 937,920 932,1095 H751 C748,920 720,800 640,722 C600,690 590,664 594,645 Q597,${top} 612,${top} Z"/>`;
const fibula = `<path ${BONE} d="M597,1095 C597,980 557,860 557,760 C557,716 575,701 597,701 C622,703 635,725 635,750 C635,850 645,960 650,1095 Z"/>`;
const outerCartilage = thick("M607,450 C604,532 640,570 707,570 C775,570 792,538 805,494", 20, "#A8D5E8", "#5A9BB5");
const innerCartilage = thick("M1059,450 C1062,532 1026,570 957,570 C891,570 874,538 861,494", 20, "#A8D5E8", "#5A9BB5");
const tibialCartilage = (x, w) => `<rect x="${x}" y="614" width="${w}" height="13" fill="#A8D5E8"/>`;
const outerMeniscus = `<path ${MENISCUS} d="M597,576 L617,573 C640,600 680,610 724,615 H603 Q597,612 597,600 Z"/>`;
const innerMeniscus = `<path ${MENISCUS} d="M1068,576 L1048,573 C1025,600 985,610 941,615 H1062 Q1068,612 1068,600 Z"/>`;
const ligament = (d, w = 20) => `<path d="${d}" fill="none" stroke="#D9DEE3" stroke-width="${w}" stroke-linecap="round"/>`;
const lcl = ligament("M601,417 C572,560 578,650 590,714");
const mcl = ligament("M1065,417 C1094,560 1080,690 1043,765", 22);
const pcl = `<path d="M850,520 L826,620" stroke="#ACB6C0" stroke-width="24" stroke-linecap="round"/>`;
const acl = `<path d="M812,520 L852,618" stroke="#D9DEE3" stroke-width="24" stroke-linecap="round"/>`;
const tendon = (y1, y2, a, b) => `<path d="M${832.5 - a},${y1} H${832.5 + a} L${832.5 + b},${y2} H${832.5 - b} Z" fill="#D9DEE3" stroke="#A3ADB8" stroke-width="4"/>` +
  [-21, 0, 21].map((o) => `<path d="M${832.5 + o},${y1 + 12} V${y2 - 8}" stroke="#A3ADB8" stroke-width="3"/>`).join("");
const patella = `<path d="M832,262 C880,262 911,295 911,345 C911,400 860,462 832,462 C804,462 754,400 754,345 C754,295 784,262 832,262 Z" fill="#F7ECD9" stroke="#B59D6E" stroke-width="5"/>`;
const trochlea = `<path ${CART} d="M755,322 C715,335 703,375 703,410 C710,445 760,462 832,464 C905,462 955,445 961,410 C961,375 948,335 910,322 Z"/>`;

const joint = tibialCartilage(607, 451) + outerMeniscus + innerMeniscus;
const kneeBones = fibula + tibia() + femur;

// Metal femoral component seen from the front: a flange, two rounded runners and a notch.
const femoralCap = `<path ${METAL} d="M742,338 C790,372 874,372 922,338 C975,352 1040,392 1070,440 C1078,540 1038,588 957,588 C880,588 862,552 852,512 C846,488 818,488 812,512 C802,552 786,588 707,588 C626,588 588,540 594,440 C625,392 690,352 742,338 Z"/>` +
  `<path d="M790,372 C800,420 806,455 816,480 M874,372 C864,420 858,455 848,480" fill="none" stroke="#56616E" stroke-width="3" opacity=".55"/>`;
const spacer = `<path ${PLASTIC} d="M604,592 C650,612 770,612 820,597 H845 C895,612 1015,612 1061,592 V641 H604 Z"/>`;
const trayPlate = `<rect ${METAL} x="600" y="641" width="466" height="24" rx="4"/>`;

const dot = (x, y, colour = NAVY) => `<circle cx="${x}" cy="${y}" r="9" fill="${colour}"/>`;
/** Label with a leader line: side, first text baseline, lines, target point. */
const label = (side, y, lines, tx, ty, colour = NAVY) => {
  const right = side === "R";
  const middle = y - 18 + ((lines.length - 1) * 60) / 2;
  return `<path d="M${right ? 1238 : 410},${middle} L${tx},${ty}" stroke="${NAVY}" stroke-width="3.5"/>${dot(tx, ty)}` +
    lines.map((t, i) => `<text x="${right ? 1260 : 389}" y="${y + i * 60}" text-anchor="${right ? "start" : "end"}" fill="${colour}">${t}</text>`).join("");
};
const sides = `<g font-size="44" fill="${GREY}"><text x="435" y="1172">Outer side</text><text x="1009" y="1172">Inner side</text></g>`;
const arrow = (x, y1, y2) => `<path d="M${x},${y1} V${y2 - 20}" stroke="${TEAL}" stroke-width="16"/><path d="M${x - 26},${y2 - 26} H${x + 26} L${x},${y2 + 12} Z" fill="${TEAL}"/>`;

const diagrams = {
  "total-knee-replacement": {
    art: fibula + tibia(655) + femur + femoralCap +
      `<path ${METAL} d="M800,665 H866 L858,815 Q833,835 808,815 Z"/><path ${METAL} d="M740,665 H800 L804,735 Z M926,665 H866 L862,735 Z"/>` + spacer + trayPlate + lcl + mcl,
    labels: label("R", 122, ["Thigh bone", "(femur)"], 870, 135) +
      label("R", 345, ["Metal cap on the", "thigh bone"], 1015, 505) +
      label("R", 632, ["Plastic spacer"], 1030, 620) +
      label("R", 779, ["Metal plate on the", "shin bone"], 1025, 654) +
      label("R", 1007, ["Shin bone (tibia)"], 862, 990) +
      label("L", 472, ["Side ligaments", "are kept"], 583, 560) +
      label("L", 977, ["Fibula"], 622, 960) + sides,
  },
  "revision-knee-replacement": {
    art: fibula + tibia(655) + femur +
      `<path ${METAL} d="M808,385 V108 Q833,82 858,108 V385 Z"/>` + femoralCap +
      `<path ${METAL} d="M806,665 H860 V985 Q833,1012 806,985 Z"/><rect ${METAL} x="905" y="665" width="150" height="38" rx="3"/>` + spacer + trayPlate + lcl + mcl,
    labels: label("R", 122, ["Longer stem in the", "thigh bone"], 833, 170) +
      label("R", 345, ["New metal cap"], 1015, 480) +
      label("R", 560, ["New plastic spacer"], 1030, 620) +
      label("R", 722, ["Metal blocks can fill", "in for lost bone"], 1015, 685) +
      label("R", 947, ["Longer stem in the", "shin bone"], 833, 935) +
      label("L", 632, ["New metal", "plate"], 640, 654) +
      label("L", 977, ["Fibula"], 622, 960) + sides,
  },
  "acl-reconstruction": {
    art: kneeBones + outerCartilage + innerCartilage + joint + pcl +
      // bone tunnels, then the graft running through them
      `<path d="M642,322 L820,508 M852,622 L962,815" stroke="#C9B58A" stroke-width="46"/><path d="M642,322 L820,508 M852,622 L962,815" stroke="#FBF6EA" stroke-width="38"/>` +
      `<path d="M650,330 L818,506 L854,626 L955,803" fill="none" stroke="${TEAL}" stroke-width="22" stroke-linejoin="round"/>` +
      `<path d="M612,352 L672,294" stroke="#56616E" stroke-width="22" stroke-linecap="round"/><path d="M612,352 L672,294" stroke="#9AA5B1" stroke-width="14" stroke-linecap="round"/>` +
      `<g transform="translate(908,748) rotate(-29.7)"><rect ${METAL} x="4" y="-46" width="20" height="98" rx="8"/>${[-32, -14, 4, 22, 38].map((y) => `<path d="M2,${y + 5} L26,${y - 5}" stroke="#56616E" stroke-width="4"/>`).join("")}</g>` + lcl + mcl,
    labels: label("R", 122, ["Thigh bone", "(femur)"], 870, 135) +
      label("R", 380, ["New ligament (graft)", "replaces the ACL"], 834, 560, TEAL) +
      label("R", 632, ["Tunnel in the", "shin bone"], 884, 678) +
      label("R", 812, ["Screw holds", "the graft"], 934, 762) +
      label("R", 1007, ["Shin bone (tibia)"], 862, 990) +
      label("L", 252, ["Button holds", "the graft"], 634, 330) +
      label("L", 472, ["Tunnel in the", "thigh bone"], 735, 420) +
      label("L", 977, ["Fibula"], 622, 960) + sides,
  },
  "knee-arthroscopy": {
    art: kneeBones + trochlea + outerCartilage + innerCartilage + joint + pcl + acl + lcl + mcl +
      `<path d="M957,609 L974,618 M966,606 L986,612" stroke="${CORAL}" stroke-width="6" stroke-linecap="round"/><path d="M775,597 L938,556 L948,618 Z" fill="#FFE9A8" opacity=".8"/>` +
      tendon(0, 300, 48, 45) + tendon(420, 772, 37, 29) + patella +
      // camera from the outer cut, with its light; instrument from the inner cut
      `<path d="M500,735 L776,597" stroke="#56616E" stroke-width="24"/><path d="M500,735 L776,597" stroke="#9AA5B1" stroke-width="16"/>` +
      `<path d="M432,770 L528,721" stroke="${NAVY}" stroke-width="54" stroke-linecap="round"/>` +
      `<path d="M1205,735 L966,601" stroke="#56616E" stroke-width="20"/><path d="M1205,735 L966,601" stroke="#9AA5B1" stroke-width="12"/>` +
      `<path d="M1172,714 L1262,770" stroke="${TEAL}" stroke-width="44" stroke-linecap="round"/>` +
      `<ellipse cx="752" cy="610" rx="12" ry="28" transform="rotate(-10 752 610)" fill="none" stroke="${CORAL}" stroke-width="7"/><ellipse cx="990" cy="614" rx="12" ry="28" transform="rotate(12 990 614)" fill="none" stroke="${CORAL}" stroke-width="7"/>`,
    labels: label("R", 122, ["Thigh bone", "(femur)"], 895, 135) +
      label("R", 345, ["Kneecap (patella)"], 885, 345) +
      label("R", 495, ["Torn meniscus"], 1036, 592) +
      label("R", 910, ["Fine instrument"], 1215, 742) +
      label("R", 1037, ["Shin bone (tibia)"], 862, 1010) +
      label("L", 432, ["Small cuts", "(portals)"], 747, 584) +
      label("L", 910, ["Small camera", "(arthroscope)"], 470, 752) + sides,
  },
  osteotomy: {
    art: fibula + tibia() + femur + outerCartilage + tibialCartilage(607, 215) + outerMeniscus +
      `<path d="M1059,450 C1062,532 1026,566 957,566 C891,566 874,538 861,494" fill="none" stroke="${CORAL}" stroke-width="8" stroke-linecap="round" opacity=".8"/><path d="M875,624 H1055" stroke="${CORAL}" stroke-width="8" opacity=".8"/>` + pcl + acl +
      `<path d="M712,756 L1010,757 L974,829 Z" fill="#FFFFFF" stroke="${TEAL}" stroke-width="5" stroke-linejoin="round"/>` +
      [[1066, 672, 760, 672], [1052, 706, 745, 706], [965, 880, 775, 880], [948, 930, 772, 930], [938, 980, 768, 980]].map(([a, b, c, d]) => `<path d="M${a},${b} L${c},${d}" stroke="#56616E" stroke-width="14" stroke-linecap="round"/><path d="M${a},${b} L${c},${d}" stroke="#9AA5B1" stroke-width="7" stroke-linecap="round"/>`).join("") +
      thick("M1074,664 C1062,712 1030,738 1010,775 C978,835 958,900 946,995", 24, "#9AA5B1", "#56616E") +
      arrow(700, 90, 215),
    labels: label("R", 122, ["Thigh bone", "(femur)"], 870, 135) +
      label("R", 442, ["Worn inner side"], 1030, 540, CORAL) +
      label("R", 632, ["Wedge opened in", "the shin bone"], 975, 790, TEAL) +
      label("R", 830, ["Metal plate", "and screws"], 962, 905) +
      label("R", 1067, ["Shin bone (tibia)"], 862, 1050) +
      `<g fill="${TEAL}"><text x="600" y="110" text-anchor="end">Load moves to</text><text x="600" y="170" text-anchor="end">the healthier</text><text x="600" y="230" text-anchor="end">outer side</text></g>` +
      label("L", 492, ["Healthier", "outer side"], 612, 520) +
      label("L", 977, ["Fibula"], 622, 960) + sides,
  },
  // Already on the site with labels; drawn here only for the list page picture.
  "partial-knee-replacement": {
    cardOnly: true,
    art: kneeBones + outerCartilage + tibialCartilage(607, 200) + outerMeniscus + pcl + acl +
      thick("M1057,450 C1060,532 1026,571 957,571 C891,571 874,538 860,492", 26, "#9AA5B1", "#56616E") +
      `<path ${METAL} d="M859,638 H1065 V660 H982 L974,720 H952 L944,660 H859 Z"/><path ${PLASTIC} d="M862,593 C900,612 1025,612 1065,593 V638 H862 Z"/>` + lcl + mcl,
  },
  "patellar-stabilisation": {
    cardOnly: true,
    art: kneeBones + trochlea + outerCartilage + innerCartilage + joint + lcl + mcl + tendon(0, 300, 48, 45) + tendon(420, 772, 37, 29) + patella +
      `<path d="M893,322 L1042,400 L893,372" fill="none" stroke="${TEAL}" stroke-width="20" stroke-linejoin="round"/>` + dot(893, 322) + dot(893, 372) + `<circle cx="1042" cy="400" r="16" fill="${NAVY}"/>`,
  },
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1800, height: 1200 } });
  const render = async (file, viewBox, width, height, body, background) => {
    await page.setViewportSize({ width, height });
    await page.setContent(`<style>@font-face{font-family:Inter;font-weight:600;src:url(data:font/woff2;base64,${font})}body{margin:0;background:${background}}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}" font-family="Inter" font-weight="600" font-size="52">${body}</svg>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, file) });
  };
  for (const [slug, d] of Object.entries(diagrams)) {
    if (!d.cardOnly) await render(`${slug}-overview-diagram.png`, "0 0 1800 1200", 1800, 1200, d.art + d.labels, "#fff");
    await render(`${slug}-card.png`, "265 235 1135 660", 1032, 600, d.art, "#fff");
  }
  // The other two list pictures are the drawings from the existing diagrams, without their text.
  const embed = (slug) => `data:image/png;base64,${fs.readFileSync(path.join(web, `public/images/treatments/${slug}-overview-diagram.png`)).toString("base64")}`;
  const crop = (href, x, y, w, h, to) => `<svg x="${to[0]}" y="${to[1]}" width="${to[2]}" height="${to[3]}" viewBox="${x} ${y} ${w} ${h}"><image href="${href}" width="1800" height="1200"/></svg>`;
  const meniscus = embed("meniscal-surgery");
  await render("meniscal-surgery-card.png", "0 0 1032 600", 1032, 600, crop(meniscus, 90, 262, 720, 430, [46, 165, 452, 270]) + crop(meniscus, 990, 262, 720, 430, [534, 165, 452, 270]), "#fff");
  await render("cartilage-procedures-card.png", "0 0 1032 600", 1032, 600, crop(embed("cartilage-procedures"), 30, 180, 1740, 440, [56, 184, 920, 228]), "#fff");
  await browser.close();
})();
