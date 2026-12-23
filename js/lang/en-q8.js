// =============================================================
// en-q8.js — 英語の問題：第 8 章（有機リチウムと Grignard・有機銅と亜鉛・金属交換とカップリング）
// =============================================================
I18N.add('en', { q: {
  // ---------------- Undergrad I ----------------
  'c8-1-01': {
    q: "In the carbon–magnesium bond of CH₃–MgBr, toward which atom are the electrons shifted?",
    choices: ["Carbon", "Magnesium", "Neither of the two", "Only toward bromine"],
    explain: "Electronegativity is about 2.5 for carbon and about 1.3 for magnesium. The carbon, now rich in electrons, acts both as a nucleophile and as a base. Its charge is polarized the opposite way from the carbon of a C–Br bond.",
  },
  'c8-1-02': {
    q: "Which of these can't be used as the solvent for making a Grignard reagent?",
    choices: ["Ethanol", "Diethyl ether", "THF", "2-Methyl-THF"],
    explain: "A Grignard reagent immediately pulls the H off an O–H and turns into a hydrocarbon. Ethers have no H⁺ to give, and the lone pairs on their oxygen support magnesium and keep the reagent dissolved.",
  },
  'c8-1-03': {
    q: "Heavy water (D₂O) was added to PhMgBr. What is the product?",
    choices: ["Benzene with one ring H replaced by D", "Benzene with all six ring H replaced by D", "Biphenyl", "Phenol with an O–D group"],
    explain: "The carbon that carried magnesium takes D⁺ from D₂O. D enters only at that one position, so this is also used to check where, and how much, Grignard reagent has formed.",
  },
  'c8-1-04': {
    q: "Propylmagnesium bromide was added to dry ice (CO₂), followed by acidic workup. What is the product?",
    choices: ["Butanoic acid", "Propanoic acid", "1-Butanol", "Butanal"],
    explain: "The carbon attacks the carbon of CO₂ to give a carboxylate salt. The product has one more carbon than the original alkyl halide. The reaction stops at the salt, so no aldehyde or alcohol forms.",
  },
  'c8-1-05': {
    q: "PhMgBr was reacted with ethylene oxide, followed by acidic workup. What is the product?",
    choices: ["2-Phenylethanol", "1-Phenylethanol", "Benzyl alcohol", "Ethoxybenzene"],
    mols: ["Ethylene oxide"],
    explain: "The carbon attacks a CH₂ of the epoxide and opens the strained three-membered ring, giving a primary alcohol two carbons longer. With formaldehyde, the chain grows by one carbon.",
  },
  'c8-1-06': {
    q: "Lithium metal is often handled under argon rather than nitrogen. Why?",
    choices: ["Lithium reacts with nitrogen, too", "Nitrogen dissolves in lithium and explodes", "Argon keeps the lithium cold", "Argon catalyzes the reaction"],
    explain: "Even at room temperature, lithium slowly reacts with nitrogen to form lithium nitride, Li₃N. Among the alkali metals, only lithium does this. Argon is unreactive, and being heavier than air it tends to settle at the bottom of a vessel.",
  },
  'c8-1-07': {
    q: "A solution of n-butyllithium was spilled. What is the main reason you must not pour water on it?",
    choices: ["It reacts violently, giving heat and flammable butane", "It dissolves in water and turns into a strong acid", "It hardens on the water and forms a kind of lid", "It reacts with water and gives off toxic chlorine gas"],
    explain: "C₄H₉Li + H₂O → C₄H₁₀ + LiOH. The heat can ignite the butane and the hexane solvent. Cover the spill with dry sand or an extinguishing agent for metal fires.",
  },
  'c8-1-08': {
    q: "Which of these is a Gilman reagent (a lithium organocuprate)?",
    choices: ["(CH₃)₂CuLi", "CH₃MgBr", "CH₃Li", "(CH₃)₂Zn"],
    explain: "It is the lithium salt of a cuprate, an anion with two carbons on copper(I). CH₃MgBr is a Grignard reagent, CH₃Li is an organolithium and (CH₃)₂Zn is an organozinc.",
  },
  'c8-1-09': {
    q: "To make (CH₃)₂CuLi, what do you add to 1 equivalent of CuI?",
    choices: ["2 equivalents of CH₃Li", "1 equivalent of CH₃Li", "2 equivalents of CH₃I", "2 equivalents of CH₄"],
    explain: "The first equivalent gives CH₃Cu (a yellow solid) and LiI, and the second converts it to (CH₃)₂CuLi, which dissolves. It is sensitive to air and heat, so it is made at low temperature and used right away.",
  },
  'c8-1-10': {
    q: "(CH₃)₂CuLi was reacted with 1-bromobutane. What is the main product?",
    choices: ["Pentane", "Butane", "Octane", "1-Butene"],
    explain: "CH₃ takes the place of Br, carbon and all (the Corey–House synthesis). It is a way to join two alkane carbons exactly where you want. It works well with primary alkyl halides and tosylates.",
  },
  'c8-1-11': {
    q: "Benzoyl chloride was treated with (CH₃)₂CuLi at low temperature. What is the main product?",
    choices: ["Acetophenone", "2-Phenyl-2-propanol", "Benzaldehyde", "Toluene"],
    mols: ["Benzoyl chloride"],
    explain: "The Gilman reagent reacts at once with the highly reactive acid chloride but hardly at all, at low temperature, with the ketone that forms. So the reaction stops at the ketone. With excess CH₃MgBr it tends to go on to the tertiary alcohol.",
  },
  'c8-1-12': {
    q: "3-Buten-2-one was treated with (CH₃)₂CuLi and worked up. What is the main product?",
    choices: ["2-Pentanone", "2-Methyl-3-buten-2-ol", "3-Methyl-2-butanone", "2-Butanone"],
    mols: ["3-Buten-2-one"],
    explain: "CH₃ attaches not to the carbonyl but to the far carbon of the double bond (the β position). This is called 1,4-addition, or conjugate addition. The enolate that forms goes back to a ketone on workup.",
  },
  'c8-1-13': {
    q: "3-Buten-2-one was treated with CH₃Li and worked up. What is the main product?",
    choices: ["2-Methyl-3-buten-2-ol", "2-Pentanone", "3-Methyl-2-butanone", "3-Buten-2-ol"],
    mols: ["3-Buten-2-one"],
    explain: "Organolithiums mostly attack the carbonyl carbon directly (1,2-addition), and the double bond stays. (CH₃)₂CuLi gives 1,4-addition instead. It's the same CH₃, but change its metal partner and it attaches in a different place.",
  },
  'c8-1-14': {
    q: "Cyclohexene was treated with CH₂I₂ and Zn–Cu (the Simmons–Smith reaction). What is the product?",
    choices: ["Bicyclo[4.1.0]heptane", "Methylcyclohexane", "1-Methylcyclohexene", "Iodocyclohexane"],
    explain: "CH₂I₂ and zinc form ICH₂ZnI. Its CH₂ bridges both carbons of the double bond at once, making a three-membered ring (a cyclopropane).",
  },
  'c8-1-15': {
    q: "Which of these stays almost unreacted when (CH₃)₂CuLi is added at −78 °C?",
    choices: ["Ethyl benzoate", "Benzoyl chloride", "Benzoic acid", "3-Buten-2-one"],
    explain: "Gilman reagents react poorly with esters. Acid chlorides give ketones, enones give 1,4-adducts, and carboxylic acids hand over H⁺ and become salts. So you can react another part of a molecule and leave its ester alone.",
  },
  'c8-1-16': {
    q: "Bromobenzene and phenylboronic acid were heated with a Pd catalyst and a base. What is the product?",
    choices: ["Biphenyl", "Diphenyl ether", "Diphenylmethane", "Phenol"],
    mols: ["Phenylboronic acid"],
    explain: "This is Suzuki–Miyaura coupling. It joins a carbon bearing a halogen to a carbon bearing boron. Boronic acids tolerate water and air and have low toxicity, so the reaction is widely used in making drugs and more.",
  },
  'c8-1-17': {
    q: "The 2010 Nobel Prize in Chemistry went to Heck, Negishi and Suzuki. Which catalyst metal do their reactions share?",
    choices: ["Palladium", "Platinum", "Rhodium", "Titanium"],
    explain: "The prize was awarded “for palladium-catalyzed cross couplings in organic synthesis”. Pd shuttles between oxidation states 0 and +2 as it joins two carbons.",
  },
  'c8-1-18': {
    q: "Iodobenzene and methyl acrylate were heated with a Pd catalyst and a base (the Mizoroki–Heck reaction). What is the main product?",
    choices: ["Methyl (E)-cinnamate", "Methyl 3-phenylpropanoate", "Methyl benzoate", "Methyl 2-phenylacrylate"],
    mols: ["Methyl acrylate"],
    explain: "An H of the alkene is replaced by a phenyl group, which attaches to the uncrowded carbon far from the ester. The double bond remains, mainly in the trans form.",
  },
  'c8-1-19': {
    q: "In Sonogashira coupling, what is joined to the aryl halide?",
    choices: ["A terminal alkyne", "A boronic acid", "A terminal alkane", "A tertiary alcohol"],
    explain: "Using Pd and Cu catalysts and an amine, it forms a carbon–carbon bond at the C–H of a terminal alkyne. The product is Ar–C≡C–R. It is well suited to making molecules like straight, rigid rods.",
  },
  'c8-1-20': {
    q: "Which pairing of a coupling reaction with the element attached to the carbon being joined is correct?",
    choices: ["Suzuki–Miyaura: boron", "Negishi: tin", "Stille: magnesium", "Kumada–Tamao: zinc"],
    explain: "Correctly, Negishi uses zinc (or aluminum and others), Stille tin, Kumada–Tamao(–Corriu) magnesium, and Hiyama silicon. In all of them, the carbon is handed over to the catalyst metal.",
  },
  'c8-1-21': {
    q: "Pd(0) inserted into an Ar–Br bond to give Ar–Pd–Br. What is the oxidation state of Pd?",
    choices: ["+2", "0", "+1", "−2"],
    explain: "Both Ar and Br are counted as anionic ligands, so Pd is divalent. This step is called oxidative addition: “oxidative” because the oxidation state of Pd rises from 0 to +2.",
  },
  'c8-1-22': {
    q: "Adding MgBr₂ to PhLi gives PhMgBr and LiBr. What is this type of reaction called?",
    choices: ["Transmetalation", "Oxidative addition", "Reductive elimination", "Conjugate addition"],
    explain: "It is a reaction in which carbon changes the metal it is attached to. The metal decides how the carbon reacts. Swap to copper with CuI and you get a Gilman reagent; swap to zinc with ZnCl₂ and you get a gentle organozinc.",
  },
  // ---------------- Undergrad II ----------------
  'c8-2-01': {
    q: "In hexane at room temperature, in what form does n-butyllithium mainly exist?",
    choices: ["Hexamers, clusters of six", "Separate single monomers", "Dimers, two side by side", "Li⁺ and C₄H₉⁻ as free ions"],
    explain: "Several carbons share the job of supporting each electron-poor lithium. With no solvent to support lithium, the clusters are large. Octamers also appear on cooling, while in THF it exists as tetramers and dimers.",
  },
  'c8-2-02': {
    q: "Adding TMEDA to n-BuLi in hexane makes it more reactive. What does TMEDA do?",
    choices: ["Its two nitrogens hold Li and loosen the cluster", "It takes H⁺ from n-BuLi and activates it", "It reduces Li to lithium metal and removes it", "It binds the butyl group so it can't escape"],
    mols: ["TMEDA"],
    explain: "Its two nitrogens grip one Li between them (chelation). The hexamer breaks up into dimers, and the carbon of C–Li becomes more reactive. It can then remove even weakly acidic H atoms such as those of benzene.",
  },
  'c8-2-03': {
    q: "A Grignard reagent in ether is not a single species. Which equation shows the Schlenk equilibrium?",
    choices: ["2 RMgX ⇌ R₂Mg + MgX₂", "RMgX ⇌ R⁺ + MgX⁻", "RMgX + R–X ⇌ R–R + MgX₂", "2 RMgX ⇌ R–R + 2 MgX"],
    explain: "R and X keep changing places between magnesium atoms. If 1,4-dioxane is added, MgX₂ precipitates with the dioxane and the equilibrium moves to the right, giving a solution of R₂Mg.",
  },
  'c8-2-04': {
    q: "Which list runs from the strongest base to the weakest?",
    choices: ["t-BuLi > s-BuLi > n-BuLi", "n-BuLi > s-BuLi > t-BuLi", "s-BuLi > t-BuLi > n-BuLi", "t-BuLi > n-BuLi > s-BuLi"],
    explain: "Alkyl groups push electrons, so the more of them on a negatively charged carbon, the less stable it is. The order is the reverse of carbocation stability. t-BuLi catches fire as soon as it touches air and needs special care.",
  },
  'c8-2-05': {
    q: "Crotylmagnesium bromide (CH₃CH=CHCH₂MgBr) was reacted with acetone and worked up. What is the main product?",
    choices: ["2,3-Dimethyl-4-penten-2-ol", "2-Methyl-4-hexen-2-ol", "2-Methyl-2-heptanol", "2-Methyl-3-penten-2-ol"],
    explain: "The bond forms not at the carbon bearing magnesium but at the carbon on the other end (the γ position). The double bond shifts, and a branched product results. This is typical of allylic organometallics reacting with carbonyls.",
  },
  'c8-2-06': {
    q: "Benzonitrile was treated with EtMgBr, then worked up with aqueous acid. What is the product?",
    choices: ["Propiophenone", "3-Phenyl-3-pentanol", "Propanamide", "Benzaldehyde"],
    mols: ["Benzonitrile"],
    explain: "One addition gives an imine salt with a negative charge on nitrogen. Because of that charge, a second addition normally doesn't occur. Aqueous acid then hydrolyzes the imine to the ketone.",
  },
  'c8-2-07': {
    q: "LDA is a strong base, yet it hardly attacks carbonyl carbons. Why?",
    choices: ["Its two isopropyl groups get in the way", "Its nitrogen has no lone pair at all", "Its lithium is far away from nitrogen", "Carbonyl carbon is negatively charged"],
    mols: ["Diisopropylamine"],
    explain: "The bulky nitrogen can't approach a crowded carbon, but it can reach a small H sticking out on the outside. The conjugate acid, diisopropylamine, has a pKa of about 36, so LDA removes an α H from ketones and esters almost completely.",
  },
  'c8-2-08': {
    q: "Anisole was treated with n-BuLi, then with CO₂, followed by acidic workup. What is the main product?",
    choices: ["2-Methoxybenzoic acid", "3-Methoxybenzoic acid", "4-Methoxybenzoic acid", "Phenoxyacetic acid"],
    mols: ["Anisole"],
    explain: "The methoxy oxygen draws lithium in, and the H right next door (ortho) is removed. This is called ortho-lithiation. Unlike electrophilic substitution, it targets the ortho position alone.",
  },
  'c8-2-09': {
    q: "(E)-β-Bromostyrene was treated with (CH₃)₂CuLi. What is the main product?",
    choices: ["(E)-1-Phenylpropene", "(Z)-1-Phenylpropene", "3-Phenylpropene", "2-Phenylpropene"],
    mols: ["(E)-β-Bromostyrene"],
    explain: "CH₃ takes the place of Br while the double bond keeps its shape. A halogen on an sp² carbon can't be replaced by SN2, but a Gilman reagent can do it.",
  },
  'c8-2-10': {
    q: "(S)-2-Butyl tosylate was treated with Ph₂CuLi. What is the configuration of the 2-phenylbutane formed?",
    choices: ["R (inversion)", "S (retention)", "Racemic", "No stereocenter remains"],
    mols: ["(S)-2-Butyl tosylate"],
    explain: "The reagent attacks from the side opposite the leaving group, so the configuration inverts. Priorities are OTs > Et > Me in the starting material and Ph > Et > Me in the product. The order corresponds, so inversion turns S into R.",
  },
  'c8-2-11': {
    q: "Propylene oxide was treated with (CH₃)₂CuLi and worked up. What is the main product?",
    choices: ["2-Butanol", "2-Methyl-1-propanol", "1-Butanol", "2-Propanol"],
    mols: ["Propylene oxide"],
    explain: "Under basic conditions, the less substituted, less crowded carbon is attacked. CH₃ attaches to the CH₂, and oxygen stays on the CH.",
  },
  'c8-2-12': {
    q: "Me₂CuLi was added to 2-cyclohexenone and then, without adding water, Me₃SiCl. What is the main product?",
    choices: ["The silyl enol ether of 3-methylcyclohexanone", "The silyl ether of 1-methyl-2-cyclohexenol", "3-(Trimethylsilyl)cyclohexanone", "3-Methyl-2-cyclohexenone"],
    explain: "Silicon attaches to the oxygen of the enolate formed by 1,4-addition. The double bond ends up only between the enone's α carbon (C2) and the carbonyl carbon. It is a way to fix exactly which side the enolate is on.",
  },
  'c8-2-13': {
    q: "cis-2-Butene was subjected to the Simmons–Smith reaction. What is the main product?",
    choices: ["cis-1,2-Dimethylcyclopropane", "trans-1,2-Dimethylcyclopropane", "A 1:1 mixture of cis and trans", "1,1-Dimethylcyclopropane"],
    explain: "CH₂ adds to both carbons at once from the same face of the double bond, so the original cis or trans geometry is kept (stereospecific). What reacts is not a free carbene but a CH₂ bound to zinc (a carbenoid).",
  },
  'c8-2-14': {
    q: "For Negishi coupling, organozinc reagents R–ZnX can often be made even when the molecule contains an ester. Why?",
    choices: ["The C–Zn bond is weakly polar and hardly attacks esters", "The C–Zn bond is strongly polar, so the ester won't dissolve", "Zinc first converts the ester into a carboxylic acid", "Zinc reduces the ester all the way to an alcohol"],
    explain: "Zinc's electronegativity, about 1.65, is closer to carbon's than that of lithium (1.0) or magnesium (1.3). The carbon of C–Zn is that much milder, so esters and nitriles survive. It is still good at handing carbon to Pd.",
  },
  'c8-2-15': {
    q: "Starting from Pd(0), what is the order of steps in the catalytic cycle of Suzuki coupling?",
    choices: ["Oxidative addition → transmetalation → reductive elimination", "Transmetalation → oxidative addition → reductive elimination", "Reductive elimination → transmetalation → oxidative addition", "Oxidative addition → reductive elimination → transmetalation"],
    explain: "Pd inserts into Ar–X (0 → +2), receives a carbon from boron, then joins the two carbons and lets them go (+2 → 0). Back at Pd(0), it reacts with the next Ar–X.",
  },
  'c8-2-16': {
    q: "1-Bromo-4-chlorobenzene was reacted with PhB(OH)₂ (1 equiv) using Pd(PPh₃)₄ and a base. What is the main product?",
    choices: ["4-Chlorobiphenyl", "4-Bromobiphenyl", "p-Terphenyl", "3-Chlorobiphenyl"],
    mols: ["1-Bromo-4-chlorobenzene"],
    explain: "The usual rate order for oxidative addition is Ar–I > Ar–Br ≫ Ar–Cl. The weaker the C–X bond, the more easily Pd inserts. With a more active catalyst, the remaining Cl can be used in the next coupling.",
  },
  'c8-2-17': {
    q: "Suzuki coupling hardly proceeds without a base. What is the main reason?",
    choices: ["Carbon hardly moves from boron to Pd", "Pd can't insert into the Ar–Br bond", "The product can't leave the Pd with two carbons", "The biaryl product is broken down by acid"],
    explain: "The C–B bond is weakly polar, and a neutral boronic acid is reluctant to give up its carbon. HO⁻ from the base helps transmetalation by adding to boron to make a negatively charged boronate, or by replacing Br on Pd to make Pd–OH.",
  },
  'c8-2-18': {
    q: "What is the main purpose of adding a little CuI in Sonogashira coupling?",
    choices: ["To make a copper acetylide that passes easily to Pd", "To reduce the aryl halide to an arylcopper", "To oxidize the amine and remove it from the reaction", "To reduce the product's triple bond to a double bond"],
    explain: "When Cu⁺ binds the π electrons of the alkyne, its C–H becomes more acidic, and even a weak base such as an amine can remove H⁺. The copper acetylide then transmetalates with Pd. If air gets in, alkynes couple with each other as a side reaction (Glaser coupling).",
  },
  'c8-2-19': {
    q: "Bromobenzene and morpholine were reacted with a Pd catalyst, a bulky phosphine and NaOt-Bu. What is the product?",
    choices: ["N-Phenylmorpholine", "2-Phenylmorpholine", "Biphenyl", "tert-Butyl phenyl ether"],
    mols: ["Morpholine"],
    explain: "This is Buchwald–Hartwig amination. Carbon and nitrogen join on Pd and leave together. It can put an amine on a benzene ring even without electron-withdrawing groups, so it is used often in making drugs.",
  },
  'c8-2-20': {
    q: "Adding n-BuLi to bromobenzene at −78 °C gives PhLi and 1-bromobutane. Why does the reaction go to the right?",
    choices: ["Negative charge is more stable on an sp² carbon", "Butane becomes a gas and escapes from the flask", "PhLi doesn't dissolve in THF and precipitates", "1-Bromobutane reacts with water right away"],
    explain: "In halogen–lithium exchange, the equilibrium favors the more stable carbanion. The pKa of benzene is about 43, that of butane about 50. The exchange is very fast even at low temperature and is often over before addition or deprotonation.",
  },
  'c8-2-21': {
    q: "Adding ZnCl₂ to RLi gives RZnCl and LiCl. In which direction does carbon tend to move?",
    choices: ["From the less electronegative metal to the more electronegative", "From the more electronegative metal to the less electronegative", "From the metal of higher atomic weight to the one of lower", "From copper to metals such as lithium and magnesium"],
    explain: "Carbon forms a more covalent bond with a metal whose electronegativity is closer to its own, and Li⁺ binds Cl⁻ strongly. So transfer from Li or Mg to Zn, Cu, Sn or B is easy. Going the other way takes some trick, such as forming a more stable C–Li.",
  },
  'c8-2-22': {
    q: "Alkyl groups with an H on the carbon next to Pd's carbon (the β position), such as ethyl, are hard to couple. Which side reaction tends to occur?",
    choices: ["β-Hydride elimination gives an alkene", "The group leaves Pd as a carbocation", "Two Pd atoms attach and form a tetramer", "The β H is replaced by a halogen"],
    explain: "When Pd and the β H line up on the same side, H moves to Pd and the alkene departs. In the Mizoroki–Heck reaction, this very step makes the alkene product. Methyl and benzyl groups have no sp³ C–H at the β position, so it doesn't happen.",
  },
  // ---------------- Grad entrance exam ----------------
  'c8-3-01': {
    q: "When R–I is lithiated with t-BuLi, 2 equivalents of t-BuLi are used. Why?",
    choices: ["The second destroys the t-BuI by-product", "The first is always lost by reacting with the THF solvent", "Both t-Bu groups end up attached to R", "The first removes an α H from R–I"],
    explain: "If the t-BuI formed in the exchange is left there, it reacts with R–Li. The second equivalent of t-BuLi strips HI from t-BuI, turning everything into isobutene, isobutane and LiI. The reaction then can't run backward.",
  },
  'c8-3-02': {
    q: "Treating diisopropyl ketone with i-PrMgBr gives hardly any addition; 2,4-dimethyl-3-pentanol forms instead. Where did the added H come from?",
    choices: ["A β C–H of i-PrMgBr", "A C–H of the ether solvent", "An α C–H of the ketone", "The O–H of the workup water"],
    mols: ["Diisopropyl ketone", "2,4-Dimethyl-3-pentanol"],
    explain: "With crowded ketones, the β H moves to the carbonyl carbon through a six-membered transition state, releasing propene (Grignard reduction). Reagents with no β H, such as neopentyl types, can't do this. Enolization by removal of an α H also competes.",
  },
  'c8-3-03': {
    q: "A THF solution of n-BuLi gradually loses its strength at room temperature. What does the THF turn into?",
    choices: ["Ethylene and the enolate of acetaldehyde", "Butadiene and lithium hydroxide", "Only the lithium salt of 1-butanol", "Furan and lithium hydride"],
    mols: ["THF"],
    explain: "An H next to oxygen is removed, and the resulting anion splits by a retro-[3+2] cycloaddition. So in THF, n-BuLi is used cold and not kept for long. If by-products of acetaldehyde appear with no aldehyde in sight, suspect this.",
  },
  'c8-3-04': {
    q: "Old n-BuLi was quenched with water and the base formed was titrated with acid. This value alone overestimates the n-BuLi concentration. Why?",
    choices: ["Base already present, such as LiOH, is counted too", "Butane uses up some extra acid", "Lithium ions are counted as acid", "Water destroys only half of the n-BuLi"],
    explain: "What water and oxygen have spoiled is now LiOH or lithium butoxide. Both are bases, but the C–Li is gone. In a second sample, C–Li alone is destroyed first, for example with 1,2-dibromoethane, and the remaining base is subtracted (Gilman double titration).",
  },
  'c8-3-05': {
    q: "Which substituent directs lithium to the ortho position of a benzene ring most powerfully?",
    choices: ["–OCONEt₂", "–OCH₃", "–Cl", "–CF₃"],
    explain: "The carbonyl oxygen coordinates lithium firmly, and the electron-withdrawing effect makes the ortho H more acidic. Along with tertiary amides, the O-carbamate is one of the strongest directing groups (Snieckus). A strong base at low temperature avoids addition to the carbonyl.",
  },
  'c8-3-06': {
    q: "A solution of 1-fluoro-2-lithiobenzene was accidentally warmed from low temperature to room temperature. What forms first?",
    choices: ["Benzyne", "Fluorobenzene", "1,2-Difluorobenzene", "Phenyl cation"],
    explain: "The neighboring Li and F leave as LiF, giving benzyne with its triple bond. It is extremely reactive and goes on to react with the remaining organolithium and more, releasing heat, so keeping the solution cold is essential.",
  },
  'c8-3-07': {
    q: "“Schlosser's base”, n-BuLi mixed with t-BuOK, does something that n-BuLi alone hardly does. What?",
    choices: ["Removes a C–H proton of benzene", "Removes the O–H proton of phenol", "Adds to the C=O of acetone", "Removes the C–H proton of 1-hexyne"],
    explain: "Potassium leaves the negative charge on carbon nearly bare, and the basicity shoots up (a superbase, also called LICKOR). The pKa of benzene is about 43. The other three go quickly with n-BuLi alone.",
  },
  'c8-3-08': {
    q: "When an allylic Grignard reagent adds to a carbonyl, it tends to bond at the carbon far from the metal (the γ position). How is this explained?",
    choices: ["O binds Mg and it reacts through a six-membered ring", "The γ carbon always carries a positive charge", "The α carbon first becomes a carbocation", "A γ H first moves to the carbonyl oxygen"],
    explain: "Mg, O, C, C, C and C form a ring, bringing the γ carbon right beside the carbonyl carbon. As the bond forms, the double bond shifts to the other side. But when the partner is crowded and the addition is reversible, the linear product can increase.",
  },
  'c8-3-09': {
    q: "5-Methyl-2-cyclohexenone was treated with Me₂CuLi. What is the main product?",
    choices: ["trans-3,5-Dimethylcyclohexanone", "cis-3,5-Dimethylcyclohexanone", "trans-2,5-Dimethylcyclohexanone", "1,5-Dimethyl-2-cyclohexenol"],
    mols: ["5-Methyl-2-cyclohexenone"],
    explain: "In the half-chair ring, the 5-methyl group takes a nearly equatorial position. The new CH₃ approaches the β carbon axially, so that the ring can go straight into a chair. As a result, the two methyl groups are on opposite sides of the ring.",
  },
  'c8-3-10': {
    q: "What is a well-known advantage of having Me₃SiCl present during the 1,4-addition of a cuprate?",
    choices: ["The addition is greatly accelerated", "Only 1,2-addition takes place", "The cuprate becomes a Grignard reagent", "The enone is reduced beforehand"],
    explain: "A cuprate and an enone first form a reversible π complex. Me₃SiCl is thought to help things move forward by trapping the oxygen with silicon. Yields improve even with slow, crowded enones, and the product is a silyl enol ether.",
  },
  'c8-3-11': {
    q: "When the R group is precious, a cuprate with one R and one alkynyl group may be used instead of R₂CuLi. Why?",
    choices: ["The alkynyl stays on copper and only R is delivered", "The alkynyl transfers first and protects R", "The alkynyl oxidizes copper to the divalent state", "The alkynyl inverts the configuration of R"],
    explain: "With R₂CuLi only one of the two R groups is used, and the other is wasted. An sp carbon binds copper strongly and is slow to leave, which makes it an ideal “non-transferable ligand” (dummy ligand). 2-Thienyl and CN are also common choices.",
  },
  'c8-3-12': {
    q: "Treating a propargylic acetate (R–C≡C–CHR′–OAc) with Me₂CuLi brings about an SN2′-type reaction. What kind of product forms?",
    choices: ["An allene", "A conjugated diene", "A terminal alkyne", "A cyclopropene"],
    explain: "CH₃ attaches to the far carbon of the triple bond and acetate leaves, giving an allene with C=C=C. It occurs mainly from the side opposite the leaving group (anti), so the configuration of a stereocenter can be passed on to the axial chirality of the allene.",
  },
  'c8-3-13': {
    q: "2-Cyclohexenol was subjected to the Simmons–Smith reaction. On which side does the cyclopropane form, relative to OH?",
    choices: ["Mainly the same side as OH", "Mainly the side opposite OH", "Exactly half on each side", "On the O–H, not the double bond"],
    mols: ["2-Cyclohexenol"],
    explain: "Oxygen coordinates zinc and carries the CH₂ in to its own face. Going by crowding alone you'd expect the opposite side, but it's the reverse. The reaction is also much faster than for alkenes without OH.",
  },
  'c8-3-14': {
    q: "You want to add RLi to a ketone that enolizes easily. Why does it help to mix in anhydrous CeCl₃ first?",
    choices: ["It is less basic, so addition proceeds more readily", "It is more basic, so the α H is removed at once", "Ce first reduces the ketone to an alcohol", "RLi comes to add 1,4, as it does with copper"],
    explain: "These are organocerium reagents (Imamoto). Cerium binds oxygen readily and activates the carbonyl. It is weak at removing α H, so it adds even to crowded ketones prone to enolization or reduction. With enones it mainly gives 1,2-addition.",
  },
  'c8-3-15': {
    q: "An (E)-alkenylboronic acid and a (Z)-alkenyl bromide were joined by Suzuki coupling. What is the geometry of the conjugated diene?",
    choices: ["(E,Z): both keep their own geometry", "(E,E): both take the more stable form", "(Z,Z): both follow the side on Pd", "A mixture of all four isomers"],
    explain: "On sp² carbons, oxidative addition, transmetalation and reductive elimination all proceed with the double-bond geometry intact. So conjugated dienes of the desired shape can be made at will. This helps in the synthesis of insect pheromones, among others.",
  },
  'c8-3-16': {
    q: "9-BBN was added to 1-octene, then bromobenzene, Pd(dppf)Cl₂ and aqueous NaOH, with heating. What is the main product?",
    choices: ["1-Phenyloctane", "2-Phenyloctane", "1-Phenyl-1-octene", "1-Octanol"],
    explain: "The boron of 9-BBN attaches to the end carbon of the alkene. The resulting alkylborane can go straight into Suzuki coupling (B-alkyl Suzuki coupling). It is a standard way to join an sp³ carbon to an sp² carbon.",
  },
  'c8-3-17': {
    q: "The Mizoroki–Heck reaction of cyclohexene with iodobenzene first gives 3-phenylcyclohexene, not 1-phenylcyclohexene. Why?",
    choices: ["Pd and H can leave only from the same side", "Pd and H can leave only from opposite sides", "The phenyl group moves as a carbocation", "1-Phenylcyclohexene is an unstable alkene"],
    mols: ["3-Phenylcyclohexene", "1-Phenylcyclohexene"],
    explain: "Ph and Pd add to the same face of the double bond. The H left on the carbon bearing Ph is then on the side opposite Pd. In a ring it can't rotate into place, so the H that leaves is one on the other neighboring carbon, on the same side as Pd.",
  },
  'c8-3-18': {
    q: "You want to make a Grignard reagent from ethyl 4-iodobenzoate while keeping the ester. What is a good method?",
    choices: ["Add i-PrMgCl·LiCl at around −20 °C", "Heat with magnesium metal in ether", "Add 2 equiv of t-BuLi at room temperature", "Add a large excess of CH₃MgBr at room temperature"],
    mols: ["Ethyl 4-iodobenzoate"],
    explain: "Iodine–magnesium exchange is faster than addition to the ester, so at low temperature the two can coexist. LiCl breaks up the aggregated Grignard reagent and makes it more reactive (Knochel's “turbo Grignard”).",
  },
  'c8-3-19': {
    q: "In a Stille coupling with CH₂=CH–SnBu₃, what is transferred to Pd?",
    choices: ["The vinyl group", "A butyl group", "Vinyl and butyl in a 1:3 ratio", "The whole tin group"],
    explain: "Groups leave tin in the order alkynyl > alkenyl > aryl > allyl, benzyl > alkyl. Butyl groups hardly transfer, so they serve as mere attendants (dummies). Organotins are quite toxic, and removing the residue is a challenge.",
  },
  'c8-3-20': {
    q: "In coupling bromobenzene with s-BuMgCl, PdCl₂(dppf) gives s-butylbenzene in high yield. What is good about dppf?",
    choices: ["Its wide P–Pd–P angle speeds reductive elimination", "It falls off Pd easily and leaves metal particles", "It oxidizes magnesium and stops the reaction", "It replaces the β H of s-Bu with D beforehand"],
    explain: "With the two phosphorus atoms spread wide on Pd, the two carbons on the other side are pushed together and join more easily. And since neither phosphorus lets go, the vacant site needed for β-hydride elimination is hard to form (Hayashi and co-workers).",
  },
  'c8-3-21': {
    q: "Suzuki coupling of iodobenzene with PhB(OH)₂ was run under carbon monoxide (CO). What is obtained besides biphenyl?",
    choices: ["Benzophenone", "Phenyl benzoate", "Benzaldehyde", "Diphenylmethanol"],
    explain: "CO enters the Ph–Pd bond (insertion) to give PhCO–Pd, which then couples. The result is a ketone with one CO between the two carbons (carbonylative coupling).",
  },
  'c8-3-22': {
    q: "You want to make 1-phenylcyclohexene from cyclohexanone by Suzuki coupling. What should the ketone be converted to first?",
    choices: ["An enol triflate", "An ethylene acetal", "Cyclohexanol", "An oxime"],
    mols: ["Cyclohexanone", "1-Phenylcyclohexene"],
    explain: "A base makes the enolate, and PhNTf₂ or the like puts a triflyl group on oxygen. Pd can insert into C–OTf just as into C–Br, so the ketone carbon becomes a coupling partner with its double bond intact.",
  },
  // ---------------- PhD ----------------
  'c8-4-01': {
    q: "According to low-temperature NMR, in what form does t-BuLi mainly exist in THF?",
    choices: ["Monomer", "Tetramer", "Hexamer", "Octamer"],
    explain: "It is a tetramer in hydrocarbons and a dimer in diethyl ether. THF supports lithium firmly and the t-Bu group is crowded, so it comes apart completely. In the same THF, n-BuLi is a tetramer and dimer, and MeLi a tetramer.",
  },
  'c8-4-02': {
    q: "According to ⁶Li and ¹⁵N NMR by Collum and co-workers, in what form does LDA mainly exist in THF?",
    choices: ["A dimer with two THF attached", "A monomer with three THF attached", "A hexamer with no solvent attached", "An endless helical chain"],
    explain: "Two Li and two N form a four-membered ring, with one THF on each Li. In reactions it works in various forms, such as monomer or dimer, depending on conditions and partner. Traces of LiCl are also known to change the rate greatly.",
  },
  'c8-4-03': {
    q: "In the room-temperature ¹H NMR of allylmagnesium bromide, all four H of the CH₂ groups at both ends give the same signal. Why?",
    choices: ["Mg moves between both ends, and bonds rotate too", "Mg is fixed to the carbon in the middle", "Every allyl group has dimerized to 1,5-hexadiene", "All four H exchange with the H of the solvent"],
    explain: "If C–Mg stayed on one carbon, the H of CH₂Mg and the alkene H should appear separately. The 1,3-shift is so fast that they average out, giving a simple pattern: a 4H doublet and a 1H quintet.",
  },
  'c8-4-04': {
    q: "Lithiating N-Boc-pyrrolidine with s-BuLi and (−)-sparteine and trapping with Me₃SiCl gives a product of high ee (Beak). When is the configuration mainly decided?",
    choices: ["When one of two mirror-related H atoms is removed", "After the organolithium equilibrates at room temperature", "When Me₃SiCl reacts with sparteine", "When the Boc group is removed with acid"],
    mols: ["N-Boc-pyrrolidine"],
    explain: "The two H atoms on the same carbon are mirror images of each other (enantiotopic). s-BuLi, surrounded by sparteine, picks one of them to remove. At −78 °C, the organolithium can keep its configuration until it is trapped by an electrophile.",
  },
  'c8-4-05': {
    q: "t-BuLi was added to 6-iodo-1-hexene at −78 °C, TMEDA was added, and the mixture was warmed and then quenched with water (Bailey). What mainly forms?",
    choices: ["Methylcyclopentane", "Cyclohexane", "1-Hexene", "1,5-Hexadiene"],
    mols: ["6-Iodo-1-hexene"],
    explain: "The 5-hexenyllithium formed by iodine–lithium exchange adds to its own double bond on warming, giving cyclopentylmethyllithium (intramolecular carbolithiation). It resembles the 5-exo cyclization of radicals, but the product is a C–Li, so it can be joined to another electrophile.",
  },
  'c8-4-06': {
    q: "In ortho-lithiation and the like, the H removed may be one near a coordinating group, not the thermodynamically most acidic one. Which idea of Beak and Meyers explains this?",
    choices: ["CIPE (complex-induced proximity effect)", "HSAB principle (hard and soft acids and bases)", "The Curtin–Hammett principle", "The Hammond postulate"],
    explain: "The organolithium first coordinates to oxygen or nitrogen to form a complex, which brings the strong base right beside a particular H. So the H chosen by rate differs from the order of acidity. But some cases are said to be explained by the substituent's electron-withdrawing effect rather than coordination, and the debate continues.",
  },
  'c8-4-07': {
    q: "In 2007, Jones, Stasch and co-workers isolated a magnesium compound, protected by bulky ligands, that defied common wisdom. What was special about it?",
    choices: ["Magnesium(I) with an Mg–Mg bond", "Magnesium(IV) with an Mg=C double bond", "Magnesium(III) made of Mg–F bonds alone", "Magnesium(0) with no ligands at all"],
    explain: "Magnesium is almost always divalent. Reducing a divalent iodide with potassium gave a dimer, L–Mg–Mg–L, that is stable even at room temperature. The Mg–Mg distance is about 2.85 Å. It is used as a mild reducing agent that dissolves in organic solvents.",
  },
  'c8-4-08': {
    q: "In 1917, Schlenk and Holtz reported the first organolithium compounds. How did they make them?",
    choices: ["By treating organomercury compounds with lithium metal", "By treating alkyl chlorides with lithium metal", "By treating aryl iodides with n-BuLi", "By treating alkanes with lithium hydride"],
    explain: "The alkyl groups of R₂Hg move to lithium, a kind of transmetalation. Methyl-, ethyl- and phenyllithium were made this way. Organomercury compounds are very toxic. The convenient direct method from alkyl halides and lithium was spread by Ziegler and others around 1930.",
  },
  'c8-4-09': {
    q: "In 2007, Bertz, Ogle and co-workers used low-temperature NMR to catch a copper(III) intermediate in the 1,4-addition of a cuprate. What is the geometry around copper?",
    choices: ["Square planar", "Tetrahedral", "Linear", "Octahedral"],
    explain: "They mixed the reagents rapidly inside the NMR instrument (rapid injection NMR) and observed it at about −100 °C. Copper(III) has eight d electrons, the same as Pd(II). From here, reductive elimination joins the β carbon and CH₃.",
  },
  'c8-4-10': {
    q: "In 1941, Kharasch and Tawney found that adding about 1% of a certain salt to the reaction of isophorone with CH₃MgBr switched the main product from the 1,2-adduct to the 1,4-adduct. Which salt?",
    choices: ["CuCl", "NaCl", "AgCl", "LiCl"],
    mols: ["Isophorone"],
    explain: "A trace of copper takes CH₃, hands it to the β carbon, and returns to its original state. This was the starting point of organocopper chemistry. That Gilman reagents add 1,4 to enones was shown clearly by House and co-workers in the 1960s.",
  },
  'c8-4-11': {
    q: "Decamethyldizincocene, Zn₂(C₅Me₅)₂, reported by Carmona and co-workers in 2004, drew wide attention. Why?",
    choices: ["It was the first molecule with an unsupported Zn–Zn bond", "It was the first compound with tetravalent zinc", "It is a complex that sticks to magnets without iron", "It was the first organozinc that survives in water"],
    explain: "Two zinc atoms, sandwiched between five-membered rings, are joined directly. Their oxidation state is +1. It turned up unexpectedly in a study of the reaction of (C₅Me₅)₂Zn with diethylzinc. The Zn–Zn distance is about 2.3 Å.",
  },
  'c8-4-12': {
    q: "Adding an excess of 12-crown-4 to the reaction of Me₂CuLi with 2-cyclohexenone in ether stops the addition. What does this show?",
    choices: ["Li⁺ helps by drawing on the oxygen of the enone", "Li⁺ oxidizes copper to the trivalent state", "The crown ether reduces the enone", "The crown ether wraps up copper alone"],
    mols: ["12-Crown-4"],
    explain: "12-Crown-4 is the right size to wrap up Li⁺. When Li⁺ coordinates to the carbonyl oxygen, the enone accepts electrons more easily, and its cluster with the cuprate holds together. In ether, 1,4-addition is often faster than in solvents that wrap Li⁺ strongly.",
  },
  'c8-4-13': {
    q: "Diethylzinc alone hardly adds to benzaldehyde. With a little amino alcohol, the addition is fast. Why?",
    choices: ["Linear zinc bends and becomes more reactive", "The amino alcohol reduces the benzaldehyde", "Zinc leaves, producing an ethyl cation", "The ethyl group moves to the nitrogen"],
    explain: "Et–Zn–Et is linear, and its ethyl groups are poor nucleophiles. When nitrogen or oxygen binds, it bends, the C–Zn bonds lengthen slightly, and ethyl transfers more easily. In the mechanism of Noyori and co-workers, two zincs work together: one draws in the aldehyde, the other delivers ethyl. A chiral amino alcohol such as DAIB makes the addition enantioselective.",
  },
  'c8-4-14': {
    q: "One species is thought to form midway through iodine–lithium exchange, and the crystal structure of its C₆F₅ version has been determined. What is it?",
    choices: ["An ate complex with two carbons on iodine", "A cation with three carbons on iodine", "A carbene with two iodines on carbon", "A radical with two iodines on lithium"],
    explain: "It is an anion with R–I–R′ in a straight line and 10 electrons around iodine (hypervalent). In 1986 Farnham and Calabrese reported the crystal of the TMEDA-bound lithium salt of (C₆F₅)₂I⁻, and Reich caught Ph₂I⁻ in solution.",
  },
  'c8-4-15': {
    q: "Coupling optically active α-deuterated benzyl bromide (PhCHDBr) with Me₄Sn over a Pd catalyst gives PhCHDCH₃ with inverted configuration (Stille). How is this explained?",
    choices: ["Oxidative addition inverts; reductive elimination retains", "Oxidative addition retains; reductive elimination inverts", "Each of the two steps inverts once", "A carbocation forms and is attacked from one face"],
    explain: "Pd(0) attacks carbon from the side opposite Br, as in SN2. In reductive elimination, two neighboring carbons on Pd simply join, so the configuration doesn't change. If both steps inverted, the overall result would be retention.",
  },
  'c8-4-16': {
    q: "A Suzuki-type coupling reported in 2003 to proceed “without a transition metal” was later re-examined by the same group. What was the real catalyst?",
    choices: ["About 50 ppb of Pd in the sodium carbonate", "Hydrogen radicals made from water by microwaves", "A large amount of Ni powder in the boronic acid", "Silicic acid dissolved from the glass vessel"],
    explain: "This was the work of Leadbeater and co-workers. With ultrapure sodium carbonate, the reaction hardly proceeded. Even impurities at the ppb level (parts per billion) can be a catalyst. Before claiming “no catalyst”, trace metals in the reagents and vessels must be checked.",
  },
  'c8-4-17': {
    q: "In 2016, Thomas and Denmark used low-temperature NMR to catch the intermediates just before transmetalation in Suzuki coupling. What linkage did they have?",
    choices: ["Pd–O–B", "Pd–B", "Pd–C–O", "Pd–F–C"],
    explain: "Oxygen bridges Pd and boron and brings the aryl group close to Pd. Forms with three groups on boron and with four (boronates) were both found, and the aryl group transferred from either. Textbooks had drawn them for a long time, but nobody had seen them.",
  },
  'c8-4-18': {
    q: "Converting a fragile boronic acid to its MIDA boronate before Suzuki coupling can raise the yield (Burke). How does it work?",
    choices: ["It slowly releases the boronic acid, which is used before it breaks down", "It transmetalates with Pd as it is, faster than the free boronic acid", "It oxidizes Pd to the tetravalent state and prolongs the catalyst's life", "It destroys the aryl halide beforehand"],
    explain: "Nitrogen coordinates to boron, making it four-coordinate and filling its empty p orbital, so it doesn't couple under anhydrous conditions. A weak aqueous base hydrolyzes it slowly. It can be purified by chromatography and is used in syntheses that join building blocks one after another.",
  },
  'c8-4-19': {
    q: "In Ni-catalyzed couplings by Fu and co-workers, both enantiomers of a racemic secondary alkyl halide give a product of the same configuration. Why is the original configuration lost?",
    choices: ["The halogen leaves, giving a common radical", "Only one enantiomer reacts; the rest is discarded", "The product is racemized by the base", "SN2 inversion always occurs exactly twice"],
    explain: "In many cases, both enantiomers are thought to give the same radical (nearly planar at the center). Ni bearing a chiral ligand captures it and joins the carbon in one configuration. Such a reaction is called stereoconvergent. Unlike kinetic resolution, its yield isn't capped at 50%.",
  },
  'c8-4-20': {
    q: "The reaction that joins alkenyl halides and aldehydes with CrCl₂ gave results that varied with the batch of reagent. What was later found to be the cause?",
    choices: ["Traces of Ni were needed as a catalyst", "Traces of Fe were stopping the reaction", "Traces of water were needed as a catalyst", "Traces of Pt were destroying the aldehyde"],
    explain: "This is the Nozaki–Hiyama–Kishi reaction. Ni inserts into the C–X bond, and the resulting alkenylnickel hands its carbon to chromium by transmetalation. Today a little NiCl₂ is added. It picks out aldehydes even when ketones and esters are present, and was used to make complex molecules such as palytoxin.",
  },
  'c8-4-21': {
    q: "In 1972, Kumada, Tamao and co-workers and Corriu's group independently reported catalytic coupling of Grignard reagents with aryl halides. Which metal was the catalyst?",
    choices: ["Nickel", "Palladium", "Copper", "Ruthenium"],
    explain: "Nickel(II) complexes bearing phosphines, among others, were used. Earlier than Suzuki coupling (1979), it was one of the reactions that opened the age of cross-coupling. Nickel is cheap and reacts readily even with aryl chlorides.",
  },
  'c8-4-22': {
    q: "Bulky phosphines such as P(t-Bu)₃ help Pd insert even into unreactive aryl chlorides. What is the active form that inserts into the C–Cl bond?",
    choices: ["Pd(0) with just one phosphine", "Pd(0) with four phosphines", "Pd(IV) with two phosphines", "Pd(II) with three phosphines"],
    explain: "Because it is bulky, one phosphine comes off easily, leaving Pd with a single ligand (12 electrons). With so many vacant sites, the aryl chloride can approach. The phosphine is also electron-rich, which speeds the oxidative addition, in which Pd gives electrons to C–Cl. But other forms may be at work too, for example when the solvent coordinates to Pd.",
  },
} });
