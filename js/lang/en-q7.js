// =============================================================
// en-q7.js — 英語の問題：第 7 章（酸と塩基・脱離基とルイス酸・カルボカチオン）
// =============================================================
I18N.add('en', { q: {
  // ---------------- Undergrad I ----------------
  'c7-1-01': {
    q: "Which of these is the strongest acid?",
    choices: ["Trifluoroacetic acid", "Acetic acid", "Chloroacetic acid", "Ethanol"],
    explain: "Approximate pKa values: trifluoroacetic acid 0.5, chloroacetic acid 2.9, acetic acid 4.8, ethanol 16. The strongly electronegative fluorines withdraw electrons, diluting and stabilizing the negative charge of the carboxylate left after H⁺ is lost. The more stable the one left behind, the stronger the acid.",
  },
  'c7-1-02': {
    q: "Why is phenol (pKa ≈ 10) a much stronger acid than cyclohexanol (pKa ≈ 16)?",
    choices: ["The negative charge of phenoxide spreads into the ring", "Phenol has the smaller molecular weight", "The benzene ring pushes electrons strongly onto oxygen", "Cyclohexanol has no O–H bond"],
    mols: ["Phenol", "Cyclohexanol"],
    explain: "In the phenoxide ion left after H⁺ is lost, resonance spreads the negative charge to the ortho and para positions of the ring and stabilizes it. In the alkoxide of cyclohexanol, the charge stays on the single oxygen.",
  },
  'c7-1-03': {
    q: "Which is the strongest acid: HF, HCl, HBr or HI?",
    choices: ["HI", "HF", "HCl", "HBr"],
    explain: "Going down the periodic table, the H–X bond gets weaker and the resulting X⁻ gets larger, so its charge is more spread out and the acid is stronger. HF has a strong H–F bond and is a weak acid in water (pKa ≈ 3.2). Still, it soaks into the body and does harm, so it is dangerous even though it is weak.",
  },
  'c7-1-04': {
    q: "Which of these has the most acidic C–H bond?",
    choices: ["Acetylene", "Ethylene", "Ethane", "Cyclohexane"],
    explain: "Approximate pKa values: acetylene 25, ethylene 44, ethane 50. When the C–H carbon is sp hybridized, its s character is as high as 50%, so the electron pair left behind is held close to the nucleus and is stabilized.",
  },
  'c7-1-05': {
    q: "Acetic acid (pKa 4.8) and ammonia (pKa of its conjugate acid 9.2) were mixed in water. Where does the equilibrium lie?",
    choices: ["Toward acetate and ammonium ions", "Far toward acetic acid and ammonia", "Equal amounts of all four species", "Both are bases, so nothing happens"],
    explain: "Acid–base equilibria favor the side with the weaker acid and weaker base. NH₄⁺ (9.2) is a weaker acid than acetic acid (4.8), so the reaction goes to the right, with an equilibrium constant of 10 to the power (9.2 − 4.8), or about 25,000.",
  },
  'c7-1-06': {
    q: "Why is aniline a much weaker base than cyclohexylamine?",
    choices: ["The nitrogen lone pair is delocalized into the ring", "The nitrogen of aniline has no lone pair", "The benzene ring pushes electrons onto nitrogen", "Aniline has a larger number of N–H bonds"],
    mols: ["Aniline", "Cyclohexylamine"],
    explain: "The pKa of the conjugate acid is about 4.6 for aniline and about 10.6 for cyclohexylamine. The lone pair of aniline is in resonance with the ring, and that stabilization is lost when it takes up H⁺. Electron-withdrawing groups such as nitro make the base weaker still.",
  },
  'c7-1-07': {
    q: "How many times more readily does an acid of pKa 2 dissociate than one of pKa 5? (Ratio of Ka values)",
    choices: ["1000 times", "3 times", "30 times", "2.5 times"],
    explain: "Since pKa = −log Ka, lowering pKa by 1 makes Ka 10 times larger. A difference of 3 means 10³ = 1000 times.",
  },
  'c7-1-08': {
    q: "An aqueous solution of a weak acid HA was adjusted to a pH exactly equal to the pKa of HA. What is the ratio of HA to A⁻?",
    choices: ["1 : 1", "All HA", "All A⁻", "10 : 1"],
    explain: "pH = pKa + log([A⁻]/[HA]), so when pH = pKa exactly half is dissociated. At a pH 2 units above the pKa about 99% is A⁻, and 2 units below about 99% is HA.",
  },
  'c7-1-09': {
    q: "The OH of an alcohol hardly leaves as it is. Why does adding a strong acid make it leave more easily?",
    choices: ["It takes up H⁺ and can leave as neutral water", "The acid takes electrons from the carbon of the C–O bond", "The OH turns into O²⁻, an even stronger base", "Adding acid makes the solution much hotter"],
    explain: "HO⁻ is a strong base, so leaving with the electron pair is hard for it. Once it takes up H⁺, what leaves is stable, neutral water. This is the most familiar way to improve a leaving group.",
  },
  'c7-1-10': {
    q: "Which of these is a Lewis acid?",
    choices: ["BF₃", "NH₃", "CH₃OCH₃", "Cl⁻"],
    explain: "A Lewis acid accepts an electron pair. The boron of BF₃ has only 6 electrons and an empty p orbital. The other three donate a lone pair, so they are Lewis bases.",
  },
  'c7-1-11': {
    q: "What characterizes a good leaving group?",
    choices: ["Its conjugate acid is strong, and the anion is stable", "Its conjugate acid is weak, and the anion is a strong base", "Its bond to carbon is far stronger than other groups'", "It departs leaving the bonding pair on carbon"],
    explain: "A leaving group departs with both bonding electrons. The more stable it is afterward, that is, the weaker a base, the better. HI and TsOH are strong acids, so I⁻ and TsO⁻ are good leaving groups. H₂O is a weak acid, so HO⁻ is a poor one.",
  },
  'c7-1-12': {
    q: "Silver nitrate solution was added to an aqueous solution of a halide ion, and a yellow precipitate formed. Which ion was it?",
    choices: ["I⁻", "Br⁻", "Cl⁻", "F⁻"],
    explain: "AgI is yellow, AgBr is pale yellow (cream), and AgCl is white. AgF dissolves well in water, so it doesn't precipitate. In light, all of these precipitates form grains of silver and gradually darken.",
  },
  'c7-1-13': {
    q: "Silver nitrate in ethanol was added to each of these chlorides. Which gives a precipitate of AgCl fastest?",
    choices: ["tert-Butyl chloride", "1-Chlorobutane", "2-Chlorobutane", "Chlorobenzene"],
    explain: "Ag⁺ pulls on Cl⁻ and a carbocation forms (SN1 type). tert-Butyl chloride, which gives a stable tertiary cation, precipitates at once. Chlorobenzene hardly reacts even when heated.",
  },
  'c7-1-14': {
    q: "BF₃ and diethyl ether combine into a stable complex (BF₃·OEt₂). Which atom or group donates the electron pair?",
    choices: ["The oxygen of the ether", "The boron of BF₃", "A fluorine of BF₃", "An ethyl group of the ether"],
    mols: ["Diethyl ether"],
    explain: "A lone pair on the ether oxygen goes into the empty p orbital of boron. BF₃ is a gas and awkward to handle, but this complex is a liquid that can be measured out and used.",
  },
  'c7-1-15': {
    q: "When ammonia binds to BF₃, how does the geometry around boron change?",
    choices: ["From trigonal planar to tetrahedral", "From tetrahedral to trigonal planar", "From linear to trigonal planar", "It stays trigonal planar"],
    explain: "The boron of BF₃ is sp² hybridized and trigonal planar. When the electron pair of nitrogen enters the empty p orbital, boron has four bonds and becomes tetrahedral. The shape changes in the same way when a nucleophile binds to a carbocation.",
  },
  'c7-1-16': {
    q: "What is the geometry at the positive carbon of a carbocation such as CH₃⁺ or (CH₃)₃C⁺?",
    choices: ["Trigonal planar with an empty p orbital", "Pyramidal with a lone pair", "Linear with two empty p orbitals", "Tetrahedral with no empty orbital"],
    explain: "It has three bonds and only 6 electrons around it. It is sp² hybridized and planar, with an empty p orbital perpendicular to the plane. A nucleophile can approach from either face.",
  },
  'c7-1-17': {
    q: "The more alkyl groups it has, the more stable a carbocation is. What is the main reason?",
    choices: ["Neighboring C–H electrons flow into the empty p orbital", "Alkyl groups pull electrons strongly from the positive carbon", "Alkyl groups hydrogen-bond to nearby nucleophiles", "Alkyl groups hand H⁺ to the positive carbon"],
    explain: "Neighboring C–H and C–C σ bonds overlap with the empty p orbital and share their electrons (hyperconjugation). The more neighbors there are, the more the charge can be shared, so stability runs tertiary > secondary > primary.",
  },
  'c7-1-18': {
    q: "Where is the positive charge of the allyl cation (CH₂=CH–CH₂⁺)?",
    choices: ["Spread equally over the two end carbons", "Entirely on the middle carbon", "Only on the right-hand carbon drawn as CH₂⁺", "Spread in equal amounts over all three carbons"],
    explain: "In the resonance structures, the charge appears on one end carbon and then on the other. The two C–C bonds have the same length, too. A nucleophile can bind at either end.",
  },
  'c7-1-19': {
    q: "Which of these is the most stable carbocation?",
    choices: ["Trityl cation", "tert-Butyl cation", "Isopropyl cation", "Methyl cation"],
    explain: "The positive charge of the trityl cation spreads to the ortho and para positions of three benzene rings. It is so stable that its salts with BF₄⁻ and similar anions are sold as solid reagents.",
  },
  'c7-1-20': {
    q: "Why is the seven-membered tropylium ion (C₇H₇⁺) such a stable cation?",
    choices: ["It is aromatic, with 6 π electrons", "It is aromatic, with 7 π electrons", "Seven-membered rings have no strain at all", "Its positive charge is fixed on one carbon"],
    explain: "There are 6 π electrons in the p orbitals of seven carbons. This satisfies Hückel's 4n + 2 rule (n = 1). The positive charge is spread equally over all seven carbons.",
  },
  'c7-1-21': {
    q: "In a 1,2-hydride shift of a carbocation, what moves to the neighboring carbon?",
    choices: ["A hydrogen nucleus with both bonding electrons", "A hydrogen nucleus alone (H⁺)", "A hydrogen nucleus with one electron (H•)", "Two electrons alone"],
    explain: "H moves with both bonding electrons (as hydride, H⁻) into the empty p orbital next door. The original carbon, having lost the electron pair, becomes the new carbocation. The shift tends to go in the direction that gives a more stable cation.",
  },
  'c7-1-22': {
    q: "A tert-butyl cation meets water. What is the main final product?",
    choices: ["tert-Butyl alcohol", "tert-Butylamine", "Isobutane", "2-Butanol"],
    mols: ["tert-Butyl cation"],
    explain: "A lone pair on the oxygen of water binds to C⁺, and loss of H⁺ then gives the alcohol. Where there is plenty of water, ordinary carbocations bind to it right away.",
  },
  // ---------------- Undergrad II ----------------
  'c7-2-01': {
    q: "In water, HCl, HBr and HClO₄ all look equally strong as acids. Why?",
    choices: ["Each hands over all its H⁺, giving H₃O⁺", "They all have exactly the same true pKa", "None of them dissolves much in water", "Their anions are neutralized at once in water"],
    explain: "Any acid stronger than H₃O⁺ is converted entirely to H₃O⁺ in water, so differences in strength can't be seen (the leveling effect). To see them, use a solvent that accepts H⁺ less readily than water.",
  },
  'c7-2-02': {
    q: "Why can't sodium amide (NaNH₂) be used as a strong base in water?",
    choices: ["It takes H⁺ from water and leaves HO⁻", "NaNH₂ is completely insoluble in water", "NH₂⁻ acts as an acid in water", "NH₂⁻ escapes as nitrogen gas"],
    explain: "The pKa of NH₃ is about 38, and that of water about 16. NH₂⁻ takes H⁺ from water at once to become NH₃, leaving HO⁻. The strongest base usable in water is HO⁻, so NaNH₂ is used in liquid ammonia and the like.",
  },
  'c7-2-03': {
    q: "Why is p-nitrophenol (pKa 7.2) a stronger acid than m-nitrophenol (pKa 8.4)?",
    choices: ["The negative charge spreads onto the oxygens of the nitro group", "Para allows an intramolecular hydrogen bond", "A meta nitro group pushes electrons into the ring", "Para puts the nitro group farther from the oxygen"],
    mols: ["p-Nitrophenol", "m-Nitrophenol"],
    explain: "The nitro group withdraws electrons inductively from either position. From para (and ortho) it can also take the phenoxide's negative charge onto its oxygens by resonance. From meta, no such resonance structure can be drawn.",
  },
  'c7-2-04': {
    q: "The second pKa of maleic acid (cis) is about 6.2, higher than the 4.4 or so of fumaric acid (trans). What is the main reason?",
    choices: ["The monoanion is stabilized by an intramolecular H-bond", "Maleic acid is too insoluble in water to give up H⁺", "A cis double bond withdraws electrons less than a trans one", "Fumaric acid always loses both H⁺ at the same time"],
    mols: ["Maleic acid", "Fumaric acid"],
    explain: "After maleic acid loses its first H⁺, the remaining CO₂H and CO₂⁻ face each other and form a strong intramolecular hydrogen bond. Taking another H⁺ from there is hard. Bringing two negative charges close together also makes the second loss harder.",
  },
  'c7-2-05': {
    q: "Why is guanidine (pKa of conjugate acid ≈ 13.6) a much stronger base than ordinary amines?",
    choices: ["After it takes up H⁺, the charge spreads over 3 nitrogens", "All 3 nitrogens take up one H⁺ each at once", "The central carbon has a lone pair", "It is a small molecule and dissolves very well in water"],
    mols: ["Guanidine"],
    explain: "Three equivalent resonance structures can be drawn for the guanidinium ion. The side chain of arginine has this structure, and it is always positively charged in the body (pH ≈ 7).",
  },
  'c7-2-06': {
    q: "Why is pyridine (pKa of conjugate acid 5.2) a much weaker base than piperidine (11.1)?",
    choices: ["Its lone pair is in an sp² orbital with more s character", "Its lone pair is part of the aromatic 6π electrons", "Its nitrogen has no lone pair at all", "Its nitrogen has no H attached"],
    mols: ["Pyridine", "Piperidine"],
    explain: "The lone pair of pyridine sits in an sp² orbital in the plane of the ring and isn't counted among the π electrons. With its high s character it is held close to the nucleus and is less easily given to H⁺. It is in pyrrole that the lone pair is part of the aromatic 6π.",
  },
  'c7-2-07': {
    q: "When an amide such as N,N-dimethylacetamide is placed in a strong acid, where does H⁺ mainly attach?",
    choices: ["The carbonyl oxygen", "The nitrogen", "The carbonyl carbon", "A carbon of N–CH₃"],
    mols: ["N,N-Dimethylacetamide"],
    explain: "The nitrogen lone pair is in resonance with C=O. If H⁺ goes on oxygen, the resonance survives and O and N share the charge. If it goes on nitrogen, the resonance is cut off. The conjugate acid has a pKa around 0, so an amide is a far weaker base than an amine.",
  },
  'c7-2-08': {
    q: "The pKa of acetic acid is 4.8 in water but about 12 in DMSO. What is the main reason it is such a weak acid in DMSO?",
    choices: ["DMSO can't support acetate ion by hydrogen bonding", "DMSO is far worse than water at accepting H⁺", "Acetate ion loses its resonance in DMSO", "Acetic acid slowly decomposes in DMSO"],
    explain: "Water stabilizes anions by hydrogen bonding through its O–H. DMSO has no H to offer an anion, so acetate is nearly bare and destabilized. The difference is larger for anions whose charge is concentrated in one place. As for accepting H⁺, DMSO is actually better than water.",
  },
  'c7-2-09': {
    q: "In HSAB (hard and soft acids and bases) theory, which of these is a “soft” Lewis acid?",
    choices: ["Ag⁺", "H⁺", "Al³⁺", "BF₃"],
    explain: "Soft species are large, with easily distorted electron clouds. Soft acids go well with soft bases (I⁻, R₂S), and hard acids with hard bases (F⁻, RO⁻). The very insoluble AgI formed from Ag⁺ and I⁻ is one example.",
  },
  'c7-2-10': {
    q: "Adding AgBF₄ to an alkyl bromide R–Br makes a carbocation form more easily. What is the major driving force?",
    choices: ["Precipitation of poorly soluble AgBr", "A strong bond between BF₄⁻ and R⁺", "Electron donation from Ag⁺ to carbon", "Escape of AgBr as a gas"],
    explain: "Ag⁺ grips Br, stretches the C–Br bond, and precipitates as AgBr, so the reverse reaction doesn't occur. The BF₄⁻ that remains hardly binds at all, so the cation goes on to react with its next partner, such as the solvent.",
  },
  'c7-2-11': {
    q: "Anisole was treated with BBr₃, followed by aqueous workup. What are the main products?",
    choices: ["Phenol (and CH₃Br)", "Bromobenzene (and methanol)", "p-Bromoanisole", "Benzene (and methanol)"],
    mols: ["Anisole"],
    explain: "Once the ether oxygen binds to boron, it becomes a good leaving group. Br⁻ attacks the CH₃ by SN2 and CH₃Br departs. The C–O bond to the ring isn't cleaved because it is on an sp² carbon. This is the standard way to remove a methyl ether protecting a phenol.",
  },
  'c7-2-12': {
    q: "When a primary alkylamine reacts with NaNO₂ under acidic conditions, the amino group comes off right away. What actually leaves?",
    choices: ["N₂", "NH₃", "NH₂⁻", "NO₂⁻"],
    explain: "R–NH₂ is turned into an alkyldiazonium ion (R–N₂⁺). It leaves as N₂, a stable gas, so its leaving ability is extremely high. A carbocation forms, and mixtures of substitution, elimination and rearrangement products are common.",
  },
  'c7-2-13': {
    q: "Dilute ammonia water was added to precipitates of AgCl, AgBr and AgI. Which dissolves well?",
    choices: ["Only AgCl", "Only AgI", "AgBr and AgI", "All three"],
    explain: "NH₃ binds to Ag⁺ as [Ag(NH₃)₂]⁺, and AgCl dissolves. AgBr dissolves in concentrated ammonia water, but AgI, with its extremely low solubility, hardly dissolves. Sodium thiosulfate, used as photographic fixer, dissolves even AgI.",
  },
  'c7-2-14': {
    q: "Toward pyridine, Lewis acid strength runs BBr₃ > BCl₃ > BF₃. Why is BF₃ weak even though F is the most electronegative?",
    choices: ["Lone pairs on F flow into boron", "F is so large that pyridine can't get close", "The boron of BF₃ has no empty orbital", "F takes H⁺ from a C–H of pyridine"],
    explain: "In the textbook explanation, the 2p orbital of F is close in size to the 2p orbital of boron and overlaps with it well. The electron shortage is partly made up, and binding pyridine costs this overlap. With Cl and Br the overlap is smaller.",
  },
  'c7-2-15': {
    q: "According to HSAB theory, which is best suited to pulling F⁻ off an alkyl fluoride?",
    choices: ["BF₃", "Cu⁺", "Hg²⁺", "I₂"],
    explain: "F⁻ is a small, hard base, so it binds strongly to hard Lewis acids such as BF₃, SbF₅ and AlCl₃. For iodides and bromides, soft Ag⁺ works well. Choose the abstractor to match the halogen.",
  },
  'c7-2-16': {
    q: "2,3-Dimethyl-2,3-butanediol (pinacol) was heated with sulfuric acid. What is the major product?",
    choices: ["3,3-Dimethyl-2-butanone", "2,2,3,3-Tetramethyloxirane", "3,3-Dimethyl-2-butanol", "2,3-Dimethylbutane"],
    mols: ["Pinacol"],
    explain: "One OH leaves as water to give a tertiary cation, and a methyl group moves over from the neighboring carbon (pinacol rearrangement). The oxygen of the remaining OH takes on the resulting positive charge, and loss of H⁺ gives C=O.",
  },
  'c7-2-17': {
    q: "Which of these benzyl chlorides undergoes SN1 reaction fastest in aqueous acetone?",
    choices: ["p-Methoxy", "p-Nitro", "p-Chloro", "Unsubstituted"],
    explain: "A para methoxy group feeds an oxygen lone pair into the benzyl cation and takes on the positive charge. A nitro group withdraws electrons and destabilizes the cation.",
  },
  'c7-2-18': {
    q: "Which of these carbocations is the hardest to form (least stable)?",
    choices: ["Phenyl cation", "Benzyl cation", "Allyl cation", "tert-Butyl cation"],
    explain: "The empty orbital of the phenyl cation is an sp² orbital lying in the plane of the ring. It is perpendicular to the ring's π electrons, so resonance can't help. That is why chlorobenzene doesn't undergo SN1. Only diazonium salts, which lose N₂, can exceptionally give phenyl cations.",
  },
  'c7-2-19': {
    q: "Chloromethyl methyl ether (CH₃OCH₂Cl) is a primary chloride, yet it reacts very fast in an SN1-like way. Why?",
    choices: ["An oxygen lone pair takes on the positive charge", "Oxygen pushes electrons by the inductive effect", "Chlorine bonds to oxygen before it leaves", "The methyl group loses H⁺ and leaves first"],
    mols: ["Chloromethyl methyl ether"],
    explain: "When chloride leaves, it gives an oxocarbenium ion that can be written CH₃–O⁺=CH₂, in which every atom but H has an octet. The same kind of ion forms in reactions of acetals. This compound is strongly carcinogenic, so handle it with care.",
  },
  'c7-2-20': {
    q: "When the carbon just outside a four-membered ring becomes C⁺, a ring C–C bond tends to shift and expand the ring to five. What drives this?",
    choices: ["Relief of strain in the four-membered ring", "The four-membered ring becoming aromatic", "C⁺ being pushed out of the ring", "A five-membered ring having fewer carbons"],
    mols: ["1-Cyclobutylethanol"],
    explain: "Strain is about 110 kJ/mol in a four-membered ring and about 26 kJ/mol in a five-membered ring. A 1,2-alkyl shift moves a ring bond to C⁺, which brings one more carbon into the ring. Relief of strain can win even when the cation goes from tertiary down to secondary.",
  },
  'c7-2-21': {
    q: "Which of these does a carbocation normally NOT do?",
    choices: ["Nucleophilic attack on a carbonyl carbon", "Bonding with a nucleophile", "Losing H⁺ to become an alkene", "Rearranging by a 1,2-shift"],
    explain: "A carbocation is an electron-poor electrophile that receives an electron pair from its partner. Nucleophilic attack is for species that can donate an electron pair. The Friedel–Crafts reaction, in which it binds to the π electrons of a benzene ring, is another typical reaction of carbocations.",
  },
  'c7-2-22': {
    q: "tert-Butyl alcohol was treated with concentrated sulfuric acid in acetonitrile, followed by aqueous workup. What is the major product?",
    choices: ["N-tert-Butylacetamide", "tert-Butyl acetate", "N-Ethyl-tert-butylamine", "3,3-Dimethyl-2-butanone"],
    mols: ["tert-Butyl alcohol", "Acetonitrile"],
    explain: "The Ritter reaction. The nitrogen of acetonitrile captures the tert-butyl cation to give a nitrilium ion, and water adds to form the amide. It makes a nitrogen bearing a tertiary alkyl group, which SN2 can't do.",
  },
  // ---------------- Grad entrance exam ----------------
  'c7-3-01': {
    q: "What is the Hammett acidity function H₀ used for?",
    choices: ["Comparing how strongly concentrated acids donate H⁺", "Measuring the pH of dilute acids at any temperature", "Expressing how much of an acid dissolves in water", "Expressing how fast acid-catalyzed reactions run"],
    explain: "pH has meaning only in dilute aqueous solution. For concentrated acids, H₀ is found by measuring from absorption spectra how much of a weakly basic indicator has taken up H⁺. In dilute aqueous solution it coincides with pH, and the more negative it is, the stronger the acid.",
  },
  'c7-3-02': {
    q: "A “superacid” usually means an acid stronger than what?",
    choices: ["100% sulfuric acid", "Concentrated hydrochloric acid", "H₃O⁺", "100% nitric acid"],
    explain: "By Gillespie's definition, it is a Brønsted acid stronger than 100% sulfuric acid (H₀ ≈ −12). Fluorosulfuric acid (≈ −15), magic acid (FSO₃H and SbF₅) and fluoroantimonic acid (HF and SbF₅) are examples.",
  },
  'c7-3-03': {
    q: "Which solvent is suitable for telling apart the strengths of HClO₄, HBr and HCl?",
    choices: ["Acetic acid", "Water", "Ethanol", "Liquid ammonia"],
    explain: "Acetic acid accepts H⁺ less readily than water, so even strong acids can't hand it all over, and the order HClO₄ > HBr > HCl becomes visible (a differentiating solvent). In liquid ammonia, even acetic acid, a weak acid, hands over almost all of its H⁺.",
  },
  'c7-3-04': {
    q: "The conjugate acid of proton sponge, 1,8-bis(dimethylamino)naphthalene, has a pKa of about 12.1, so it is very basic for an aniline. What is the main reason?",
    choices: ["Lone-pair repulsion disappears once H⁺ sits in between", "Naphthalene pushes electrons strongly onto the nitrogens", "Each of the two nitrogens takes up its own H⁺", "The nitrogen lone pairs are delocalized into naphthalene"],
    mols: ["Proton sponge"],
    explain: "The two crowded lone pairs face and repel each other, and the naphthalene ring is distorted as well. When one H⁺ enters, an N–H⋯N hydrogen bond forms, relieving the repulsion and strain. Because of the crowding, H⁺ comes and goes slowly, and nucleophilicity is very low.",
  },
  'c7-3-05': {
    q: "Where in the molecule does DBU, a strong organic base, take up H⁺?",
    choices: ["The nitrogen of C=N", "The nitrogen with three single bonds", "The carbon of C=N", "Both nitrogens in equal proportion"],
    mols: ["DBU"],
    explain: "DBU is an amidine (N–C=N). When the C=N nitrogen takes up H⁺, the two nitrogens can share the positive charge. If the other nitrogen did, that resonance would be cut off. It is the same logic by which an amide takes up H⁺ on oxygen.",
  },
  'c7-3-06': {
    q: "The Hammett substituent constants of a methoxy group are σp = −0.27 and σm = +0.12. Why does the sign change?",
    choices: ["Resonance donation wins at para, inductive withdrawal at meta", "Inductive withdrawal wins at para, resonance donation at meta", "At meta it bumps sterically into the reaction site", "At para it hydrogen-bonds to the reaction site"],
    mols: ["p-Methoxybenzoic acid", "m-Methoxybenzoic acid"],
    explain: "Oxygen withdraws electrons through the σ bond and donates them through its lone pair. The donation reaches only the ortho and para positions directly. So m-methoxybenzoic acid is a stronger acid than benzoic acid, and p-methoxybenzoic acid a weaker one.",
  },
  'c7-3-07': {
    q: "Chiral phosphoric acids made from BINOL work well as asymmetric catalysts. How can one molecule line up two reaction partners?",
    choices: ["It has both an acidic O–H and a basic P=O", "Its phosphorus links two metals", "Phosphoric acid can release two H⁺", "Its naphthyl groups bond covalently to two substrates"],
    mols: ["Phosphoric acid framework"],
    explain: "The O–H activates a nitrogen such as that of an imine, while the P=O oxygen draws in the O–H or N–H of the nucleophile (a bifunctional catalyst). Large substituents at the 3,3′ positions of BINOL form walls that select the face. Akiyama's and Terada's groups reported it independently in 2004.",
  },
  'c7-3-08': {
    q: "In water methanol is the stronger acid, but in the gas phase tert-butyl alcohol is. Why does the order reverse in the gas phase?",
    choices: ["Large alkyl groups polarize and stabilize the charge", "Alkyl groups push electrons more strongly", "Methanol is always a dimer in the gas phase", "tert-Butyl alcohol loses H₂O at once"],
    explain: "In water, small CH₃O⁻ is tightly surrounded by water and stabilized. In the gas phase, where that help is missing, what counts is how the electron cloud of the alkyl group distorts (polarizes) to ease the negative charge. Brauman showed this by ion cyclotron resonance.",
  },
  'c7-3-09': {
    q: "In gold catalysis, why is AgSbF₆ usually added to Ph₃PAuCl?",
    choices: ["To pull off Cl⁻ and make cationic gold", "To reduce the gold to catalytic metal particles", "To oxidize the phosphine and strip it from gold", "To neutralize acid formed during the reaction"],
    explain: "AgCl precipitates and [Ph₃PAu]⁺ forms. SbF₆⁻ hardly coordinates, so alkynes and other substrates can approach the gold. AgOTf, AgBF₄ and AgNTf₂ are used for the same purpose.",
  },
  'c7-3-10': {
    q: "Why does SbF₆⁻ hardly bind to cations at all?",
    choices: ["Its negative charge is spread over 6 fluorines", "Sb has one lone pair", "Its negative charge is concentrated on Sb", "It is small and tightly surrounded by solvent"],
    explain: "It is octahedral, and the surroundings of Sb are filled with 6 F. The negative charge is spread thinly over the surface of a large ion, and F is reluctant to donate electron pairs. Even so, it can end up giving F⁻ to very strong cations.",
  },
  'c7-3-11': {
    q: "An alkyl iodide was treated with AgCN instead of NaCN. What is mainly formed?",
    choices: ["An isocyanide (R–N≡C)", "A nitrile (R–C≡N)", "A primary amine (R–NH₂)", "Only an alkene"],
    explain: "With NaCN, the carbon attacks to give a nitrile. In AgCN, silver blocks the carbon, so bonding occurs from the nitrogen side and the isocyanide predominates. It is a classic example of an ambident nucleophile, often explained by HSAB.",
  },
  'c7-3-12': {
    q: "In glycosylation with trichloroacetimidates (the Schmidt method), a little BF₃ or TMSOTf is enough. As what does the leaving group finally depart?",
    choices: ["Trichloroacetamide", "Trichloroacetate ion", "Chloroform", "Chloride ion"],
    mols: ["Trichloroacetimidate"],
    explain: "The Lewis acid activates the imidate by binding to its nitrogen. After leaving, it becomes a stable, neutral amide with a C=O. Its nucleophilicity is low, so it seldom gets in the way. There's no need for several equivalents of silver or mercury salts.",
  },
  'c7-3-13': {
    q: "Why is Meerwein's reagent, (CH₃)₃O⁺ BF₄⁻, a far stronger methylating agent than CH₃I?",
    choices: ["Its leaving group is neutral dimethyl ether", "BF₄⁻ turns the partner into a strong base", "All three methyl groups transfer at once", "Free CH₃⁺ is present in the solution"],
    mols: ["Trimethyloxonium ion"],
    explain: "Oxygen carries a positive charge, so what leaves is a stable, neutral molecule. It can methylate even the weakly nucleophilic oxygen of an amide. The counterion BF₄⁻ doesn't act as a nucleophile, so it can be isolated as a solid salt.",
  },
  'c7-3-14': {
    q: "Adding SbF₅ to HF raises its acid strength by orders of magnitude. What does SbF₅ do?",
    choices: ["It takes up F⁻ and disperses the negative charge", "It takes up H⁺ and increases the amount of F⁻", "It oxidizes HF to fluorine (F₂)", "It strengthens the hydrogen bonds between HF molecules"],
    explain: "SbF₅ is a very strong Lewis acid. It accepts F⁻ to become SbF₆⁻ (and Sb₂F₁₁⁻ and so on), spreading the negative charge widely. H⁺ is left supported only by HF, which is hardly basic at all, and is forced even onto weak bases.",
  },
  'c7-3-15': {
    q: "Treating a carboxylic acid with diazomethane (CH₂N₂) gives its methyl ester. What happens first?",
    choices: ["H⁺ moves from the acid to diazomethane", "CH₂N₂ adds to the carboxyl carbon", "CH₂ forms and inserts into the O–H bond", "Two acid molecules form an anhydride"],
    explain: "Taking up H⁺ gives CH₃–N₂⁺. It has N₂, the best of leaving groups, so the carboxylate immediately takes the CH₃ by SN2. Ordinary alcohols, being weakly acidic, don't react as they are. Diazomethane is toxic and can explode.",
  },
  'c7-3-16': {
    q: "In the ¹³C NMR of the tert-butyl cation in superacid, roughly where does the positively charged carbon appear?",
    choices: ["About 335 ppm", "About 30 ppm", "About 130 ppm", "About 205 ppm"],
    explain: "It is more than 100 ppm further downfield than the C=O of a ketone (about 205 ppm), because a carbon with an empty p orbital is strongly deshielded. Olah made long-lived carbocations in SbF₅ and observed them directly by NMR, which led to the 1994 Nobel Prize in Chemistry.",
  },
  'c7-3-17': {
    q: "Even in superacid at around −100 °C, the ¹H NMR of the 2-butyl cation shows only two kinds of signal (6H and 3H). Why?",
    choices: ["Fast 1,2-hydride shifts exchange C2 and C3", "The cations are firmly paired two by two", "It has all become tert-butyl cation before measurement", "Every H exchanges rapidly with the acid's H⁺"],
    explain: "When H goes back and forth between C2 and C3, the same structure comes back. This is faster than the NMR time scale, so the two CH₃ groups (6H) and the remaining 3H are each averaged. On warming, it gradually turns into the tert-butyl cation.",
  },
  'c7-3-18': {
    q: "Why is a carbocation with silicon at the β position (R₃Si–C–C⁺) stabilized?",
    choices: ["Electrons of the C–Si bond flow into the empty p orbital", "Silicon pulls electrons strongly from the positive carbon", "An H on silicon moves to the positive carbon", "A double bond forms between silicon and the α carbon"],
    mols: ["Allyltrimethylsilane"],
    explain: "A C–Si bond donates electrons more readily than C–H, so hyperconjugation is much stronger (the β-silyl effect). That is why, with allylsilanes and vinylsilanes, the site where the electrophile adds is fixed, and loss of the silyl group then gives the double bond (as in the Hosomi–Sakurai reaction).",
  },
  'c7-3-19': {
    q: "2-Methyl-1,1-diphenyl-1,2-propanediol was treated with cold sulfuric acid. What is the major product?",
    choices: ["3,3-Diphenyl-2-butanone", "2-Methyl-1,2-diphenyl-1-propanone", "2,2-Dimethyl-3,3-diphenyloxirane", "Benzophenone"],
    mols: ["Starting diol"],
    explain: "The OH on the carbon bearing two phenyl groups leaves first, because it gives the more stable cation (Ph₂C⁺). A methyl group then moves over from the neighboring carbon to give a ketone. Which OH leaves is settled first, so it is methyl that migrates, not phenyl, even though phenyl migrates more readily.",
  },
  'c7-3-20': {
    q: "Treating tetrahydrodicyclopentadiene (C₁₀H₁₆) with AlCl₃ gives adamantane (Schleyer). Why does it end up as adamantane?",
    choices: ["Repeated rearrangement settles on the most stable isomer", "Adamantane is the isomer that forms fastest", "AlCl₃ crystals act as a template for the cage", "C–C bonds break and the radicals join up"],
    explain: "1,2-Shifts of carbocations and hydride transfers take place reversibly, over and over. Of the C₁₀H₁₆ isomers, adamantane, built only of chair-form rings, is thermodynamically the most stable. It was an accidental discovery in 1957.",
  },
  'c7-3-21': {
    q: "pK_R⁺ describes the equilibrium between a carbocation R⁺ and water (R⁺ + H₂O ⇄ ROH + H⁺). What is a cation with a large pK_R⁺ like?",
    choices: ["In water, it is reluctant to become an alcohol", "In water, it becomes an alcohol at once", "In water, it never gives off any H⁺", "In water, it doesn't dissolve at all"],
    mols: ["Tropylium ion"],
    explain: "When pH equals pK_R⁺, R⁺ and ROH are 1:1. For the tropylium ion it is about +4.7, so in slightly acidic water most of it remains a cation. For the trityl cation it is about −6.6, so it becomes the alcohol unless it is in concentrated acid.",
  },
  'c7-3-22': {
    q: "1-(Aminomethyl)cyclohexanol was treated with NaNO₂ and acetic acid. What is the major product?",
    choices: ["Cycloheptanone", "Cyclohexanone", "Cyclohexanecarbaldehyde", "1-(Hydroxymethyl)cyclohexanol"],
    mols: ["1-(Aminomethyl)cyclohexanol"],
    explain: "The Tiffeneau–Demjanov rearrangement. The amino group becomes a diazonium, and a ring C–C bond shifts as N₂ leaves. The OH oxygen takes on the resulting positive charge, giving a ketone with a ring one carbon larger. It is a relative of the pinacol rearrangement.",
  },
  // ---------------- PhD ----------------
  'c7-4-01': {
    q: "In fluoroantimonic acid (a mixture of HF and SbF₅), in what form does H⁺ actually exist?",
    choices: ["Supported by HF, as H₂F⁺ and the like", "As bare H⁺ with nothing attached", "Bound directly to the antimony of SbF₅", "Taken into an H₂ molecule as H₃⁺"],
    explain: "There is no bare H⁺ in the liquid. It exists as pairs of cations supported by HF, such as H₂F⁺ and H₃F₂⁺, with anions such as SbF₆⁻ and Sb₂F₁₁⁻. The crystal structure of the salt of H₂F⁺ and Sb₂F₁₁⁻ has also been studied.",
  },
  'c7-4-02': {
    q: "What happened in Olah's laboratory in 1966 that gave the mixture of FSO₃H and SbF₅ the name “magic acid”?",
    choices: ["A candle put into it dissolved", "The glass bottle holding it vanished", "The colorless liquid turned rainbow when stirred", "A floor where it spilled smelled of flowers"],
    explain: "The long alkanes of the wax were cleaved and rearranged, and the signal of the tert-butyl cation appeared in the NMR. The name came from the fact that supposedly unreactive alkanes dissolved in the acid. It later became a trademark.",
  },
  'c7-4-03': {
    q: "The carborane acid H(CHB₁₁Cl₁₁) is far stronger than 100% sulfuric acid, yet it is called “strong but gentle”. Why?",
    choices: ["Its conjugate base hardly reacts at all", "It hands over H⁺ more slowly than other acids", "It turns into a weak acid as soon as it dissolves in water", "It absorbs heat while handing over H⁺"],
    explain: "This is Reed's acid. The negative charge is spread over a large cage, and the conjugate base has almost no nucleophilicity or oxidizing power. Unlike acids containing SbF₅, it causes no F⁻ transfer or oxidation. It can protonate benzene or C₆₀ without destroying them, and the salts can be isolated.",
  },
  'c7-4-04': {
    q: "Meldrum's acid (pKa ≈ 5 in water) is a far stronger acid than open-chain dimethyl malonate (≈ 13). What is the main cause?",
    choices: ["In the ring, the esters can only take the E conformation", "In the ring, the enolate becomes a 6π aromatic", "It has many oxygens and dissolves very well in water", "The two methyl groups pull electrons strongly from the ring"],
    mols: ["Meldrum's acid", "Dimethyl malonate"],
    explain: "Open-chain esters take the Z conformation, but in a six-membered ring they can only be E. In the E form the C–H bonds of the CH₂ overlap well with the C=O π*, and forming the enolate also eases dipole repulsion. This explanation comes from molecular orbital calculations, among other evidence.",
  },
  'c7-4-05': {
    q: "To make chiral phosphoric acids even more acidic, with what did Yamamoto's group replace the P–OH?",
    choices: ["P–NHSO₂CF₃", "P–NHCH₃", "P–SCH₃", "P–OCH₃"],
    explain: "These are N-triflyl phosphoramides. The strongly electron-withdrawing triflyl group takes on the negative charge of the conjugate base. They can activate even carbonyl compounds that phosphoric acids activate poorly, and were used for reactions such as the asymmetric Diels–Alder reaction of enones (2006).",
  },
  'c7-4-06': {
    q: "The conjugate acid of the uncharged base P4-t-Bu (a Schwesinger phosphazene base) has a pKa of about 42 in acetonitrile. What mainly makes it so strong?",
    choices: ["The charge spreads over many nitrogens and phosphorus atoms", "Phosphorus can release H⁻ using its empty orbitals", "One molecule takes up four H⁺ at once", "It reacts with acetonitrile and gives off NH₂⁻"],
    explain: "The positive charge is shared by the whole framework of linked P=N units and the dimethylamino groups around it. It is about 18 orders of magnitude stronger than DBU (≈ 24). Its crowded surroundings make it very weakly nucleophilic, and it can generate “naked” anions free of metal ions.",
  },
  'c7-4-07': {
    q: "Acidity increases from nitromethane to nitroethane to 2-nitropropane, yet HO⁻ removes H⁺ more and more slowly along the series. What is this called?",
    choices: ["The nitroalkane anomaly", "The leveling effect", "The kinetic salt effect", "The Marcus inverted region"],
    explain: "Stronger acids usually give up H⁺ faster. Here, the negative charge still sits on carbon in the transition state, and its delocalization into the nitro group lags behind. The methyl groups that stabilize the product are no help in the transition state.",
  },
  'c7-4-08': {
    q: "In 1932 Hammett and Deyrup determined an acidity function for sulfuric acid–water mixtures. What did they use as indicators of H⁺ uptake?",
    choices: ["Weak bases such as nitroanilines", "Plant dyes such as litmus", "Strong bases such as triethylamine", "Lactones such as phenolphthalein"],
    explain: "By linking indicators of gradually differing basicity, they built a single scale from dilute acid to 100% sulfuric acid. The pKa of each indicator is determined from that of the one before it (the overlap method).",
  },
  'c7-4-09': {
    q: "As a counterion for cationic metal catalysts, BArF⁻ ([B(3,5-(CF₃)₂C₆H₃)₄]⁻) is often preferred to BF₄⁻. Why?",
    choices: ["It hardly gives up F⁻, and it dissolves in organic solvents", "It coordinates strongly to the metal and protects the catalyst", "It dissolves well in water and is easy to wash out later", "It absorbs light and activates the metal catalyst"],
    explain: "The negative charge is hidden inside four large aryl groups. Its fluorines are in strong C–F bonds, so F⁻ is not readily abstracted as it is from BF₄⁻. Kobayashi, Sonoda and co-workers made it in the 1980s, and it later came into wide use in the chemistry of cationic complexes.",
  },
  'c7-4-10': {
    q: "Which NMR probe is used in the Gutmann–Beckett method for measuring Lewis acidity?",
    choices: ["³¹P of triethylphosphine oxide", "¹H of crotonaldehyde", "¹⁹F of fluorobenzene", "²⁹Si of tetramethylsilane"],
    explain: "When the P=O oxygen coordinates to a Lewis acid, the ³¹P signal shifts downfield, and the size of the shift is compared. Watching the ¹H of crotonaldehyde is the Childs method. The probes differ in hardness, so the two methods can give different orders.",
  },
  'c7-4-11': {
    q: "Bulky phosphines and B(C₆F₅)₃ can't bond even when mixed (a frustrated Lewis pair). What ability of this pair did Stephan's group show in 2006?",
    choices: ["Splitting H₂ reversibly", "Turning N₂ into ammonia", "Turning O₂ into singlet oxygen", "Turning CH₄ into ethane"],
    explain: "The phosphine's electron pair and boron's empty orbital face each other, unable to join hands. When H₂ comes in between, it splits into H⁺ and H⁻, giving a phosphonium and a hydridoborate. On warming it releases H₂, so it also catalyzes hydrogenation of imines and the like.",
  },
  'c7-4-12': {
    q: "The phenyl-λ³-iodanyl group, –I(Ph)X, is said to be about a million times better a leaving group than triflate (Ochiai). What is the main reason?",
    choices: ["Iodine can return to its stable monovalent state", "Iodine is a very heavy, large atom", "Iodine leaves just one electron on carbon", "The departed iodine is a very strong base"],
    explain: "The great driving force is giving up hypervalent bonding and returning (being reduced) to PhI, which has an octet. Ochiai called such a leaving group a hypernucleofuge. It makes substitution possible even at vinylic and alkynyl positions.",
  },
  'c7-4-13': {
    q: "Which scale expresses gas-phase Lewis acidity by the energy released on binding F⁻?",
    choices: ["Fluoride ion affinity", "Acceptor number (AN)", "Proton affinity (PA)", "Ionization potential (IP)"],
    explain: "It is abbreviated FIA. Species with values above that of SbF₅ (about 490–500 kJ/mol) are sometimes called “Lewis superacids”. F⁻ is a hard base, so this scale alone doesn't describe the strength of soft Lewis acids well.",
  },
  'c7-4-14': {
    q: "A silyl cation (R₃Si⁺) bound to neither solvent nor anion was first shown by a crystal structure in 2002. What was R?",
    choices: ["Mesityl", "Methyl", "Ethyl", "Phenyl"],
    explain: "Silicon cations are larger than carbon cations and strongly electrophilic, so they bind readily even to toluene or anions. The ortho methyl groups of three mesityl groups cover the silicon, and with a carborane anion the three-coordinate Mes₃Si⁺ could be isolated (Reed, Lambert and co-workers).",
  },
  'c7-4-15': {
    q: "Adding a catalytic amount of a phosphoramide (a Lewis base) to the weak Lewis acid SiCl₄ makes it activate aldehydes strongly (Denmark). Why?",
    choices: ["Cl⁻ leaves, and silicon becomes cationic", "The Lewis base neutralizes the acidity of SiCl₄", "The phosphoramide adds to the aldehyde", "SiCl₄ is reduced to Si₂Cl₆"],
    explain: "When the Lewis base binds, electrons on silicon are pushed toward chlorine and Cl⁻ leaves. The resulting hypervalent silicon cation is a stronger Lewis acid than SiCl₄ itself. With chiral phosphoramides, aldol and other reactions proceed with high ee.",
  },
  'c7-4-16': {
    q: "How is the bonding in CH₅⁺, methane with an added H⁺, explained?",
    choices: ["It has a bond in which 3 atoms share 2 electrons", "Carbon has five bonds of two electrons each", "CH₃⁺ and H₂ are held by ionic bonding alone", "H⁺ is bound to a lone pair on carbon"],
    explain: "Methane has no lone pair, so H⁺ shares the electrons of a C–H σ bond (a three-center two-electron bond). There are still 8 electrons around carbon. The H atoms constantly change places, and there is no fixed shape. If H₂ leaves, CH₃⁺ remains.",
  },
  'c7-4-17': {
    q: "When neopentane is put into superacid (FSO₃H–SbF₅), H⁺ adds to a C–C bond. Which pair of products forms?",
    choices: ["Methane and the tert-butyl cation", "Hydrogen and the neopentyl cation", "Ethane and the isopropyl cation", "Ethylene and propane"],
    mols: ["Neopentane"],
    explain: "H⁺ enters the C–C σ bond, which breaks by way of a three-center two-electron bond (protolysis). Methane departs, leaving a stable tertiary cation. This work by Olah showed that σ-bond electrons, too, act as a base.",
  },
  'c7-4-18': {
    q: "In X-ray structures of tert-butyl cation salts, the C–C bonds are about 1.44 Å, much shorter than ordinary single bonds. What does this show?",
    choices: ["Hyperconjugation gives the C–C bonds double-bond character", "The positive carbon has a tetrahedral shape", "The anion presses hard against the methyl groups", "One of the methyl groups has already lost H⁺"],
    explain: "The carbon framework is planar, and C–H σ electrons flow into the empty p orbital, strengthening the C–C bonds. Hollenstein and Laube determined the structure in 1993 using the Sb₂F₁₁⁻ salt.",
  },
  'c7-4-19': {
    q: "What shape is the hexamethylbenzene dication C₆(CH₃)₆²⁺, whose crystal structure was shown in 2017?",
    choices: ["A pentagonal pyramid", "A flat regular hexagon", "A triangular prism (prismane form)", "A boat (1,4-diene form)"],
    explain: "The carbon at the apex is surrounded by the five carbons of the basal ring and one methyl carbon (Malischewski and Seppelt). The bonds to the base are long, about 1.7 Å, and by electron count carbon isn't forming more than four bonds' worth.",
  },
  'c7-4-20': {
    q: "In Saunders' isotopic perturbation method, some H of a carbocation is replaced by D and the ¹³C NMR is measured. What can it distinguish?",
    choices: ["A fast equilibrium from a single symmetric structure", "A primary cation from a tertiary cation", "An R cation from an S cation", "A carbocation from a carbanion"],
    explain: "If two structures interconvert rapidly, D tips the equilibrium slightly, and signals that were averaged split widely. If there is one symmetric structure from the start, the splitting is small. It became evidence that the 2-norbornyl cation is nonclassical.",
  },
  'c7-4-21': {
    q: "Olah proposed different names for three-coordinate cations like R₃C⁺ and five-coordinate ones like CH₅⁺. What are they, in that order?",
    choices: ["Carbenium ion, carbonium ion", "Carbonium ion, carbenium ion", "Oxonium ion, carbenium ion", "Carbonium ion, oxocarbenium ion"],
    explain: "Until then, R₃C⁺ had been called a carbonium ion as well. As in ammonium, NH₄⁺, “-onium” refers to the species with the higher coordination number, so he used carbonium ion for CH₅⁺. Both together are called carbocations.",
  },
  'c7-4-22': {
    q: "Bridgehead cations are usually hard to form, yet the 1-adamantyl cation can be observed in superacid. Why?",
    choices: ["The cage can distort a little and approach planarity", "The bridgehead carbon has a lone pair", "F⁻ enters the cage and supports the charge", "The ring has opened into an open-chain cation"],
    explain: "In the small, rigid 1-norbornyl cation, C⁺ can't get close to planar. The adamantane cage, built of six-membered rings, can flatten a little around C⁺, and electrons of the parallel C–C bonds flow in as well. The ¹³C signal of C⁺ is at about 300 ppm.",
  },
} });
