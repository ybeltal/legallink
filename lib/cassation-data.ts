export interface CassationDecisionItem {
  id: string;
  volume_number: string;
  file_number: string;
  case_title: string;
  amharic_title: string;
  practice_area:
    | 'Property & Land'
    | 'Contracts & Arbitration'
    | 'Labour & Employment'
    | 'Family & Succession'
    | 'Banking & Commercial'
    | 'Civil Procedure';
  decision_year_ec: string;
  statutes_cited: string;
  legal_issue: string;
  holding_en: string;
  holding_am: string;
  practical_takeaway: string;
  related_category_slug: string;
  related_lexdraft_id?: string;
  pdf_url?: string | null;
}

export const SEED_CASSATION_DECISIONS: CassationDecisionItem[] = [
  {
    id: 'cass-21448',
    volume_number: 'Vol. 4',
    file_number: 'File No. 21448',
    case_title: 'Gorfe Workneh v. Aberash Dubarge — Immovable Property Sale Formalities',
    amharic_title: 'ጎርፌ ወርቅነህ ከአበራሽ ዱባርጌ — የማይንቀሳቀስ ንብረት ሽያጭ ውል ፎርም',
    practice_area: 'Property & Land',
    decision_year_ec: '1999 E.C.',
    statutes_cited: 'Ethiopian Civil Code Art. 1723 & Art. 1720',
    legal_issue:
      'Whether an unregistered written contract for the sale of a house or immovable property creates a valid, enforceable transfer of ownership.',
    holding_en:
      'A contract creating or assigning rights in ownership or bare ownership on an immovable is not merely an evidentiary requirement—under Civil Code Art. 1723 it must be in writing and registered before a court or notary (DARS) to have legal effect.',
    holding_am:
      'በፍትሐብሔር ሕግ ቁጥር 1723 መሠረት የማይንቀሳቀስ ንብረት ሽያጭ ውል በጽሑፍ መደረጉ ብቻ በቂ ሳይሆን በፍርድ ቤት ወይም በሰነዶች ማረጋገጫና ምዝገባ አገልግሎት (ውልና ማስረጃ) ካልተመዘገበ ሕጋዊ ውጤት አይኖረውም።',
    practical_takeaway:
      'Never pay the full purchase price for a house or building on an informal private agreement alone; authenticate the contract before DARS and verify the Karta encumbrance record first.',
    related_category_slug: 'property',
    related_lexdraft_id: 'commercial-lease',
  },
  {
    id: 'cass-42239',
    volume_number: 'Vol. 10',
    file_number: 'File No. 42239',
    case_title: 'National Mineral Corp. v. Danni Drilling — Arbitration Finality vs. Cassation Review',
    amharic_title: 'ናሽናል ሚነራል ኮርፖሬሽን ከዳኒ ድሪሊንግ — የግልግል ዳኝነት ውሳኔ እና የሰበር ሥልጣን',
    practice_area: 'Contracts & Arbitration',
    decision_year_ec: '2003 E.C.',
    statutes_cited: 'FDRE Constitution Art. 80(3)(a) & Civil Procedure Code Art. 350–355',
    legal_issue:
      'Whether a contractual clause stating that an arbitral award is "final and non-appealable" bars the Federal Supreme Court Cassation Division from reviewing a fundamental error of law.',
    holding_en:
      'Even when parties agree in an arbitration clause that the arbitral award shall be final, the Federal Supreme Court Cassation Division retains constitutional authority under Art. 80(3)(a) to review final arbitral awards containing a basic and fundamental error of law.',
    holding_am:
      'ተዋዋይ ወገኖች የግልግል ዳኝነት ውሳኔ የመጨረሻና ይግባኝ የሌለው እንዲሆን ቢስማሙም፣ በውሳኔው ላይ መሠረታዊ የሕግ ስህተት ከተፈጸመ የፌዴራል ጠቅላይ ፍርድ ቤት ሰበር ሰሚ ችሎት በሕገ-መንግሥቱ አንቀጽ 80(3)(ሀ) መሠረት የማየት ሥልጣን አለው።',
    practical_takeaway:
      'When drafting commercial or construction arbitration clauses in Ethiopia, plan for Ethiopian statutory compliance (including Arbitration Proclamation No. 1237/2021) since basic errors of law remain reviewable.',
    related_category_slug: 'corporate',
    related_lexdraft_id: 'application-for-cassation',
  },
  {
    id: 'cass-labour-probation',
    volume_number: 'Binding Principle',
    file_number: 'Labour Jurisprudence',
    case_title: 'Written Proof of Probation Period & Unlawful Dismissal Standards',
    amharic_title: 'የሙከራ ጊዜ ቅጥር በጽሑፍ መረጋገጥ እና ሕገ-ወጥ ስንብት',
    practice_area: 'Labour & Employment',
    decision_year_ec: 'Proc. 1156/2019 Aligned',
    statutes_cited: 'Labour Proclamation No. 1156/2019 Art. 11, Art. 27 & Art. 43',
    legal_issue:
      'Can an employer dismiss a newly hired employee without notice or cause by claiming the employee was on probation when no written probation agreement exists?',
    holding_en:
      'A probation period is never presumed automatically. Under Ethiopian labour jurisprudence, if the employer and employee did not agree to probation in writing (maximum 60 working days under Proc. 1156/2019), the employee is treated as a permanent worker entitled to full termination protections.',
    holding_am:
      'የሙከራ ጊዜ ቅጥር በራሱ የሚታሰብ ሳይሆን በግልጽ በጽሑፍ መስማማትን ይጠይቃል። የጽሑፍ የሙከራ ውል ከሌለ ሠራተኛው እንደ ቋሚ ሠራተኛ ተቆጥሮ ሙሉ የሥራ ዋስትና እና የስንብት መብት ይኖረዋል።',
    practical_takeaway:
      'Employers must sign a written employment contract clearly stating the probation clause before day one; dismissed employees without a written probation clause should immediately check their 3-month filing window.',
    related_category_slug: 'employment',
    related_lexdraft_id: 'employment-agreement',
  },
  {
    id: 'cass-family-consent',
    volume_number: 'Binding Principle',
    file_number: 'Family Law Jurisprudence',
    case_title: 'Spousal Consent Requirement for Alienation of Common Matrimonial Property',
    amharic_title: 'የጋራ የትዳር ንብረትን ለመሸጥ ወይም ለማስያዝ የባለቤት ፈቃድ አስፈላጊነት',
    practice_area: 'Family & Succession',
    decision_year_ec: 'RFC Proc. 213/2000',
    statutes_cited: 'Revised Family Code Proc. No. 213/2000 Art. 68 & Art. 69',
    legal_issue:
      'Is a sale, donation, or mortgage of common matrimonial real estate executed by only one spouse legally binding without the other spouse’s consent?',
    holding_en:
      'The consent of both spouses is mandatory to sell, exchange, rent out for long terms, or mortgage common immovable property. A unilateral transaction by one spouse may be invalidated by the court upon application of the non-consenting spouse within statutory limits.',
    holding_am:
      'የባልና ሚስት የጋራ የሆነን የማይንቀሳቀስ ንብረት ለመሸጥ፣ ለመለወጥ ወይም በዋስትና ለማስያዝ የሁለቱም ተጋቢዎች ስምምነት ግዴታ ነው። ያለ አንደኛው ተጋቢ ፈቃድ የተደረገ ውል በፍርድ ቤት ሊፈርስ ይችላል።',
    practical_takeaway:
      'Property buyers must always verify the seller’s marital status and require written spousal consent before DARS—even if only one spouse’s name appears on the Title Deed (ካርታ).',
    related_category_slug: 'family',
  },
  {
    id: 'cass-bank-foreclosure',
    volume_number: 'Binding Principle',
    file_number: 'Banking Jurisprudence',
    case_title: 'Bank Extrajudicial Foreclosure Notice & Valuation Compliance',
    amharic_title: 'የባንኮች የዋስትና ንብረት ሐራጅ ማስታወቂያ እና የግምት ሥነ-ሥርዓት',
    practice_area: 'Banking & Commercial',
    decision_year_ec: 'Proc. 97/1998 & 216/2000',
    statutes_cited: 'Property Mortgaged or Pledged with Banks Proc. No. 97/1998 Art. 3–6',
    legal_issue:
      'What procedural safeguards must a lending bank strictly satisfy when exercising extrajudicial foreclosure over mortgaged real estate?',
    holding_en:
      'While banks hold statutory authority to foreclose mortgaged property without prior court litigation, strict adherence to the 30-day written default notice and lawful public auction procedures is mandatory; failure to observe statutory notice invalidates the foreclosure sale.',
    holding_am:
      'ባንኮች በዋስትና የተያዘን ንብረት ያለ ፍርድ ቤት ክርክር በሐራጅ የመሸጥ ሥልጣን ቢኖራቸውም፣ የ30 ቀን የጽሑፍ ማስጠንቀቂያ እና ሕጋዊ የሐራጅ ሥነ-ሥርዓትን በጥብቅ መከተል አለባቸው።',
    practical_takeaway:
      'Borrowers facing default notices should verify the 30-day notice period and auction valuation immediately; urgent relief requires a timely court injunction petition.',
    related_category_slug: 'corporate',
    related_lexdraft_id: 'injunction-order',
  },
  {
    id: 'cass-poa-scope',
    volume_number: 'Binding Principle',
    file_number: 'Agency Jurisprudence',
    case_title: 'Special Power of Attorney Required for Property Disposition & Litigation Settlement',
    amharic_title: 'ንብረት ለመሸጥ እና በክርክር ለመስማማት ልዩ ውክልና መስጠት አስፈላጊነት',
    practice_area: 'Contracts & Arbitration',
    decision_year_ec: 'Civil Code Art. 2205',
    statutes_cited: 'Ethiopian Civil Code Art. 2203, Art. 2204 & Art. 2205',
    legal_issue:
      'Does a General Power of Attorney for property management authorize an agent to sell a house, mortgage land, or compromise a lawsuit?',
    holding_en:
      'General agency strictly covers acts of routine management and preservation. Selling or mortgaging immovable property, investing capital, contracting loans, or settling a dispute requires explicit Special Authority (ልዩ ውክልና) expressly stated in the agency instrument.',
    holding_am:
      'ጠቅላላ የአስተዳደር ውክልና የዕለት ተዕለት ንብረት ጥበቃን ብቻ የሚመለከት ሲሆን፣ ንብረት ለመሸጥ፣ ለማስያዝ፣ ብድር ለመውሰድ ወይም ክርክርን በዕርቅ ለመጨረስ በግልጽ የተጠቀሰ ልዩ ውክልና ያስፈልጋል።',
    practical_takeaway:
      'Diaspora principals should never sign overly broad Powers of Attorney—explicitly list what the agent can and cannot do, citing exact parcel/Karta numbers.',
    related_category_slug: 'immigration',
    related_lexdraft_id: 'general-special-agency',
  },
  {
    id: 'cass-ex-parte-good-cause',
    volume_number: 'Binding Principle',
    file_number: 'Civil Procedure Jurisprudence',
    case_title: 'Cancelling Ex-Parte Judgments — Proof of Proper Summons & Good Cause',
    amharic_title: 'በሌለበት የተሰጠ ውሳኔን ለማስነሳት የመጥሪያ አደራረስ እና በቂ ምክንያት',
    practice_area: 'Civil Procedure',
    decision_year_ec: 'Civil Proc. Code Art. 78',
    statutes_cited: 'Ethiopian Civil Procedure Code Art. 78, Art. 95–105',
    legal_issue:
      'When must a trial court set aside a judgment entered in the absence of the defendant?',
    holding_en:
      'Where the court record fails to show lawful service of summons according to Civil Procedure Code rules—or where the defendant demonstrates compelling good cause within one month of awareness—the ex-parte decree must be cancelled to uphold the constitutional right to be heard.',
    holding_am:
      'መጥሪያ በሕጉ መሠረት ለተከሳሽ በትክክል መድረሱ ካልተረጋገጠ ወይም ተከሳሹ በ30 ቀን ውስጥ በችሎት ያልተገኘበትን በቂ ምክንያት ካቀረበ፣ በሌለበት የተሰጠው ውሳኔ ተነስቶ የመሰማት መብቱ መከበር አለበት።',
    practical_takeaway:
      'Act within 30 days of discovering an ex-parte judgment—draft a Cancellation of Ex-Parte Order petition and inspect the court file’s summons proof immediately.',
    related_category_slug: 'corporate',
    related_lexdraft_id: 'cancellation-ex-parte-order',
  },
  {
    id: 'cass-urban-lease-transfer',
    volume_number: 'Binding Principle',
    file_number: 'Land Lease Jurisprudence',
    case_title: 'Transfer of Urban Leasehold Rights & Construction Completion Thresholds',
    amharic_title: 'የከተማ ሊዝ ይዞታ ዝውውር እና የግንባታ ደረጃ መስፈርቶች',
    practice_area: 'Property & Land',
    decision_year_ec: 'Proc. 721/2011',
    statutes_cited: 'Urban Lands Lease Holding Proclamation No. 721/2011 Art. 24',
    legal_issue:
      'What legal restrictions apply to transferring bare urban leased land or a half-completed building prior to construction milestones?',
    holding_en:
      'Under Proclamation No. 721/2011, transferring leasehold rights prior to commencing or reaching the statutory construction completion stage is subject to strict municipal approval and capital-gain retention rules; bypassing municipal registration exposes buyers to rescission.',
    holding_am:
      'በአዋጅ ቁጥር 721/2011 አንቀጽ 24 መሠረት ግንባታ ያልተጀመረበትን ወይም ከግማሽ በታች ግንባታ ያለውን የሊዝ ቦታ ያለ ማዘጋጃ ቤት ፈቃድ ማስተላለፍ ሕጋዊ ገደብ አለበት።',
    practical_takeaway:
      'Before purchasing an unfinished building or leasehold plot in Addis Ababa or regional cities, verify construction completion certification and lease payment clearance at the Land Office.',
    related_category_slug: 'property',
  },
  {
    id: 'cass-succession-heirship',
    volume_number: 'Binding Principle',
    file_number: 'Succession Jurisprudence',
    case_title: 'Limitation Period for Challenging Partition & Certificate of Heirship',
    amharic_title: 'የውርስ ሀብት ክፍፍል እና የወራሽነት ማረጋገጫ የይርጋ ጊዜ',
    practice_area: 'Family & Succession',
    decision_year_ec: 'Civil Code Book II',
    statutes_cited: 'Ethiopian Civil Code Art. 996–1002 & Art. 1000',
    legal_issue:
      'How do courts treat claims by omitted heirs (including diaspora relatives) seeking recognition after an estate has been partially distributed?',
    holding_en:
      'A Certificate of Heirship creates a rebuttable presumption of heirship; an omitted lawful heir may petition to annul an erroneous certificate or pursue an action of petitio hereditatis within the statutory limitation window calculated from awareness of their rights and possession.',
    holding_am:
      'የወራሽነት ማረጋገጫ ሰርተፊኬት በማስረጃ ሊስተባበል የሚችል ግምት የሚፈጥር ሲሆን፣ የተዘለለ ሕጋዊ ወራሽ በሕጉ የይርጋ ጊዜ ውስጥ መብቱ እንዲረጋገጥለት ለፍርድ ቤት ማመልከት ይችላል።',
    practical_takeaway:
      'Heirs residing abroad should promptly request a court file audit and obtain a certified Certificate of Heirship before estate properties are transferred or sold.',
    related_category_slug: 'family',
  },
  {
    id: 'cass-plc-corporate-veil',
    volume_number: 'Binding Principle',
    file_number: 'Commercial Jurisprudence',
    case_title: 'Separate Legal Personality of a PLC vs. Personal Liability of Managers',
    amharic_title: 'የኃ/የተ/የግ/ማኅበር ራሱን የቻለ የሕግ ሰውነት እና የሥራ አስኪያጅ ተጠያቂነት',
    practice_area: 'Banking & Commercial',
    decision_year_ec: 'Comm. Code 1243/2021',
    statutes_cited: 'Commercial Code Proclamation No. 1243/2021 Art. 495–520',
    legal_issue:
      'When can creditors or tax authorities pierce the corporate veil to hold a PLC shareholder or General Manager personally liable for company debts?',
    holding_en:
      'A properly registered PLC possesses distinct legal personality separate from its members. Personal liability attaches only upon proof of statutory exceptions—such as commingling personal and company assets, fraudulent acts, unlawful distributions, or breach of statutory managerial duties.',
    holding_am:
      'በሕግ የተመዘገበ ኃ/የተ/የግ/ማኅበር ከአባላቱ የተለየ የሕግ ሰውነት አለው። ባለአክሲዮኖች ወይም ሥራ አስኪያጅ በግል የሚጠየቁት የኩባንያውን ሀብት ከግል ሀብት ጋር ሲቀላቅሉ፣ ማጭበርበር ሲፈጽሙ ወይም ሕጋዊ ግዴታቸውን ሲጥሱ ብቻ ነው።',
    practical_takeaway:
      'Maintain strictly separate corporate bank accounts, board/member minutes, and audited books to preserve limited liability protection under the 2021 Commercial Code.',
    related_category_slug: 'corporate',
    related_lexdraft_id: 'plc-articles-of-association',
  },
];