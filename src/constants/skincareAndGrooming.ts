/**
 * Evidence-Based Skincare, Grooming, and Facial Aesthetics Reference
 *
 * Dermatology-backed datasets and guidelines adhering strictly to the American Academy
 * of Dermatology (AAD), British Association of Dermatologists (BAD), and peer-reviewed
 * clinical cosmetic dermatology literature.
 *
 * Completely free of viral pseudoscience, non-evidence-based claims, or bone-restructuring myths.
 */

// -----------------------------------------------------------------------------
// SKINCARE INGREDIENTS LIBRARY (AAD STANDARDS)
// -----------------------------------------------------------------------------

export interface SkincareReference {
  title: string;
  source: string;
  year: number;
}

export interface SkincareIngredient {
  id: string;
  name: string;
  category: string;
  commonConcentration: string;
  purpose: string;
  evidenceSummary: string;
  usageInstructions: string;
  suitableSkinTypes: string[];
  potentialIrritation: string;
  patchTestingAdvice: string;
  dermatologistReferralSigns: string;
  references: SkincareReference[];
  compatibility: {
    pairsWellWith: string[];
    avoidSimultaneousWith: string[];
    timeOfDay: 'AM' | 'PM' | 'Both';
  };
}

export const SKINCARE_INGREDIENTS_LIBRARY: SkincareIngredient[] = [
  {
    id: 'niacinamide',
    name: 'Niacinamide (Vitamin B3 / Nicotinamide)',
    category: 'Antioxidant & Barrier Repair',
    commonConcentration: '2% to 5% (Higher 10% formulas frequently cause vasodilation flushing)',
    purpose:
      'Improves epidermal barrier function, suppresses sebum excretion, reduces erythema, and fades post-inflammatory hyperpigmentation (PIH).',
    evidenceSummary:
      'Robust clinical trials demonstrate that topical niacinamide increases intracellular NADP/NADPH coenzymes, stimulating synthesis of new ceramides, free fatty acids, and cholesterol in the stratum corneum. It also inhibits the transfer of melanosomes from melanocytes to surrounding keratinocytes by 35-68%.',
    usageInstructions:
      'Apply 3-4 drops to cleansed face before heavier moisturizers. Can be used safely twice daily.',
    suitableSkinTypes: ['All Skin Types', 'Oily / Acne-Prone', 'Sensitive / Rosacea-Prone', 'Hyperpigmented'],
    potentialIrritation:
      'Low irritation potential at 2-5%. At concentrations of 10% or above, transient facial flushing (cutaneous vasodilation) or contact irritation can occur.',
    patchTestingAdvice:
      'Apply a pea-sized amount behind the ear or inside the inner wrist for 48 hours to screen for allergic contact dermatitis.',
    dermatologistReferralSigns:
      'Persistent severe facial erythema, pustular flare-ups, or systemic urticaria.',
    references: [
      {
        title: 'Niacinamide: A B vitamin that improves aging facial skin appearance',
        source: 'Dermatologic Surgery',
        year: 2005,
      },
      {
        title: 'Nicotinamide: Mechanisms of action and its topical use in dermatology',
        source: 'Skin Pharmacology and Physiology',
        year: 2014,
      },
    ],
    compatibility: {
      pairsWellWith: ['Hyaluronic Acid', 'Ceramides', 'Zinc PCA', 'Retinoids', 'Sunscreen'],
      avoidSimultaneousWith: ['High-percentage direct L-Ascorbic Acid if your skin experiences stinging/flushing'],
      timeOfDay: 'Both',
    },
  },
  {
    id: 'hyaluronic_acid',
    name: 'Hyaluronic Acid (Sodium Hyaluronate)',
    category: 'Humectant',
    commonConcentration: '0.5% to 2% (Multi-molecular weights)',
    purpose:
      'Attracts and binds atmospheric and dermal moisture to the stratum corneum, instantly plumping superficial fine lines.',
    evidenceSummary:
      'A glycosaminoglycan naturally distributed throughout the extracellular matrix of human dermis. A single molecule can theoretically bind up to 1,000 times its weight in water. Multi-molecular weight formulations provide dual action: high-molecular-weight HA forms a non-occlusive hydrating film on the epidermal surface, while low-molecular-weight fragments penetrate deeper layers to enhance tissue elasticity.',
    usageInstructions:
      'Crucial rule: ALWAYS apply onto damp skin immediately following cleansing or misting. Immediately seal with an occlusive or semi-occlusive moisturizer to trap the bound water.',
    suitableSkinTypes: ['All Skin Types', 'Dry', 'Dehydrated', 'Compromised Skin Barrier'],
    potentialIrritation:
      'Extremely low. However, in extremely arid (low-humidity) environments, applying HA without a sealing occlusive moisturizer can paradoxically draw moisture OUT of the deeper dermis into the dry air.',
    patchTestingAdvice:
      'Apply a small dab to the jawline for 24 hours. Rarely allergenic unless formulated with harsh synthetic preservatives.',
    dermatologistReferralSigns:
      'Extreme persistent cutaneous xerosis (cracking, bleeding) unresponsive to humectants and barrier creams.',
    references: [
      {
        title: 'Efficacy of a new topical nano-hyaluronic acid in humans',
        source: 'Journal of Clinical and Aesthetic Dermatology',
        year: 2014,
      },
      {
        title: 'Hyaluronic acid: A key molecule in skin aging',
        source: 'Dermato-Endocrinology',
        year: 2012,
      },
    ],
    compatibility: {
      pairsWellWith: ['Ceramides', 'Glycerin', 'Squalane', 'Niacinamide', 'All Actives'],
      avoidSimultaneousWith: [],
      timeOfDay: 'Both',
    },
  },
  {
    id: 'vitamin_c_l_ascorbic',
    name: 'Vitamin C (L-Ascorbic Acid)',
    category: 'Antioxidant & Collagen Synthesis',
    commonConcentration: '10% to 20% (Optimally formulated at pH < 3.5 with Ferulic Acid & Vitamin E)',
    purpose:
      'Neutralizes reactive oxygen species (ROS) from UV and pollution, inhibits tyrosinase to lighten hyperpigmentation, and serves as an obligatory cofactor for lysyl and prolyl hydroxylase in collagen synthesis.',
    evidenceSummary:
      'The premier biologically active topical antioxidant. The classic Duke University formulation (15% L-Ascorbic Acid, 1% Alpha-Tocopherol, 0.5% Ferulic Acid at pH 2.5-3.0) yields an 8-fold increase in photoprotection against solar erythema and thymine dimer DNA mutations.',
    usageInstructions:
      'Apply 4-5 drops in the morning to dry, cleansed skin. Allow 2-3 minutes to absorb before applying moisturizer and broad-spectrum sunscreen.',
    suitableSkinTypes: ['Normal', 'Combination', 'Photoaged', 'Hyperpigmented (Use caution with active inflammatory acne)'],
    potentialIrritation:
      'Moderate. The required acidic pH (<3.5) commonly induces transient stinging, tingling, and erythema, particularly in broken or sensitive skin.',
    patchTestingAdvice:
      'Apply 2 drops on the inner forearm for 3 consecutive days. If no intense redness, itching, or contact dermatitis occurs, proceed to facial use.',
    dermatologistReferralSigns:
      'Severe stinging lasting >15 minutes, chemical burns from unstable home-made solutions, or worsening active rosacea.',
    references: [
      {
        title: 'Topical L-ascorbic acid: percutaneous absorption studies',
        source: 'Dermatologic Surgery',
        year: 2001,
      },
      {
        title: 'Ferulic acid stabilizes a solution of vitamins C and E and doubles its photoprotection of skin',
        source: 'Journal of Investigative Dermatology',
        year: 2005,
      },
    ],
    compatibility: {
      pairsWellWith: ['Vitamin E (Tocopherol)', 'Ferulic Acid', 'Sunscreen', 'Hyaluronic Acid'],
      avoidSimultaneousWith: [
        'Direct Benzoyl Peroxide (oxidizes L-ascorbic acid into inactive dehydroascorbic acid)',
        'Strong prescription Retinoids in the same application step (separate AM/PM)',
      ],
      timeOfDay: 'AM',
    },
  },
  {
    id: 'salicylic_acid',
    name: 'Salicylic Acid (Beta Hydroxy Acid - BHA)',
    category: 'Chemical Exfoliant & Keratolytic',
    commonConcentration: '0.5% to 2.0% (Leave-on or wash-off formulations)',
    purpose:
      'Lipophilic exfoliant that penetrates sebum-filled pores to dissolve desmosomal attachments, liquefy comedonal impactions, and exert mild anti-inflammatory action.',
    evidenceSummary:
      'As a lipid-soluble beta-hydroxy derivative of benzoic acid, salicylic acid selectively partitions into the sebaceous follicle. It normalizes follicular infundibular hyperkeratinization, preventing the formation of microcomedones (the precursor to all acne lesions). Possesses intrinsic bacteriostatic and anti-inflammatory properties structurally related to aspirin (acetylsalicylic acid).',
    usageInstructions:
      'Start 2 nights per week after cleansing. If tolerated, increase to every other night. Wash-off cleansers (2%) are ideal for sensitive skin to minimize contact dermatitis.',
    suitableSkinTypes: ['Oily', 'Acne-Prone', 'Blackhead/Comedone-Prone', 'Enlarged Pores'],
    potentialIrritation:
      'Mild to moderate dryness, peeling, and mild burning if overused or combined with physical scrubs.',
    patchTestingAdvice:
      'Apply behind the ear for 24-48 hours. Individuals with a documented allergy to salicylates/aspirin must strictly avoid salicylic acid.',
    dermatologistReferralSigns:
      'Cystic, nodular acne lesions unresponsive to 6 weeks of 2% OTC salicylic acid; severe chemical peeling with skin cracking.',
    references: [
      {
        title: 'Salicylic acid as a peeling agent: a comprehensive review',
        source: 'Clinical, Cosmetic and Investigational Dermatology',
        year: 2015,
      },
      {
        title: 'The role of salicylic acid in acne vulgaris management',
        source: 'Dermatologic Therapy',
        year: 2020,
      },
    ],
    compatibility: {
      pairsWellWith: ['Niacinamide', 'Hyaluronic Acid', 'Ceramides', 'Glycerin'],
      avoidSimultaneousWith: [
        'High-strength Glycolic Acid (AHA) in the same routine (over-exfoliation)',
        'Prescription Tretinoin on the same night for beginners',
      ],
      timeOfDay: 'PM',
    },
  },
  {
    id: 'benzoyl_peroxide',
    name: 'Benzoyl Peroxide (BPO)',
    category: 'Antimicrobial & Comedolytic',
    commonConcentration: '2.5% to 5.0% (Clinical studies show 2.5% is as effective as 10% with dramatically less irritation)',
    purpose:
      'Rapidly eradicates Cutibacterium acnes (C. acnes) through the release of lethal free radical oxygen species without bacterial resistance.',
    evidenceSummary:
      'Unlike topical antibiotics (erythromycin, clindamycin), C. acnes has never developed resistance to benzoyl peroxide over 50+ years of clinical use. BPO lipophilic molecules penetrate the hair follicle, decomposing to generate reactive oxygen species (ROS) that oxidize bacterial cell wall proteins. Exerts mild comedolytic and anti-inflammatory effects.',
    usageInstructions:
      'Apply a thin layer as a leave-on gel to acne-prone zones at night, or use a 4-5% BPO foaming wash in the shower (leave on skin for 2 minutes before rinsing off - Short Contact Therapy).',
    suitableSkinTypes: ['Inflammatory Acne', 'Papulopustular Acne', 'Folliculitis'],
    potentialIrritation:
      'Moderate to high: erythema, peeling, stinging, and dryness. BLEACHES COLORED FABRICS, TOWELS, AND PILLOWCASES.',
    patchTestingAdvice:
      'Apply a tiny dot to the inner arm for 48 hours to distinguish standard irritant contact dermatitis from true Type IV allergic contact sensitization (which occurs in ~1-2% of the population).',
    dermatologistReferralSigns:
      'Facial edema, periorbital swelling, severe allergic contact dermatitis, or extensive deep cystic scarring.',
    references: [
      {
        title: 'Comparison of 2.5%, 5%, and 10% benzoyl peroxide on acne vulgaris',
        source: 'International Journal of Dermatology',
        year: 1986,
      },
      {
        title: 'Guidelines of care for the management of acne vulgaris',
        source: 'Journal of the American Academy of Dermatology (JAAD)',
        year: 2024,
      },
    ],
    compatibility: {
      pairsWellWith: ['Adapalene (e.g. Epiduo fixed-combination)', 'Niacinamide', 'Gentle Hydrators'],
      avoidSimultaneousWith: ['Pure L-Ascorbic Acid (Vitamin C)', 'Strong chemical peels'],
      timeOfDay: 'PM',
    },
  },
  {
    id: 'retinoids',
    name: 'Retinoids (Retinol, Retinaldehyde, Adapalene, Tretinoin)',
    category: 'Nuclear Receptor Agonist & Cellular Turnover',
    commonConcentration: 'OTC Retinol 0.2% - 1.0%; Adapalene 0.1%; Rx Tretinoin 0.025% - 0.05%',
    purpose:
      'The gold standard dermatological active for acne, cellular turnover, fine line reduction, and dermal collagen synthesis.',
    evidenceSummary:
      'Binds to nuclear Retinoic Acid Receptors (RAR) and Retinoid X Receptors (RXR), directly modulating gene transcription. Accelerates epidermal cell division, normalizes desquamation, prevents microcomedone formation, upregulates Type I and III procollagen synthesis in dermal fibroblasts, and blocks matrix metalloproteinases (MMPs) that degrade existing collagen fibers.',
    usageInstructions:
      'Nighttime only. Apply a pea-sized amount over completely dry skin 20 minutes after cleansing. Begin 2 nights per week for 2 weeks, then every other night, progressing to nightly. Employ the "Sandwich Method" (Moisturizer -> Retinoid -> Moisturizer) to minimize initial retinization.',
    suitableSkinTypes: ['Acne-Prone', 'Aging / Photoaged Skin', 'Uneven Texture', 'Hyperpigmentation'],
    potentialIrritation:
      'High during initial 4-8 weeks ("retinoid dermatitis"): flaking, erythema, burning, and increased transepidermal water loss (TEWL). Strict daily sunscreen SPF 30+ is mandatory.',
    patchTestingAdvice:
      'Apply pea-sized amount to the lower jawline every 3rd night for 1 week before full facial application.',
    dermatologistReferralSigns:
      'Severe skin cracking, blistering, signs of secondary cutaneous bacterial infection, or during pregnancy/nursing (oral isotretinoin is strictly teratogenic; topical retinoids are contraindicated as a precautionary principle).',
    references: [
      {
        title: 'Topical tretinoin for photoaged skin',
        source: 'New England Journal of Medicine (NEJM)',
        year: 1993,
      },
      {
        title: 'Retinoids in the treatment of skin aging: an overview of clinical efficacy and safety',
        source: 'Clinical Interventions in Aging',
        year: 2006,
      },
    ],
    compatibility: {
      pairsWellWith: ['Ceramides', 'Hyaluronic Acid', 'Niacinamide', 'Centella Asiatica'],
      avoidSimultaneousWith: [
        'AHAs/BHAs on the exact same night (leads to severe barrier collapse)',
        'Direct sunlight without high-protection sunscreen',
      ],
      timeOfDay: 'PM',
    },
  },
  {
    id: 'azelaic_acid',
    name: 'Azelaic Acid',
    category: 'Dicarboxylic Acid / Anti-Inflammatory',
    commonConcentration: '10% OTC; 15% to 20% Prescription Gel/Cream',
    purpose:
      'Reduces inflammatory lesions in rosacea and acne, inhibits tyrosinase in hyperactive melanocytes, and normalizes follicular keratinization.',
    evidenceSummary:
      'Naturally occurring saturated dicarboxylic acid produced by Malassezia furfur. Competitively inhibits tyrosinase selectively in abnormal, hyperactive melanocytes without altering normal pigment (making it uniquely safe for high Fitzpatrick skin types IV-VI). Downregulates cathelicidin LL-37 and kallikrein-5 in facial rosacea, providing dramatic anti-erythema effects.',
    usageInstructions:
      'Apply a pea-to-dime-sized amount after cleansing. Can be used once or twice daily. Extremely well-tolerated compared to retinoids.',
    suitableSkinTypes: ['Rosacea', 'Post-Inflammatory Erythema (PIE)', 'Melasma', 'Acne-Prone', 'Sensitive Skin'],
    potentialIrritation:
      'Transient itching or mild stinging during the first 10 minutes of application, which typically resolves after 1-2 weeks of consistent use.',
    patchTestingAdvice:
      'Apply a small dab to the jawline for 24 hours. Rarely allergenic.',
    dermatologistReferralSigns:
      'Persistent severe facial flushing with ocular involvement (ocular rosacea requires immediate ophthalmologist/dermatologist evaluation).',
    references: [
      {
        title: 'Azelaic acid: evidence-based review of its mechanism of action and clinical efficacy in acne and rosacea',
        source: 'Journal of the American Academy of Dermatology (JAAD)',
        year: 2006,
      },
      {
        title: 'The role of azelaic acid in dermatology',
        source: 'Journal of Clinical and Aesthetic Dermatology',
        year: 2017,
      },
    ],
    compatibility: {
      pairsWellWith: ['Niacinamide', 'Hyaluronic Acid', 'Retinoids (synergistic PIH treatment)', 'Sunscreen'],
      avoidSimultaneousWith: ['Aggressive physical facial scrubs'],
      timeOfDay: 'Both',
    },
  },
  {
    id: 'ceramides',
    name: 'Ceramides (Ceramide NP, AP, EOP with Cholesterol & Free Fatty Acids)',
    category: 'Physiological Lipid Barrier Repair',
    commonConcentration: 'Formulated in physiological 3:1:1 or 1:1:1 molar ratios with cholesterol and free fatty acids',
    purpose:
      'Replenishes intercellular lipid matrix of the stratum corneum, halts transepidermal water loss (TEWL), and restores barrier integrity.',
    evidenceSummary:
      'Ceramides constitute approximately 50% of the lipid bilayers between corneocytes in healthy human stratum corneum. In atopic dermatitis, acne vulgaris, and barrier-disrupted skin, ceramide levels are precipitously depleted. Topical replenishment with equimolar ratios of ceramides, cholesterol, and free fatty acids accelerates epidermal barrier repair and restores microbial antimicrobial peptide defense.',
    usageInstructions:
      'Apply generously as the moisturizing step morning and evening, especially after chemical exfoliants, retinoids, or harsh climatic exposure.',
    suitableSkinTypes: ['All Skin Types', 'Compromised Skin Barrier', 'Eczema / Atopic Dermatitis', 'Post-Procedure'],
    potentialIrritation:
      'Zero irritation potential; biomimetic physiological lipids are native components of healthy human skin.',
    patchTestingAdvice:
      'Safe for virtually all individuals. Check carrier ingredients if prone to fungal acne or pore-clogging sensitivities.',
    dermatologistReferralSigns:
      'Lichenified skin, weeping eczematous plaques, or skin fissures requiring prescription topical calcineurin inhibitors or steroids.',
    references: [
      {
        title: 'Skin barrier function and the role of ceramides in skin health and disease',
        source: 'Journal of the American Academy of Dermatology',
        year: 2021,
      },
      {
        title: 'The role of ceramides in barrier function of healthy and diseased skin',
        source: 'American Journal of Clinical Dermatology',
        year: 2003,
      },
    ],
    compatibility: {
      pairsWellWith: ['All Skincare Actives (Niacinamide, Retinoids, Vitamin C, AHAs/BHAs, Sunscreen)'],
      avoidSimultaneousWith: [],
      timeOfDay: 'Both',
    },
  },
  {
    id: 'broad_spectrum_sunscreen',
    name: 'Broad-Spectrum Sunscreen UV Filters (Zinc Oxide, Avobenzone, Tinosorb S/M, Mexoryl)',
    category: 'Photoprotection (UVA & UVB)',
    commonConcentration: 'SPF 30 to SPF 50+ (with PA++++ or Critical Wavelength >= 370nm)',
    purpose:
      'Prevents solar photoaging (80-90% of all visible skin aging), collagen degradation, hyperpigmentation, actinic keratosis, and cutaneous melanoma/non-melanoma skin cancers.',
    evidenceSummary:
      'UVB (290-320 nm) causes direct cyclobutane pyrimidine dimer DNA damage and sunburn. UVA (320-400 nm) penetrates deeply into the dermis, generating reactive oxygen species that activate matrix metalloproteinases, destroying elastic and collagen fibers. A seminal Australian 4.5-year randomized trial demonstrated that daily broad-spectrum sunscreen application completely halts measurable skin aging and wrinkling compared to discretionary use.',
    usageInstructions:
      'Apply 1/4 teaspoon (approx. 1.25 ml / two finger lengths) to face and neck as the final morning step. Reapply every 2 hours during direct continuous sun exposure, profuse sweating, or swimming.',
    suitableSkinTypes: [
      'Non-negotiable for all human skin types and tones',
      'Mineral (Zinc Oxide/Titanium Dioxide) preferred for sensitive/rosacea skin',
      'Modern Chemical (Tinosorb, Uvinul, Mexoryl) preferred for zero white cast on deeper Fitzpatrick tones',
    ],
    potentialIrritation:
      'Mineral zinc oxide is naturally soothing and anti-inflammatory. Older chemical filters (oxybenzone, octinoxate) can occasionally cause contact dermatitis or eye stinging; modern European/Asian organic filters have superior safety and tolerability profiles.',
    patchTestingAdvice:
      'Apply to inner arm for 24 hours to test for vehicle or preservative contact sensitivity.',
    dermatologistReferralSigns:
      'New, changing, asymmetrical, or bleeding pigmented moles (ABCDE melanoma criteria); non-healing pearly papules (basal cell carcinoma).',
    references: [
      {
        title: 'Sunscreen and prevention of skin aging: a randomized trial',
        source: 'Annals of Internal Medicine',
        year: 2013,
      },
      {
        title: 'Sun protection by sunscreens and its evaluation',
        source: 'Photodermatology, Photoimmunology & Photomedicine',
        year: 2011,
      },
    ],
    compatibility: {
      pairsWellWith: ['Antioxidants (Vitamin C, Niacinamide, Ferulic Acid) which boost photoprotection'],
      avoidSimultaneousWith: ['Mixing directly into foundations or moisturizers in palm (dilutes SPF rating and disrupts the uniform protective film)'],
      timeOfDay: 'AM',
    },
  },
];

// -----------------------------------------------------------------------------
// STEP-BY-STEP CLINICAL SKINCARE ROUTINES (AM & PM)
// -----------------------------------------------------------------------------

export interface RoutineStep {
  stepNumber: number;
  name: string;
  category: string;
  purpose: string;
  instructions: string;
  recommendedIngredients: string[];
  cautionTips: string;
}

export interface SkincareRoutineTemplate {
  timeOfDay: 'AM' | 'PM';
  title: string;
  philosophy: string;
  steps: RoutineStep[];
}

export const AM_SKINCARE_ROUTINE: SkincareRoutineTemplate = {
  timeOfDay: 'AM',
  title: 'Evidence-Based Morning Protocol (Protection & Antioxidant Defense)',
  philosophy:
    'The morning objective is photoprotection, environmental shielding against free radicals, and non-greasy barrier preservation. Keep it minimalistic and focused.',
  steps: [
    {
      stepNumber: 1,
      name: 'Gentle Hydrating Cleanser',
      category: 'Cleansing',
      purpose: 'Removes nocturnal sebum, sweat, and residual nighttime actives without stripping natural lipids.',
      instructions:
        'Wet face with lukewarm water (never scalding hot). Massage a nickel-sized amount of a gentle non-foaming or low-foaming sulfate-free cleanser for 30-45 seconds. Rinse thoroughly and pat dry with a clean, dedicated face towel (do not rub). Dry skin types can simply splash with plain water.',
      recommendedIngredients: ['Glycerin', 'Ceramides', 'Coco-Glucoside', 'Thermal Spring Water'],
      cautionTips: 'Avoid harsh bar soaps with alkaline pH (>8.0), which destroy the skin acid mantle (pH 4.5-5.5).',
    },
    {
      stepNumber: 2,
      name: 'Optional Active / Antioxidant Serum',
      category: 'Targeted Treatment',
      purpose: 'Scavenges reactive oxygen species (ROS) produced by ultraviolet radiation and urban particulate matter.',
      instructions:
        'Apply 3-4 drops of Vitamin C (L-Ascorbic Acid 10-15%) or Niacinamide (2-5%) to completely dry skin. Pat gently across the forehead, cheeks, nose, and chin. Allow 60-90 seconds for absorption.',
      recommendedIngredients: ['L-Ascorbic Acid + Ferulic Acid', 'Niacinamide 2-5%', 'Centella Asiatica'],
      cautionTips: 'If using pure L-Ascorbic Acid, ensure product has not oxidized to a dark amber/brown color.',
    },
    {
      stepNumber: 3,
      name: 'Lightweight Non-Comedogenic Barrier Moisturizer',
      category: 'Hydration & Barrier',
      purpose: 'Provides physiological lipids and humectants to maintain hydration without clogging pores.',
      instructions:
        'Dispense a dime-sized amount. Spread evenly across face and neck. If your sunscreen is adequately moisturizing, individuals with oily skin can omit this step and progress directly to SPF.',
      recommendedIngredients: ['Hyaluronic Acid', 'Ceramide NP', 'Squalane', 'Glycerin', 'Panthenol (Pro-Vitamin B5)'],
      cautionTips: 'Avoid heavy occlusives (like petrolatum or shea butter) under daytime sun protection if oily.',
    },
    {
      stepNumber: 4,
      name: 'Broad-Spectrum Sunscreen SPF 30+ to 50+',
      category: 'Photoprotection (Crucial Step)',
      purpose: 'Shields skin against UVA/UVB photon-induced DNA thymine dimerization, photoaging, and hyperpigmentation.',
      instructions:
        'Apply the standard two-finger length (1/4 teaspoon for face and neck). Distribute dots across face and blend until completely invisible. Allow 10-15 minutes to form an even protective polymer lattice before sun exposure. Reapply every 2 hours during direct outdoor exposure.',
      recommendedIngredients: ['Zinc Oxide', 'Tinosorb S/M', 'Uvinul A Plus', 'Mexoryl SX/XL', 'Avobenzone'],
      cautionTips: 'Do not mix sunscreen with moisturizers or tint drops in your hand; this breaks the film lattice.',
    },
  ],
};

export const PM_SKINCARE_ROUTINE: SkincareRoutineTemplate = {
  timeOfDay: 'PM',
  title: 'Evidence-Based Evening Protocol (Cellular Repair, Desquamation & Barrier Reconstruction)',
  philosophy:
    'The nighttime objective is complete removal of lipophilic debris/sunscreen, followed by targeted dermatological active stimulation (retinoids/acids) and deep physiological lipid barrier recovery while sleeping.',
  steps: [
    {
      stepNumber: 1,
      name: 'First Cleanse: Emulsifying Cleansing Oil or Micellar Water',
      category: 'Double Cleansing',
      purpose:
        'Breaks down lipophilic compounds (water-resistant sunscreen filters, excess sebum, and particulate pollution) based on the "like dissolves like" principle.',
      instructions:
        'Dispense 1-2 pumps of cleansing oil onto DRY hands and massage onto a DRY face for 45-60 seconds. Add a splash of lukewarm water to emulsify the oil into a milky liquid. Rinse clean. Alternatively, use micellar water on a soft cotton pad without aggressive friction.',
      recommendedIngredients: ['Jojoba Oil', 'Caprylic/Capric Triglycerides', 'PEG-20 Glyceryl Triisostearate', 'Micellar Micelles'],
      cautionTips: 'Do not use raw food-grade cooking oils (like coconut oil or mustard oil), which are highly comedogenic and do not emulsify with water.',
    },
    {
      stepNumber: 2,
      name: 'Second Cleanse: Gentle Water-Based Cleanser',
      category: 'Water Cleansing',
      purpose: 'Washes away remaining emulsified oil, dissolved sweat, and water-soluble impurities.',
      instructions:
        'Lather a pea-sized amount with water in palms, massage gently over damp face for 30 seconds, and rinse completely with lukewarm water. Pat dry with a fresh towel.',
      recommendedIngredients: ['Sodium Cocoyl Isethionate', 'Glycerin', 'Allantoin'],
      cautionTips: 'Never scrub with abrasive mechanical brushes or rough washcloths, which produce epidermal micro-tears.',
    },
    {
      stepNumber: 3,
      name: 'Targeted Dermatological Treatment (Cycled Actives)',
      category: 'Cellular Turnover & Active Treatment',
      purpose: 'Stimulates cellular regeneration, clears follicular plugs, and promotes collagen remodeling.',
      instructions:
        'Alternate nights: Night A (Retinoid pea-sized amount), Night B (Chemical Exfoliant like Salicylic Acid or Azelaic Acid), Night C & D (Recovery nights with zero actives). For retinoids, wait 15 minutes after washing to ensure skin is dry, or apply over a light layer of moisturizer (the buffer method).',
      recommendedIngredients: ['Adapalene 0.1%', 'Tretinoin 0.025-0.05%', 'Retinaldehyde', 'Salicylic Acid 2%', 'Azelaic Acid 15%'],
      cautionTips: 'NEVER layer strong BHA, AHA, and Retinoids on top of each other on the same evening. Over-exfoliation triggers severe barrier breakdown.',
    },
    {
      stepNumber: 4,
      name: 'Barrier Recovery Moisturizer / Occlusive',
      category: 'Lipid Replenishment',
      purpose: 'Halts nocturnal transepidermal water loss and supplies the building blocks for overnight lipid matrix repair.',
      instructions:
        'Apply a generous nickel-sized amount over the face and neck. Gently press into skin. On recovery nights, very dry areas can be locked in with a micro-thin layer of petroleum jelly or healing balm.',
      recommendedIngredients: ['Ceramide NP/AP/EOP', 'Cholesterol', 'Free Fatty Acids', 'Colloidal Oatmeal', 'Centella Asiatica / Madecassoside'],
      cautionTips: 'Avoid slugging (thick petrolatum) directly over strong prescription retinoids or high-strength AHAs, as occlusion multiplies penetration and chemical burn risk.',
    },
  ],
};

// -----------------------------------------------------------------------------
// HAIRCARE & SCALP HEALTH GUIDELINES
// -----------------------------------------------------------------------------

export interface ScalpGuideline {
  scalpType: string;
  description: string;
  recommendedFrequency: string;
  rationale: string;
}

export const SCALP_WASHING_GUIDELINES: ScalpGuideline[] = [
  {
    scalpType: 'Oily Scalp (Hyperseborrhea)',
    description: 'Greasy roots within 24 hours of washing, flat hair, frequent itchiness or yellowish flakes.',
    recommendedFrequency: 'Daily or every other day (3 to 7 times per week)',
    rationale:
      'Sebum is an obligate lipid food source for lipophilic Malassezia yeasts. Leaving excess sebum on the scalp triggers oleic acid release, provoking seborrheic dermatitis, follicular inflammation, and telogen effluvium shedding.',
  },
  {
    scalpType: 'Normal to Combination Scalp',
    description: 'Scalp feels comfortable, hair looks balanced and starts showing mild oiliness after 2-3 days.',
    recommendedFrequency: 'Every 2 to 3 days (2 to 3 times per week)',
    rationale:
      'Removes atmospheric pollutants, shed corneocytes, and sweat without stripping protective natural lipids.',
  },
  {
    scalpType: 'Dry Scalp / Coarse, Curly Hair',
    description: 'Scalp feels tight, prone to fine dry white dust-like flaking, hair shaft lacks moisture.',
    recommendedFrequency: '1 to 2 times per week (with conditioning co-washes if necessary)',
    rationale:
      'Coarse and curly hair patterns have elliptical shafts that slow sebum migration down the fiber; excessive detergent exposure leads to cuticular fraying and breakage.',
  },
];

export const SCALP_HEALTH_SCIENCE = [
  {
    topic: 'Dandruff vs. Dry Scalp Differential Diagnosis',
    recommendation:
      'Identify the pathology before treating: True dandruff (Seborrheic Dermatitis) presents with greasy, yellowish, adherent flakes accompanied by erythema and pruritus. Dry scalp presents with tiny, dry, translucent, non-erythematous flakes.',
    scientificRationale:
      'Dandruff requires antifungal/keratolytic therapies (Ketoconazole 1-2%, Zinc Pyrithione 1%, Piroctone Olamine, Selenium Sulfide) left on the scalp for 3-5 minutes before rinsing. Dry scalp requires gentler syndet cleansers and humectant scalp serums.',
  },
  {
    topic: 'Temperature Management',
    recommendation: 'Wash hair with lukewarm or cool water; avoid scalding hot shower water.',
    scientificRationale:
      'Excessively hot water liquifies and strips the protective lipid envelope (18-MEA) of the hair cuticle and dehydrates the stratum corneum of the scalp, inducing reactive rebound irritation.',
  },
  {
    topic: 'Mechanical Friction & Traction Alopecia',
    recommendation:
      'Gently pat hair dry with a smooth microfiber towel or 100% cotton T-shirt. Detangle starting at the tips and moving toward the roots using a wide-toothed comb on wet conditioned hair.',
    scientificRationale:
      'Wet hair keratin swells and enters the beta-keratin conformation, increasing elasticity while drastically reducing tensile strength by up to 50%. Vigorous towel rubbing causes trichorrhexis nodosa (cuticle breakage). Tight buns/braids cause irreversible traction alopecia at the hairline.',
  },
];

// -----------------------------------------------------------------------------
// BEARD GROOMING & PSEUDOFOLLICULITIS BARBAE PREVENTION
// -----------------------------------------------------------------------------

export interface BeardIngrownProtocol {
  phase: string;
  protocol: string;
  clinicalExplanation: string;
}

export const BEARD_GROOMING_PROTOCOL: BeardIngrownProtocol[] = [
  {
    phase: '1. Pre-Shave Preparation',
    protocol:
      'Shave during or immediately after a warm shower. Apply a lubricating, non-foaming shaving cream or gel and allow it to sit on the facial hair for 2-3 minutes prior to the first stroke.',
    clinicalExplanation:
      'Warm water and steam hydrate the hair cortex, reducing the force required to cut the keratin fiber by approximately 65-70%. This prevents the razor from tugging or stretching the hair shaft.',
  },
  {
    phase: '2. The Blade Technique (Crucial for Men of Color & Coarse Hair)',
    protocol:
      'Strictly avoid multi-blade (3 to 5 blade) cartridge razors. Use a single-blade safety razor or an electric foil/clipper that cuts at 0.5-1.0mm stubble height. Shave EXCLUSIVELY with the direction of hair growth (with the grain). Never stretch the skin taut while shaving.',
    clinicalExplanation:
      'Multi-blade razors utilize the "hysteresis" mechanism: the first blade pulls the hair shaft outward, the second blade cuts it, and the hair snaps back beneath the follicular ostium with a sharp, beveled point. In curved or coarse hair, this sharp tip curls and penetrates the follicular wall, triggering Pseudofolliculitis Barbae (painful, inflammatory foreign-body granulomas and scarring).',
  },
  {
    phase: '3. Post-Shave & Active Prevention',
    protocol:
      'Rinse with cool water. Avoid alcohol-heavy burning aftershaves. Apply a soothing moisturizer with niacinamide or 1% hydrocortisone for acute irritation. Integrate a 2% Salicylic Acid (BHA) liquid or Azelaic Acid 10% on non-shaving nights.',
    clinicalExplanation:
      'Lipophilic salicylic acid exfoliates inside the follicular infundibulum, keeping the hair exit pathway unobstructed and preventing ingrown hair entrapment.',
  },
  {
    phase: '4. Beard Oil vs. Beard Balm Differentiation',
    protocol:
      'Use Beard Oil (Jojoba, Argan, Squalane) primarily to hydrate the underlying facial epidermis underneath the stubble. Use Beard Balm (Shea Butter, Beeswax) on longer hair shafts to provide styling control and seal the cuticular sheath.',
    clinicalExplanation:
      'Facial hair pulls moisture away from the skin surface through wicking action, creating "beard dandruff" (itchy, flaking skin under the beard). Carrier oils match natural sebum composition to restore epidermal barrier function.',
  },
];

// -----------------------------------------------------------------------------
// EVIDENCE-BASED ORAL HYGIENE PROTOCOL
// -----------------------------------------------------------------------------

export const ORAL_HYGIENE_PROTOCOL = {
  brushingProtocol: {
    technique: 'Modified Bass Technique with ultra-soft or soft bristles',
    frequency: 'Twice daily (Morning after waking and Night immediately before bed)',
    duration: '2 full minutes (timed 30 seconds per quadrant)',
    fluorideGuideline: 'Use a toothpaste containing 1,000 to 1,450 ppm fluoride (Sodium Fluoride or Stannous Fluoride)',
    spitDontRinseRationale:
      'THE CRUCIAL "SPIT, DO NOT RINSE" PROTOCOL: After brushing, spit out the excess toothpaste slurry, but DO NOT rinse your mouth with water or mouthwash. Rinsing immediately with water washes away the concentrated fluoride ions, terminating their ability to incorporate into enamel hydroxyapatite as acid-resistant fluorapatite.',
  },
  flossingProtocol: {
    frequency: 'Once daily (preferably at night prior to brushing)',
    technique: 'C-Shape Flossing or Interdental Brushes',
    clinicalBenefits:
      'A toothbrush reaches only 60% of tooth surfaces. The interproximal contact zones harbor anaerobic plaque biofilms (Streptococcus mutans, Porphyromonas gingivalis) responsible for interproximal caries and destructive periodontitis. Wrap the floss in a C-shape hugging the curve of the tooth and glide gently beneath the gingival sulcus.',
  },
  tongueScrapingProtocol: {
    toolType: 'Surgical stainless steel or medical-grade silicone tongue scraper',
    technique: 'Gently scrape from the posterior dorsum of the tongue forward to the tip in 2-4 smooth passes. Rinse the scraper under water between strokes.',
    mechanismOfAction:
      'Over 80-90% of physiological halitosis (bad breath) originates on the posterior dorsum of the tongue, where anaerobic bacteria degrade dietary proteins into Volatile Sulfur Compounds (VSCs) such as hydrogen sulfide and methyl mercaptan. Scraping physically debrides the desquamated epithelial cells and bacterial biofilm far more effectively than a toothbrush without damaging lingual filiform papillae.',
  },
};

// -----------------------------------------------------------------------------
// APPEARANCE & FACIAL ANATOMY: DEBUNKING VIRAL MYTHS
// -----------------------------------------------------------------------------

export interface MythDebunkingEntry {
  myth: string;
  claim: string;
  scientificReality: string;
  risksAndAdverseEffects: string;
  medicalConsensus: string;
}

export interface LegitimateAestheticsFactor {
  factor: string;
  anatomicalMechanism: string;
  evidenceBasedIntervention: string;
  realisticTimeline: string;
}

export const VIRAL_MYTH_DEBUNKING: MythDebunkingEntry[] = [
  {
    myth: 'Adult Facial Bone Restructuring & "Mewing" (Tongue Posture Restructuring Skull Bones)',
    claim:
      'Viral internet claims assert that forcefully pressing the tongue against the hard palate can expand the maxilla, move the cheekbones forward, widen the palate, and reshape the adult mandibular jawline.',
    scientificReality:
      'Anatomically and medically false in mature adults. In humans, the craniofacial sutures (including the midpalatal suture, zygomaticomaxillary, and pterygomaxillary sutures) undergo progressive interdigitation, ossification, and biological fusion during late adolescence (typically complete between ages 16 and 20). In adults, applying low-pressure continuous or intermittent tongue forces generates micro-strain that is several orders of magnitude below the mechanical threshold required to alter ossified skeletal architecture. True adult skeletal expansion requires surgically assisted rapid palatal expansion (SARPE) or orthognathic Le Fort osteotomies with rigid bone anchors.',
    risksAndAdverseEffects:
      'Aggressive tongue pressing and habitual clenching frequently induce Temporomandibular Joint (TMJ) internal derangement, disc displacement, masseter hypertrophy, dental tipping (proclination of upper incisors without bone expansion), anterior open bite, and chronic myofascial headache pain.',
    medicalConsensus:
      'American Association of Orthodontists (AAO): There is zero reputable scientific evidence that adult tongue posture alters craniofacial skeletal morphology. Proper resting tongue posture (tongue on roof of mouth, lips sealed, nasal breathing) is beneficial solely for airway patency and pediatric speech development, not adult bone remodeling.',
  },
  {
    myth: 'Jaw Exercisers / Chewing Silicon Devices to Create a "Chiseled Jawline"',
    claim:
      'Chewing high-resistance rubber balls or silicon blocks will give a square, hollow, aesthetic facial structure.',
    scientificReality:
      'Chewing targets the masseter and temporalis muscles. Hypertrophying the masseter muscle does NOT create a sharp, defined jawline; instead, it creates a widened, bulky lower face (benign masseteric hypertrophy), often creating a bottom-heavy or square appearance. Furthermore, it does not burn or spot-reduce submental or buccal facial fat.',
    risksAndAdverseEffects:
      'Severe TMJ arthralgia, articular disc dislocation, nocturnal bruxism, accelerated dental wear, fractured teeth, and tension headaches.',
    medicalConsensus:
      'Maxillofacial surgeons and dentists strongly advise against high-resistance jaw chewing devices due to the massive joint reaction forces transmitted into the delicate temporomandibular joint capsule.',
  },
];

export const LEGITIMATE_AESTHETICS_FACTORS: LegitimateAestheticsFactor[] = [
  {
    factor: '1. Systemic Body Fat Percentage (The Primary Governor of Facial Definition)',
    anatomicalMechanism:
      'Facial bone structure (mandibular ramus, mental protuberance, zygomatic arch) is anatomically covered by superficial fat compartments (submental fat, pre-platysmal fat, nasolabial fat, and buccal fat pads). You cannot spot-reduce facial fat. However, lowering systemic body fat percentage naturally reveals the underlying bone architecture, eliminating double-chin appearance and enhancing the mandibular angle.',
    evidenceBasedIntervention:
      'Achieve a sustainable, athletic, healthy systemic body fat percentage (typically 10-15% in biological males, 18-24% in biological females) through a structured caloric deficit, resistance training, and adequate dietary protein (1.6-2.2 g/kg).',
    realisticTimeline: '8 to 16 weeks of disciplined body recomposition.',
  },
  {
    factor: '2. Cervical Spine & Craniovertebral Posture (Forward Head Posture Correction)',
    anatomicalMechanism:
      'Chronic forward head posture (FHP / "tech neck") causes anterior translation of the cranium and cervical hyper-extension. This slacks the suprahyoid and infrahyoid musculature (mylohyoid, geniohyoid, digastric), causing the floor of the mouth to sag and submental soft tissues to fold anteriorly. This creates the optical illusion of a receding chin and double chin even in extremely lean individuals.',
    evidenceBasedIntervention:
      'Daily chin tucks (cervical retraction exercises), strengthening deep cervical flexors (longus capitis and colli), stretching suboccipitals and pectoralis minor, and optimizing workstation monitor ergonomics at eye level.',
    realisticTimeline: 'Immediate optical improvement; permanent postural remodeling in 4 to 8 weeks.',
  },
  {
    factor: '3. Fluid Dynamics & Sodium/Potassium Balance (Resolving Facial Edema / Puffiness)',
    anatomicalMechanism:
      'Transient facial puffiness and periorbital edema are caused by extracellular interstitial water retention. Common triggers include high sodium-to-potassium ratios, systemic dehydration (which causes compensatory aldosterone-driven water retention), alcohol-induced cutaneous vasodilation, and sleep deprivation.',
    evidenceBasedIntervention:
      'Maintain adequate hydration (2.5 to 3.5 liters of water daily), balance sodium with high-potassium whole foods (spinach, sweet potatoes, bananas, tender coconut water), eliminate alcohol consumption, and minimize ultra-processed meals.',
    realisticTimeline: '24 to 48 hours for rapid fluid balance normalization.',
  },
  {
    factor: '4. Circadian Sleep Architecture & Lymphatic Drainage',
    anatomicalMechanism:
      'Sleeping completely flat or prone with poor cervical support impairs facial venous and lymphatic drainage during the night, resulting in morning periorbital fluid pooling. Chronic sleep deprivation causes microvascular pooling under the thin (0.5mm) infraorbital skin, creating dark vascular under-eye circles.',
    evidenceBasedIntervention:
      'Consistently achieve 7 to 9 hours of quality sleep nightly. Sleep on your back with your head slightly elevated (10-15 degrees) on a supportive orthopedic pillow to facilitate gravity-assisted facial lymphatic drainage.',
    realisticTimeline: 'Immediate reduction in morning facial puffiness within 1-3 days.',
  },
  {
    factor: '5. Dermatological Collagen Health & Photoprotection',
    anatomicalMechanism:
      'Chronic unprotected ultraviolet radiation induces photoaging: solar elastosis degrades dermal collagen and elastin fibers, leading to skin laxity, jowling, and loss of jawline sharpness over time.',
    evidenceBasedIntervention:
      'Daily broad-spectrum SPF 30+ sunscreen, morning topical antioxidants (Vitamin C), and nighttime retinoid therapy (Tretinoin or Adapalene) to upregulate Type I procollagen synthesis and preserve dermal elasticity.',
    realisticTimeline: '3 to 6 months for measurable histological collagen remodeling.',
  },
];

// -----------------------------------------------------------------------------
// HELPER UTILITIES & SELECTORS
// -----------------------------------------------------------------------------

export function getSkincareIngredientById(id: string): SkincareIngredient | undefined {
  return SKINCARE_INGREDIENTS_LIBRARY.find((ing) => ing.id === id);
}

export function searchSkincareIngredients(query: string): SkincareIngredient[] {
  const q = query.toLowerCase().trim();
  if (!q) return SKINCARE_INGREDIENTS_LIBRARY;
  return SKINCARE_INGREDIENTS_LIBRARY.filter(
    (ing) =>
      ing.name.toLowerCase().includes(q) ||
      ing.category.toLowerCase().includes(q) ||
      ing.purpose.toLowerCase().includes(q) ||
      ing.suitableSkinTypes.some((t) => t.toLowerCase().includes(q))
  );
}

export function getActiveCompatibleIngredients(ingredientId: string): {
  pairsWellWith: string[];
  avoidSimultaneousWith: string[];
} {
  const ingredient = getSkincareIngredientById(ingredientId);
  if (!ingredient) {
    return { pairsWellWith: [], avoidSimultaneousWith: [] };
  }
  return ingredient.compatibility;
}
