// =============================================================
// en-q10.js — 英語の問題：第 10 章（反応の山と熱・燃焼と酸素・炭素の同素体と小さな分子）
// =============================================================
I18N.add('en', { q: {
  // ---------------- Undergrad I ----------------
  'c10-1-01': {
    q: "What happens to heat when you break 1 chemical bond?",
    choices: ["It is always taken in from the surroundings", "It is always given out to the surroundings", "Either can happen, depending on the bond", "No heat goes in or out"],
    explain: "Breaking a bond always costs energy. Heat is given out when new bonds form. Whether a reaction as a whole gives out heat depends on the difference between what the breaking cost and what the forming gave back.",
  },
  'c10-1-02': {
    q: "How much heat goes in or out in H₂ + Cl₂ → 2 HCl? Take the energies needed to break the bonds as 436 for H–H, 243 for Cl–Cl and 432 kJ/mol for H–Cl.",
    choices: ["About 185 kJ is given out", "About 185 kJ is taken in", "About 247 kJ is taken in", "About 1543 kJ is given out"],
    explain: "Breaking costs 436 + 243 = 679 kJ, and forming 2 H–Cl bonds gives 432 × 2 = 864 kJ. The difference, 185 kJ, comes out as heat. Don't forget to count H–Cl twice.",
  },
  'c10-1-03': {
    q: "What do we call the point of highest energy that a reaction passes through on its way?",
    choices: ["The transition state", "The intermediate", "The equilibrium state", "The product"],
    explain: "It is like the top of a mountain. Molecules are there only for an instant, and it can't be isolated. It is not the same thing as an intermediate, which rests in a valley along the way.",
  },
  'c10-1-04': {
    q: "What changes when you add a catalyst?",
    choices: ["The activation energy", "The heat of reaction", "The equilibrium constant", "The stability of the product"],
    explain: "A catalyst opens another path that goes over a lower mountain. The heights of the start and the end don't change, so neither the heat nor the position of equilibrium changes.",
  },
  'c10-1-05': {
    q: "Raising the temperature speeds up a reaction. What is the biggest reason?",
    choices: ["More of the molecules can get over the mountain", "The activation energy becomes lower", "The number of molecules increases", "The product becomes more stable"],
    explain: "Even 10 °C more raises the number of collisions by only a few percent. The fraction of molecules with at least the activation energy goes up far more.",
  },
  'c10-1-06': {
    q: "What is going on when a reaction has reached equilibrium?",
    choices: ["Both directions keep going, at the same rate", "Both directions have come to a stop", "Reactants and products are present in equal amounts", "Only the reaction toward the products keeps going"],
    explain: "It looks as if it has stopped, but the forward and reverse reactions carry on at the same rate. The amounts of reactants and products are not necessarily equal.",
  },
  'c10-1-07': {
    q: "Which is correct about a reaction with a large negative ΔG?",
    choices: ["You know which way it goes, but not how fast", "It is always over in an instant", "It always gives out heat", "It never needs a catalyst"],
    explain: "ΔG is the difference in height between the start and the end. What sets the rate is the height of the mountain in between. In air, paper too would be more stable as carbon dioxide and water, but it doesn't burn just by lying there.",
  },
  'c10-1-08': {
    q: "The rate of a reaction is proportional to [A][B]. The concentration of A is made 2 times as high, and that of B 3 times as high. How many times faster is it?",
    choices: ["6 times", "5 times", "3 times", "9 times"],
    explain: "2 × 3 = 6 times. This is often seen when one A collides with one B. Which concentrations the rate really depends on is found by experiment, not from the coefficients in the equation.",
  },
  'c10-1-09': {
    q: "What forms when methane, CH₄, burns completely in plenty of oxygen?",
    choices: ["Carbon dioxide and water", "Carbon monoxide and hydrogen", "Carbon and water", "Carbon dioxide and hydrogen"],
    explain: "CH₄ + 2 O₂ → CO₂ + 2 H₂O. Both carbon and hydrogen end up bonded to as much oxygen as they can hold. If oxygen runs short, carbon monoxide and soot get mixed in.",
  },
  'c10-1-10': {
    q: "How many O₂ molecules does it take to burn 1 molecule of propane, C₃H₈, completely?",
    choices: ["5", "3", "4", "7"],
    explain: "C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O. There are 6 oxygen atoms in the CO₂ and 4 in the H₂O, 10 in all. That makes 5 molecules of O₂.",
  },
  'c10-1-11': {
    q: "What do rusting iron and burning charcoal have in common?",
    choices: ["Both are oxidations, bonding with oxygen", "Both are reductions, letting go of oxygen", "Both are reactions that take in heat", "Both are reactions that need water"],
    explain: "Rusting gives out heat too, bit by bit. It is so slow that the heat escapes without anyone noticing. A disposable hand warmer gets warm from the heat of iron being oxidized.",
  },
  'c10-1-12': {
    q: "A strong magnet is brought near liquid oxygen. What happens?",
    choices: ["It is attracted to the magnet", "It is repelled by the magnet", "It freezes at once", "Nothing happens"],
    explain: "The oxygen molecule O₂ has 2 unpaired electrons and is attracted to a magnet. You can't tell this from the formula O=O alone.",
  },
  'c10-1-13': {
    q: "Dilute hydrogen peroxide bubbles when it is put on a cut. What are the bubbles?",
    choices: ["Oxygen", "Hydrogen", "Nitrogen", "Carbon dioxide"],
    explain: "An enzyme called catalase, found in blood and cells, speeds up 2 H₂O₂ → 2 H₂O + O₂. Hydrogen peroxide has 1 more oxygen than water.",
  },
  'c10-1-14': {
    q: "Why is hydrogen peroxide solution kept in a bottle that blocks light, in a cool place?",
    choices: ["Light and heat split it into water and oxygen", "Light and heat make it give off hydrogen", "It bonds with the nitrogen in air", "It freezes when cooled, which makes it easier to use"],
    explain: "The O–O bond is weak, so light, heat, metal ions and the like easily break it down. Oxygen builds up, so the bottles often have caps that let gas escape.",
  },
  'c10-1-15': {
    q: "How does the hydroxyl radical, •OH, differ from the hydroxide ion, OH⁻?",
    choices: ["It has 1 electron fewer and carries no charge", "It has 1 electron more and carries a charge", "It has 1 hydrogen more and carries no charge", "It has 1 oxygen more and carries a charge"],
    explain: "•OH has 1 unpaired electron. It tries to become water by taking a hydrogen atom from something else, so it is very reactive. The dot “•” stands for that 1 electron.",
  },
  'c10-1-16': {
    q: "A hydroxyl radical, •OH, has taken 1 hydrogen atom from methane, CH₄. What forms?",
    choices: ["Water and a methyl radical", "Water and a methyl cation", "Methanol and a hydrogen atom", "A hydrogen molecule and CH₃O•"],
    explain: "•OH + CH₄ → H₂O + •CH₃. When a radical takes a hydrogen atom from a partner, the partner becomes a new radical. Passed on like this again and again, it is a chain reaction.",
  },
  'c10-1-17': {
    q: "How many carbons is each carbon atom in graphite bonded to?",
    choices: ["3", "2", "4", "6"],
    explain: "It forms layers of flat hexagons. In diamond, each carbon is bonded to 4 others in a three-dimensional network. Even with carbon alone, the way it is connected changes its properties enormously.",
  },
  'c10-1-18': {
    q: "Why does graphite conduct electricity well?",
    choices: ["π electrons can move within the layers", "Ions can move between the layers", "The carbon nuclei move around", "Water fills the gaps"],
    explain: "The carbons are sp² hybridized, and the electrons in the leftover p orbitals spread over the whole layer. In diamond, all of these electrons are used in C–C bonds, so it hardly conducts at all.",
  },
  'c10-1-19': {
    q: "What shapes make up the faces of fullerene C₆₀, the one shaped like a soccer ball?",
    choices: ["Pentagons and hexagons", "Hexagons only", "Triangles and hexagons", "Squares and octagons"],
    explain: "There are 12 pentagons and 20 hexagons. Hexagons alone make a flat sheet and never a closed ball. Pentagons make the surface curve.",
  },
  'c10-1-20': {
    q: "A diamond has burned completely in oxygen. What forms?",
    choices: ["Only carbon dioxide", "Only water", "Carbon dioxide and water", "Graphite ash and water"],
    explain: "Diamond is made of nothing but carbon, so no water forms. It hardly burns in an ordinary flame, but at very high temperatures it does.",
  },
  'c10-1-21': {
    q: "Breathing in carbon monoxide, CO, is dangerous. What is the main reason?",
    choices: ["It binds the iron of hemoglobin more tightly than oxygen does", "It turns into a strong acid inside the lungs and burns them", "It forms bubbles in the blood that block the vessels", "It draws the water out of the body"],
    explain: "Hemoglobin with CO on it can't carry oxygen. CO has no color and no smell, so it is hard to notice. Whenever you use something that burns fuel, good ventilation matters a great deal.",
  },
  'c10-1-22': {
    q: "What does the layer of ozone, O₃, high in the sky mainly absorb for us?",
    choices: ["Ultraviolet light", "Infrared light", "Red light", "Radio waves"],
    explain: "Ozone is good at absorbing harmful ultraviolet light. Near the ground, though, it is an air pollutant that hurts the eyes and throat.",
  },
  // ---------------- Undergrad II ----------------
  'c10-2-01': {
    q: "At 25 °C, ΔG° for a certain reaction is −5.7 kJ/mol. About how large is the equilibrium constant K?",
    choices: ["10", "1", "100", "0.1"],
    explain: "ΔG° = −RT ln K. At 25 °C, K changes 10-fold for every 5.7 kJ/mol. At −11.4 kJ/mol it would be 100. Even a small difference in energy tips an equilibrium a long way.",
  },
  'c10-2-02': {
    q: "In the chair form of methylcyclohexane, having the methyl group equatorial is 7.3 kJ/mol more stable. About what percentage is equatorial at 25 °C?",
    choices: ["95%", "60%", "75%", "99.9%"],
    mols: ["Methylcyclohexane"],
    explain: "K is about 19, so about 95% is equatorial. K = 19 and 95 : 5 say the same thing. When axial, the methyl group bumps into 2 hydrogens on the same side.",
  },
  'c10-2-03': {
    q: "Which correctly describes the difference between an intermediate and a transition state?",
    choices: ["An intermediate sits in a valley and can sometimes be isolated", "An intermediate sits on a peak and can't be isolated", "A transition state sits in a valley and stays there a long time", "They are the same thing under different names"],
    explain: "An intermediate sits in a valley a little lower than its surroundings, so it has a lifetime, however short. A transition state is on the peak: whichever way it moves the energy falls, so it can't be stored up.",
  },
  'c10-2-04': {
    q: "One starting material gives X, which forms fast, and Y, which forms slowly but is more stable. If the mixture is kept hot for a long time so that X can return to the starting material, what do you mainly get?",
    choices: ["Y", "X", "Always half X and half Y", "Neither of them"],
    explain: "When going back is possible, things gather over time on the more stable side (thermodynamic control). At low temperature and for a short time, the fast-forming X is the main product (kinetic control).",
  },
  'c10-2-05': {
    q: "A first-order reaction is started with 2 times the concentration of the starting material. What happens to the time it takes to fall to half (the half-life)?",
    choices: ["It doesn't change", "It doubles", "It is halved", "It becomes 4 times as long"],
    explain: "The half-life of a first-order reaction is 0.693/k and doesn't depend on concentration. Whenever you start the clock, it halves in the same length of time. Radioactive elements decay in the same way.",
  },
  'c10-2-06': {
    q: "A reaction with an activation energy of about 50 kJ/mol is warmed from 25 °C to 35 °C. About how many times faster does it get?",
    choices: ["2 times", "1.03 times", "10 times", "50 times"],
    explain: "The Arrhenius equation gives about 1.9 times. The rule of thumb “twice as fast for every 10 °C” is for a mountain of about this height. The higher the mountain, the more temperature matters.",
  },
  'c10-2-07': {
    q: "Hydrogenation gives out about 120 kJ/mol for cis-2-butene and about 116 kJ/mol for trans-2-butene, and both give butane. What does this tell you?",
    choices: ["The trans isomer is about 4 kJ/mol more stable", "The cis isomer is about 4 kJ/mol more stable", "The trans isomer reacts about 4 times faster", "The cis isomer reacts about 4 times faster"],
    mols: ["cis-2-Butene", "trans-2-Butene"],
    explain: "They end up in the same place, so the one that gives out more heat started from higher up. In the cis isomer, the methyl groups on the same side bump into each other. The heat given out tells you nothing about the rate.",
  },
  'c10-2-08': {
    q: "Which kind of reaction hardly proceeds at low temperature but does proceed at high temperature?",
    choices: ["One that takes in heat and gives more molecules", "One that takes in heat and gives fewer molecules", "One that gives out heat and gives more molecules", "One that gives out heat and gives fewer molecules"],
    explain: "ΔG = ΔH − TΔS. The higher the temperature, the more the spreading out (ΔS) counts. Even if heat is taken in, when the molecules increase in number and spread out, ΔG becomes negative at high temperature. The retro-Diels–Alder reaction is an example.",
  },
  'c10-2-09': {
    q: "Compared per CH₂, which one gives out the most heat when it burns?",
    choices: ["Cyclopropane", "Cyclopentane", "Cyclohexane", "Cyclododecane"],
    explain: "A three-membered ring has bond angles of 60° and is badly strained. That strain comes out as extra heat when it burns. Cyclohexane has almost no strain.",
  },
  'c10-2-10': {
    q: "When 1 mol is burned, ethanol gives out less heat (about 1370 kJ) than ethane (about 1560 kJ). What is the main reason?",
    choices: ["It already has an oxygen, so it is partly oxidized", "Its molecules are heavier and move less easily", "It dissolves well in water, which weakens the flame", "Its boiling point is high, so it is slow to become a gas"],
    mols: ["Ethane", "Ethanol"],
    explain: "Even before it burns, it sits lower by as much as it has already bonded with oxygen. Acetic acid gives even less (about 870 kJ). Among carbon compounds, alkanes are fuels that sit very high up.",
  },
  'c10-2-11': {
    q: "An ordinary oxygen molecule has 2 electrons with their spins pointing the same way. What is such a state called?",
    choices: ["Triplet", "Singlet", "Doublet", "Quartet"],
    explain: "With 2 unpaired electrons pointing the same way, it is a triplet. An ordinary organic molecule, with all of its electrons paired, is a singlet. A radical, with 1 electron left over, is a doublet.",
  },
  'c10-2-12': {
    q: "When there isn't enough air, a flame glows bright yellow. Why?",
    choices: ["Hot particles of soot give off light", "Nitrogen in the air burns and glows", "The water vapor that forms gives off light", "Leftover oxygen gives off light"],
    explain: "Carbon that couldn't burn away forms tiny particles (soot), which glow when hot. With plenty of air, hardly any soot forms, and the flame is bluish.",
  },
  'c10-2-13': {
    q: "In a flame, the reaction H• + O₂ → •OH + •O• takes place. When it is much faster than the reactions that remove radicals, what happens to the overall rate?",
    choices: ["Radicals increase, and it gets faster and faster", "Radicals decrease, and it gradually slows down", "The number of radicals stays the same, and so does the rate", "Radicals run out, and it stops at once"],
    explain: "From 1 radical come 2 species that carry the reaction on. This is called chain branching. In the chain of chlorination, 1 is only replaced by 1, so this doesn't happen.",
  },
  'c10-2-14': {
    q: "Chalcone is treated with hydrogen peroxide and NaOH. What is the main product?",
    choices: ["The ketone whose C=C became an epoxide", "The alkene whose C=O became an epoxide", "The β-hydroxy ketone, with water added to the C=C", "The alcohol, with the C=O reduced"],
    mols: ["Chalcone"],
    explain: "HOO⁻ undergoes conjugate addition at the β position, and the resulting enolate breaks the O–O bond and closes the three-membered ring (the Weitz–Scheffer reaction). For an electron-poor C=C, this method suits better than mCPBA.",
  },
  'c10-2-15': {
    q: "The iron(II) ion Fe²⁺ is added to hydrogen peroxide (the Fenton reaction). What do iron and H₂O₂ turn into?",
    choices: ["Fe³⁺, •OH and OH⁻", "Fe³⁺, •OH and H⁺", "Fe, O₂ and 2 H⁺", "Fe³⁺, 2 OH⁻ and H•"],
    explain: "When Fe²⁺ hands over 1 electron, the weak O–O bond breaks into •OH and OH⁻. This is also used to treat water. When it happens inside the body, it damages cells.",
  },
  'c10-2-16': {
    q: "Why can •OH take hydrogen from most C–H bonds?",
    choices: ["The O–H of the water formed is stronger than C–H", "The O–H of the water formed is weaker than C–H", "•OH is a strong base", "•OH is very small"],
    explain: "Breaking an O–H of water takes about 497 kJ/mol. The C–H of methane takes about 439 kJ/mol, so a weaker bond is traded for a stronger one, and heat is given out.",
  },
  'c10-2-17': {
    q: "At 25 °C and 1 atm, graphite is slightly more stable than diamond. Even so, diamond doesn't change. Why?",
    choices: ["The path crosses a high mountain, so it is very slow", "Diamond is the lighter of the two", "Changing into graphite would take in heat", "There is a catalyst inside diamond"],
    explain: "The difference is only about 3 kJ/mol, and changing would mean rearranging a great many C–C bonds. A state that is “not the most stable, but doesn't change” is called metastable.",
  },
  'c10-2-18': {
    q: "How many signals does fullerene C₆₀ show in its ¹³C NMR spectrum?",
    choices: ["1", "2", "3", "60"],
    explain: "Each of the 60 carbons is surrounded by 1 pentagon and 2 hexagons, so they can't be told apart. In 1990, the single signal at about 143 ppm clinched the soccer-ball shape.",
  },
  'c10-2-19': {
    q: "When carbon monoxide attaches to a transition metal, which part bonds to the metal?",
    choices: ["The carbon end", "The oxygen end", "The middle of the C–O bond", "Either end, about equally"],
    explain: "The pair of electrons in the highest occupied orbital (HOMO) extends mostly out from the carbon end. In Ni(CO)₄, in Fe(CO)₅ and on the iron of hemoglobin, CO attaches through carbon.",
  },
  'c10-2-20': {
    q: "1-Hexene is treated with CO and H₂ over a rhodium catalyst. What forms first?",
    choices: ["An aldehyde with 1 more carbon", "A carboxylic acid with 1 more carbon", "A ketone with the same number of carbons", "An alkane with the same number of carbons"],
    mols: ["1-Hexene"],
    explain: "This is hydroformylation (the oxo process). H adds to one end of the C=C and CHO to the other. Linear heptanal and branched 2-methylhexanal form, in a ratio that depends on the ligand.",
  },
  'c10-2-21': {
    q: "Which is correct about the shape and bonding of ozone, O₃?",
    choices: ["It is bent, and its 2 bonds have the same length", "It is bent, and only one of its bonds is short", "It is straight, and its 2 bonds have the same length", "It is a triangular ring of 3 equal bonds"],
    explain: "The 2 resonance formulas overlap, and each bond has a length between a single and a double bond (about 1.28 Å). The angle is about 117°.",
  },
  'c10-2-22': {
    q: "Around 1774, Lavoisier heated tin in a closed vessel. The total weight didn't change, but when it was weighed after being opened, it was heavier. What had come in?",
    choices: ["Air", "Heat", "Water", "Tin vapor"],
    explain: "The tin had bonded with part of the air, so there was less air left in the vessel. That “part of the air” later turned out to be oxygen. It opened the way to thinking that in burning nothing goes out; something is bonded with.",
  },
  // ---------------- Grad entrance exam ----------------
  'c10-3-01': {
    q: "Conformations A and B interconvert rapidly, and each leads to a different product. What decides the ratio of the products? (The Curtin–Hammett principle)",
    choices: ["The difference in height of the 2 transition states", "The difference in stability of A and B", "How fast A and B interconvert", "The difference in stability of the 2 products"],
    explain: "When interconversion is much faster than reaction, even the minor conformation is replenished at once. So the main product can come from the conformation there is less of. The condition is that the products don't go back.",
  },
  'c10-3-02': {
    q: "In the reaction A ⇄ I → P, the mountains seen from intermediate I (ΔG‡) are 40 kJ/mol for going back to A and 60 kJ/mol for going on to P. At 25 °C, where does I go next once it has formed?",
    choices: ["Almost all of it goes back to A", "Almost all of it goes on to P", "About half goes to A and half to P", "It goes neither way and builds up"],
    explain: "Of the paths leading out of I, the one over the lower mountain is faster. With a difference of 20 kJ/mol, going back to A is about 3000 times faster. I goes back and forth with A many times, and the few that get over the high mountain become P. If the difference in height were small, it would split both ways. Both steps are treated here as first-order reactions of I alone.",
  },
  'c10-3-03': {
    q: "The entropy of activation ΔS‡ of a certain reaction was −140 J/(mol·K). What kind of transition state is likely?",
    choices: ["2 molecules come together, lined up", "1 molecule is starting to split in 2", "A ring opens, and the chain moves freely", "Solvent comes off and moves freely"],
    explain: "A large negative value means that things that moved freely are being put in order. For Diels–Alder reactions, values of about −120 to −170 are often seen. Reactions that split a molecule mostly have positive values, or values near zero.",
  },
  'c10-3-04': {
    q: "For A ⇄ I → P, the steady-state approximation is applied to the unstable intermediate I. What is set to zero?",
    choices: ["How fast the concentration of I changes", "The concentration of I", "The rate at which P forms", "The rate at which A is used up"],
    explain: "I is used up as soon as it forms, so its small amount hardly changes. Setting d[I]/dt = 0 lets you remove [I], which is hard to measure, from the equation. It doesn't mean that the concentration of I itself is zero.",
  },
  'c10-3-05': {
    q: "A first-order reaction has ΔG‡ = 100 kJ/mol at 25 °C. About how long does it take for half of the starting material to be used up?",
    choices: ["10 hours", "1 second", "1 year", "1000 years"],
    explain: "The Eyring equation gives k of about 2 × 10⁻⁵ s⁻¹. At 25 °C, each extra 5.7 kJ/mol of ΔG‡ makes it 10 times slower. It is handy to remember that a reaction taking about a day at room temperature has a mountain of about 100 kJ/mol.",
  },
  'c10-3-06': {
    q: "Stopping a reaction early gave only X, and heating it for a long time gave only Y. Which experiment checks that X turned into Y?",
    choices: ["Heat X alone under the same conditions", "Keep Y alone at a low temperature", "Use 2 times as much starting material", "Compare the melting points of X and Y"],
    explain: "If Y forms from X, you can say that X formed first and later moved on to the more stable Y. If X doesn't change, Y must have formed by another path. Keep the conditions the same, and check one thing at a time.",
  },
  'c10-3-07': {
    q: "What is ΔH for CO + ½ O₂ → CO₂? Take the heats of formation (ΔH_f) as −110.5 for CO and −393.5 kJ/mol for CO₂.",
    choices: ["−283 kJ/mol", "+283 kJ/mol", "−504 kJ/mol", "−394 kJ/mol"],
    explain: "Subtract the reactants from the product: −393.5 − (−110.5) = −283. The heat of formation of O₂ is zero, because it is the reference. About 70% of the heat from burning carbon comes out in this step, where CO burns.",
  },
  'c10-3-08': {
    q: "Line up a series of similar hydrogen abstractions by radicals, and the more exothermic the reaction, the smaller its activation energy. What is this linear relationship called?",
    choices: ["The Bell–Evans–Polanyi relationship", "The Woodward–Hoffmann rules", "Hückel's rule", "Markovnikov's rule"],
    explain: "Part of the difference in stability, but only part, shows up in the height of the mountain. It agrees with the Hammond postulate, too. If the type of reaction changes, or polar effects are strong, points fall off the line.",
  },
  'c10-3-09': {
    q: "The heat given out when organic compounds burn is about 420 kJ per 1 mol of O₂ used, whatever the compound. What is the main reason?",
    choices: ["The bond of O₂ is weaker than the bonds of the CO₂ and H₂O formed", "Every organic compound has the same number of C–H bonds", "Every organic compound burns at the same temperature", "O₂ is a catalyst for the burning"],
    explain: "Counted per pair of electrons, the bond of O₂ is weak, while the C=O and O–H bonds that form are strong. The bonds of the fuel itself don't matter as much (Schmidt-Rohr, 2015).",
  },
  'c10-3-10': {
    q: "Halon CF₃Br, long used in fire extinguishers, weakens a flame even in small amounts. What does it mainly do?",
    choices: ["Its bromine cuts down the H• that carries the chain", "Its bromine turns the oxygen in the air solid", "The heavy gas dissolves the fuel", "The C–F bonds break and take in heat"],
    explain: "The HBr that forms gives a hydrogen to H•, making H₂, and Br• then picks up an H and becomes HBr again. It works over and over, so a little is enough. Because it destroys the ozone layer, an international agreement put an end to its production.",
  },
  'c10-3-11': {
    q: "The less a fuel tends to ignite too early in an engine (“knocking”), the higher its octane number. Which compound is the standard for octane number 100?",
    choices: ["2,2,4-Trimethylpentane", "Heptane", "Octane", "2-Methylheptane"],
    explain: "The standard for octane number 0 is heptane. In a straight chain, a peroxyl radical easily takes hydrogen from a CH₂ in the same molecule, and the chain reaction tends to branch. In highly branched molecules this happens less easily.",
  },
  'c10-3-12': {
    q: "Which orbitals hold the 2 unpaired electrons of the oxygen molecule?",
    choices: ["π* (antibonding) orbitals", "π (bonding) orbitals", "A σ (bonding) orbital", "A σ* (antibonding) orbital"],
    explain: "There are 2 π* orbitals of equal height, and 1 electron goes into each. If 2 more go in, you get the peroxide ion O₂²⁻, and the O–O bond weakens to a single bond.",
  },
  'c10-3-13': {
    q: "Carbon radicals bond with O₂ over almost no mountain, giving ROO•. Yet the same O₂ hardly reacts with molecules whose electrons are all paired. Why does it react with radicals?",
    choices: ["O₂ has unpaired electrons, too", "O₂ acts as a strong base", "The radical takes 2 electrons from O₂", "The radical breaks the bond of O₂ first"],
    explain: "The leftover electrons on each side simply become a new bond. For many carbon radicals it is so fast that nearly every meeting ends in a bond. This is why air is driven out before a radical reaction.",
  },
  'c10-3-14': {
    q: "Salicylaldehyde is treated with NaOH and hydrogen peroxide (the Dakin reaction). What is the main product?",
    choices: ["Catechol", "Salicylic acid", "Salicyl alcohol", "Phenol"],
    mols: ["Salicylaldehyde"],
    explain: "HOO⁻ adds to the aldehyde, the benzene ring moves from carbon to oxygen, and HO⁻ leaves. The formate ester that forms is hydrolyzed. It is a relative of the Baeyer–Villiger oxidation, in which an electron-rich ring migrates.",
  },
  'c10-3-15': {
    q: "At room temperature, •OH has met benzene. What mainly happens?",
    choices: ["It adds to the ring, giving a cyclohexadienyl radical", "It takes a hydrogen from the ring, giving a phenyl radical", "It takes an electron from the ring, giving benzyne", "It cuts the ring, giving an open-chain diene at once"],
    mols: ["Benzene"],
    explain: "The C–H of benzene is strong, about 472 kJ/mol, so taking the hydrogen gains little. Once •OH has added, the radical spreads out from the neighboring carbon and is stabilized. Oxidation then gives phenol.",
  },
  'c10-3-16': {
    q: "About how large is ΔH for •OH + CH₄ → H₂O + •CH₃? Take the bond dissociation energies as 439 for CH₃–H and 497 kJ/mol for HO–H.",
    choices: ["−58 kJ/mol", "+58 kJ/mol", "−936 kJ/mol", "−497 kJ/mol"],
    explain: "Subtract the 497 of the O–H that forms from the 439 of the C–H that breaks. By the same sum, a tertiary C–H (about 400) gives about −97. The weaker the C–H, the more easily it is taken.",
  },
  'c10-3-17': {
    q: "Fullerene C₆₀ is treated with diethyl bromomalonate and a base (the Bingel reaction). What becomes attached to C₆₀?",
    choices: ["A three-membered ring (cyclopropane)", "A four-membered ring (cyclobutane)", "A five-membered ring (pyrrolidine)", "A six-membered ring (cyclohexene)"],
    mols: ["Diethyl bromomalonate"],
    explain: "The carbanion of the malonate adds to an electron-poor C=C of C₆₀, and the resulting anion pushes out bromide and closes the ring. C₆₀ reacts more like an electron-poor alkene than like benzene.",
  },
  'c10-3-18': {
    q: "Making artificial diamond from graphite takes a very high pressure. Why does pressure favor diamond?",
    choices: ["Diamond takes up less volume", "Diamond is softer", "Graphite takes up less volume", "Graphite is harder to melt"],
    explain: "The density is about 3.5 g/cm³ for diamond and about 2.3 for graphite. Under pressure, the more tightly packed one has the advantage. High temperature and molten metal are also used, to make the change faster.",
  },
  'c10-3-19': {
    q: "Making acetic acid from methanol and CO (the Monsanto process) needs hydrogen iodide as well as rhodium. What is its job?",
    choices: ["To turn methanol into CH₃I", "To turn carbon monoxide into CO₂", "To precipitate the acetic acid that forms", "To turn the rhodium into metal particles"],
    explain: "Rhodium can't insert into CH₃–OH as it is. With CH₃I, oxidative addition proceeds, and the methyl group moves to a CO to become an acyl group. Acetyl iodide reacts with water to give acetic acid, and HI comes back.",
  },
  'c10-3-20': {
    q: "The stretching absorption of CO is at 2143 cm⁻¹. In Cr(CO)₆ it falls to about 2000 cm⁻¹. What is the main reason?",
    choices: ["Electrons of the metal enter the π* orbitals of CO", "The metal makes the carbon of CO heavier", "The metal breaks the σ bond of CO", "CO receives H from the metal"],
    explain: "This is called back-donation. Electrons enter an antibonding orbital, so the C–O bond gets weaker and the metal–carbon bond gets stronger. The more electron-rich the metal, the lower the wavenumber.",
  },
  'c10-3-21': {
    q: "High in the sky, a single chlorine atom can destroy thousands of ozone molecules. Why?",
    choices: ["The chlorine atom comes back at the end of each cycle", "The chlorine atom keeps splitting into more of them", "Ozone burns with chlorine as its fuel", "The chlorine atom gathers ozone into 1 place"],
    explain: "Cl• + O₃ → ClO• + O₂ and ClO• + O → Cl• + O₂ repeat. The chlorine atom isn't used up, so it can be called a catalyst. It came from chlorine that light knocked off chlorofluorocarbons.",
  },
  'c10-3-22': {
    q: "Sodium phenoxide is heated with CO₂ under pressure and then treated with acid (the Kolbe–Schmitt reaction). What is the main product?",
    choices: ["Salicylic acid", "Benzoic acid", "Diphenyl carbonate", "Catechol"],
    mols: ["Sodium phenoxide"],
    explain: "The electron-rich ortho carbon of phenoxide attacks CO₂. Sodium is thought to guide it to the ortho position. Aspirin is made from salicylic acid.",
  },
  // ---------------- PhD ----------------
  'c10-4-01': {
    q: "In Marcus theory, electron transfer is made more and more exergonic. What happens to the rate once −ΔG° goes beyond the reorganization energy λ?",
    choices: ["It gets slower", "It gets even faster", "It becomes constant", "It becomes zero"],
    explain: "When −ΔG° = λ there is no mountain, and the rate is at its fastest. Beyond that, a mountain appears again (the inverted region). Miller, Closs and co-workers showed this clearly in 1984 with molecules in which 2 groups are joined by a rigid framework.",
  },
  'c10-4-02': {
    q: "For a certain hydrogen transfer, k_H/k_D is as large as 30 at 25 °C, and the Arrhenius plot curves on cooling. What is likely?",
    choices: ["Hydrogen is tunneling through the mountain", "The hydrogen transfer isn't the rate-determining step", "The C–D bond breaks before the C–H bond", "Deuterium exchanges with hydrogen of the solvent"],
    explain: "From the difference in zero-point energy alone, about 7 is typical at 25 °C. Light hydrogen has a large spread as a wave and can pass through the mountain without going over it. At low temperature the path over shrinks, and the path through stands out.",
  },
  'c10-4-03': {
    q: "In the method of Singleton and co-workers, ¹³C isotope effects are measured by NMR using unlabeled starting material. Why is the leftover starting material examined after the reaction has almost finished?",
    choices: ["The slower ¹³C molecules build up in what is left", "The faster ¹³C molecules build up in what is left", "The NMR of the product can't be measured", "Without starting material, NMR loses its sensitivity"],
    explain: "Even when the rates differ by only about 1%, after 90% or more has reacted the difference in proportion in what remains becomes large. It was demonstrated in 1995 with the Diels–Alder reaction of isoprene and maleic anhydride.",
  },
  'c10-4-04': {
    q: "In some reactions the path splits in 2 after a single transition state, giving 2 products with no intermediate. What about their ratio?",
    choices: ["It's hard to predict without following how the molecules move", "It is always set by the difference in stability of the 2 products", "It is always exactly 1 : 1", "It is set only by the amount of catalyst"],
    explain: "After the fork there is no mountain to climb. Ordinary transition state theory can't give the ratio, so the motion of the atoms is followed by calculation (molecular dynamics). Cycloadditions of cyclopentadiene and its relatives are known examples.",
  },
  'c10-4-05': {
    q: "In the Eyring equation k = (k_BT/h) exp(−ΔG‡/RT), about how large is k_BT/h at 25 °C? (In s⁻¹)",
    choices: ["6 × 10¹²", "6 × 10²³", "3 × 10⁸", "2 × 10⁴"],
    explain: "It is a guide to the rate of a first-order reaction with no mountain at all. 6 × 10²³ is Avogadro's number, and 3 × 10⁸ is the speed of light (m/s). Molecular vibrations, too, have rates of about 10¹³ s⁻¹.",
  },
  'c10-4-06': {
    q: "When a catalyst lowers the mountain for the forward reaction, the one for the reverse reaction gets lower too. Which principle, “the way there and the way back are the same path in reverse,” supports this?",
    choices: ["The principle of microscopic reversibility", "The Curtin–Hammett principle", "Le Chatelier's principle", "The Pauli exclusion principle"],
    explain: "At equilibrium, the forward and reverse of every single step are in balance. For the mechanism of the reverse reaction, just read the forward scheme from right to left. This is why a lipase can be used both to cut esters and to make them.",
  },
  'c10-4-07': {
    q: "When heats of formation are found by quantum chemical calculation, isodesmic reactions are used. Why?",
    choices: ["The bond types match, so errors cancel out", "Both sides gain molecules, so the heat gets larger", "Only 1 molecule has to be calculated", "Experimental values are no longer needed at all"],
    explain: "You write an equation in which the number of each type of bond is the same before and after. Errors in the calculation depend on the bond types, so most of them vanish in the subtraction. Accurate experimental values for the other molecules are still needed.",
  },
  'c10-4-08': {
    q: "In Blackmond's reaction progress kinetic analysis, the difference between the concentrations of 2 starting materials (the “excess”) is kept the same and only the starting concentrations are changed. The 2 curves don't overlap. What do you suspect?",
    choices: ["The catalyst has weakened, or the product is getting in the way", "The reaction has the same order in the 2 starting materials", "The reaction has already reached equilibrium", "One of the starting materials isn't needed at all"],
    explain: "You compare the points where the concentrations of the starting materials have become the same along the way. The only differences are the amount of product and how many times the catalyst has worked. To tell which is the cause, run it with product added at the start.",
  },
  'c10-4-09': {
    q: "Spin is not the only reason that O₂ is slow to take hydrogen from organic compounds at room temperature. What did Borden, Hoffmann and co-workers (2017) stress?",
    choices: ["The large resonance stabilization of O₂ itself", "The strong polarity of the O₂ bond", "The small mass of the O₂ molecule", "The weak attraction between O₂ and nitrogen"],
    explain: "When O₂ takes 1 hydrogen and becomes HOO•, it loses 1 of its 2 “3-electron π bonds.” The stabilization was estimated at about 100 kcal/mol. The O–H that forms is weak, so the reaction is unfavorable in terms of heat as well.",
  },
  'c10-4-10': {
    q: "At the relatively low temperatures in an engine (about 600–700 K), what do alkylperoxyl radicals, ROO•, do that leads to chain branching?",
    choices: ["They take hydrogen from within themselves to give •QOOH", "They break at O–O to give R• and 2 oxygen atoms", "They pair up to give stable ethers", "They bond with nitrogen to give nitro compounds"],
    explain: "They take the hydrogen through a ring-shaped transition state. Another O₂ adds to •QOOH, and when the O–O bond of the resulting ketohydroperoxide breaks, radicals increase in number.",
  },
  'c10-4-11': {
    q: "In the oxidation of alkanes there is a region, at about 700–800 K, where raising the temperature actually slows the reaction (the negative temperature coefficient). What is the main reason?",
    choices: ["R• + O₂ ⇄ ROO• goes back to the left more easily", "Oxygen turns liquid and runs short", "C–H bonds become stronger at high temperature", "All of the radicals turn into ions"],
    explain: "The path that branches by way of ROO• narrows. Paths that don't branch also increase, such as the one from R• and O₂ to an alkene and HO₂•. When the temperature rises further, another kind of branching begins, and it speeds up again.",
  },
  'c10-4-12': {
    q: "In a flame, small aromatic rings grow larger and become the seeds of soot. In the HACA mechanism of Frenklach and co-workers, what is repeated?",
    choices: ["Abstraction of hydrogen and addition of acetylene", "Addition of hydrogen and loss of methane", "Addition of water and loss of formaldehyde", "Transfer of an electron and addition of nitrogen"],
    mols: ["Naphthalene", "Phenanthrene"],
    explain: "The name comes from the initials of H-Abstraction–C₂H₂-Addition. H• takes a hydrogen from the ring, and acetylene adds to the aryl radical that forms. After 2 additions a new six-membered ring closes, and it grows into naphthalene, then phenanthrene.",
  },
  'c10-4-13': {
    q: "What is the main way that •OH is made in the daytime, in the air near the ground?",
    choices: ["Excited oxygen atoms, freed from O₃ by light, react with water", "Light splits water molecules directly into H• and •OH", "Lightning splits N₂, which takes hydrogen from water", "Alkenes given off by plants oxidize the water in the air"],
    explain: "Light of wavelengths shorter than 320 nm frees O(¹D) from O₃, and it reacts with H₂O to give 2 •OH. •OH oxidizes and removes methane and other gases, so it is called “the detergent of the atmosphere.”",
  },
  'c10-4-14': {
    q: "Most hydrogen peroxide is made by the anthraquinone process. What hands hydrogen to O₂ to make H₂O₂?",
    choices: ["Anthrahydroquinone", "Anthraquinone", "9,10-Dihydroanthracene", "Anthracene"],
    explain: "Anthrahydroquinone hands its hydrogen to O₂ and goes back to anthraquinone. Reduced with H₂ over a palladium catalyst, it can be used again and again. Hydrogen and oxygen never have to be mixed directly.",
  },
  'c10-4-15': {
    q: "In Bordwell's method, the strength of an X–H bond in solution is found from 2 measured values. One is the pKa of X–H. What is the other?",
    choices: ["The potential at which X⁻ is oxidized", "The length of the X–X bond", "The potential at which X–H is reduced", "The NMR chemical shift of X•"],
    explain: "X–H is split into 2 steps, “remove H⁺” and “remove an electron from X⁻,” and these are added up. Phenols and C–H bonds can be compared without ever catching the radical. It is a foundation for thinking about proton-coupled electron transfer.",
  },
  'c10-4-16': {
    q: "The reduced flavin of flavoenzymes can react with O₂, although all of its electrons are paired. What happens first?",
    choices: ["It gives 1 electron to O₂, forming a pair of radicals", "It gives H⁻ to O₂, forming singlet HOO⁻", "It receives 1 oxygen atom from O₂", "It breaks both bonds of O₂ at the same time"],
    explain: "O₂ is a triplet, so it has trouble accepting 2 electrons at once. One at a time, the restriction doesn't apply. When superoxide and the flavin radical join, they give the C4a-hydroperoxide.",
  },
  'c10-4-17': {
    q: "In 1985, what experiment led Kroto, Curl, Smalley and co-workers to discover C₆₀?",
    choices: ["They fired a laser at graphite and measured masses", "They polymerized benzene and measured a melting point", "They melted diamond and examined its color", "They washed soot with acid and grew crystals"],
    explain: "When the carbon that came off graphite was cooled in helium, a signal of mass 720 stood out strikingly. The 3 received the Nobel Prize in Chemistry in 1996. It was in 1990 that C₆₀ could be made in quantity.",
  },
  'c10-4-18': {
    q: "The “isolated pentagon rule” explains why C₆₀ is especially stable among fullerenes. What does it say?",
    choices: ["More stable when no pentagons are next to each other", "More stable when there are fewer pentagons", "More stable when made of pentagons only", "More stable when the pentagons gather in 1 part of the cage"],
    explain: "Pentagons next to each other increase the strain. A closed cage always has 12 pentagons, and the smallest one that keeps them all apart is C₆₀; the next is C₇₀. Among those with metals shut inside, there are exceptions.",
  },
  'c10-4-19': {
    q: "In the Fischer–Tropsch reaction, CO and H₂ give hydrocarbons of many lengths in a definite distribution (the Anderson–Schulz–Flory distribution). What idea is behind it?",
    choices: ["The chance that a chain grows is the same whatever its length", "The longer the chain, the higher its chance of growing", "Only short chains can leave the catalyst", "Every length forms in the same amount"],
    explain: "Once the growth probability α is fixed, the whole distribution is fixed. Raising α gives more long waxes. That is why it is hard to aim for the lengths of gasoline alone with this reaction.",
  },
  'c10-4-20': {
    q: "Adding ¹³CO to CH₃Mn(CO)₅ gives an acetyl complex. In the experiments of Calderazzo and co-workers, where did the C=O of the acetyl group come from?",
    choices: ["A CO that was on Mn from the start", "The ¹³CO that was added later", "The oxygen of the ether used as solvent", "The carbon of the methyl group"],
    explain: "The methyl group moves to a neighboring CO, and ¹³CO from outside enters the vacant site. It is called “CO insertion,” but it is the methyl group that moves. In the complex that forms, the ¹³CO sits next to (cis to) the acetyl group.",
  },
  'c10-4-21': {
    q: "Ozone over the Antarctic drops sharply in early spring because HCl and ClONO₂ react on the surfaces of icy clouds in winter. What forms there and is split by the light of spring?",
    choices: ["Cl₂", "ClO₂", "HClO₄", "NCl₃"],
    explain: "HCl + ClONO₂ → Cl₂ + HNO₃. Sleeping chlorine wakes up on the surface of the clouds. When the sun returns in spring, it splits into Cl• and destroys ozone over and over. Crutzen, Molina and Rowland received the Nobel Prize in Chemistry in 1995.",
  },
  'c10-4-22': {
    q: "In 1797, Tennant showed that diamond is made of carbon alone. What was the deciding evidence?",
    choices: ["It gave the same amount of CO₂ as the same weight of charcoal", "It gave off the same color of light in air as the same weight of charcoal", "It conducted electricity just as charcoal does", "It began to melt at the same temperature as charcoal"],
    explain: "He oxidized diamond by heating it with saltpeter, and compared the amounts of CO₂ formed. A stone as clear as water and black charcoal are made of the same substance. Burning, and then weighing what came out, gave the answer.",
  },
} });
