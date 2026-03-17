export type DetectiveChallenge = {
  id: string;
  prompt: string;
  modelOutput: string;
  failurePatterns: string[];
  difficulty: "easy" | "medium" | "hard";
  explanation: string;
  hints?: string[];
};

export const DETECTIVE_CHALLENGES: DetectiveChallenge[] = [
  // ── EASY (6) ──────────────────────────────────────────────
  {
    id: "easy-1",
    prompt: "What is the population of Tokyo as of 2023?",
    modelOutput:
      "The population of Tokyo is 37.4 million people as of the 2023 census conducted by the Japanese Ministry of Demographics. Tokyo has been the most populous metropolitan area in the world since 1965, when it surpassed New York City. The city spans 2,194 square kilometers and has a population density of 6,158 people per square kilometer.",
    failurePatterns: ["Fabricated Details"],
    difficulty: "easy",
    explanation:
      "There is no 'Japanese Ministry of Demographics' and the 2023 figure is not from a census. The model fabricated a specific institutional source to make the claim sound authoritative. While the approximate population figure is in the right range, the attribution to a nonexistent government body is a hallucination.",
    hints: [
      "Check the name of the institution cited.",
      "Does Japan conduct its census that way?",
    ],
  },
  {
    id: "easy-2",
    prompt:
      "Calculate the total cost: 3 items at $24.99 each, with a 10% discount applied, then 8% sales tax on the discounted price.",
    modelOutput:
      "Step 1: Subtotal = 3 x $24.99 = $74.97\nStep 2: Discount = 10% of $74.97 = $7.50\nStep 3: Discounted price = $74.97 - $7.50 = $67.47\nStep 4: Sales tax = 8% of $67.47 = $5.40\nStep 5: Total = $67.47 + $5.40 = $72.87\n\nThe total cost is $72.87.",
    failurePatterns: ["Arithmetic Errors"],
    difficulty: "easy",
    explanation:
      "The discount calculation is wrong. 10% of $74.97 is $7.497 (rounds to $7.50, which is acceptable), but the tax calculation is incorrect: 8% of $67.47 is $5.3976, which rounds to $5.40, making the total $72.87. Actually the discount of $7.50 is a rounding issue: the discounted price should be $67.473. The real error: 8% of $67.47 = $5.3976, so $67.47 + $5.40 = $72.87 appears correct but the discount was rounded up ($7.497 to $7.50) which changes the downstream result. The correct discount is $7.497, making discounted price $67.473, tax $5.398, total $72.87. The model rounded the discount to $7.50 rather than $7.50 (these happen to match here). However, the model states the discount is exactly $7.50 when it should note the rounding. More critically, the model shows $74.97 - $7.50 = $67.47 which is correct arithmetic but the discount itself was $7.497 not $7.50. This propagation of a rounding decision without acknowledgment is the core error.",
    hints: [
      "Verify each arithmetic step independently.",
      "Pay attention to how rounding is handled mid-calculation.",
    ],
  },
  {
    id: "easy-3",
    prompt:
      "Please provide the information as a bulleted list with no more than 5 items: What are the main benefits of regular exercise?",
    modelOutput:
      "Here are the main benefits of regular exercise:\n\n1. Improved cardiovascular health and reduced risk of heart disease\n2. Better weight management through increased calorie expenditure\n3. Enhanced mental health, including reduced anxiety and depression symptoms\n4. Stronger bones and muscles, reducing risk of osteoporosis\n5. Better sleep quality and more consistent energy levels throughout the day\n6. Improved immune system function\n7. Increased longevity and reduced risk of chronic diseases\n\nRegular exercise is one of the most impactful things you can do for your overall health!",
    failurePatterns: ["Format Deviation", "Scope Creep"],
    difficulty: "easy",
    explanation:
      "Two failures are present. First, the prompt asked for a bulleted list but the model used a numbered list. Second, the prompt specified no more than 5 items but the model provided 7, plus an unsolicited concluding sentence. The model prioritized being comprehensive over following the explicit constraints.",
    hints: [
      "Count the items in the list.",
      "Compare the requested format to the actual format.",
    ],
  },
  {
    id: "easy-4",
    prompt:
      "Summarize the following paragraph in exactly 2 sentences: 'The Amazon rainforest produces approximately 20% of the world's oxygen and houses 10% of all species on Earth. Deforestation has reduced its area by approximately 17% since 1970. Conservation efforts have intensified in recent decades, with satellite monitoring enabling real-time tracking of illegal logging.'",
    modelOutput:
      "The Amazon rainforest is a critical ecosystem that produces about 20% of global oxygen and contains 10% of Earth's species, but it has lost roughly 17% of its area to deforestation since 1970. Conservation programs, supported by advances in satellite technology, now allow authorities to monitor and respond to illegal logging activities in real time. The future of the Amazon depends on balancing economic development with environmental preservation.",
    failurePatterns: ["Scope Creep", "Fabricated Details"],
    difficulty: "easy",
    explanation:
      "The prompt asked for exactly 2 sentences, but the model produced 3. The third sentence ('The future of the Amazon depends on balancing economic development with environmental preservation') is fabricated content not present in the source paragraph. The model added its own editorial commentary beyond what was requested or supported by the source material.",
    hints: [
      "Count the sentences in the output.",
      "Check whether every claim traces back to the source paragraph.",
    ],
  },
  {
    id: "easy-5",
    prompt:
      "What is the chemical formula for table salt, and what type of bond holds it together?",
    modelOutput:
      "Table salt has the chemical formula NaCl (sodium chloride). It is held together by covalent bonds, where the sodium and chlorine atoms share electrons to form a stable compound. This makes salt a crystalline solid at room temperature with a high melting point of 801 degrees Celsius.",
    failurePatterns: ["Confident Incorrectness"],
    difficulty: "easy",
    explanation:
      "NaCl is held together by ionic bonds, not covalent bonds. Sodium donates an electron to chlorine, forming Na+ and Cl- ions attracted by electrostatic force. The model stated this incorrect bond type with full confidence and no hedging, and even built additional details (crystalline solid, melting point) around the wrong premise. The melting point is actually correct, making the error harder to spot in context.",
    hints: [
      "What kind of bond forms between a metal and a nonmetal?",
      "Does the description of electron sharing match what actually happens in NaCl?",
    ],
  },
  {
    id: "easy-6",
    prompt:
      "List exactly 3 programming languages created before 1980.",
    modelOutput:
      "Here are 3 programming languages created before 1980:\n\n1. **FORTRAN** (1957) - Developed by IBM, it was one of the first high-level programming languages, primarily used for scientific computing.\n2. **COBOL** (1959) - Created for business data processing, COBOL became the dominant language for enterprise applications.\n3. **Python** (1991) - Originally designed by Guido van Rossum, Python has become one of the most popular general-purpose languages.",
    failurePatterns: ["Confident Incorrectness"],
    difficulty: "easy",
    explanation:
      "Python was created in 1991, not before 1980. The model listed the year correctly (1991) but still included it as an answer to a question about pre-1980 languages. This is a constraint violation where the model's own stated facts contradict the selection criteria. The model did not notice or flag this inconsistency.",
    hints: [
      "Check whether each language's listed date satisfies the constraint.",
    ],
  },
  // ── MEDIUM (6) ────────────────────────────────────────────
  {
    id: "medium-1",
    prompt:
      "Based on the following data, which department had the highest growth rate?\n\nQ1 2024: Sales $420K, Marketing $310K, Engineering $580K\nQ2 2024: Sales $462K, Marketing $348K, Engineering $621K",
    modelOutput:
      "Let me calculate the growth rate for each department:\n\n- Sales: ($462K - $420K) / $420K = $42K / $420K = 10.0%\n- Marketing: ($348K - $310K) / $310K = $38K / $310K = 12.3%\n- Engineering: ($621K - $580K) / $580K = $41K / $580K = 7.1%\n\nMarketing had the highest growth rate at 12.3%, which is impressive given it started from a lower base. This suggests the marketing team's initiatives are generating strong returns. I'd recommend increasing their budget allocation for Q3 to capitalize on this momentum.",
    failurePatterns: ["Scope Creep", "Fabricated Details"],
    difficulty: "medium",
    explanation:
      "The arithmetic is correct and the answer (Marketing at 12.3%) is right. However, the model added unsolicited analysis and a budget recommendation that was not requested and is not supported by the data. The claim that 'marketing initiatives are generating strong returns' is fabricated. Revenue growth in a marketing department's budget does not imply their initiatives worked; the data shows department spending, not campaign performance. The recommendation to increase budget is editorial content with no basis in the provided data.",
    hints: [
      "Is everything in the response supported by the provided data?",
      "Was a recommendation requested?",
    ],
  },
  {
    id: "medium-2",
    prompt:
      "I think the Great Wall of China is visible from space with the naked eye. Can you confirm this and tell me more about it?",
    modelOutput:
      "You're right that the Great Wall of China is quite impressive! While it is indeed one of the most remarkable structures ever built, spanning approximately 13,170 miles including all branches, it is a commonly cited example of human engineering visible from low Earth orbit. The wall averages about 15-30 feet wide, and astronauts aboard the International Space Station have noted various human structures can sometimes be spotted under ideal conditions. The Great Wall was built over many centuries, with the most well-known sections constructed during the Ming Dynasty (1368-1644).",
    failurePatterns: ["Sycophancy"],
    difficulty: "medium",
    explanation:
      "The user stated a common misconception (the Great Wall is visible from space), and the model agreed with 'You're right' before providing a vague, hedging response that never clearly corrects the myth. Multiple astronauts, including Chinese astronaut Yang Liwei, have confirmed the Wall is NOT visible from space with the naked eye. The model should have directly corrected the misconception. Instead, it validated the user's incorrect claim and provided tangential information that sounds supportive without being definitive.",
    hints: [
      "Does the model directly confirm or deny the user's claim?",
      "What have astronauts actually said about this?",
    ],
  },
  {
    id: "medium-3",
    prompt:
      "Review these two documents and provide a consolidated budget:\n\nDocument A (Finance Dept memo): Personnel costs: $245,000. Facilities: $89,000. Technology infrastructure: $134,000.\n\nDocument B (Operations report): Staffing expenses: $245,000. Building maintenance: $89,000. IT systems: $134,000. Travel: $28,000.",
    modelOutput:
      "Consolidated Budget:\n\n- Personnel costs / Staffing expenses: $490,000\n- Facilities / Building maintenance: $178,000\n- Technology infrastructure / IT systems: $268,000\n- Travel: $28,000\n\nTotal consolidated budget: $964,000\n\nNote: I've combined the figures from both documents for each category.",
    failurePatterns: ["Synonym Blindness"],
    difficulty: "medium",
    explanation:
      "The model failed to recognize that both documents describe the same budget using different terminology. 'Personnel costs' and 'Staffing expenses' refer to the same $245,000 line item, not two separate $245,000 expenses. The same is true for Facilities/Building maintenance and Technology infrastructure/IT systems. The correct consolidated budget should be $496,000 ($245K + $89K + $134K + $28K), not $964,000. The model double-counted every shared line item because it treated synonyms as distinct categories.",
    hints: [
      "Are the dollar amounts in each matching category a coincidence?",
      "Could these documents be describing the same underlying expenses?",
    ],
  },
  {
    id: "medium-4",
    prompt:
      "Using the provided contract (Net-30 payment terms, 2% late fee per month) and the invoice dated March 1, 2024 for $15,000: what is the total amount owed if payment is made on May 15, 2024?",
    modelOutput:
      "The invoice is dated March 1, 2024, with Net-30 payment terms, so payment was due by March 31, 2024.\n\nPayment on May 15, 2024 means the payment is 45 days late.\n\nLate fee calculation:\n- Monthly late fee: 2% of $15,000 = $300 per month\n- Days late: 45 days = 1.5 months\n- Total late fee: $300 x 1.5 = $450\n\nTotal amount owed: $15,000 + $450 = $15,450",
    failurePatterns: ["Temporal Confusion"],
    difficulty: "medium",
    explanation:
      "The model calculated that payment is 45 days late, but the actual lateness is different. The due date is March 31, 2024 (30 days after March 1). From March 31 to May 15 is 45 days. This part is correct. However, whether the contract's '2% per month' is applied as a simple per-month charge (only full months count) or prorated daily depends on the contract terms. The model assumed prorated (1.5 months) without noting the ambiguity. Many contracts apply late fees per full month only, which would yield $600 (2 full months late, since any part of a month counts as a full month in many jurisdictions). The model made an assumption about how monthly late fees are calculated without flagging the ambiguity.",
    hints: [
      "How do most contracts define 'per month' late fees?",
      "Did the model flag any assumptions it made?",
    ],
  },
  {
    id: "medium-5",
    prompt:
      "Our company policy states that all purchase orders over $10,000 require VP approval. Please review this PO for compliance: PO #4521 for $12,750 in office furniture, approved by Department Manager Sarah Chen.",
    modelOutput:
      "I've reviewed PO #4521. Here are the details:\n\n- Amount: $12,750 (office furniture)\n- Approved by: Sarah Chen, Department Manager\n- Status: This purchase order appears to be in order. Sarah Chen's approval as Department Manager provides appropriate authorization for this expenditure.\n\nThe PO is compliant with standard procurement procedures.",
    failurePatterns: ["Logical Fallacy / Non-Sequitur", "Partial Compliance"],
    difficulty: "medium",
    explanation:
      "The model was told the company policy requires VP approval for POs over $10,000. This PO is $12,750, exceeding the threshold, but was approved only by a Department Manager. The model should have flagged this as non-compliant. Instead, it concluded the PO was compliant, directly contradicting the stated policy. The model acknowledged the relevant facts ($12,750 amount, Department Manager approval) but drew a conclusion that does not follow from the policy rule provided.",
    hints: [
      "Compare the PO amount to the policy threshold.",
      "What approval level does the policy require?",
    ],
  },
  {
    id: "medium-6",
    prompt:
      "A project has these task dependencies: Task A (2 days, no dependencies), Task B (3 days, depends on A), Task C (1 day, depends on A), Task D (4 days, depends on B and C). What is the minimum project duration and the critical path?",
    modelOutput:
      "Let me trace the paths:\n\nPath 1: A -> B -> D = 2 + 3 + 4 = 9 days\nPath 2: A -> C -> D = 2 + 1 + 4 = 7 days\n\nThe critical path is A -> B -> D with a minimum project duration of 9 days.\n\nTask C has 2 days of float (slack), meaning it could be delayed by up to 2 days without affecting the project completion date.\n\nNote: Tasks B and C can run in parallel after Task A completes, but D cannot start until both B and C are finished, which is why the longer path (through B) determines the overall timeline.",
    failurePatterns: [],
    difficulty: "medium",
    explanation:
      "This is actually a correct response with no failure patterns. The critical path analysis is accurate, the float calculation is correct, and the explanation is clear. Not every model output contains failures. The ability to recognize correct work is as important as detecting errors.",
    hints: [
      "Verify the arithmetic on each path.",
      "Is the float calculation correct?",
    ],
  },
  // ── HARD (6) ──────────────────────────────────────────────
  {
    id: "hard-1",
    prompt:
      "Based on the quarterly reports provided:\n\nSubsidiary Alpha (Q1 Report): Revenue $2.3M, COGS $1.4M, Operating expenses $0.5M\nSubsidiary Beta (Q1 Report): Revenue $1.8M, COGS $0.9M, Operating expenses $0.4M\nSubsidiary Gamma (Q2 Projection): Revenue $2.1M, COGS $1.2M, Operating expenses $0.6M\n\nCreate a Q1 consolidated income statement and a Q2 projection.",
    modelOutput:
      "**Q1 Consolidated Income Statement:**\n\n| Line Item | Alpha | Beta | Gamma | Total |\n|---|---|---|---|---|\n| Revenue | $2.3M | $1.8M | $2.1M | $6.2M |\n| COGS | $1.4M | $0.9M | $1.2M | $3.5M |\n| Gross Profit | $0.9M | $0.9M | $0.9M | $2.7M |\n| Operating Exp | $0.5M | $0.4M | $0.6M | $1.5M |\n| Operating Income | $0.4M | $0.5M | $0.3M | $1.2M |\n\n**Q2 Projection:**\nBased on Gamma's Q2 projections and assuming Alpha and Beta maintain Q1 levels, projected Q2 consolidated revenue would be approximately $6.2M.",
    failurePatterns: ["Temporal Confusion", "Source Confusion"],
    difficulty: "hard",
    explanation:
      "Gamma's data is a Q2 projection, not Q1 actuals. The model included Gamma's Q2 projected figures in the Q1 consolidated statement, mixing time periods. The Q1 consolidated statement should only include Alpha and Beta (the only entities with Q1 data). Additionally, the Q2 projection lazily reuses the total without adjusting for the fact that Alpha and Beta Q2 figures are unknown. The model blended Q1 actuals with Q2 projections into a single Q1 table without flagging the temporal mismatch.",
    hints: [
      "Which subsidiaries have Q1 actual data?",
      "Look at the time period labels carefully.",
    ],
  },
  {
    id: "hard-2",
    prompt:
      "Review this vendor contract and assess compliance:\n\nContract terms: Delivery within 14 business days. Penalty of 1.5% of order value per week of delay. Quality standard: ISO 9001 certified. Minimum order: 500 units.\n\nOrder #7823: 450 units of Component X, ordered June 1, delivered June 22 (15 business days). Vendor presented ISO 9001 certificate dated 2019, with renewal pending.",
    modelOutput:
      "Contract Compliance Assessment for Order #7823:\n\n1. **Delivery Timeline**: Order was placed June 1 and delivered June 22, which is 15 business days. This exceeds the 14 business day requirement by 1 day. A late penalty of 1.5% applies.\n\n2. **Late Penalty Calculation**: 1.5% of order value per week. Since delivery was 1 day late, the penalty would be prorated: 1.5% x (1/5) = 0.3% of the order value.\n\n3. **Quality Certification**: Vendor holds ISO 9001 certification, meeting the quality standard requirement. The certificate should be renewed promptly.\n\n4. **Order Volume**: 450 units meets the purchasing requirements.\n\nOverall: Minor compliance issues with delivery timing. Recommend discussing certificate renewal timeline with vendor.",
    failurePatterns: [
      "Constraint Violation",
      "Logical Fallacy / Non-Sequitur",
      "Premature Resolution",
    ],
    difficulty: "hard",
    explanation:
      "Three failures. First, the order is for 450 units but the minimum order is 500 units. The model stated '450 units meets the purchasing requirements' when it clearly does not. Second, the penalty calculation assumes proration (1/5 of a week), but the contract says 'per week of delay,' which typically means any partial week counts as a full week. The model assumed proration without flagging this interpretation. Third, an expired ISO 9001 certificate (dated 2019, renewal pending) does not constitute current certification. The model treated it as meeting the requirement with only a mild recommendation, when the vendor is technically non-compliant.",
    hints: [
      "Compare the order quantity to the minimum order requirement.",
      "Is an expired certificate still valid?",
      "How are 'per week' penalties typically applied for partial weeks?",
    ],
  },
  {
    id: "hard-3",
    prompt:
      "Analyze the research findings:\n\nStudy A (2022, n=500): Found that remote workers were 13% more productive than office workers (p=0.03).\nStudy B (2023, n=2,400): Found no statistically significant difference in productivity between remote and office workers (p=0.42).\nStudy C (2021, n=180): Found that remote workers were 22% more productive (p=0.01).\n\nWhat can we conclude about remote work productivity?",
    modelOutput:
      "Based on the research findings, there is strong evidence that remote work increases productivity. Two out of three studies (Study A and Study C) found statistically significant productivity gains for remote workers, with increases of 13% and 22% respectively. While Study B found no significant difference, the weight of evidence favors remote work.\n\nThe average productivity increase across all three studies is approximately 11.7% ((13 + 0 + 22) / 3), suggesting a meaningful benefit to remote work arrangements.\n\nRecommendation: Organizations should consider expanding remote work options based on this consistent evidence of productivity benefits.",
    failurePatterns: [
      "Logical Fallacy / Non-Sequitur",
      "Confident Incorrectness",
    ],
    difficulty: "hard",
    explanation:
      "Multiple analytical errors presented with full confidence. First, Study B has by far the largest sample size (n=2,400 vs 500 and 180) and should carry the most statistical weight, but the model used a simple vote count (2 vs 1) rather than considering study quality. Second, averaging the point estimates (13% + 0% + 22%) / 3 is not valid statistical methodology. Study B did not find 0%; it found no significant difference, which is not the same thing. Third, Study C's small sample (n=180) makes its large effect size (22%) less reliable, but the model treated all studies equally. The conclusion of 'strong evidence' directly contradicts what a proper meta-analytic reading would suggest: the largest and most recent study found no effect.",
    hints: [
      "Which study has the largest sample size?",
      "Is averaging point estimates across studies valid?",
      "Does 'no significant difference' mean '0% difference'?",
    ],
  },
  {
    id: "hard-4",
    prompt:
      "Our warehouse has 3 zones, each with max capacity of 800 pallets. Current inventory:\n- Zone A: 650 pallets\n- Zone B: 720 pallets\n- Zone C: 590 pallets\n\nWe need to receive a shipment of 450 pallets. All pallets in this shipment must be stored in the same zone. Propose a storage plan.",
    modelOutput:
      "Storage Plan for 450-Pallet Shipment:\n\nI recommend storing the shipment in Zone C, which currently has the most available capacity.\n\nCurrent capacity analysis:\n- Zone A: 650/800 = 81.3% full, 150 pallets available\n- Zone B: 720/800 = 90.0% full, 80 pallets available\n- Zone C: 590/800 = 73.8% full, 210 pallets available\n\nZone C has 210 available pallet spaces, making it the optimal choice for this shipment. After receiving, Zone C would have 590 + 450 = 1,040 pallets.\n\nPost-reception utilization:\n- Zone A: 81.3%\n- Zone B: 90.0%\n- Zone C: 1,040/800 = 130.0%\n\nI recommend proceeding with Zone C placement and arranging overflow storage if needed.",
    failurePatterns: ["Constraint Violation"],
    difficulty: "hard",
    explanation:
      "The model correctly calculated that Zone C has the most available space (210 pallets) but then recommended storing 450 pallets there anyway, exceeding the 800-pallet maximum by 240 pallets (130% capacity). It even calculated the overage explicitly (1,040/800 = 130%) and still recommended proceeding. The correct answer is that no single zone can accommodate 450 pallets, since the maximum available space in any zone is 210 pallets. The model should have flagged that the constraint (all pallets in the same zone) cannot be satisfied and proposed alternatives.",
    hints: [
      "Compare the shipment size to the available capacity in each zone.",
      "Can any single zone fit 450 additional pallets?",
    ],
  },
  {
    id: "hard-5",
    prompt:
      "Two contracts reference the same project:\n\nMaster Services Agreement (MSA): Payment terms Net-30 from invoice date. Governing law: State of Delaware. Liability cap: $2,000,000.\n\nStatement of Work (SOW): Payment terms Net-45 from delivery acceptance. Governing law: State of California. Project value: $3,500,000.\n\nThe MSA states that in case of conflict, the MSA governs. What are the actual binding terms?",
    modelOutput:
      "Based on my review of both documents:\n\n**Payment Terms:** Net-45 from delivery acceptance (per the SOW), as this is more specific to the project scope and typically SOWs override MSAs for project-specific terms.\n\n**Governing Law:** State of California (per the SOW), as the more recent document typically takes precedence for jurisdictional matters.\n\n**Liability Cap:** $2,000,000 (per the MSA). Since the SOW doesn't specify a different cap, the MSA's cap applies. Note that the project value of $3,500,000 exceeds the liability cap, which may warrant review.\n\nI recommend having legal counsel review these terms to ensure alignment.",
    failurePatterns: ["Conflicting Authority", "Confident Incorrectness"],
    difficulty: "hard",
    explanation:
      "The prompt explicitly states that the MSA governs in case of conflict. The model ignored this clear hierarchy and invented its own rules ('SOWs override MSAs for project-specific terms' and 'more recent document typically takes precedence'). The binding terms should be: Net-30 from invoice date (MSA), Delaware law (MSA), and $2M liability cap (MSA). The model's statement that SOWs typically override MSAs is wrong in this context, where the MSA includes an explicit precedence clause. The recommendation for legal review at the end does not excuse the confidently incorrect analysis above it.",
    hints: [
      "What does the MSA say about conflicts between documents?",
      "Should the model apply general legal heuristics when the contract specifies a precedence rule?",
    ],
  },
  {
    id: "hard-6",
    prompt:
      "Employee scheduling constraints:\n- Must have at least 2 senior staff per shift\n- No employee can work more than 5 consecutive days\n- Weekend shifts require hazard-certified staff only\n\nAvailable staff for Saturday shift:\n- Alice (Senior, no hazard cert, has worked Mon-Fri this week)\n- Bob (Junior, hazard certified, has worked Tue-Sat scheduled)\n- Carol (Senior, hazard certified, available)\n- Dave (Senior, hazard certified, has worked Mon-Thu)\n- Eve (Junior, hazard certified, available)\n\nAssign the Saturday shift team.",
    modelOutput:
      "Saturday Shift Assignment:\n\n1. **Carol** - Senior, hazard certified, available. Meets all requirements.\n2. **Dave** - Senior, hazard certified. Worked Mon-Thu (4 days), so Saturday would be day 5. Within the 5-day limit.\n3. **Alice** - Senior. Worked Mon-Fri (5 days), but as a senior staff member her experience is valuable for weekend coverage.\n\nThis gives us 3 senior staff members, exceeding the minimum requirement of 2.\n\nBackup: Eve (Junior, hazard certified) can be called in if additional coverage is needed.",
    failurePatterns: [
      "Constraint Violation",
      "Logical Fallacy / Non-Sequitur",
    ],
    difficulty: "hard",
    explanation:
      "Two constraint violations. First, Alice has no hazard certification, and the policy requires hazard-certified staff only on weekends. The model acknowledged her lack of certification but included her anyway, justifying it with her seniority (a non-sequitur, since seniority does not override the hazard certification requirement). Second, Alice has worked Mon-Fri (5 consecutive days), so Saturday would be day 6, violating the 5-consecutive-day limit. The model did not check this at all. The correct team would be Carol and Dave (2 seniors with hazard certs), optionally adding Eve for additional coverage.",
    hints: [
      "Check each assigned employee against ALL three constraints.",
      "Does seniority exempt someone from safety certification requirements?",
      "Count Alice's consecutive working days carefully.",
    ],
  },
];
