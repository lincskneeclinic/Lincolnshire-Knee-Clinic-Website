import { VisualAsset } from "@/types/visuals";

export const visualsInventory: VisualAsset[] = [
  // --- CONDITIONS PAGES ---
  // Knee Arthritis
  {
    id: "knee-arthritis-overview",
    page: "conditions/knee-arthritis",
    section: "overview",
    title: "Knee Arthritis Joint Anatomy",
    type: "anatomy",
    imagePath: "/images/conditions/knee-arthritis-overview.png",
    altText: "Diagram of a knee joint with osteoarthritis, highlighting loss of articular cartilage, joint space narrowing, and bone spurs.",
    caption: "Anatomical changes associated with osteoarthritis of the knee, showing cartilage degradation.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 800, height: 600 },
    annotations: [
      { id: "cartilage-wear", x: 45, y: 35, label: "Cartilage Degeneration", description: "Thinning and erosion of the protective articular cartilage.", highlightColor: "coral" },
      { id: "bone-spurs", x: 65, y: 48, label: "Osteophytes (Bone Spurs)", description: "Bony projections forming along the joint margins in response to load changes.", highlightColor: "coral" },
      { id: "joint-space", x: 35, y: 52, label: "Narrowed Joint Space", description: "Reduced clearance between femur and tibia due to cartilage loss.", highlightColor: "coral" }
    ]
  },
  {
    id: "knee-arthritis-comparison",
    page: "conditions/knee-arthritis",
    section: "comparison",
    title: "Healthy Knee vs Osteoarthritic Knee Joint",
    type: "comparison",
    imagePath: "/images/conditions/knee-arthritis-comparison.png",
    altText: "Side-by-side comparison of a healthy knee joint showing smooth thick cartilage vs an arthritic knee showing cartilage erosion and rough bone contact.",
    caption: "Comparison showing normal anatomy vs degenerative joint changes of osteoarthritis.",
    placeholderLabel: "Comparison diagram pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 900, height: 500 }
  },
  {
    id: "knee-arthritis-imaging",
    page: "conditions/knee-arthritis",
    section: "imaging",
    title: "Weight-Bearing X-Ray: Knee Osteoarthritis",
    type: "imaging",
    imagePath: "/images/imaging/knee-arthritis-xray.png",
    altText: "Weight-bearing X-ray of an osteoarthritic knee demonstrating asymmetrical medial joint space narrowing.",
    caption: "Weight-bearing anterior-posterior (AP) X-ray showing medial joint space narrowing.",
    placeholderLabel: "Annotated X-ray example pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 800 },
    annotations: [
      { id: "narrowing", x: 60, y: 47, label: "Medial Joint Space Narrowing", description: "Indicates loss of cartilage loading surface on the inner side of the knee.", highlightColor: "coral" },
      { id: "sclerosis", x: 62, y: 54, label: "Subchondral Sclerosis", description: "Increased bone density (whitening) under the worn cartilage zone.", highlightColor: "coral" }
    ]
  },
  {
    id: "knee-arthritis-pathway",
    page: "conditions/knee-arthritis",
    section: "pathway",
    title: "Osteoarthritis Treatment Pathway",
    type: "pathway",
    imagePath: "/images/conditions/knee-arthritis-pathway.png",
    altText: "Diagram mapping the progressive stages of knee arthritis treatment: lifestyle and physiotherapy, injections, and surgical replacement options.",
    caption: "Staged clinical management pathway for knee arthritis, focusing on conservative preservation first.",
    placeholderLabel: "Treatment pathway diagram pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 1000, height: 400 }
  },

  // Meniscal Tear
  {
    id: "meniscal-tear-overview",
    page: "conditions/meniscal-tear",
    section: "overview",
    title: "Meniscus Structure and Common Tears",
    type: "anatomy",
    imagePath: "/images/conditions/meniscal-tear-overview.png",
    altText: "Diagram of the meniscus cartilage from a top-down view showing medial and lateral menisci and typical tear configurations.",
    caption: "Anatomical view of the meniscus showing radial, longitudinal, and flap tear locations.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 800, height: 600 },
    annotations: [
      { id: "medial-meniscus", x: 30, y: 45, label: "Medial Meniscus", description: "C-shaped inner cartilage shock absorber, frequently torn.", highlightColor: "navy" },
      { id: "lateral-meniscus", x: 70, y: 45, label: "Lateral Meniscus", description: "More circular outer cartilage shock absorber.", highlightColor: "navy" },
      { id: "tear-zone", x: 25, y: 38, label: "Tear Location", description: "Typical tear occurring in the posterior horn of the medial meniscus.", highlightColor: "coral" }
    ]
  },
  {
    id: "meniscal-tear-comparison",
    page: "conditions/meniscal-tear",
    section: "comparison",
    title: "Healthy Meniscus vs Torn Meniscus",
    type: "comparison",
    imagePath: "/images/conditions/meniscal-tear-comparison.png",
    altText: "Illustration displaying a smooth intact meniscus next to a torn meniscus with unstable edges.",
    caption: "Intact C-shaped meniscus disc compared to a vertical longitudinal meniscus tear.",
    placeholderLabel: "Comparison diagram pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 900, height: 500 }
  },
  {
    id: "meniscal-tear-imaging",
    page: "conditions/meniscal-tear",
    section: "imaging",
    title: "MRI Scan: Posterior Horn Medial Meniscal Tear",
    type: "imaging",
    imagePath: "/images/imaging/meniscal-tear-mri-sagittal.png",
    altText: "Sagittal MRI view of a knee demonstrating high signal intensity extending to the inferior articular surface of the medial meniscus posterior horn.",
    caption: "Sagittal T2-weighted MRI scan showing a high-signal tear line in the posterior horn of the medial meniscus.",
    placeholderLabel: "Annotated MRI example pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 800 },
    annotations: [
      { id: "mri-tear-line", x: 48, y: 65, label: "Tear Line", description: "White linear signal extending to the joint surface indicating a tear.", highlightColor: "coral" }
    ]
  },
  {
    id: "meniscal-tear-pathway",
    page: "conditions/meniscal-tear",
    section: "pathway",
    title: "Meniscal Tear Management Pathway",
    type: "pathway",
    imagePath: "/images/conditions/meniscal-tear-pathway.png",
    altText: "Flowchart showing conservative treatment (RICE and physio) vs surgical keyhole repair indicators.",
    caption: "Decision pathway for meniscal tears, separating degenerative tears from acute mechanical blocks.",
    placeholderLabel: "Treatment pathway diagram pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 1000, height: 400 }
  },

  // ACL Injury
  {
    id: "acl-injury-overview",
    page: "conditions/acl-injury",
    section: "overview",
    title: "Anterior Cruciate Ligament (ACL) Rupture",
    type: "anatomy",
    imagePath: "/images/conditions/acl-injury-overview.png",
    altText: "Diagram showing an anterior cruciate ligament tear inside the center of the knee joint.",
    caption: "Location of the Anterior Cruciate Ligament (ACL) and common mid-substance tear site.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 800, height: 600 },
    annotations: [
      { id: "torn-acl", x: 50, y: 48, label: "Torn ACL Fibres", description: "Mid-substance discontinuity of the stabilizing ligament.", highlightColor: "coral" },
      { id: "pcl", x: 58, y: 42, label: "Posterior Cruciate Ligament (PCL)", description: "Remains intact behind the ACL, stabilizing posterior drawer.", highlightColor: "navy" }
    ]
  },
  {
    id: "acl-injury-imaging",
    page: "conditions/acl-injury",
    section: "imaging",
    title: "MRI Scan: Complete ACL Rupture",
    type: "imaging",
    imagePath: "/images/imaging/acl-injury-mri.png",
    altText: "Sagittal MRI slice showing absence of the normal dark, taut diagonal ACL band, replaced by amorphous high signal.",
    caption: "Sagittal MRI scan showing a full-thickness rupture of the Anterior Cruciate Ligament (ACL).",
    placeholderLabel: "Annotated MRI scan pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 800 },
    annotations: [
      { id: "empty-notch", x: 52, y: 45, label: "Disorganized ACL Ligament notch", description: "Wavy, disconnected fibers and fluid accumulation in the femoral notch.", highlightColor: "coral" },
      { id: "bone-bruise", x: 30, y: 72, label: "Bone Contusion (Tibial)", description: "Bone bruising from translation during the initial pivot injury.", highlightColor: "coral" }
    ]
  },

  // Patellofemoral Pain
  {
    id: "patellofemoral-pain-overview",
    page: "conditions/patellofemoral-pain",
    section: "overview",
    title: "How the Kneecap Moves",
    type: "anatomy",
    imagePath: "/images/conditions/patellofemoral-pain-overview-diagram.png",
    altText: "Front view of a right knee. The kneecap sits in a groove at the end of the thigh bone, between the quadriceps tendon above and the patellar tendon below, and glides up and down as the knee bends and straightens.",
    caption: "The kneecap and its groove in a right knee, seen from the front.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "patellofemoral-pain-imaging",
    page: "conditions/patellofemoral-pain",
    section: "imaging",
    title: "Axial MRI: Patellofemoral Joint",
    type: "imaging",
    imagePath: "/images/imaging/patellofemoral-pain-imaging.png",
    altText: "Axial T2-weighted MRI scan of the patellofemoral joint showing the patella seated within the trochlear groove of the femur.",
    caption: "Axial T2 MRI scan demonstrating the patellofemoral joint cartilage and tracking path.",
    placeholderLabel: "Radiology example pending clinical review",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 600 },
    annotations: [
      { id: "patella", x: 50, y: 20, label: "Patella (Kneecap)", description: "The kneecap protects the front of the joint and slides within the femoral groove." },
      { id: "cartilage", x: 50, y: 40, label: "Subpatellar Cartilage", description: "Articular cartilage lining the back of the kneecap, which can experience increased stress or wear.", highlightColor: "coral" },
      { id: "trochlea", x: 50, y: 60, label: "Trochlear Groove", description: "The groove on the thigh bone (femur) that guides the kneecap during bending." }
    ]
  },

  // Cartilage Injury
  {
    id: "cartilage-injury-overview",
    page: "conditions/cartilage-injury",
    section: "overview",
    title: "Focal Articular Cartilage Defect (Chondral Defect)",
    type: "anatomy",
    imagePath: "/images/conditions/cartilage-injury-overview.png",
    altText: "Diagram showing a localized defect in the cartilage lining the femoral condyle, exposing the bone underneath.",
    caption: "Focal articular cartilage defect (chondral pothole) surrounded by healthy thick cartilage.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 800, height: 600 },
    annotations: [
      { id: "focal-defect", x: 48, y: 38, label: "Chondral Defect", description: "Localized area of missing articular cartilage exposing subchondral bone.", highlightColor: "coral" }
    ]
  },

  // Knee Instability
  {
    id: "knee-instability-overview",
    page: "conditions/knee-instability",
    section: "overview",
    title: "Knee Joint Laxity and Structural Insufficiency",
    type: "anatomy",
    imagePath: "/images/conditions/knee-instability-overview.png",
    altText: "Illustration of the knee joint showing path of abnormal tibia translation under joint laxity.",
    caption: "Biomechanical translation indicating potential joint translation or knee instability.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Baker's Cyst
  {
    id: "bakers-cyst-overview",
    page: "conditions/bakers-cyst",
    section: "overview",
    title: "Popliteal Space and Baker's Cyst Anatomy",
    type: "anatomy",
    imagePath: "/images/conditions/bakers-cyst-overview.png",
    altText: "Posterior diagram of a knee showing a fluid-filled popliteal cyst emerging from the joint space.",
    caption: "Baker's cyst located in the popliteal space behind the knee joint.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "bakers-cyst-imaging",
    page: "conditions/bakers-cyst",
    section: "imaging",
    title: "MRI Scan: Popliteal (Baker's) Cyst",
    type: "imaging",
    imagePath: "/images/imaging/bakers-cyst-mri-axial.png",
    altText: "Axial MRI of the knee showing a large fluid-filled Baker's cyst in the popliteal fossa.",
    caption: "Axial MRI scan showing a large, well-defined popliteal (Baker's) cyst.",
    placeholderLabel: "Annotated MRI example pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 800 },
    annotations: [
      { id: "cyst-fluid", x: 34, y: 78, label: "Cyst Fluid Collection", description: "Well-defined, fluid-filled popliteal cyst.", highlightColor: "coral" }
    ]
  },

  // Knee Tendinopathy
  {
    id: "knee-tendinopathy-overview",
    page: "conditions/knee-tendinopathy",
    section: "overview",
    title: "Patellar Tendon Structure and Inflammation Zone",
    type: "anatomy",
    imagePath: "/images/conditions/knee-tendinopathy-overview.png",
    altText: "Diagram showing the patellar tendon connecting the kneecap to the shin bone with micro-tears highlighted.",
    caption: "Patellar tendinopathy affecting the proximal tendon attachment near the inferior pole of the patella.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "knee-tendinopathy-imaging",
    page: "conditions/knee-tendinopathy",
    section: "imaging",
    title: "MRI Scan: Patellar Tendinopathy",
    type: "imaging",
    imagePath: "/images/imaging/knee-tendinopathy-mri-sagittal.png",
    altText: "Sagittal MRI of the knee showing the patellar tendon origin at the inferior pole of the patella.",
    caption: "Sagittal MRI of the knee demonstrating patellar tendinopathy at the tendon's origin from the inferior pole of the patella.",
    placeholderLabel: "Annotated MRI example pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 800 },
    annotations: [
      { id: "patellar-tendinopathy", x: 30, y: 70, label: "Patellar Tendinopathy", description: "Tendon origin at the inferior pole of the patella, where degenerative change occurs.", highlightColor: "coral" }
    ]
  },

  // Patellar Instability
  {
    id: "patellar-instability-overview",
    page: "conditions/patellar-instability",
    section: "overview",
    title: "Kneecap Subluxation and Trochlear Groove Tracking",
    type: "anatomy",
    imagePath: "/images/conditions/patellar-instability-overview.png",
    altText: "Anterior diagram showing a kneecap displacing laterally outside the boundaries of the trochlear groove.",
    caption: "Lateral patellar dislocation showing rupture of the stabilizing medial patellofemoral ligament (MPFL).",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "patellar-instability-imaging",
    page: "conditions/patellar-instability",
    section: "imaging",
    title: "MRI Scan: Patellofemoral Tracking",
    type: "imaging",
    imagePath: "/images/imaging/patellar-instability-mri-axial.png",
    altText: "Axial MRI of the patellofemoral joint showing patellar tracking and trochlear groove anatomy.",
    caption: "Axial MRI demonstrating patellar position within the trochlear groove. Educational example only — not for diagnostic use.",
    placeholderLabel: "Annotated MRI example pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 800 },
    annotations: [
      { id: "patellar-position", x: 50, y: 14, label: "Patellar Tilt / Position", description: "Position of the patella relative to the trochlear groove.", highlightColor: "coral" },
      { id: "trochlear-groove", x: 40, y: 26, label: "Trochlear Groove Contour", description: "Cartilage-lined groove the patella tracks within.", highlightColor: "navy" },
      { id: "mpfl-region", x: 62, y: 20, label: "Medial Patellofemoral Ligament (MPFL) Region", description: "Medial soft tissue restraint adjacent to the medial border of the patella.", highlightColor: "navy" }
    ]
  },

  // Loose Bodies
  {
    id: "loose-bodies-overview",
    page: "conditions/loose-bodies",
    section: "overview",
    title: "Free-Floating Loose Bodies in the Knee Joint",
    type: "anatomy",
    imagePath: "/images/conditions/loose-bodies-overview.png",
    altText: "Anterior diagram of a knee joint showing small free-floating fragments of bone or cartilage, including one wedged at the joint line.",
    caption: "Loose bodies floating within the joint cavity, with one fragment wedged at the joint line causing mechanical locking.",
    placeholderLabel: "Medical illustration pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "loose-bodies-imaging",
    page: "conditions/loose-bodies",
    section: "imaging",
    title: "X-ray: Intra-articular Loose Body",
    type: "imaging",
    imagePath: "/images/imaging/loose-bodies-xray.png",
    altText: "AP X-ray of the knee showing a small round radio-opaque loose body within the intercondylar notch.",
    caption: "AP X-ray demonstrating a radio-opaque loose body within the knee joint.",
    placeholderLabel: "Annotated X-ray example pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 800 },
    annotations: [
      { id: "loose-body", x: 49, y: 46, label: "Loose Body", description: "Small round radio-opaque fragment within the intercondylar notch.", highlightColor: "coral" },
      { id: "joint-space", x: 50, y: 58, label: "Joint Space", description: "Space between the femoral condyles and tibial plateau.", highlightColor: "navy" }
    ]
  },


  // --- TREATMENTS PAGES ---
  // Physiotherapy
  {
    id: "treatment-physiotherapy-overview",
    page: "treatments/physiotherapy",
    section: "overview",
    title: "Knee Rehabilitation Exercise Categories",
    type: "infographic",
    imagePath: "/images/treatments/physiotherapy-overview.jpg",
    altText: "A physiotherapist guiding a patient through a kneeling exercise with a resistance band.",
    caption: "",
    placeholderLabel: "Rehabilitation guide visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 500 }
  },

  // Weight Management
  {
    id: "treatment-weight-management-overview",
    page: "treatments/weight-management",
    section: "overview",
    title: "Knee Joint Load Mechanical Principles",
    type: "infographic",
    imagePath: "/images/treatments/weight-management-overview.png",
    altText: "A woman walking along a park path.",
    caption: "",
    placeholderLabel: "Mechanical load visual pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    objectPosition: "50% 20%",
    requiredDimensions: { width: 800, height: 500 }
  },

  // ACL Reconstruction
  {
    id: "treatment-acl-reconstruction-overview",
    page: "treatments/acl-reconstruction",
    section: "overview",
    title: "ACL Reconstruction",
    type: "procedure",
    imagePath: "/images/treatments/acl-reconstruction-overview-diagram.png",
    cardImagePath: "/images/treatments/acl-reconstruction-card.png",
    altText: "Front view of a right knee after ACL reconstruction. A tendon graft runs through a tunnel in the thigh bone, across the middle of the joint, and into a tunnel in the shin bone. A button holds it at the top and a screw holds it at the bottom.",
    caption: "ACL reconstruction in a right knee, seen from the front. The way the graft is fixed varies. The kneecap is left out so the joint can be seen.",
    placeholderLabel: "Procedure illustration pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Osteotomy (Realignment Procedures)
  {
    id: "treatment-osteotomy-overview",
    page: "treatments/osteotomy",
    section: "overview",
    title: "High Tibial Osteotomy",
    type: "procedure",
    imagePath: "/images/treatments/osteotomy-overview-diagram.png",
    cardImagePath: "/images/treatments/osteotomy-card.png",
    altText: "Front view of a right knee after a high tibial osteotomy. A wedge has been opened on the inner side of the upper shin bone and is held by a metal plate and screws. This moves load from the worn inner side to the healthier outer side.",
    caption: "The most common type, an opening-wedge high tibial osteotomy, in a right knee seen from the front. The kneecap is left out so the joint can be seen.",
    placeholderLabel: "Osteotomy procedure illustration pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    photographyOrIllustration: "illustration",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Total Knee Replacement
  {
    id: "treatment-total-knee-replacement-overview",
    page: "treatments/total-knee-replacement",
    section: "overview",
    title: "Total Knee Replacement: What Is Replaced",
    type: "procedure",
    imagePath: "/images/treatments/total-knee-replacement-overview-diagram.png",
    cardImagePath: "/images/treatments/total-knee-replacement-card.png",
    altText: "Front view of a right knee after a total knee replacement. A metal cap covers the end of the thigh bone, a metal plate sits on top of the shin bone, and a plastic spacer lies between them. The ligaments on each side are kept.",
    caption: "A total knee replacement in a right knee, seen from the front. The kneecap is left out so the joint can be seen.",
    placeholderLabel: "Prosthesis visual pending",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },


  
  // Activity Modification
  {
    id: "treatment-activity-modification-overview",
    page: "treatments/activity-modification",
    section: "overview",
    title: "Activity Modification Overview",
    type: "procedure",
    imagePath: "/images/treatments/activity-modification-overview.png",
    altText: "A woman riding an exercise bike.",
    caption: "",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    objectPosition: "50% 8%",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Pain Management
  {
    id: "treatment-pain-management-overview",
    page: "treatments/pain-management",
    section: "overview",
    title: "Steps in Managing Knee Pain",
    type: "procedure",
    imagePath: "/images/treatments/pain-management-overview-diagram.png",
    cardImagePath: "/images/treatments/pain-management-overview.png",
    altText: "Four steps. 1, move and strengthen: exercise, and weight loss if you are overweight, come first. 2, gel or cream: an anti-inflammatory gel is the first medicine to try for knee arthritis. 3, tablets: an anti-inflammatory tablet may be considered if a gel is not enough and it is safe for you. 4, injections: may be discussed if other treatments have not helped enough.",
    caption: "A general guide. Ask your GP or pharmacist which medicines are safe for you.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 },
    guide: [
      { title: "Move and strengthen", text: "Exercise, and weight loss if you are overweight, come first." },
      { title: "Gel or cream", text: "An anti-inflammatory gel is the first medicine to try for knee arthritis." },
      { title: "Tablets", text: "An anti-inflammatory tablet may be considered if a gel is not enough and it is safe for you." },
      { title: "Injections", text: "May be discussed if other treatments have not helped enough." }
    ]
  },

  // Knee Bracing
  {
    id: "treatment-knee-bracing-overview",
    page: "treatments/knee-bracing",
    section: "overview",
    title: "Knee Bracing Overview",
    type: "procedure",
    imagePath: "/images/treatments/knee-bracing-overview.png",
    altText: "A knee brace with side hinges and straps, worn on the leg.",
    caption: "",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Knee Arthroscopy
  {
    id: "treatment-knee-arthroscopy-overview",
    page: "treatments/knee-arthroscopy",
    section: "overview",
    title: "Knee Arthroscopy",
    type: "procedure",
    imagePath: "/images/treatments/knee-arthroscopy-overview-diagram.png",
    cardImagePath: "/images/treatments/knee-arthroscopy-card.png",
    altText: "Front view of a right knee during keyhole surgery. A small camera and a fine instrument enter through two small cuts, one on each side of the tendon below the kneecap, to treat a torn meniscus.",
    caption: "Keyhole surgery for a torn meniscus in a right knee, seen from the front.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Meniscal Surgery
  {
    id: "treatment-meniscal-surgery-overview",
    page: "treatments/meniscal-surgery",
    section: "overview",
    title: "Meniscal Repair and Partial Meniscectomy",
    type: "procedure",
    imagePath: "/images/treatments/meniscal-surgery-overview-diagram.png",
    cardImagePath: "/images/treatments/meniscal-surgery-card.png",
    altText: "Two views of a right knee from above. On the left, stitches hold the edges of a torn meniscus together (meniscal repair). On the right, only the loose, torn part of the meniscus has been removed and the rest is kept (partial meniscectomy).",
    caption: "The two main types of meniscal surgery. Which one is suitable depends on the type and position of the tear.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Cartilage Procedures
  {
    id: "treatment-cartilage-procedures-overview",
    page: "treatments/cartilage-procedures",
    section: "overview",
    title: "Three Cartilage Procedures",
    type: "procedure",
    imagePath: "/images/treatments/cartilage-procedures-overview-diagram.png",
    cardImagePath: "/images/treatments/cartilage-procedures-card.png",
    altText: "Three cross-sections of cartilage and bone. Collagen scaffold: small holes are made in the bone and a collagen membrane covers the defect. Microfracture: small holes in the bone let marrow cells form repair tissue. Plug graft: a plug of cartilage and bone fills a small defect.",
    caption: "Simplified side views of the cartilage procedures. Suitability depends on the size, depth and position of the defect.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Patellar Stabilisation
  {
    id: "treatment-patellar-stabilisation-overview",
    page: "treatments/patellar-stabilisation",
    section: "overview",
    title: "MPFL Reconstruction",
    type: "procedure",
    imagePath: "/images/treatments/patellar-stabilisation-overview-diagram.png",
    cardImagePath: "/images/treatments/patellar-stabilisation-card.png",
    altText: "Front view of a right knee after MPFL reconstruction. A new ligament made from a tendon graft runs from the inner edge of the kneecap to the inner side of the thigh bone.",
    caption: "MPFL reconstruction in a right knee, seen from the front. The new ligament helps stop the kneecap slipping towards the outer side.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Partial Knee Replacement
  {
    id: "treatment-partial-knee-replacement-overview",
    page: "treatments/partial-knee-replacement",
    section: "overview",
    title: "Partial Knee Replacement: What Is Replaced",
    type: "procedure",
    imagePath: "/images/treatments/partial-knee-replacement-overview-diagram.png",
    cardImagePath: "/images/treatments/partial-knee-replacement-card.png",
    altText: "Front view of a right knee after a partial knee replacement on the inner side. A metal cap covers the inner end of the thigh bone, a metal plate sits on the inner part of the shin bone, and a plastic spacer lies between them. The healthy outer side and the ligaments are kept.",
    caption: "A partial replacement on the inner side of a right knee, seen from the front. The kneecap is left out so the joint can be seen.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Revision Knee Replacement
  {
    id: "treatment-revision-knee-replacement-overview",
    page: "treatments/revision-knee-replacement",
    section: "overview",
    title: "Revision Knee Replacement",
    type: "procedure",
    imagePath: "/images/treatments/revision-knee-replacement-overview-diagram.png",
    cardImagePath: "/images/treatments/revision-knee-replacement-card.png",
    altText: "Front view of a right knee after a revision knee replacement. The new metal cap and metal plate have longer stems that reach into the thigh bone and shin bone, with a new plastic spacer between them. A metal block fills in for lost bone.",
    caption: "An example of a revision replacement in a right knee, seen from the front. Which parts are changed depends on the problem. The kneecap is left out.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Preparing For Surgery
  {
    id: "treatment-preparing-for-surgery-overview",
    page: "treatments/preparing-for-surgery",
    section: "overview",
    title: "Preparing for Surgery Checklist",
    type: "procedure",
    imagePath: "/images/treatments/preparing-for-surgery-overview-diagram.png",
    cardImagePath: "/images/treatments/preparing-for-surgery-overview.png",
    altText: "Checklist. 1, health checks: go to your pre-operative assessment. 2, exercises: build up your thigh muscles before surgery. 3, healthy habits: eat well, stop smoking, and manage your weight if advised. 4, your home: clear trip hazards and set up a firm chair with armrests. 5, help: arrange a lift home, support, and easy meals. 6, instructions: follow the advice on fasting and your medicines.",
    caption: "A checklist for the weeks before knee surgery.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    objectPosition: "50% 30%",
    requiredDimensions: { width: 800, height: 600 },
    guide: [
      { title: "Health checks", text: "Go to your pre-operative assessment." },
      { title: "Exercises", text: "Build up your thigh muscles before surgery." },
      { title: "Healthy habits", text: "Eat well, stop smoking, and manage your weight if advised." },
      { title: "Your home", text: "Clear trip hazards. Set up a firm chair with armrests." },
      { title: "Help", text: "Arrange a lift home, support, and easy meals." },
      { title: "Instructions", text: "Follow the advice on fasting and your medicines." }
    ]
  },

  // Enhanced Recovery
  {
    id: "treatment-enhanced-recovery-overview",
    page: "treatments/enhanced-recovery",
    section: "overview",
    title: "Enhanced Recovery Overview",
    type: "procedure",
    imagePath: "/images/treatments/enhanced-recovery-overview.png",
    altText: "A nurse helping a patient walk with a frame on a hospital ward.",
    caption: "",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    objectPosition: "50% 0%",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Physiotherapy After Surgery
  {
    id: "treatment-physiotherapy-after-surgery-overview",
    page: "treatments/physiotherapy-after-surgery",
    section: "overview",
    title: "Physiotherapy After Surgery Overview",
    type: "procedure",
    imagePath: "/images/treatments/physiotherapy-after-surgery-overview.png",
    altText: "A physiotherapist guiding a patient through a squat with a resistance band.",
    caption: "",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    objectPosition: "50% 5%",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Returning To Driving
  {
    id: "treatment-returning-to-driving-overview",
    page: "treatments/returning-to-driving",
    section: "overview",
    title: "Returning To Driving Overview",
    type: "procedure",
    imagePath: "/images/treatments/returning-to-driving-overview.png",
    altText: "A woman sitting in the driving seat of a car.",
    caption: "",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    objectPosition: "50% 12%",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Returning To Work
  {
    id: "treatment-returning-to-work-overview",
    page: "treatments/returning-to-work",
    section: "overview",
    title: "Returning To Work Overview",
    type: "procedure",
    imagePath: "/images/treatments/returning-to-work-overview.png",
    altText: "A woman working at an office desk.",
    caption: "",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    objectPosition: "50% 25%",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Returning To Sport
  {
    id: "treatment-returning-to-sport-overview",
    page: "treatments/returning-to-sport",
    section: "overview",
    title: "Returning To Sport Overview",
    type: "procedure",
    imagePath: "/images/treatments/returning-to-sport-overview.png",
    altText: "A woman playing tennis.",
    caption: "",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    photographyOrIllustration: "photography",
    objectPosition: "50% 15%",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Recovery Faqs
  {
    id: "treatment-recovery-faqs-overview",
    page: "treatments/recovery-faqs",
    section: "overview",
    title: "When to Get Help After Surgery",
    type: "procedure",
    imagePath: "/images/treatments/recovery-faqs-overview-diagram.png",
    cardImagePath: "/images/blog/category-recovery.png",
    altText: "Call 999 or go to A&E now if you are short of breath, have pain in your chest or upper back, have a very fast heartbeat, or pass out. Do not drive yourself. Ask for an urgent GP appointment or call NHS 111 for new pain, swelling or tenderness in your calf or thigh, or if you cough up blood. Call your hospital the same day if your wound is more red, hot, painful or swollen, or is leaking, or if you have a fever. Call NHS 111 if you cannot reach them.",
    caption: "When to get help after knee surgery.",
    placeholderLabel: "Visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 },
    guide: [
      { title: "Call 999 or go to A&E now", text: "Short of breath, pain in your chest or upper back, a very fast heartbeat, or passing out. Do not drive yourself.", tone: "emergency" },
      { title: "Urgent GP appointment or NHS 111", text: "New pain, swelling or tenderness in your calf or thigh, or coughing up blood.", tone: "urgent" },
      { title: "Call your hospital the same day", text: "Wound more red, hot, painful or swollen, or leaking, or you have a fever. Call NHS 111 if you cannot reach them.", tone: "same-day" }
    ]
  },

  // --- INJECTIONS PAGES ---
  // Corticosteroid
  {
    id: "injection-corticosteroid-anatomy",
    page: "injections/corticosteroid",
    section: "overview",
    title: "Intra-Articular Knee Joint Injection Access Point",
    type: "procedure",
    imagePath: "/images/injections/corticosteroid-anatomy.png",
    altText: "Anatomy of the knee joint showing lateral retropatellar approach for needle path.",
    caption: "Clinical needle path for lateral retropatellar injection into the suprapatellar pouch.",
    placeholderLabel: "Injection needle path visual pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Hyaluronic Acid
  {
    id: "injection-hyaluronic-acid-anatomy",
    page: "injections/hyaluronic-acid",
    section: "overview",
    title: "Hyaluronic Acid Viscosupplementation lubricating effect",
    type: "procedure",
    imagePath: "/images/injections/hyaluronic-acid-anatomy.png",
    altText: "Concept diagram of hyaluronic acid gel lubricating joint surfaces.",
    caption: "Viscosupplementation gel lubricating and shock-absorbing in the osteoarthritic joint space.",
    placeholderLabel: "Viscosupplementation visual pending clinical approval",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },

  // PRP (Platelet-Rich Plasma)
  {
    id: "injection-prp-anatomy",
    page: "injections/prp",
    section: "overview",
    title: "PRP Centrifugation and Growth Factor Delivery",
    type: "procedure",
    imagePath: "/images/injections/prp-anatomy.png",
    altText: "Diagram outlining blood spin sequence and growth factor density isolation.",
    caption: "Centrifugation process separating concentrated platelet-rich plasma from red blood cells.",
    placeholderLabel: "PRP process infographic pending clinical approval",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Subtlety of Arthrosamid
  {
    id: "injection-arthrosamid-anatomy",
    page: "injections/arthrosamid",
    section: "overview",
    title: "Arthrosamid Polyacrylamide Hydrogel Integration",
    type: "procedure",
    imagePath: "/images/injections/arthrosamid-anatomy.png",
    altText: "Diagram showing Arthrosamid hydrogel integrating into the synovial lining of the knee joint.",
    caption: "Non-resorbable hydrogel cushion coating the inner synovium of the joint capsule.",
    placeholderLabel: "Hydrogel integration illustration pending clinical approval",
    status: "approved",
    priority: "high",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },

  // Ultrasound-Guided Injections
  {
    id: "injection-ultrasound-anatomy",
    page: "injections/ultrasound-guided-knee-injections",
    section: "overview",
    title: "Real-Time Ultrasound Injection Guidance",
    type: "imaging",
    imagePath: "/images/injections/ultrasound-guided-knee-injections.png",
    altText: "Drawing representing ultrasound transducer placement on the knee joint showing real-time visualization of needle tip positioning.",
    caption: "Ultrasound probe placement guiding needle access into the joint space with precision.",
    placeholderLabel: "Ultrasound needle path visual pending clinical approval",
    status: "pending",
    priority: "high",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },

  // --- SYMPTOMS PAGES ---
  {
    id: "symptom-back-of-knee-pain-overview",
    page: "symptoms/back-of-knee-pain",
    section: "overview",
    title: "Anatomical Location: Back of Knee Pain",
    type: "anatomy",
    imagePath: "/images/symptoms/back-of-knee-pain-overview.png",
    altText: "Posterior view of the knee joint with the popliteal space highlighted in orange, representing common sources of back-of-knee pain.",
    caption: "Posterior anatomy of the knee joint, highlighting the popliteal fossa zone.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-clicking-knee-overview",
    page: "symptoms/clicking-knee",
    section: "overview",
    title: "Anatomical Location: Clicking/Grinding Knee",
    type: "anatomy",
    imagePath: "/images/symptoms/clicking-knee-overview.jpg",
    altText: "Clinical photograph showing a clinician placing their hand over a patient's patella (kneecap) to assess for clicking, popping, or grinding sensations (joint crepitus).",
    caption: "Palpation and assessment of the patella to evaluate joint crepitus and tracking.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-front-of-knee-pain-overview",
    page: "symptoms/front-of-knee-pain",
    section: "overview",
    title: "Anatomical Location: Front of Knee Pain",
    type: "anatomy",
    imagePath: "/images/symptoms/front-of-knee-pain-overview.png",
    altText: "Anterior view of the knee joint with the patella and patellar tendon highlighted in orange, showing pain zones.",
    caption: "Anterior anatomy highlighting patellofemoral tracking and tendon load zones.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-inner-knee-pain-overview",
    page: "symptoms/inner-knee-pain",
    section: "overview",
    title: "Anatomical Location: Inner Knee Pain",
    type: "anatomy",
    imagePath: "/images/symptoms/inner-knee-pain-overview.png",
    altText: "Medial view of the knee joint with the medial compartment and collateral ligament highlighted in orange.",
    caption: "Medial anatomy of the knee, highlighting the inner joint line and collateral ligament.",
    placeholderLabel: "Anatomical visual pending — awaiting a correct medial-view illustration",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-knee-giving-way-overview",
    page: "symptoms/knee-giving-way",
    section: "overview",
    title: "Anatomical Location: Knee Giving Way",
    type: "anatomy",
    imagePath: "/images/symptoms/knee-giving-way-overview.jpg",
    altText: "Clinical action photograph showing a female runner experiencing sudden joint instability, causing her knee to buckle/collapse inward during motion.",
    caption: "Sudden knee buckling and collapse (instability) during athletic activity.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-knee-pain-overview",
    page: "symptoms/knee-pain",
    section: "overview",
    title: "Anatomical Location: Diffuse Knee Pain",
    type: "anatomy",
    imagePath: "/images/symptoms/knee-pain-overview.png",
    altText: "Anterior view of the knee joint with a generalized orange highlight representing diffuse pain across the joint capsule.",
    caption: "Diffuse pain representation across the main knee joint capsule.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-knee-pain-after-injury-overview",
    page: "symptoms/knee-pain-after-injury",
    section: "overview",
    title: "Anatomical Location: Knee Pain After Injury",
    type: "anatomy",
    imagePath: "/images/symptoms/knee-pain-after-injury-overview.png",
    altText: "High-fidelity 3D medical illustration of a human knee joint showing skeletal structures and highlighted pain zone.",
    caption: "3D anatomical render of the knee joint, showing the patella, femur, tibia, and patellar tendon with pain indications.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-locked-knee-overview",
    page: "symptoms/locked-knee",
    section: "overview",
    title: "Anatomical Location: Locked Knee",
    type: "anatomy",
    imagePath: "/images/symptoms/locked-knee-overview.jpg",
    altText: "Clinical photograph showing a patient's knee stuck in a flexed (bent) position on an examination table, unable to fully extend.",
    caption: "Knee joint locked in a flexed position due to mechanical obstruction.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-outer-knee-pain-overview",
    page: "symptoms/outer-knee-pain",
    section: "overview",
    title: "Anatomical Location: Outer Knee Pain",
    type: "anatomy",
    imagePath: "/images/symptoms/outer-knee-pain-overview.png",
    altText: "Lateral view of the knee joint with the lateral compartment and collateral ligament highlighted in orange.",
    caption: "Lateral anatomy of the knee, highlighting the outer joint line and collateral ligament.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-stiff-knee-overview",
    page: "symptoms/stiff-knee",
    section: "overview",
    title: "Anatomical Location: Stiff Knee",
    type: "anatomy",
    imagePath: "/images/symptoms/stiff-knee-overview.png",
    altText: "Clinical photograph demonstrating passive/assisted knee flexion range of motion testing in the prone position.",
    caption: "Knee flexion range of motion assessment using an assistance strap to evaluate stiffness.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-swollen-knee-overview",
    page: "symptoms/swollen-knee",
    section: "overview",
    title: "Anatomical Location: Swollen Knee",
    type: "anatomy",
    imagePath: "/images/symptoms/swollen-knee-overview.png",
    altText: "Clinical photograph of a swollen right knee showing joint effusion in the suprapatellar compartment.",
    caption: "Clinical photograph demonstrating a right knee joint effusion (swollen knee).",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  },
  {
    id: "symptom-unable-to-straighten-knee-overview",
    page: "symptoms/unable-to-straighten-knee",
    section: "overview",
    title: "Anatomical Location: Unable to Straighten Knee",
    type: "anatomy",
    imagePath: "/images/symptoms/unable-to-straighten-knee-overview.jpg",
    altText: "Clinical photograph showing a patient's leg lying on an examination couch, with the knee unable to fully straighten (extension deficit).",
    caption: "Clinical presentation of an extension deficit, where the knee remains locked or held in a flexed position.",
    placeholderLabel: "Anatomical visual pending",
    status: "approved",
    priority: "medium",
    clinicalReviewStatus: "clinically-approved",
    requiredDimensions: { width: 800, height: 600 }
  }
];

export const getVisualAsset = (page: string, section: string): VisualAsset => {
  const found = visualsInventory.find((asset) => asset.page === page && asset.section === section);
  if (found) {
    // Override placeholder labels to exactly match user's visual verification terms for Pass 1
    if (page.startsWith("conditions/") && section === "overview") {
      found.placeholderLabel = "Medical illustration pending clinical review";
    } else if (page.startsWith("treatments/") && section === "overview") {
      found.placeholderLabel = "Treatment visual pending clinical review";
    } else if (page.startsWith("injections/") && section === "overview") {
      found.placeholderLabel = "Injection procedure visual pending clinical review";
    } else if (page.startsWith("symptoms/") && section === "overview") {
      found.placeholderLabel = "Pain-location visual pending clinical review";
    }
    return found;
  }

  // Generate dynamic fallback visual asset so it never returns null/empty
  let type: any = "anatomy";
  if (section === "imaging") type = "imaging";
  if (section === "pathway") type = "pathway";
  if (section === "comparison") type = "comparison";

  let placeholderLabel = "Visual asset pending clinical review";
  if (page.startsWith("conditions/")) {
    placeholderLabel = "Medical illustration pending clinical review";
  } else if (page.startsWith("treatments/")) {
    placeholderLabel = "Treatment visual pending clinical review";
    type = "procedure";
  } else if (page.startsWith("injections/")) {
    placeholderLabel = "Injection procedure visual pending clinical review";
    type = "procedure";
  } else if (page.startsWith("symptoms/")) {
    placeholderLabel = "Pain-location visual pending clinical review";
    type = "symptom-locator";
  }

  // Generate readable title
  const parts = page.split("/");
  const pageName = parts[parts.length - 1]
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const sectionName = section.replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: `${page.replace(/\//g, "-")}-${section}`,
    page,
    section,
    title: `${pageName} ${sectionName}`,
    type,
    imagePath: "",
    altText: `${pageName} ${sectionName} visual pending clinical review.`,
    caption: `${pageName} ${sectionName} diagram pending clinical verification.`,
    placeholderLabel,
    status: "pending",
    priority: "medium",
    clinicalReviewStatus: "pending-clinical-review",
    requiredDimensions: { width: 800, height: 600 }
  };
};

export const getVisualAssetsByPage = (page: string): VisualAsset[] => {
  return visualsInventory.filter((asset) => asset.page === page);
};
