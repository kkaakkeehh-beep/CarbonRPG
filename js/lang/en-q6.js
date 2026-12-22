// =============================================================
// en-q6.js — 英語の問題：第 6 章（酸化反応・自動酸化と酸化防止剤）
// =============================================================
I18N.add('en', { q: {
  // ---------------- Undergrad I ----------------
  'c6-1-01': {
    q: "What forms when a secondary alcohol is oxidized?",
    choices: ["A ketone", "An aldehyde", "A carboxylic acid", "An ether"],
    mols: ["2-Butanol"],
    explain: "The carbinol carbon of a secondary alcohol carries just one H. Lose it to form C=O and you have a ketone. The ketone carbon has no H left, so it can't be oxidized further without breaking a C–C bond.",
  },
  'c6-1-02': {
    q: "A primary alcohol was oxidized with Jones reagent (CrO₃ / H₂SO₄ / acetone). What is the major product?",
    choices: ["A carboxylic acid", "An aldehyde", "A ketone", "An alkene"],
    mols: ["1-Butanol"],
    explain: "Jones reagent contains water. The aldehyde that forms first is hydrated to a gem-diol, which is oxidized again to the carboxylic acid. To stop at the aldehyde, use water-free conditions (PCC, Swern, Dess–Martin and so on).",
  },
  'c6-1-03': {
    q: "tert-Butyl alcohol (2-methyl-2-propanol) was treated with PCC. What happens?",
    choices: ["Almost no oxidation", "It becomes a ketone", "It becomes an aldehyde", "It becomes a carboxylic acid"],
    mols: ["tert-Butyl alcohol"],
    explain: "Alcohol oxidation makes C=O by removing an H from the carbon bearing the OH. A tertiary alcohol has no H there, so ordinary oxidants don't oxidize it (though strongly acidic conditions can cause dehydration or C–C cleavage).",
  },
  'c6-1-04': {
    q: "Dess–Martin periodinane (DMP) is a compound of which element?",
    choices: ["Iodine (+5)", "Chromium (+6)", "Manganese (+7)", "Osmium (+8)"],
    explain: "DMP is a hypervalent iodine(V) compound. It is a mild oxidant that works at neutral pH and room temperature and stops at the aldehyde with primary alcohols, with no need for toxic metals such as chromium.",
  },
  'c6-1-05': {
    q: "Cyclohexene was treated with mCPBA. What is the major product?",
    choices: ["An epoxide", "A 1,2-diol", "A ketone", "Two aldehydes"],
    mols: ["Cyclohexene"],
    explain: "The terminal oxygen of the peracid (RCO₃H) is delivered electrophilically to the π electrons of the alkene. One oxygen bonds to both carbons of the C=C at once, giving a three-membered cyclic ether (an epoxide).",
  },
  'c6-1-06': {
    q: "cis-2-Butene was epoxidized with mCPBA. What forms?",
    choices: ["Only cis-2,3-dimethyloxirane (meso)", "Only trans-2,3-dimethyloxirane (racemic)", "A 1:1 mixture of cis and trans", "No epoxide"],
    explain: "Peracid epoxidation is concerted: oxygen bonds to both carbons in one step (the butterfly mechanism). The C–C bond never gets a chance to rotate, so the cis/trans relationship of the alkene is retained (stereospecific). cis-2-Butene gives the meso epoxide, trans-2-butene the racemate.",
  },
  'c6-1-07': {
    q: "Which alkene reacts fastest with mCPBA?",
    choices: ["2,3-Dimethyl-2-butene", "Ethene", "Methyl acrylate", "1-Hexene"],
    explain: "Peracids are electrophiles, so electron-rich alkenes react faster. Alkyl groups donate electrons, so more substituted alkenes are faster. Alkenes bearing an electron-withdrawing group such as an ester are far slower.",
  },
  'c6-1-08': {
    q: "An alkene was treated with OsO₄ (catalytic) and NMO. How are the two OH groups in the product related?",
    choices: ["On the same face (syn addition)", "On opposite faces (anti addition)", "It stays an epoxide, with no OH", "Two ketones form, with no OH"],
    explain: "OsO₄ adds [3+2] to the alkene to give a cyclic osmate ester. Both oxygens enter from the same face, so hydrolysis gives a syn-1,2-diol. NMO turns the reduced Os(VI) back into OsO₄, so only a catalytic amount of the expensive, highly toxic OsO₄ is needed (the Upjohn process).",
  },
  'c6-1-09': {
    q: "Cyclohexene was treated with cold, dilute, basic aqueous KMnO₄. What is the major product?",
    choices: ["cis-1,2-Cyclohexanediol", "trans-1,2-Cyclohexanediol", "Cyclohexanone", "Cyclohexene oxide"],
    explain: "As with OsO₄, syn addition through a cyclic manganate ester gives the cis diol. With heat or concentrated KMnO₄, the C=C is cleaved and oxidation goes all the way to adipic acid.",
  },
  'c6-1-10': {
    q: "2-Methyl-2-butene was ozonolyzed and then treated with dimethyl sulfide (Me₂S). What are the products?",
    choices: ["Acetone and acetaldehyde", "Acetone and acetic acid", "2-Butanone and formaldehyde", "Acetone only"],
    mols: ["2-Methyl-2-butene"],
    explain: "Ozonolysis cleaves the C=C and turns each carbon into C=O. With a reductive workup such as Me₂S, aldehydes stay aldehydes. With an oxidative workup (H₂O₂), aldehydes become carboxylic acids.",
  },
  'c6-1-11': {
    q: "1-Methylcyclohexene was ozonolyzed and treated with H₂O₂. What is the major product?",
    choices: ["6-Oxoheptanoic acid", "6-Oxoheptanal", "Cyclohexanone", "6-Hydroxyheptanoic acid"],
    mols: ["1-Methylcyclohexene"],
    explain: "The ring C=C is cleaved, giving a single open chain. The carbon bearing the methyl becomes a ketone and the carbon bearing H becomes an aldehyde, which the oxidative H₂O₂ workup takes on to the carboxylic acid. With Me₂S it would stop at 6-oxoheptanal.",
  },
  'c6-1-12': {
    q: "Acetophenone underwent Baeyer–Villiger oxidation with mCPBA. What is the major product?",
    choices: ["Phenyl acetate", "Methyl benzoate", "Benzoic acid", "4-Hydroxyacetophenone"],
    mols: ["Acetophenone"],
    explain: "Oxygen is inserted between the C=O and whichever of its two groups migrates more readily. Migratory aptitude: tertiary > secondary ≈ phenyl > primary > methyl. Phenyl moves onto oxygen, giving phenyl acetate.",
  },
  'c6-1-13': {
    q: "1,2-Cyclohexanediol was treated with NaIO₄ (sodium periodate). What forms?",
    choices: ["Hexanedial (OHC–(CH₂)₄–CHO)", "Adipic acid", "Cyclohexanone", "Cyclohexene oxide"],
    mols: ["1,2-Cyclohexanediol"],
    explain: "Periodate forms a cyclic ester with two neighboring OH groups and cleaves the C–C bond between them (the Malaprade reaction). Each carbon becomes C=O, so the ring opens to a dialdehyde.",
  },
  'c6-1-14': {
    q: "What does the Wacker process make industrially by oxidizing ethylene with PdCl₂ / CuCl₂ / O₂ / water?",
    choices: ["Acetaldehyde", "Ethylene oxide", "Ethanol", "Vinyl acetate"],
    explain: "Pd(II) adds water to ethylene and oxidizes it to acetaldehyde. Pd itself is reduced to Pd(0), CuCl₂ returns it to Pd(II), and O₂ returns the reduced Cu(I) to Cu(II). Ethylene oxide is made by a different process, with a silver catalyst and O₂.",
  },
  'c6-1-15': {
    q: "Which is a propagation step (a step that carries the chain) in autoxidation?",
    choices: ["R• + O₂ → ROO•", "ROOR → 2 RO•", "2 ROO• → non-radical products", "ArOH + ROO• → ArO• + ROOH"],
    explain: "There are two propagation steps. R• joins with O₂ to give ROO• (very fast), and ROO• abstracts a hydrogen from a neighboring R–H to give ROOH and a new R• (slow). Splitting ROOR is initiation; radicals combining with each other is termination. ArOH (a phenol) is an antioxidant that stops the chain.",
  },
  'c6-1-16': {
    q: "Which C–H is the weakest (easiest for a radical to abstract)?",
    choices: ["C3–H of 1,4-pentadiene (CH₂ between two C=C)", "The methyl C–H of propene (allylic position)", "A C–H of ethane", "A C–H of benzene"],
    mols: ["1,4-Pentadiene"],
    explain: "Approximate bond dissociation energies: C3–H of 1,4-pentadiene 320 kJ/mol, allylic 370, ethane 420, benzene 470. When H leaves the CH₂ between two double bonds (the bisallylic position), the radical is delocalized over five carbons by resonance and stabilized, so this bond breaks most easily.",
  },
  'c6-1-17': {
    q: "When BHT stops a chain, what does it hand to the peroxyl radical (ROO•)?",
    choices: ["A hydrogen atom (H⁺ + one e⁻)", "Just a proton (H⁺)", "A hydride (H⁻)", "Two electrons"],
    explain: "A hydrogen atom (H•) moves from the phenol O–H to ROO•, giving ROOH (hydrogen atom transfer). Of the two electrons in the O–H bond, one leaves with H and the other stays on oxygen. That unpaired electron spreads over the aromatic ring and is shielded by the tert-butyl groups, so this phenoxyl radical doesn't carry on the chain.",
  },
  'c6-1-18': {
    q: "What is a simple way to test whether peroxides have built up in old ether?",
    choices: ["Add potassium iodide and look for the color of iodine", "Add water and look for white cloudiness", "Put it in a flame and look for a green color", "See whether litmus paper turns red"],
    explain: "Peroxides oxidize I⁻ to I₂ (ROOH + 2 I⁻ + 2 H⁺ → ROH + I₂ + H₂O). The mixture turns yellow to brown, or blue-violet if starch is present. Commercial peroxide test strips work on the same idea. If you find peroxides, remove them before distilling.",
  },
  'c6-1-19': {
    q: "Why does an oil rich in linoleic acid develop a bad smell as it gets old?",
    choices: ["Autoxidation gives hydroperoxides, which break down to aldehydes", "The oil is hydrolyzed and releases glycerol", "The double bonds are hydrogenated to saturated fatty acids", "Light makes the oil undergo transesterification"],
    explain: "The CH₂ between two double bonds is autoxidized in air to a hydroperoxide. When this breaks down, it gives small aldehydes such as hexanal, the source of the smell of old oil.",
  },
  'c6-1-20': {
    q: "What does benzoyl peroxide (BPO) do when it is added to polymerize styrene?",
    choices: ["Initiator (O–O splits on heating to give radicals)", "Inhibitor (traps radicals and stops polymerization)", "Chain-transfer agent (shortens the chains)", "Crosslinker (joins chains to each other)"],
    mols: ["Benzoyl peroxide"],
    explain: "The O–O bond of BPO is weak and splits at around 70–100 °C into benzoyloxy radicals. These add to styrene and start a radical polymerization. BPO is one of the most familiar radical initiators.",
  },
  'c6-1-21': {
    q: "Which bond is the weakest?",
    choices: ["The O–O bond of a peroxide", "The C–C bond of ethane", "The O–H bond of water", "The C–H bond of methane"],
    explain: "Approximate bond dissociation energies: peroxide O–O 150, ethane C–C 380, water O–H 500, methane C–H 440 kJ/mol. O–O is weak because the lone pairs on the neighboring oxygens repel each other. That is why a little heat or light is enough to split a peroxide.",
  },
  'c6-1-22': {
    q: "Which is the right way to store a reagent that tends to form peroxides?",
    choices: ["Keep it cold and dark, and write the date it was opened", "Put it on a warm, sunny shelf", "If it solidifies, scrape it out with a metal spatula", "Concentrate it by distillation before storing it"],
    explain: "Heat and light split peroxides and start radical chains. Store the bottle somewhere cold and dark, write the opening date on it, and test the oldest ones first. Dried, solid peroxides can explode when scraped or knocked.",
  },

  // ---------------- Undergrad II ----------------
  'c6-2-01': {
    q: "Why is the Swern oxidation (DMSO / oxalyl chloride / Et₃N) run at −78 °C?",
    choices: ["The activated DMSO (a chlorosulfonium salt) decomposes on warming", "DMSO freezes and stops the reaction", "Et₃N would evaporate otherwise", "At room temperature the alcohol dehydrates to an alkene"],
    explain: "DMSO and oxalyl chloride give a chlorodimethylsulfonium salt, with loss of CO and CO₂. It is unstable: above about −60 °C it decomposes, and side products such as methylthiomethyl ethers increase. The alcohol is added cold, and Et₃N last, before warming.",
  },
  'c6-2-02': {
    q: "A molecule has both a primary and a secondary alcohol. Which conditions suit converting only the primary one to an aldehyde?",
    choices: ["TEMPO (catalytic) and NaOCl", "Jones reagent", "Hot KMnO₄", "Concentrated nitric acid"],
    explain: "NaOCl oxidizes TEMPO to an oxoammonium ion, which oxidizes the alcohol. The methyl groups around TEMPO make it bulky, so it selects the less hindered primary alcohol and oxidizes it faster (the Anelli oxidation).",
  },
  'c6-2-03': {
    q: "Which reagent oxidizes only allylic and benzylic alcohols, leaving ordinary alcohols alone?",
    choices: ["Activated MnO₂", "PCC", "Jones reagent", "NaIO₄"],
    explain: "Oxidation on the surface of activated MnO₂ involves radical-like cleavage of the C–H bond, so only allylic and benzylic alcohols, with their weak C–H bonds, are oxidized quickly. Saturated alcohols hardly react.",
  },
  'c6-2-04': {
    q: "The Parikh–Doering oxidation activates DMSO with SO₃·pyridine. In what way is it easier to handle than the Swern oxidation?",
    choices: ["It runs at 0 °C to rt, not −78 °C", "It gives no smelly side product", "It oxidizes tertiary alcohols too", "It runs in aqueous solution"],
    explain: "The activated DMSO is relatively stable, so the reaction runs at 0 °C to room temperature. The course is the same as in the Swern (an alkoxysulfonium, then an ylide that takes the H), so dimethyl sulfide, the source of the smell, still comes out.",
  },
  'c6-2-05': {
    q: "Cyclohexene was epoxidized with mCPBA and the ring was opened with dilute sulfuric acid. What is the major product?",
    choices: ["trans-1,2-Cyclohexanediol (racemic)", "cis-1,2-Cyclohexanediol (meso)", "Cyclohexanone", "It goes back to cyclohexene"],
    explain: "Water attacks the protonated epoxide from the side opposite the oxygen (backside attack). The two OH groups end up on opposite faces: the trans diol. The stereochemistry is the reverse of syn addition by OsO₄ or cold KMnO₄ (the cis diol).",
  },
  'c6-2-06': {
    q: "Limonene was treated with 1 equivalent of mCPBA. Which C=C is mainly epoxidized?",
    choices: ["The trisubstituted C=C in the ring", "The 1,1-disubstituted C=C outside the ring", "Both about equally", "Neither reacts"],
    mols: ["Limonene"],
    explain: "Peracids are electrophiles, so they attack the more alkylated (more electron-rich) C=C first. In limonene, the trisubstituted ring alkene is epoxidized faster than the disubstituted isopropenyl group outside it.",
  },
  'c6-2-07': {
    q: "Which conditions suit epoxidizing the C=C of an α,β-unsaturated ketone (enone)?",
    choices: ["Basic H₂O₂ (Weitz–Scheffer)", "mCPBA", "OsO₄ / NMO", "O₃, then Me₂S"],
    explain: "The electron-poor C=C of an enone reacts only slowly with electrophilic peracids. HOO⁻ adds in conjugate fashion to the β carbon, and the resulting enolate attacks the O–O oxygen intramolecularly, pushing out HO⁻ and closing the epoxide (nucleophilic epoxidation).",
  },
  'c6-2-08': {
    q: "In the Upjohn dihydroxylation with OsO₄ (catalytic) and NMO, what is the role of NMO?",
    choices: ["Returning reduced Os(VI) to OsO₄ (Os(VIII))", "Activating the alkene", "Protecting the diol that forms", "Neutralizing the reaction mixture"],
    explain: "After OsO₄ has given its oxygens to the alkene, it is left as Os(VI). NMO (N-methylmorpholine N-oxide) supplies an oxygen and returns it to Os(VIII), so only a little of the deadly, expensive OsO₄ is needed.",
  },
  'c6-2-09': {
    q: "Cyclohexene was ozonolyzed and then treated with NaBH₄. What forms?",
    choices: ["1,6-Hexanediol", "Hexanedial", "Adipic acid", "cis-1,2-Cyclohexanediol"],
    explain: "Reductive workup of the ozonide with NaBH₄ takes the carbonyls formed by the cleavage straight on to alcohols. By changing the workup you can choose the aldehyde (Me₂S), the carboxylic acid (H₂O₂) or the alcohol (NaBH₄).",
  },
  'c6-2-10': {
    q: "Ozonolysis of an alkene (Me₂S workup) gave 2,5-hexanedione and nothing else. What was the alkene?",
    choices: ["1,2-Dimethylcyclobutene", "1,2-Dimethylcyclohexene", "2,5-Dimethyl-2,4-hexadiene", "3-Hexene"],
    mols: ["2,5-Hexanedione"],
    explain: "The only product is one chain with a ketone near each end, so the starting material was a ring with one C=C. Each C=O carbon bears a methyl and CH₂CH₂ lies between them, so it was the four-membered 1,2-dimethylcyclobutene. 1,2-Dimethylcyclohexene would give 2,7-octanedione.",
  },
  'c6-2-11': {
    q: "2-Methylcyclohexanone underwent Baeyer–Villiger oxidation with mCPBA. What is the major product?",
    choices: ["The lactone with O between the methyl-bearing carbon and C=O", "The lactone with O between CH₂ and C=O", "2-Methylcyclohexene", "No reaction"],
    explain: "The secondary carbon (CH(CH₃)) migrates more readily than the primary CH₂. It moves onto oxygen, so the oxygen ends up between the more substituted carbon and C=O. The configuration of the migrating carbon is retained.",
  },
  'c6-2-12': {
    q: "In the Wacker oxidation, where does the oxygen of the new carbonyl group come from?",
    choices: ["Water", "O₂", "CuCl₂", "The chlorine of PdCl₂"],
    explain: "Water attacks the alkene coordinated to Pd(II) as a nucleophile (oxypalladation). After β-hydride elimination and further steps, the oxygen of water becomes the carbonyl oxygen. O₂ is used to reoxidize copper, and copper to reoxidize Pd(0).",
  },
  'c6-2-13': {
    q: "What happens to an alkene when OsO₄ (catalytic) and NaIO₄ are used together (the Lemieux–Johnson oxidation)?",
    choices: ["C=C is cleaved to two carbonyls", "It stops at the syn-1,2-diol", "It becomes an epoxide", "It is reduced to an alkane"],
    explain: "OsO₄ makes the diol, and NaIO₄ cleaves the diol into carbonyls. NaIO₄ also returns Os(VI) to OsO₄. You get the same products as ozonolysis with a reductive workup, without using ozone.",
  },
  'c6-2-14': {
    q: "Singlet oxygen (¹O₂) reacted with 1,3-cyclohexadiene. What is the major product?",
    choices: ["A bicyclic endoperoxide", "A cis-1,2-diol", "Benzene", "2-Cyclohexenone"],
    mols: ["1,3-Cyclohexadiene"],
    explain: "Singlet oxygen acts as a dienophile toward the diene: a [4+2] cycloaddition gives a bicyclic endoperoxide containing O–O. The formation of ascaridole from α-terpinene is the same reaction.",
  },
  'c6-2-15': {
    q: "Of the two propagation steps of autoxidation, which is usually the slow one (the one that sets the rate of the chain)?",
    choices: ["ROO• + R–H → ROOH + R•", "R• + O₂ → ROO•", "2 ROO• → non-radical products + O₂", "ROOH → RO• + •OH"],
    explain: "R• reacts with O₂ almost every time they collide. The step where ROO• abstracts a hydrogen from C–H is slow, and gets faster the weaker the C–H of R–H is. So which position is oxidized comes down to which C–H is weak.",
  },
  'c6-2-16': {
    q: "If tetralin (1,2,3,4-tetrahydronaphthalene) is left standing in air, which position is oxidized?",
    choices: ["The CH₂ next to the aromatic ring (benzylic)", "The CH₂ farther from the aromatic ring", "The aromatic C–H", "No position is oxidized"],
    mols: ["Tetralin"],
    explain: "When a benzylic C–H loses its H, the radical is stabilized by spreading into the aromatic ring, so this C–H is the weakest. In air, tetralin slowly becomes 1-tetralyl hydroperoxide, so watch out for peroxides in old bottles.",
  },
  'c6-2-17': {
    q: "What is the role of the two tert-butyl groups of BHT?",
    choices: ["They shield the phenoxyl radical, so it reacts less with others", "They strengthen the O–H bond so it won't give up hydrogen", "They make the molecule more soluble in water", "They raise the acidity so it forms salts easily"],
    explain: "After giving up its hydrogen, the phenoxyl radical is surrounded by bulky ortho tert-butyl groups, so it can hardly dimerize or take a hydrogen from R–H. It therefore doesn't carry on the chain; it couples with one more ROO• and stops.",
  },
  'c6-2-18': {
    q: "In the body, what turns the tocopheroxyl radical back into vitamin E?",
    choices: ["Ascorbic acid (vitamin C)", "Glucose", "Urea", "Cholesterol"],
    mols: ["Ascorbic acid"],
    explain: "Having given a hydrogen to ROO• inside the membrane, the tocopheroxyl radical receives one at the membrane surface from water-soluble ascorbic acid and is restored. Vitamin C lets vitamin E be used again and again.",
  },
  'c6-2-19': {
    q: "What is a suitable treatment before using ether in which peroxides have built up?",
    choices: ["Wash with aqueous iron(II) sulfate to reduce the peroxides", "Distill it and concentrate what remains", "Put it in sunlight to break down the peroxides", "Add potassium permanganate"],
    explain: "Fe²⁺ reduces the peroxides and removes them. Passing the ether through a column of activated alumina also works. Concentrating peroxides by distillation is the most dangerous thing you could do. Light, if anything, drives the chain that makes peroxides.",
  },
  'c6-2-20': {
    q: "In polystyrene made with benzoyl peroxide as the initiator, what is left at the end of the chain?",
    choices: ["A benzoyloxy (PhCO₂–) or phenyl (Ph–) group", "Only a benzoyl group (PhCO–)", "A hydroxy group (HO–)", "Nothing (the end is always H)"],
    explain: "Some of the benzoyloxy radicals (PhCO₂•) formed when BPO splits lose CO₂ to become phenyl radicals (Ph•). Either one adds to styrene and starts the polymerization, so a fragment of the initiator remains as the end group.",
  },
  'c6-2-21': {
    q: "When is hydrogen abstraction from R–H by ROO• exothermic?",
    choices: ["When R–H is weaker than ROO–H (~370 kJ/mol)", "When R–H is stronger than a C=C bond", "When R–H is polar", "When R–H dissolves in water"],
    explain: "It depends on the difference in strength between the R–H broken and the ROO–H formed. Bisallylic (about 320) and benzylic (about 370) C–H bonds are abstracted easily. Methane C–H (about 440) and water O–H (about 500) are stronger than ROO–H, so ROO• can hardly abstract them.",
  },
  'c6-2-22': {
    q: "Why can oiling an iron hinge with old oil (containing hydroperoxides) make it rust more?",
    choices: ["ROOH oxidizes Fe²⁺, and the RO• formed drives chains", "The oil reduces the iron, which then dissolves", "The oil draws in water from the air", "ROOH coats the iron surface and protects it"],
    explain: "ROOH + Fe²⁺ → RO• + HO⁻ + Fe³⁺ (a Fenton-type reaction). Not only is the iron oxidized, the RO• that forms starts new chains. This is why metal ions such as iron and cobalt speed up the autoxidation of oils.",
  },

  // ---------------- Grad entrance ----------------
  'c6-3-01': {
    q: "In the last stage of the Swern oxidation, what removes the hydrogen from the alcohol carbon?",
    choices: ["The CH₂⁻ of the sulfur ylide", "Et₃N, by direct attack", "Chloride ion", "The oxygen of DMSO"],
    explain: "Et₃N takes an H from S–CH₃ of the alkoxysulfonium salt to make an ylide. The ylide's CH₂⁻ then abstracts the H of O–CH intramolecularly through a five-membered transition state, giving C=O and dimethyl sulfide.",
  },
  'c6-3-02': {
    q: "Westheimer found that replacing the C2 hydrogen of 2-propanol with D makes chromic acid oxidation about 6 times slower. What does this tell us?",
    choices: ["C–H cleavage is the rate-determining step", "O–H cleavage is the rate-determining step", "Chromate ester formation is rate-determining", "The reaction is a radical chain"],
    explain: "A large primary kinetic isotope effect (kH/kD ≈ 6) shows that the C–H bond is being broken in the rate-determining step. The alcohol and chromic acid quickly form a chromate ester; the slow step is loss of the C–H hydrogen from it to give C=O.",
  },
  'c6-3-03': {
    q: "In TEMPO-catalyzed alcohol oxidation, which species directly oxidizes the alcohol?",
    choices: ["The oxoammonium ion (N⁺=O)", "The TEMPO radical itself", "The hydroxylamine (N–OH)", "Hypochlorite ion"],
    explain: "A co-oxidant (such as NaOCl) oxidizes TEMPO to the oxoammonium ion. This accepts a hydride from the alcohol and becomes the hydroxylamine, which goes back through TEMPO to the oxoammonium, and the cycle turns.",
  },
  'c6-3-04': {
    q: "Why are molecular sieves added to TPAP / NMO (the Ley–Griffith oxidation) when you want to stop a primary alcohol at the aldehyde?",
    choices: ["To remove water, so no hydrate forms and goes on to the acid", "To support the ruthenium so it can be recovered", "To decompose the NMO after the reaction", "To absorb the heat of reaction"],
    explain: "The reaction makes water, and NMO usually comes as a hydrate too. With water present, the aldehyde is hydrated to a gem-diol and oxidized again to the carboxylic acid. Removing water with molecular sieves helps it stop at the aldehyde and also makes the catalyst last longer.",
  },
  'c6-3-05': {
    q: "2-Cyclohexen-1-ol was epoxidized with mCPBA. On which face is the major epoxide, relative to the OH?",
    choices: ["The same face as OH (cis)", "The face opposite OH (trans)", "Equal amounts of each", "The OH is oxidized first, giving an enone"],
    mols: ["2-Cyclohexen-1-ol"],
    explain: "The OH of the allylic alcohol hydrogen-bonds to the peracid and guides it to its own face (the Henbest effect). The cis epoxide dominates even though the other face is sterically more open. Acetylating the OH removes the effect.",
  },
  'c6-3-06': {
    q: "The Shi asymmetric epoxidation uses a chiral ketone made from fructose with Oxone (KHSO₅). What active species gives oxygen to the alkene?",
    choices: ["A chiral dioxirane", "An oxoammonium ion", "An osmate ester", "Singlet oxygen"],
    explain: "Oxone oxidizes the ketone to a dioxirane, a three-membered cyclic peroxide. When the dioxirane gives an oxygen to the alkene it turns back into the ketone, so the ketone works as a catalyst. trans-Disubstituted and trisubstituted alkenes give high ee.",
  },
  'c6-3-07': {
    q: "2,2-Dimethyloxirane was opened in acidic methanol. What is the major product?",
    choices: ["2-Methoxy-2-methyl-1-propanol", "1-Methoxy-2-methyl-2-propanol", "2-Methyl-1,2-propanediol", "2-Methylpropanal"],
    mols: ["2,2-Dimethyloxirane"],
    explain: "In acid, the C–O of the protonated epoxide stretches and methanol attacks the tertiary carbon, which supports positive charge best (an SN2 with SN1 character). In base (MeO⁻), the sterically open CH₂ is attacked instead, giving 1-methoxy-2-methyl-2-propanol.",
  },
  'c6-3-08': {
    q: "Dihydroxylation with OsO₄ speeds up when a tertiary amine such as pyridine is added. What is this effect called?",
    choices: ["Ligand acceleration", "The common-ion effect", "A solvent polarity effect", "Steric hindrance"],
    explain: "Criegee found that dihydroxylation is faster when pyridine coordinates to Os. Because the ligated catalyst is faster, with a chiral amine ligand (a cinchona alkaloid derivative) the reaction runs through that catalyst alone and gives high ee. This is the basis of the Sharpless asymmetric dihydroxylation.",
  },
  'c6-3-09': {
    q: "Cyclohexene was treated with I₂ and silver benzoate under anhydrous conditions (the Prévost reaction), then hydrolyzed. What is the major product?",
    choices: ["trans-1,2-Cyclohexanediol", "cis-1,2-Cyclohexanediol", "The iodohydrin", "It goes back to cyclohexene"],
    explain: "A carboxylate opens the iodonium ion anti; neighboring-group participation then gives an acyloxonium ion, which a second carboxylate opens anti again, so a trans diester forms. If water is present (Woodward's method), water adds to the acyloxonium ion and the cis diol results.",
  },
  'c6-3-10': {
    q: "When ozonolysis is run in methanol, what happens to the carbonyl oxide (Criegee intermediate)?",
    choices: ["Methanol adds, giving an α-methoxy hydroperoxide", "It loses CO₂ right away", "It goes back to the alkene", "It only oxidizes methanol to formaldehyde"],
    explain: "Normally the carbonyl oxide and the carbonyl compound undergo another cycloaddition to give the ozonide, but in methanol, methanol adds to the carbonyl oxide first. Since no ozonide is involved, the two ends can be turned into different functional groups.",
  },
  'c6-3-11': {
    q: "In a Baeyer–Villiger oxidation, if the migrating carbon is a stereocenter, what happens to its configuration?",
    choices: ["It is retained", "It is inverted", "It is racemized", "That carbon does not migrate"],
    explain: "In the Criegee intermediate, the migrating group moves with its electron pair from carbon to oxygen in one step (a 1,2-shift). It is never fully detached, so the migrating carbon keeps its configuration. Asymmetric synthesis uses this to make chiral esters and lactones from ketones.",
  },
  'c6-3-12': {
    q: "What is the mechanism of allylic oxidation with SeO₂ (the Riley oxidation)?",
    choices: ["An ene reaction, then a [2,3]-sigmatropic shift", "A radical chain", "[4+2] cycloaddition, then its reverse", "SN2′ substitution at the allylic position"],
    explain: "Se=O undergoes an ene reaction with the alkene to give an allylseleninic acid, and a [2,3]-sigmatropic rearrangement forms the C–O bond. Hydrolysis gives the allylic alcohol. The double bond ends up back where it started.",
  },
  'c6-3-13': {
    q: "Which 1,2-diol is hardly cleaved by periodate (the Malaprade reaction)?",
    choices: ["One with its two OHs locked apart", "One with its two OHs cis on a ring", "Ethylene glycol", "Glycerol"],
    explain: "Periodate first forms a five-membered cyclic ester with the two OH groups and then cleaves the C–C bond. If the OHs can't come close, as in a diol locked trans-diaxial, it is hardly cleaved. Glycerol is cleaved twice, giving formaldehyde and formic acid.",
  },
  'c6-3-14': {
    q: "Shining light on rose bengal makes singlet oxygen. How does it work?",
    choices: ["Energy transfer from the triplet dye to ground-state triplet O₂", "Electron transfer from the dye to O₂ (giving superoxide)", "Light excites O₂ directly to the singlet", "The dye decomposes on heating and releases oxygen"],
    explain: "Ground-state O₂ is a triplet. The dye is excited by light, crosses to its triplet state by intersystem crossing, and passes the energy to O₂. The total spin is conserved in the exchange, and O₂ becomes a singlet (¹Δg). Exciting O₂ directly to the singlet with light is spin-forbidden and hardly happens.",
  },
  'c6-3-15': {
    q: "What does the termination reaction between two secondary peroxyl radicals (the Russell mechanism) produce?",
    choices: ["A ketone, an alcohol and O₂", "Only a peroxide (ROOR)", "An alkane and O₃", "Two molecules of ROOH"],
    explain: "Two ROO• join to form a tetroxide (ROOOOR), which breaks down through a six-membered transition state to one molecule each of ketone, alcohol and O₂. Some of the O₂ released is singlet oxygen, and it can glow faintly.",
  },
  'c6-3-16': {
    q: "What is the main reason α-tocopherol gives hydrogen to ROO• so much faster than ordinary phenols?",
    choices: ["Its para O and methyls donate, weakening the O–H", "Its long alkyl chain supplies the hydrogen", "Its O–H bond is strong", "It is attracted electrostatically to ROO•"],
    mols: ["α-Tocopherol (ring portion)"],
    explain: "The O–H bond dissociation energy is about 365 kJ/mol in phenol and about 325 kJ/mol in α-tocopherol. The lone pair on the chroman ether oxygen donates from the para position, and three methyl groups donate from the ortho and meta positions, stabilizing the phenoxyl radical. The long phytyl chain is there to keep it in the membrane.",
  },
  'c6-3-17': {
    q: "Replacing the O–H of α-tocopherol with O–D makes it trap ROO• several times more slowly. What does this show?",
    choices: ["The O–H hydrogen moves as an atom in the slow step", "The reaction needs only electron transfer", "ROO• adds to the ring of the phenol", "D has more electrons than H"],
    explain: "A large primary isotope effect shows that hydrogen (deuterium) is transferred in the rate-determining step: hydrogen atom transfer (HAT), in which the proton and the electron move together in one step. In solvents such as alcohols, a path where the proton leaves first and the electron follows (SPLET) also occurs.",
  },
  'c6-3-18': {
    q: "Oil containing an antioxidant takes up almost no oxygen for a while (the induction period), then uptake suddenly begins. When does the induction period end?",
    choices: ["When the antioxidant is used up", "When all the oil has been oxidized", "When the oxygen in the vessel runs out", "When the oil cools down"],
    explain: "While antioxidant remains, each ROO• is stopped as soon as it forms and the chains can't grow. Once it is gone, the ordinary chain reaction begins. The length of the induction period is proportional to the amount of antioxidant and to the number of ROO• each molecule stops (2 for phenols), and inversely proportional to the rate of initiation.",
  },
  'c6-3-19': {
    q: "In the autoxidation of linoleic acid, after H is abstracted from C11, where does O₂ mainly add?",
    choices: ["C9 or C13", "Only C11", "C10 or C12", "C8 or C14"],
    explain: "When H leaves C11 of the 9,12-diene (the bisallylic position), the radical spreads over the five carbons C9–C13. O₂ adds at either end (C9 or C13), and the remaining double bonds become a conjugated diene: 9-HPODE and 13-HPODE.",
  },
  'c6-3-20': {
    q: "Which ether is especially prone to building up peroxides in long storage and needs care?",
    choices: ["Diisopropyl ether", "tert-Butyl methyl ether", "Diphenyl ether", "Anisole"],
    explain: "Diisopropyl ether has two tertiary C–H bonds next to oxygen, and these are easily autoxidized. Dangerous amounts of peroxide can build up even in an unopened bottle. The tert-butyl side has no α hydrogens, and the α positions of diphenyl ether and anisole are aromatic or CH₃, so peroxides build up far less.",
  },
  'c6-3-21': {
    q: "What does 4-tert-butylcatechol (TBC), added to styrene in storage, need in order to hold back polymerization?",
    choices: ["A little dissolved oxygen", "Light", "Water", "Iron powder"],
    mols: ["4-tert-Butylcatechol"],
    explain: "Phenols such as TBC react much better with ROO• than with carbon radicals. Dissolved O₂ turns carbon radicals into ROO•, and TBC stops those. Purging the oxygen with nitrogen can therefore backfire and leave the polymerization unchecked.",
  },
  'c6-3-22': {
    q: "What reaction can the benzoyloxy radical (PhCO₂•) from benzoyl peroxide undergo before it adds to a monomer?",
    choices: ["Loss of CO₂ to a phenyl radical", "Loss of CO to a phenoxyl radical", "Loss of O₂ to a benzyl radical", "Loss of H₂ to a benzoyl group"],
    explain: "For PhCO₂•, addition to a monomer competes with decarboxylation (→ Ph• + CO₂). The more concentrated the monomer, the more it enters the chain end as a benzoyloxy group; the more dilute, the more it enters as phenyl.",
  },

  // ---------------- PhD ----------------
  'c6-4-01': {
    q: "Adding a little water speeds up the Dess–Martin oxidation (Meyer and Schreiber). Why?",
    choices: ["Partial hydrolysis gives a more reactive iodine(V) species", "Water activates the alcohol toward oxidation", "Water reduces the iodine", "Hydration of the aldehyde shifts the equilibrium"],
    explain: "When one acetoxy group of DMP is replaced by OH, the species formed by ligand exchange with the alcohol breaks down faster. Overdried DMP is slow; adding about 1 equivalent of water, or using slightly moist DMP, works better.",
  },
  'c6-4-02': {
    q: "DMSO-based oxidations (Swern, Pfitzner–Moffatt and others) can give methylthiomethyl (MTM) ethers as side products. Which species reacts with the alcohol to form them?",
    choices: ["The thionium ion CH₃S⁺=CH₂ from a Pummerer-type path", "The hydrate of the aldehyde", "CO from decomposition of oxalyl chloride", "The N-oxide of Et₃N"],
    explain: "If the activated DMSO (a sulfonium salt) undergoes a Pummerer-type rearrangement before it meets the alcohol, CH₃S⁺=CH₂ forms. Trapped by the alcohol, it becomes ROCH₂SCH₃ (an MTM ether). The higher the temperature, the more of it you get.",
  },
  'c6-4-03': {
    q: "Compare cis-4-tert-butylcyclohexanol (axial OH) with the trans isomer (equatorial OH). Which is oxidized faster by chromic acid?",
    choices: ["The cis isomer, with axial OH", "The trans isomer, with equatorial OH", "Both at the same rate", "Neither is oxidized"],
    mols: ["4-tert-Butylcyclohexanol"],
    explain: "The axial OH (and its chromate ester) suffers 1,3-diaxial strain. When the C–H breaks and a flat C=O forms, that strain is released, so the axial isomer is several times faster (steric acceleration). The rate-determining step is the loss of H from the ester.",
  },
  'c6-4-04': {
    q: "Heating benzyl bromide with DMSO and a base (NaHCO₃) gives benzaldehyde (the Kornblum oxidation). What happens first?",
    choices: ["The oxygen of DMSO displaces Br in an SN2 reaction", "The sulfur of DMSO takes a benzylic H", "The C–Br bond splits into radicals", "DMSO releases O₂"],
    explain: "The oxygen of DMSO attacks the alkyl halide to give an alkoxysulfonium salt. From there it is the same as the Swern oxidation: base removes the C–H hydrogen, dimethyl sulfide leaves, and the carbonyl forms.",
  },
  'c6-4-05': {
    q: "What is the most favorable geometry for the transition state of peracid epoxidation?",
    choices: ["“Spiro”: the peracid plane nearly perpendicular to the C=C", "“Planar”: the two planes lying parallel", "A stepwise form in which the peracid H moves first", "A form that goes through a radical pair"],
    explain: "Calculations favor the “spiro” transition state, in which the C(=O)OOH plane of the peracid is nearly perpendicular to the C=C axis of the alkene. The lone pair on the terminal oxygen can interact with π*, and π with σ*(O–O). It is concerted, and that is where the stereospecificity comes from.",
  },
  'c6-4-06': {
    q: "In the Juliá–Colonna reaction (asymmetric epoxidation of chalcone with H₂O₂ and NaOH), what is the source of asymmetry?",
    choices: ["Poly-L-leucine (a polypeptide)", "A chiral salen–Mn complex", "Diethyl tartrate", "A cinchona alkaloid"],
    mols: ["Chalcone"],
    explain: "The N-terminus of poly-L-leucine folded into an α-helix lines up the enone and the hydroperoxide ion in a fixed orientation through hydrogen bonds. It is nucleophilic epoxidation of an electron-poor alkene (Weitz–Scheffer type) made asymmetric by a peptide catalyst.",
  },
  'c6-4-07': {
    q: "In aqueous base, a 2,3-epoxy alcohol comes to equilibrium with a 1,2-epoxy-3-ol. What is this reaction?",
    choices: ["The Payne rearrangement", "The Meinwald rearrangement", "The pinacol rearrangement", "The Baeyer–Villiger rearrangement"],
    mols: ["2,3-Epoxy-1-butanol"],
    explain: "The alkoxide attacks the neighboring epoxide carbon intramolecularly, moving the epoxide over by one position (with inversion). Terminal epoxides are more open to nucleophiles, so by opening the terminal one during the equilibrium you can make further products from a Katsuki–Sharpless epoxidation. In the Meinwald rearrangement, a Lewis acid turns an epoxide into a carbonyl.",
  },
  'c6-4-08': {
    q: "In the Sharpless asymmetric dihydroxylation, using K₃Fe(CN)₆ instead of NMO as the co-oxidant in two-phase t-BuOH / water raises the ee. Why?",
    choices: ["Os(VI) isn't reoxidized in the organic layer, so the low-ee second cycle is held down", "Fe acts as a ligand on Os and shields one face of the alkene from attack", "The alkene is more concentrated in the aqueous layer than in the organic one", "K₃Fe(CN)₆ is itself chiral and passes its chirality on to the alkene"],
    explain: "In the homogeneous NMO system, an Os(VI) species still carrying the diol is reoxidized and reacts with another alkene without the chiral ligand (the second cycle, with low ee). In the two-phase system the osmate ester is hydrolyzed first and releases the diol, and only then is Os reoxidized by Fe(III) in the aqueous layer, so only the first cycle turns.",
  },
  'c6-4-09': {
    q: "When RuO₄, made from RuCl₃ (catalytic) and NaIO₄, is used for dihydroxylation, the reaction time is kept very short (a few minutes). Why?",
    choices: ["RuO₄ is strong enough to cleave the diol", "RuO₄ is quickly decomposed by light", "RuO₄ does not react with alkenes", "RuO₄ is not volatile"],
    explain: "RuO₄ is a stronger oxidant than OsO₄. Left alone, it cleaves the C–C bond of the diol and oxidizes it on to carboxylic acids. Stopping after a short time at low temperature, the “flash dihydroxylation” (Shing's method), lets you isolate the diol.",
  },
  'c6-4-10': {
    q: "Ozonolysis of a cycloalkene in methanol, followed by Ac₂O and Et₃N, gives a chain with a methyl ester at one end and an aldehyde at the other (Schreiber's method). Which end becomes the methyl ester?",
    choices: ["The α-methoxy hydroperoxide end (once the carbonyl oxide)", "The end released as an aldehyde from the start", "Both ends, in equal proportions", "Only the less substituted end"],
    explain: "Methanol adds at the carbonyl oxide end to give CH(OMe)OOH. When Ac₂O acetylates this, Et₃N removes an H, acetic acid leaves, and the methyl ester forms. The other end stays the aldehyde it was from the start.",
  },
  'c6-4-11': {
    q: "What arrangement is required of the migrating group in the Criegee intermediate of the Baeyer–Villiger oxidation?",
    choices: ["The migrating C–C antiperiplanar to the breaking O–O", "The migrating C–C synperiplanar to the O–O bond", "The migrating group hydrogen-bonded to the carbonyl O", "The arrangement does not matter"],
    explain: "The σ bond of the migrating C–C must be antiperiplanar so that it can overlap with σ*(O–O) (the primary stereoelectronic effect). It also helps if a lone pair on the OH oxygen is antiperiplanar to the migrating group (the secondary stereoelectronic effect). If ring strain prevents the arrangement, even a group with high migratory aptitude may not move.",
  },
  'c6-4-12': {
    q: "The Mukaiyama hydration turns alkenes into Markovnikov alcohols with Co(acac)₂, PhSiH₃ and O₂. What is the key step?",
    choices: ["H-atom transfer from Co–H to the alkene; the C radical traps O₂", "Hydroboration of the alkene, then oxidation by O₂", "Oxymercuration of the alkene, then reduction by the silane", "Acid-catalyzed hydration through a carbocation"],
    explain: "A Co–H formed from the silane hands a hydrogen atom to the alkene (HAT). The radical is left on the more substituted side, traps O₂ to become a peroxide, and is reduced to the alcohol. No cation is involved, so rearrangements are rare, and the conditions are mild.",
  },
  'c6-4-13': {
    q: "What can lead tetraacetate (Criegee's 1,2-diol cleavage) sometimes cleave that periodate cannot?",
    choices: ["Some rigid trans 1,2-diols", "Ordinary alkenes", "1,3-Diols", "Monohydric alcohols"],
    explain: "With lead tetraacetate too, the path through a cyclic lead ester is the fastest, but rigid trans diols that can't form one (such as trans-9,10-decalindiol) are still cleaved slowly by a non-cyclic path. Periodate hardly cleaves such diols. Another advantage is that lead tetraacetate can be used in organic solvents.",
  },
  'c6-4-14': {
    q: "In the ene reaction of a trisubstituted alkene with singlet oxygen, from which side is hydrogen more readily abstracted? (the cis effect)",
    choices: ["The more substituted side of the C=C", "The less substituted side of the C=C", "The most acidic C–H", "The vinylic C–H"],
    mols: ["2-Methyl-2-pentene"],
    explain: "¹O₂ approaches the C=C through a transition state resembling a perepoxide. Allylic H atoms on the side of the double bond with more alkyl groups (cis to each other) are then abstracted preferentially. It is a counterintuitive selectivity: the more crowded side is chosen.",
  },
  'c6-4-15': {
    q: "The rate constant for hydrogen abstraction by ROO• is about 3×10⁶ M⁻¹ s⁻¹ for α-tocopherol and about 1×10⁴ for BHT. What is the main reason for the large difference?",
    choices: ["BHT's tert-butyls block ROO•; tocopherol's para O weakens its O–H", "The O–H of BHT is too weak to be abstracted by ROO•", "α-Tocopherol dissolves in water but BHT does not", "BHT does not become a radical when it gives up hydrogen"],
    explain: "Measured by Burton and Ingold. In BHT two tert-butyl groups surround the O–H, so ROO• can hardly get close. α-Tocopherol has a weak O–H (about 325 kJ/mol) and only small methyl groups around it, making it one of the most powerful chain-breaking antioxidants in nature.",
  },
  'c6-4-16': {
    q: "When the only termination is the reaction of two ROO•, the rate of autoxidation (oxygen uptake) is proportional to what power of the initiation rate R_i?",
    choices: ["1/2", "1", "2", "0 (independent)"],
    explain: "At steady state, the rate at which radicals form, R_i, equals the rate at which they disappear, 2k_t[ROO•]², so [ROO•] = (R_i / 2k_t)^(1/2). The propagation rate is k_p[RH][ROO•], so it is proportional to the 1/2 power of R_i. The chain length is the ratio of the rates of propagation and initiation.",
  },
  'c6-4-17': {
    q: "Hydrogen atom transfer from a phenol to ROO• slows down in solvents such as ethyl acetate or DMSO. What is the main reason?",
    choices: ["The solvent H-bonds to the O–H", "The solvent reduces ROO•", "The solvent is highly viscous", "The solvent absorbs light"],
    explain: "A phenol whose O–H is hydrogen-bonded to a solvent molecule can't react with ROO•. Only the small fraction that isn't hydrogen-bonded can (Ingold's kinetic solvent effect). In solvents such as alcohols, the SPLET path, where the proton leaves first, comes in as well and can even make the reaction faster.",
  },
  'c6-4-18': {
    q: "How many ROO• does one molecule of a phenolic antioxidant (α-tocopherol or BHT) usually stop?",
    choices: ["2", "1", "4", "Countless (it works as a catalyst)"],
    explain: "ArOH + ROO• → ArO• + ROOH accounts for one. The ArO• that forms couples with another ROO• (giving, for example, a cyclohexadienone peroxide) and stops, so two in all. This number (the stoichiometric factor n) can be found from the length of the induction period.",
  },
  'c6-4-19': {
    q: "Which initiator has the highest 10-hour half-life temperature (the temperature at which half decomposes in 10 hours), that is, which is hardest to split?",
    choices: ["Di-tert-butyl peroxide", "Benzoyl peroxide", "AIBN", "Lauroyl peroxide"],
    explain: "Approximate 10-hour half-life temperatures: di-tert-butyl peroxide 125 °C, benzoyl peroxide 73 °C, AIBN 65 °C, lauroyl peroxide 62 °C. When a dialkyl peroxide splits, the radicals are less stabilized than those from a diacyl peroxide, so it is harder to split.",
  },
  'c6-4-20': {
    q: "In bulk polymerization of methyl methacrylate or styrene, the reaction suddenly speeds up as it proceeds (the Trommsdorff or gel effect). What is the cause?",
    choices: ["Rising viscosity slows down termination", "The amount of initiator suddenly increases", "The monomer concentration rises", "The temperature falls"],
    explain: "Termination requires two large polymer radicals to meet, so as the viscosity rises and diffusion slows, it becomes extremely slow. Small monomers can still move, so propagation continues, the radical concentration climbs, and the polymerization accelerates. More heat is released too, so take care that it doesn't run away.",
  },
  'c6-4-21': {
    q: "Instead of abstracting hydrogen, what unimolecular reaction does the tert-butoxyl radical (t-BuO•) undergo?",
    choices: ["β-Scission to acetone and a methyl radical", "Loss of CO₂ to an isobutyl radical", "Splitting into isobutene and HO•", "An intramolecular 1,5-hydrogen shift"],
    explain: "Alkoxyl radicals break a C–C bond to give a carbonyl compound and an alkyl radical (β-scission). t-BuO• gives acetone and CH₃•. β-Scission increases at higher temperature and when there is less hydrogen to abstract. t-BuO• has no δ C–H, which a 1,5-hydrogen shift would need.",
  },
  'c6-4-22': {
    q: "Why can hindered amine light stabilizers (HALS) protect plastics for a long time in small amounts?",
    choices: ["Their nitroxyl traps C radicals and is regenerated by ROO•", "They absorb UV light and turn it into heat", "They bond to the polymer and form a network", "They absorb oxygen and remove it"],
    explain: "The amine of a HALS is oxidized to a nitroxyl radical like TEMPO. This traps R• to become an alkoxyamine, and when the alkoxyamine reacts with ROO•, the nitroxyl radical comes back (the Denisov cycle). It is hardly consumed, so it lasts. Absorbing UV light and turning it into heat is the job of UV absorbers such as benzophenones.",
  },
} });
