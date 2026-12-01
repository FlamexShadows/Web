'use strict';

    /* ========================================================================
       1. CONSTANTS & THREAD CONFIGURATION
       ======================================================================== */
    const THREAD_META = {
      all:        { label: 'All Threads', color: '#475569' },
      cruises:    { label: '1. Bahamas Cruises & Funding', color: '#1d4ed8' },
      shipments:  { label: '2. International Shipments', color: '#7e22ce' },
      explosives: { label: '3. Explosives (CHI/KC/HOU)', color: '#c2410c' },
      detroit:    { label: '4. Detroit / Windsor SCADA', color: '#dc2626' },
      mexico:     { label: '5. Mexico Chemical & Travel', color: '#a16207' },
      livestock:  { label: '6. Livestock & Supporting', color: '#047857' }
    };

    const NODE_COLORS = {
      Person: '#2563eb',
      Place: '#059669',
      Organization: '#7c3aed',
      Ship: '#d97706'
    };

    /* Helper to read active CSS theme edge colors */
    function getEdgeStyle(type) {
      const css = getComputedStyle(document.documentElement);
      if (type === 'INFERRED') {
        return { color: css.getPropertyValue('--edge-inferred').trim() || '#c2410c', dash: '7,5', width: 2.6 };
      }
      if (type === 'CROSS REPORT MATCH') {
        return { color: css.getPropertyValue('--edge-cross').trim() || '#1d4ed8', dash: '2.5,4', width: 2.5 };
      }
      return { color: css.getPropertyValue('--edge-reported').trim() || '#047857', dash: null, width: 2.5 };
    }

    /* ========================================================================
       2. BUILT-IN CURATED CSCI 626 INTELLIGENCE DATASET (ALL 6 THREADS)
       ======================================================================== */
    const BUILTIN_REPORTS = parseDatasetTxt(INTEGRATED_DATA.dataset);

    const DISPLAY_NODES = [
      // Thread 1: Funding & Cruises
      { id: 'Pieter Dopple', type: 'Person', thread: 'cruises', status: 'Cooperating (Antwerp)', priority: 'High', note: 'Diamond fence in Antwerp; sent ~$47,000 in diamonds to A. Hijazi (USCBP_2) and ~$150,000 to Ramundo Ortiz (FBI_28).' },
      { id: 'Adnan Hijazi', type: 'Person', thread: 'cruises', status: 'Priority Lead (Newark)', priority: 'Critical', note: 'Deposited $47,980 cash (FBI_27), wired $48,000 to the American Islamic Scholarship Fund (FBI_30) directing $8,000 each to 6 cruise travelers (FBI_35); visited 411 Ramses St., Cairo (FBI_24).' },
      { id: 'American Islamic Scholarship Fund', type: 'Organization', thread: 'cruises', status: 'Financial Conduit', priority: 'High', note: 'Reston, VA fund that distributed Hijazi’s $48,000 to six stipulated recipients on September 17, 2004.' },
      { id: 'Wali Shakur', type: 'Person', thread: 'cruises', status: 'Funded Traveler', priority: 'High', note: 'Received $8,000 (FBI_35); booked Viking Holiday cruises with Hamza al Midhar (FBI_41). Earlier $4,000 wire claimed as loan repayment (FBI_14).' },
      { id: 'Hamza al Midhar', type: 'Person', thread: 'cruises', status: 'Funded Traveler', priority: 'High', note: 'Received $8,000 (FBI_35); booked Nov & Dec Viking Holiday cruises (NYC <-> Nassau).' },
      { id: 'Mounir Mzoudi', type: 'Person', thread: 'cruises', status: 'Funded Traveler', priority: 'High', note: 'Received $8,000 (FBI_35); booked Nov & Dec Caribbean Queen cruises (Baltimore <-> Freeport).' },
      { id: 'Mamoun Zammar', type: 'Person', thread: 'cruises', status: 'Funded Traveler', priority: 'High', note: 'Received $8,000 (FBI_35); booked Nov & Dec Caribbean Queen cruises with Mzoudi.' },
      { id: 'Said Khadr', type: 'Person', thread: 'cruises', status: 'Funded Traveler', priority: 'High', note: 'Received $8,000 (FBI_35); took Nov Majestic Clipper cruise and aboard Dec 13–19 cruise.' },
      { id: 'Muhammed Dandani', type: 'Person', thread: 'cruises', status: 'Funded Traveler', priority: 'High', note: 'Received $8,000 (FBI_35); 455 11th St. Miami Beach address also found with Riyad Yasser (FBI_2); aboard Dec Majestic Clipper.' },
      { id: 'Viking Holiday', type: 'Ship', thread: 'cruises', status: 'Dec 18 Dep. / Dec 19 NYC', priority: 'Critical', note: 'NYC <-> Nassau cruise ship. Leaves Nassau Dec 18, returns NYC Dec 19. Omar Hanif met 2 unnamed passengers Dec 15 (CIA_43).' },
      { id: 'Caribbean Queen', type: 'Ship', thread: 'cruises', status: 'Dec 17 Dep. / Dec 19 BWI', priority: 'Critical', note: 'Baltimore <-> Freeport cruise ship. Leaves Freeport Dec 17, returns Baltimore Dec 19.' },
      { id: 'Majestic Clipper', type: 'Ship', thread: 'cruises', status: 'Dec 13–19 Miami/Nassau', priority: 'Critical', note: 'Miami <-> Nassau cruise ship. Khadr & Dandani aboard Dec 13–19 voyage.' },
      { id: '411 Ramses St., Cairo, Egypt', type: 'Place', thread: 'cruises', status: 'Shared Link Hub', priority: 'Critical', note: 'Jewelry shop visited by Hijazi (Dec 22–24, 2003, FBI_24) and where Hanif & Hasham were photographed (Dec 20–25, 2003, CIA_24).' },
      { id: 'Omar Hanif', type: 'Person', thread: 'cruises', status: 'Priority Lead (Nassau)', priority: 'Critical', note: 'Bahamas hub: photographed with Hasham in Cairo, stayed at 631 Nishtar Rd. Karachi, met Sufaat, handed Russian-labeled package to Odeh, met 2 Viking Holiday passengers.' },
      { id: '11 Apple St., Nassau, Bahamas', type: 'Place', thread: 'cruises', status: 'Hanif Residence', priority: 'High', note: 'Omar Hanif residence; listed in Riyad Yasser note (FBI_2); destination of two unnamed Viking Holiday passengers on Dec 15 (CIA_43).' },
      { id: 'Saeed Hasham', type: 'Person', thread: 'shipments', status: 'Upstream Coordinator', priority: 'Critical', note: 'Al Qaeda planner (aliases Yasir Salman, Hamid Qatada). Photographed with Hanif in Cairo, overlapped with Bugarov/Escalante in Casablanca, tracked in Chitral.' },

      // Thread 2: Shipments
      { id: 'Pyotr Safrygin', type: 'Person', thread: 'shipments', status: 'Supplier Lead (Moscow)', priority: 'Critical', note: 'Former Vector security director, now Central Russia Airlines. Acquired "antibiotics" package near Strizhi; discussed selling N-one canisters.' },
      { id: 'Boris Bugarov', type: 'Person', thread: 'shipments', status: 'Bioweapons Lead (Havana)', priority: 'Critical', note: 'Former Vector aerosolized bioweapons scientist (smallpox/plague). Met in Casablanca; discussed selling 4 canisters of L-one.' },
      { id: 'Abdellah Atmani', type: 'Person', thread: 'shipments', status: 'Shipping Lead (Casablanca)', priority: 'High', note: 'Holland Orange Shipping Lines supervisor; received Russian "Antibiotics" package Oct 5 and labeled it for Santo Domingo via Dutch Courage.' },
      { id: 'Jose Escalante', type: 'Person', thread: 'shipments', status: 'Cuban Facilitator', priority: 'High', note: 'Met Bugarov in Casablanca, received $150,000 Cuban pesos from Ortiz, coordinated medical supplies delivery to Morales.' },
      { id: 'Ramundo Ortiz', type: 'Person', thread: 'shipments', status: 'Financial Lead (Panama)', priority: 'High', note: 'Panama diamond dealer; received call from 631 Nishtar Rd. Karachi, wired funds to Escalante, received $150,000 diamonds from Dopple.' },
      { id: 'Carlos Morales', type: 'Person', thread: 'shipments', status: 'Transfer Contact (DR)', priority: 'High', note: 'Arabic-speaking taxi driver in Santo Domingo; designated recipient of medical supplies and antibiotics for handoff to Sufaat.' },
      { id: 'Ali Sufaat', type: 'Person', thread: 'shipments', status: 'Transfer Contact (Bahamas)', priority: 'High', note: 'Island Freight Lines deck hand (Santo Domingo <-> Nassau); multiple contacts with Omar Hanif.' },
      { id: 'Muslih Odeh', type: 'Person', thread: 'shipments', status: 'Transfer Contact (Freeport)', priority: 'High', note: 'Freeport Star Hotel employee; received Russian-labeled package from Omar Hanif on Dec 1, 2004.' },
      { id: '631 Nishtar Rd., Karachi, Pakistan', type: 'Place', thread: 'shipments', status: 'Cross-Thread Hub', priority: 'High', note: 'Karachi address where Hanif stayed (CIA_26), tanzanite call to Ortiz originated (NSA_7), and raid found funding message to S.H. in Chitral (CIA_37).' },

      // Thread 3: Explosives
      { id: 'Abdillah Zinedine', type: 'Person', thread: 'explosives', status: 'Unaccounted For', priority: 'Critical', note: 'Explosives expert (aliases Abu Hafs, Mehdi Rafiki). Linked to 2211 Cermak Rd. Chicago rental, Houston ticket, and probably "Hafs/Halfs" in FBI_25.' },
      { id: 'Abdul Murad', type: 'Person', thread: 'explosives', status: 'In Custody (FBI_6)', priority: 'Medium', note: 'Apprehended at 2211 Cermak Rd. Chicago with 55 kg explosives, O’Hare maps, and Sears Tower diagrams.' },
      { id: 'Jamal al Quso', type: 'Person', thread: 'explosives', status: 'In Custody (FBI_12)', priority: 'Medium', note: 'Linked to 2211 Cermak Rd. note ("call Khalid S., Texas"); apprehended Dec 22, 2003 in Kansas City with Walter Smith and explosives.' },
      { id: 'Walter Smith', type: 'Person', thread: 'explosives', status: 'In Custody (FBI_12)', priority: 'Medium', note: 'GAM militia member arrested at 2111 Troost Ave. Kansas City with HMTD/RDX explosives and casino drawings.' },
      { id: 'Khalid Shamrani', type: 'Person', thread: 'explosives', status: 'Unaccounted For', priority: 'Critical', note: 'Houston TexEast employee; possessed Houston target diagrams, met GAM members & Hafs/Halfs, linked to storage unit with C-4/Semtex residue.' },
      { id: 'Billy Jack Hawkins', type: 'Person', thread: 'explosives', status: 'Unaccounted For (GAM)', priority: 'High', note: "God's Aryan Militia member in Houston meeting (FBI_25); address found with bank robbers Saeed al Nami & Riyad al Taifi (FBI_19)." },
      { id: 'Slade Goodman', type: 'Person', thread: 'explosives', status: 'Unaccounted For (GAM)', priority: 'High', note: "God's Aryan Militia member in Houston meeting (FBI_25); address found with bank robbers (FBI_19)." },
      { id: '2211 Cermak Rd., Chicago, IL', type: 'Place', thread: 'explosives', status: 'Explosives Safe House', priority: 'High', note: 'Shared address connecting Abu Hafs car rental (FBI_4) to FBI raid finding Murad, explosives, and Khalid S. note (FBI_6).' },

      // Thread 4: Detroit / Windsor SCADA
      { id: 'Abdul al Nami (562 Fenkell Ave.)', type: 'Person', thread: 'detroit', status: 'In Custody (FBI_36)', priority: 'Critical', keepSeparate: true, note: 'Detroit Utilities Co. computer scientist with SCADA access. Found with Black Ice vulnerability doc and e-bomb parts. DO NOT MERGE with 766 Livernois Rd.' },
      { id: 'Abdul al Nami (766 Livernois Rd.)', type: 'Person', thread: 'detroit', status: 'KEEP SEPARATE (Unrelated)', priority: 'Low', keepSeparate: true, note: 'History teacher at Westfields High School (Ferndale, MI). Distinct person sharing the same name (A18 KEEP SEPARATE).' },
      { id: 'Satam Derwish', type: 'Person', thread: 'detroit', status: 'In Custody (FBI_34)', priority: 'Critical', note: 'Alias Ronald Derwish (811 Tecumseh Rd., Windsor). Photographed with al Nami; EMP bomb components seized at residence.' },
      { id: 'Rifai Qasim', type: 'Person', thread: 'detroit', status: 'Unaccounted For', priority: 'High', note: 'Alias Omar Blakely. Fled Charlotte bail; abandoned car in Detroit had al Nami phone slip; addressed on May 15 wiretap.' },
      { id: 'Muhammed Mustafa', type: 'Person', thread: 'detroit', status: 'Unresolved Status', priority: 'Medium', note: 'Shared Charlotte bank account and fled with Qasim to Detroit.' },
      { id: 'Raeed Beandali', type: 'Person', thread: 'detroit', status: 'Unaccounted For', priority: 'High', note: 'Alias Ralph Bean. Mine-warfare training (CIA_2), London explosives shed, flew to Detroit March 16, 2004 (FBI_22).' },
      { id: 'Khaled Jehani', type: 'Person', thread: 'detroit', status: 'In Custody (DIA_3)', priority: 'High', note: 'Captured in Afghanistan with laptop linking SCADA (Somad/Bafaba) and EMP weapons (Derwish/al Nami).' },

      // Thread 5: Mexico Chem
      { id: 'Abdul Ahmed Nasser', type: 'Person', thread: 'mexico', status: 'In Custody (DIA_1)', priority: 'High', note: 'Chemical weapons trainer in Afghanistan; letter to Ali al-Omari found with Carrizo Springs detainees.' },
      { id: 'Ali al-Omari', type: 'Person', thread: 'mexico', status: 'Training Lead', priority: 'High', note: 'Former student in Nasser’s chemical weapons camp (CIA_33); addressee of letter found with sarin/ricin detainees (FBI_26).' },
      { id: 'Riyad Said', type: 'Person', thread: 'mexico', status: 'Facilitation Lead (Tampico)', priority: 'Critical', note: 'Alias Jose Ramirez (555 La Mirada St., Tampico). Coordinated Ciudad Madero / Ciudad Acuna smuggling route; reported 2 guests reached north.' },
      { id: 'Carrizo Springs, TX', type: 'Place', thread: 'mexico', status: 'Detention Site (Aug 3)', priority: 'High', note: 'Two men detained Aug 3, 2004 with sarin/ricin instructions and Nasser letter.' },

      // Thread 6: Livestock & Supporting
      { id: 'Abu Somad', type: 'Person', thread: 'livestock', status: 'LA SCADA Contact', priority: 'Medium', note: 'Listed in Sungkar notebook (CIA_13) and Jehani SCADA laptop (DIA_3); denied knowing Bafaba despite joint bank account (FBI_3).' },
      { id: 'Yazid Bafaba', type: 'Person', thread: 'livestock', status: 'LA SCADA Contact', priority: 'Medium', note: 'Listed in Sungkar notebook (CIA_13) and Jehani SCADA laptop (DIA_3); joint account with Somad.' },
      { id: 'Riduan Sungkar', type: 'Person', thread: 'livestock', status: 'In Custody (CIA_13)', priority: 'Medium', note: 'Alias Omar Evertts. Arrested in Amsterdam synagogue plot with LA ticket and Somad/Bafaba addresses.' },
      { id: 'Victoria, TX', type: 'Place', thread: 'livestock', status: 'Alleged FMD Target', priority: 'Low', note: 'Named in anonymous Dec 1 & Dec 3 letters (Ramon & Juan) claiming FMD release; unverified / possible diversion.' }
    ];

    const BUILTIN_EDGES = mapRelationshipRows(parseCsv(INTEGRATED_DATA.relationships));

    const BUILTIN_ALIASES = mapAliasRows(parseCsv(INTEGRATED_DATA.aliases));

    const BUILTIN_TIMELINE = mapTimelineRows(parseCsv(INTEGRATED_DATA.timeline), BUILTIN_REPORTS);
    const BUILTIN_FINDINGS = parseCsv(INTEGRATED_DATA.findings);
    const BUILTIN_NODES = buildNodes(BUILTIN_EDGES, BUILTIN_ALIASES);

    const CHECKLIST_SEQUENCES = [{"num": 1, "title": "C1 Funding and cruise bookings", "thread": "cruises", "focusNode": "American Islamic Scholarship Fund", "focusEdge": "R002", "reports": ["FBI_35", "FBI_40", "FBI_41"], "summary": "The six funded names match the three cruise pairs. The payments are reported on September 17, 2004. Four travelers booked on September 20 and the Baltimore pair on September 21. Show the full report ID beside every connection. Evidence limit: Payments and bookings are reported details. Their shared purpose and any attack role are analyst inferences."}, {"num": 2, "title": "C2 Cairo and the financial lead", "thread": "cruises", "focusNode": "411 Ramses St., Cairo", "focusEdge": "R019", "reports": ["FBI_24", "CIA_24", "USCBP_2", "FBI_27", "FBI_28", "FBI_30"], "summary": "Hijazi's Cairo visits overlap Hanif's trip, and Hanif is photographed with Hasham at that shop. Display the diamond shipment, cash deposits, and fund transfer as separate reported events. Evidence limit: The reports do not place Hijazi in the photograph or document the diamonds' sale. The deposit period continues beyond the September 14 fund transfer."}, {"num": 3, "title": "C3 Shipments and the Bahamas contacts", "thread": "shipments", "focusNode": "Pyotr Safrygin", "focusEdge": "R058", "reports": ["CIA_26", "CIA_37", "CIA_38", "CIA_39", "CIA_42", "CIA_43", "NSA_7", "NSA_16", "NSA_18", "NSA_20"], "summary": "The interface exposes the Santo Domingo delivery instructions, November 21 deadline, Sufaat's route and Hanif contacts, Hanif's December 1 handoff to Odeh, and the December 15 passenger meeting. The Karachi address connects Hanif's stay, a stone transaction call, and the later raid. Evidence limit: A label or shipment instruction does not prove contents or delivery. CIA_43 leaves the passengers unnamed. NSA_20 gives conflicting Havana and Nassau locations."}, {"num": 4, "title": "C4 Cruise timing", "thread": "cruises", "focusNode": "Viking Holiday", "focusEdge": "R020", "reports": ["FBI_40", "FBI_41"], "summary": "Caribbean Queen leaves Freeport on December 17. Viking Holiday leaves Nassau on December 18. Both and Majestic Clipper have scheduled U.S. returns on December 19, 2004. The source descriptions retain the November trips. Evidence limit: Keep booking dates, event dates, and filing dates distinct. December 17 to 19 is an inferred operational window. FBI_41's structured date list omits some Baltimore itinerary details."}, {"num": 5, "title": "C5 Chicago Kansas City and Houston", "thread": "explosives", "focusNode": "Khalid Shamrani", "focusEdge": "R031", "reports": ["CIA_7", "FBI_4", "FBI_6", "FBI_9", "FBI_12", "FBI_25", "FBI_33"], "summary": "The rental and search share an address. Al Quso and militia member Walter Smith connect the Kansas City arrest to the Houston conversation. FBI_9 and FBI_33 add Houston site diagrams and the storage-unit lead. Evidence limit: The proposed Hafs/Zinedine and Khalid S./Shamrani identities remain labeled as inference. Murad and al Quso were apprehended. Site drawings identify candidate targets, and April 27 remains the ticket date as written."}, {"num": 6, "title": "C6 Detroit and Windsor", "thread": "detroit", "focusNode": "Abdul al Nami (562 Fenkell Ave.)", "focusEdge": null, "reports": ["DIA_3", "FBI_18", "FBI_20", "FBI_23", "FBI_34", "FBI_36"], "summary": "The utility employee is linked by address to the technical lead. FBI_23 connects Qasim and Mustafa's vehicle, al Nami's phone number, and the call addressing Rifai. FBI_34 and FBI_36 record Derwish and al Nami in custody. Evidence limit: Keep the history teacher separate. Shared or similar names do not prove identity. The call's speaker and exact planned activity remain uncertain. A photo supports the Derwish/al Nami association."}, {"num": 7, "title": "C7 Mexico training and travel", "thread": "mexico", "focusNode": "Riyad Said", "focusEdge": "R075", "reports": ["USCBP_1", "FBI_26", "CIA_33", "NSA_12", "NSA_17", "NSA_19"], "summary": "The August detainees carried instructions and a letter addressed to al-Omari. The training record supplies a possible connection. The later intercepts describe revised routing and two guests reportedly reaching destinations up north. NSA_19 identifies Riyad Said and his alias. Evidence limit: Keep the detained pair and later travelers separate. A letter does not conclusively identify its carrier. Instructions do not establish possession of agents, a target, or an attack date."}, {"num": 8, "title": "C8 Evidence integrity and alternative readings", "thread": "livestock", "focusNode": "NSA_21 stories instruction", "focusEdge": "R077", "reports": ["FBI_37", "FBI_38", "FBI_39", "CIA_25", "FBI_28"], "summary": "The interface preserves the claims as attributed allegations. January 27, 2004 precedes September 25, 2004, so the later diamond shipment cannot fund the earlier transfer. Searching and clearing filters should restore access to the source records. Evidence limit: A real livestock release and coordinated diversion remain competing interpretations. Keep currencies as written. Repeated references can repeat the same evidence rather than independently corroborate it."}];

    const CHECKLIST_STORAGE_KEY = 'intellens.verifiedChecklist';
    function loadVerifiedChecklist() {
      try {
        const saved = JSON.parse(localStorage.getItem(CHECKLIST_STORAGE_KEY) || '[]');
        return new Set(CHECKLIST_SEQUENCES.map(s => s.num).filter(num => saved.includes(num)));
      } catch { return new Set(); }
    }
    function saveVerifiedChecklist() {
      try { localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify([...state.verifiedChecklist])); }
      catch { /* Storage unavailable: ticks last for this visit only. */ }
    }

    const state = {
      reports: structuredClone(BUILTIN_REPORTS),
      nodes: structuredClone(BUILTIN_NODES),
      edges: structuredClone(BUILTIN_EDGES),
      aliases: structuredClone(BUILTIN_ALIASES),
      timeline: structuredClone(BUILTIN_TIMELINE),
      findings: structuredClone(BUILTIN_FINDINGS),
      searchQuery: '',
      agencyFilter: 'ALL',
      threadFilter: 'all',
      focusSequence: null, // checklist sequence whose cited records bypass the thread filter
      edgeTypes: new Set(['REPORTED', 'INFERRED', 'CROSS REPORT MATCH']),
      showEdgeLabels: true,
      activeTab: 'graph',
      selectedItem: null,
      inspectorHistory: [],
      verifiedChecklist: loadVerifiedChecklist(),
      isDarkMode: false,
      isLargeText: false
    };

    let simulation = null;
    let svgZoom = null;
    let svgRoot = null;
    let graphLayer = null;
    let graphLayoutWidth = 0;         // width the current layout was centered in
    let graphViewWidth = 0;           // width the current view is centered for
    let pendingGraphTransform = null; // destination of an in-flight inspector pan
    const INSPECTOR_SLIDE_MS = 280;

    /* ========================================================================
       4. CLIENT-SIDE PARSERS (dataset.txt & CSVs)
       ======================================================================== */
    function parseDatasetTxt(rawText) {
      const blocks = rawText.split(/\r?\n(?=REPORT\s*\r?\n)/i).map(b => b.trim()).filter(Boolean);
      const parsedReports = [];
      const seenIds = new Set();

      for (const block of blocks) {
        if (!/^REPORT\b/i.test(block)) continue;
        const getField = (name) => {
          const match = block.match(new RegExp(`^${name}:[^\\S\\r\\n]*([^\\r\\n]*)$`, 'mi'));
          return match ? match[1].trim() : '';
        };
        const id = getField('ID');
        if (!id || seenIds.has(id)) continue;
        seenIds.add(id);

        const agency = (id.split('_')[0] || 'OTHER').toUpperCase();
        const splitSemi = (str) => str ? str.split(';').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean) : [];
        const cleanPlace = (p) => p.split('/').map(s => s.trim()).filter(Boolean).join(', ');

        const persons = splitSemi(getField('PERSONS'));
        const places = splitSemi(getField('PLACES')).map(cleanPlace).filter(Boolean);
        const organizations = splitSemi(getField('ORGANIZATIONS'));
        const dates = splitSemi(getField('DATES'));
        const description = getField('REPORTDESCRIPTION');

        const builtInMatch = INTEGRATED_DATA.reportThreads[id];
        const thread = builtInMatch
          ? builtInMatch
          : inferThreadFromText(id + ' ' + description + ' ' + persons.join(' ') + ' ' + places.join(' '));

        parsedReports.push({
          id, agency,
          reportDate: getField('REPORTDATE'),
          referenceId: getField('REFERENCEID'),
          source: getField('REPORTSOURCE'),
          description, persons, dates, places, organizations, thread
        });
      }
      return parsedReports;
    }


    // Preserve source identity labels; only these explicit display variants share a card.
    function displayIdentity(value) {
      return ({'Abdul al Nami of 562 Fenkell Ave.':'Abdul al Nami (562 Fenkell Ave.)',
               'Abdul al Nami of 766 Livernois Rd.':'Abdul al Nami (766 Livernois Rd.)'})[value] || value;
    }
    function reportIds(value) { return String(value || '').split(/[;,]/).map(x=>x.trim()).filter(Boolean); }
    function recordThread(row) {
      const match = /^R(\d+)$/.exec(row.RelationshipID || '');
      if (match) { const n=Number(match[1]); return n<=24?'cruises':n<=37?'explosives':n<=48?'detroit':n<=71?'shipments':n<=76?'mexico':'livestock'; }
      return inferThreadFromText([row.Source,row.Target,row.Relationship,row.Event,row.ReportedEvidence].join(' '));
    }
    function mapRelationshipRows(rows) {
      return rows.filter(r=>r.Source && r.Target).map((r,i)=>{
        const raw=String(r.EvidenceStatus || r.Type || r.Status || 'REPORTED').toUpperCase();
        return {id:r.RelationshipID || r.ID || `CSV_${i+1}`,source:displayIdentity(r.Source),target:displayIdentity(r.Target),
          label:r.Relationship || r.Label || 'Connection',type:raw.includes('INFER')?'INFERRED':raw.includes('CROSS')?'CROSS REPORT MATCH':'REPORTED',
          confidence:r.Confidence || '',thread:recordThread(r),reports:reportIds(r.ReportIDs || r.Reports),uncertainty:r.Uncertainty || r.Limits || ''};
      });
    }
    function mapAliasRows(rows) {
      return rows.map((r,i)=>({id:r.AliasID || r.ID || `A${i+1}`,entity:displayIdentity(r.PersonOrIdentity || r.Entity || r.CanonicalName || ''),
        candidate:displayIdentity(r.AliasOrCandidate || r.Candidate || r.Alias || ''),status:r.Status || r.RegisterStatus || '',
        reports:reportIds(r.ReportIDs || r.Reports),limit:r.IdentityLimit || r.Limit || r.Uncertainty || '',
        keepSeparate:/distinct|keep separate/i.test(r.Status || '')})).filter(r=>r.entity);
    }
    function isoFilingDate(value) {
      const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value || '');
      return m ? `${m[3]}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}` : value || '';
    }
    function mapTimelineRows(rows,reports) {
      const byId=new Map(reports.map(r=>[r.id,r]));
      return rows.map((r,i)=>{
        const ids=reportIds(r.ReportIDs || r.Reports);
        const filings=[...new Set(ids.map(id=>isoFilingDate(byId.get(id)?.reportDate)).filter(Boolean))];
        return {id:r.EventID || r.ID || `TL_${i+1}`,eventDate:r.EventStart || r.EventDate || r.Date || '',eventEnd:r.EventEnd || '',
          filingDate:filings[0] || r.FilingDate || '',filingDates:filings,label:r.Event || r.Summary || '',place:r.Place || '',
          timingLimit:r.TimingLimit || '',eventType:r.EventType || '',thread:(ids.map(id=>INTEGRATED_DATA.reportThreads[id]).find(Boolean) || inferThreadFromText([r.Event,r.Place,r.EventType].join(' '))),reports:ids};
      }).filter(r=>r.eventDate).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));
    }
    function buildNodes(edges,aliases,seedNodes=DISPLAY_NODES) {
      const map=new Map(seedNodes.map(n=>[n.id,{...n}]));
      for(const edge of edges) for(const id of [edge.source,edge.target]) {
        if(!map.has(id)) map.set(id,{id,type:/queen|holiday|clipper|dutch courage/i.test(id)?'Ship':/St\.|Rd\.|Ave\.|Nassau|Santo Domingo|Chitral|Panama|Windsor/i.test(id)?'Place':'Entity',
          thread:edge.thread,status:'Reviewed connection endpoint',priority:'Info',note:'See the linked connection and source reports for the evidence and its limits.'});
      }
      for(const alias of aliases) {
        if(!map.has(alias.entity)) map.set(alias.entity,{id:alias.entity,type:'Entity',thread:inferThreadFromText(alias.entity),priority:'Info',status:'Identity assessment',note:alias.limit});
        if(alias.keepSeparate) { map.get(alias.entity).keepSeparate=true;
          if(!map.has(alias.candidate)) map.set(alias.candidate,{id:alias.candidate,type:'Entity',thread:inferThreadFromText(alias.entity),priority:'Info',status:'Separate identity',note:alias.limit,keepSeparate:true});
          else map.get(alias.candidate).keepSeparate=true;
        }
      }
      return [...map.values()];
    }
    function renderFindings() {
      const q=state.searchQuery.toLowerCase();
      const rows=state.findings.filter(r=>!q || Object.values(r).join(' ').toLowerCase().includes(q));
      document.getElementById('findingsCount').textContent=rows.length;
      const body=document.getElementById('findingsCards');
      body.innerHTML=rows.map(r=>`<article class="p-4 rounded-xl card-surface space-y-3">
        <h3 class="font-bold">${escapeHtml(r.FindingID)} · ${escapeHtml(r.Topic)}</h3>
        <p class="prose-text"><strong>Reported evidence:</strong> ${escapeHtml(r.ReportedEvidence)}</p>
        <p class="prose-text"><strong>Analyst inference:</strong> ${escapeHtml(r.AnalystInference)}</p>
        <p class="prose-secondary"><strong>Confidence:</strong> ${escapeHtml(r.Confidence)}<br><strong>Uncertainty:</strong> ${escapeHtml(r.Uncertainty)}</p>
        <div>${reportIds(r.ReportIDs).map(id=>`<button class="report-chip badge-cross rounded px-2 py-1 m-1" data-open-report="${escapeHtml(id)}">${escapeHtml(id)}</button>`).join('')}</div></article>`).join('');
      bindReportChips(body);
    }

    function inferThreadFromText(text) {
      const t = text.toLowerCase();
      if (/viking holiday|caribbean queen|majestic clipper|hijazi|scholarship|411 ramses|cruise/.test(t)) return 'cruises';
      if (/safrygin|bugarov|atmani|morales|sufaat|odeh|antibiotics|canister|casablanca|nishtar|karachi|chitral|ortiz|escalante/.test(t)) return 'shipments';
      if (/zinedine|murad|quso|shamrani|hawkins|goodman|cermak|troost|semtex|aryan militia|casino/.test(t)) return 'explosives';
      if (/scada|fenkell|livernois|derwish|qasim|beandali|jehani|windsor|e-bomb|electromagnetic/.test(t)) return 'detroit';
      if (/sarin|ricin|nasser|omari|riyad said|tampico|acuna|mexico|ciudad|piedras negras|carrizo/.test(t)) return 'mexico';
      return 'livestock';
    }

    function parseCsv(csvText) {
      const rows = [];
      let row = [], field = '', inQuotes = false;
      for (let i = 0; i < csvText.length; i++) {
        const c = csvText[i], next = csvText[i + 1];
        if (inQuotes) {
          if (c === '"' && next === '"') { field += '"'; i++; }
          else if (c === '"') { inQuotes = false; }
          else { field += c; }
        } else {
          if (c === '"') { inQuotes = true; }
          else if (c === ',') { row.push(field.trim()); field = ''; }
          else if (c === '\n' || c === '\r') {
            if (c === '\r' && next === '\n') i++;
            row.push(field.trim());
            if (row.some(cell => cell !== '')) rows.push(row);
            row = []; field = '';
          } else { field += c; }
        }
      }
      if (field || row.length) {
        row.push(field.trim());
        if (row.some(cell => cell !== '')) rows.push(row);
      }
      if (rows.length < 2) return [];
      const headers = rows[0].map(h => h.trim());
      return rows.slice(1).map(r => {
        const obj = {};
        headers.forEach((h, idx) => { obj[h] = r[idx] || ''; });
        return obj;
      });
    }

    /* ========================================================================
       5. FILTERING & DATA DERIVATION
       ======================================================================== */
    function isCitedByFocus(reportIdList) {
      return !!state.focusSequence && (reportIdList || []).some(id => state.focusSequence.reports.includes(id));
    }
    function passesThread(thread, reportIdList) {
      return state.threadFilter === 'all' || thread === state.threadFilter || isCitedByFocus(reportIdList);
    }

    function getFilteredData() {
      const q = state.searchQuery.trim().toLowerCase();

      const filteredReports = state.reports.filter(r => {
        if (state.agencyFilter !== 'ALL' && r.agency !== state.agencyFilter) return false;
        if (!passesThread(r.thread, [r.id])) return false;
        if (q) {
          const hay = [r.id, r.source, r.description, ...(r.persons || []), ...(r.places || []), ...(r.organizations || [])].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const filteredReportIds = new Set(filteredReports.map(r => r.id));

      const filteredEdges = state.edges.filter(e => {
        if (!state.edgeTypes.has(e.type)) return false;
        if (!passesThread(e.thread, e.reports)) return false;
        if (state.agencyFilter !== 'ALL') {
          if (!(e.reports || []).some(rid => rid.startsWith(state.agencyFilter + '_'))) return false;
        }
        if (q) {
          const s = typeof e.source === 'object' ? e.source.id : e.source;
          const t = typeof e.target === 'object' ? e.target.id : e.target;
          const hay = [e.id, s, t, e.label, e.uncertainty, ...(e.reports || [])].join(' ').toLowerCase();
          if (!hay.includes(q) && !(e.reports || []).some(rid => filteredReportIds.has(rid))) return false;
        }
        return true;
      });

      const activeEdgeNodeIds = new Set();
      filteredEdges.forEach(e => {
        activeEdgeNodeIds.add(typeof e.source === 'object' ? e.source.id : e.source);
        activeEdgeNodeIds.add(typeof e.target === 'object' ? e.target.id : e.target);
      });

      const filteredNodes = state.nodes.filter(n => {
        if (activeEdgeNodeIds.has(n.id)) return true;
        if (state.threadFilter !== 'all' && n.thread !== state.threadFilter) return false;
        if (q) return [n.id, n.type, n.status, n.note].join(' ').toLowerCase().includes(q);
        if (n.keepSeparate && (state.threadFilter === 'all' || state.threadFilter === n.thread)) return true;
        return state.agencyFilter === 'ALL' && !q;
      });

      const validNodeIds = new Set(filteredNodes.map(n => n.id));
      const cleanEdges = filteredEdges.filter(e => {
        const s = typeof e.source === 'object' ? e.source.id : e.source;
        const t = typeof e.target === 'object' ? e.target.id : e.target;
        return validNodeIds.has(s) && validNodeIds.has(t);
      });

      const filteredTimeline = state.timeline.filter(ev => {
        if (!passesThread(ev.thread, ev.reports)) return false;
        if (state.agencyFilter !== 'ALL' && !(ev.reports || []).some(rid => rid.startsWith(state.agencyFilter + '_'))) return false;
        if (q) return [ev.eventDate, ev.filingDate, ev.label, ev.node, ...(ev.reports || [])].join(' ').toLowerCase().includes(q);
        return true;
      });

      return { reports: filteredReports, nodes: filteredNodes, edges: cleanEdges, timeline: filteredTimeline };
    }

    /* ========================================================================
       6. MASTER RENDER & SIDEBAR / REPORTS / CHECKLIST VIEWS
       ======================================================================== */
    function renderAll() {
      renderFindings();
      const data = getFilteredData();
      document.getElementById('statReports').textContent = `${data.reports.length} / ${state.reports.length} Reports`;
      document.getElementById('statEntities').textContent = `${data.nodes.length} Entities`;
      document.getElementById('statConnections').textContent = `${data.edges.length} Links`;

      renderThreadOptions();
      renderAgencyPills();
      syncFilterChips();
      renderEntityDirectory(data.nodes);
      renderReportReader(data.reports);
      renderChecklist();

      if (state.activeTab === 'graph') renderNetworkGraph(data.nodes, data.edges);
      if (state.activeTab === 'timeline') renderTimelineView(data.timeline);

      if (!state.selectedItem) renderOverviewInspector();
    }

    function renderThreadOptions() {
      const select = document.getElementById('threadSelect');
      const container = document.getElementById('threadOptionsList');
      if (!select || !container) return;

      container.innerHTML = Array.from(select.options).map(opt => {
        const active = state.threadFilter === opt.value;
        return `<button type="button" data-thread-val="${opt.value}" class="w-full text-left px-2.5 py-1.5 rounded-lg transition flex items-center justify-between gap-2 ${
          active ? 'bg-blue-700 text-white font-semibold shadow-sm' : 'subtle-surface text-sec hover:border-blue-600'
        }">
          <span class="truncate">${escapeHtml(opt.textContent)}</span>
          ${active ? '<span class="text-[11px]">✓</span>' : ''}
        </button>`;
      }).join('');

      container.querySelectorAll('[data-thread-val]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.focusSequence = null;
          state.threadFilter = btn.dataset.threadVal;
          select.value = state.threadFilter;
          document.getElementById('menuThread')?.hidePopover?.();
          renderAll();
        });
      });
    }

    function syncFilterChips() {
      const select = document.getElementById('threadSelect');
      const activeOpt = select ? Array.from(select.options).find(o => o.value === state.threadFilter) : null;
      const threadLabel = document.getElementById('chipThreadLabel');
      const chipThread = document.getElementById('chipThread');
      if (threadLabel && chipThread) {
        threadLabel.textContent = state.threadFilter === 'all'
          ? 'Thread: All'
          : `${state.focusSequence ? `C${state.focusSequence.num} + ` : 'Thread: '}${activeOpt ? activeOpt.textContent : state.threadFilter}`;
        chipThread.classList.toggle('chip-active', state.threadFilter !== 'all');
      }

      const agencyLabel = document.getElementById('chipAgencyLabel');
      const chipAgency = document.getElementById('chipAgency');
      if (agencyLabel && chipAgency) {
        agencyLabel.textContent = `Agency: ${state.agencyFilter}`;
        chipAgency.classList.toggle('chip-active', state.agencyFilter !== 'ALL');
      }

      const linksLabel = document.getElementById('chipLinksLabel');
      const chipLinks = document.getElementById('chipLinks');
      if (linksLabel && chipLinks) {
        const count = state.edgeTypes.size;
        linksLabel.textContent = `Links: ${count}/3`;
        chipLinks.classList.toggle('chip-active', count < 3);
      }
    }

    function renderAgencyPills() {
      const agencies = ['ALL', 'FBI', 'CIA', 'NSA', 'DIA', 'USCBP'];
      const container = document.getElementById('agencyPills');
      container.innerHTML = agencies.map(ag => {
        const active = state.agencyFilter === ag;
        return `<button data-agency="${ag}" class="agency-pill px-2.5 py-1 rounded-md text-xs font-mono font-semibold border transition ${
          active ? 'bg-blue-700 text-white border-blue-700 shadow-sm' : 'subtle-surface text-sec hover:border-blue-600'
        }">${ag}</button>`;
      }).join('');

      container.querySelectorAll('.agency-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          state.agencyFilter = btn.dataset.agency;
          document.getElementById('menuAgency')?.hidePopover?.();
          renderAll();
        });
      });
    }

    function renderEntityDirectory(nodes) {
      const container = document.getElementById('entityList');
      document.getElementById('entityCountLabel').textContent = `${nodes.length}`;

      const rank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
      const sorted = [...nodes].sort((a, b) => (rank[a.priority] ?? 3) - (rank[b.priority] ?? 3) || a.id.localeCompare(b.id));

      if (!sorted.length) {
        container.innerHTML = `<div class="p-4 text-center text-sm text-mut">No entities match current filters.</div>`;
        return;
      }

      container.innerHTML = sorted.map(n => {
        const isSelected = state.selectedItem?.kind === 'node' && state.selectedItem.id === n.id;
        const aliases = state.aliases.filter(a => a.entity === n.id);
        const hasKeepSep = n.keepSeparate || aliases.some(a => a.status === 'KEEP SEPARATE');
        const dotColor = NODE_COLORS[n.type] || '#475569';

        return `
          <div data-node-id="${escapeHtml(n.id)}" class="entity-row p-2.5 rounded-xl border cursor-pointer transition ${
            isSelected ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 ring-1 ring-blue-600' : 'card-surface hover:border-blue-500'
          }">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-3 h-3 rounded-full shrink-0" style="background:${dotColor}"></span>
                <span class="text-sm font-semibold truncate">${escapeHtml(n.id)}</span>
              </div>
              ${n.priority === 'Critical' ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded badge-inferred shrink-0">KEY</span>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs text-sec">
              <span>${escapeHtml(n.status || n.type)}</span>
              ${hasKeepSep ? `<span class="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold alert-keep-separate">KEEP SEPARATE</span>` : ''}
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.entity-row').forEach(el => {
        el.addEventListener('click', () => {
          document.getElementById('menuEntities')?.hidePopover?.();
          selectNode(el.dataset.nodeId);
        });
      });
    }

    function renderReportReader(reports) {
      document.getElementById('reportReaderCount').textContent = `${reports.length} reports`;
      const container = document.getElementById('reportCardsContainer');

      if (!reports.length) {
        container.innerHTML = `<div class="p-8 text-center prose-secondary card-surface rounded-2xl">No reports match your current filter or search query.</div>`;
        return;
      }

      container.innerHTML = reports.map(r => {
        const desc = highlightSearch(r.description, state.searchQuery);
        return `
          <article data-report-id="${escapeHtml(r.id)}" class="report-card p-5 rounded-2xl card-surface hover:border-blue-600 cursor-pointer transition space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="font-mono text-sm font-bold px-2.5 py-1 rounded-lg badge-cross">${escapeHtml(r.id)}</span>
                <span class="text-xs sm:text-sm font-mono text-mut">Filed: ${escapeHtml(r.reportDate || 'N/A')}</span>
              </div>
              <span class="text-xs font-semibold px-2.5 py-1 rounded-full subtle-surface text-sec">
                ${escapeHtml(THREAD_META[r.thread]?.label || r.thread)}
              </span>
            </div>

            <div class="text-sm text-sec">
              <strong>Source:</strong> ${escapeHtml(r.source || 'Unspecified')}
              ${r.referenceId ? ` &nbsp;|&nbsp; <strong>References:</strong> <span class="font-mono font-semibold text-blue-700 dark:text-blue-400">${escapeHtml(r.referenceId)}</span>` : ''}
            </div>

            <p class="prose-text">${desc}</p>

            ${(r.persons?.length || r.places?.length) ? `
              <div class="flex flex-wrap gap-1.5 pt-1">
                ${(r.persons || []).slice(0, 6).map(p => `<span class="text-xs font-medium px-2.5 py-1 rounded-md badge-cross">${escapeHtml(p)}</span>`).join('')}
                ${(r.places || []).slice(0, 4).map(p => `<span class="text-xs font-medium px-2.5 py-1 rounded-md badge-reported">${escapeHtml(p)}</span>`).join('')}
              </div>
            ` : ''}
          </article>
        `;
      }).join('');

      container.querySelectorAll('.report-card').forEach(card => {
        card.addEventListener('click', () => selectReport(card.dataset.reportId));
      });
    }

    function renderChecklist() {
      const container = document.getElementById('checklistContainer');
      document.getElementById('checklistProgress').textContent = `${state.verifiedChecklist.size} / ${CHECKLIST_SEQUENCES.length} Verified`;

      container.innerHTML = CHECKLIST_SEQUENCES.map(seq => {
        const checked = state.verifiedChecklist.has(seq.num);
        return `
          <div class="p-5 rounded-2xl card-surface ${checked ? 'border-emerald-600' : ''} flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div class="space-y-2.5 flex-1">
              <div class="flex flex-wrap items-center gap-2.5">
                <label class="inline-flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" data-seq-check="${seq.num}" class="seq-checkbox accent-emerald-700 w-5 h-5" ${checked ? 'checked' : ''} />
                  <span class="font-bold text-base">Sequence ${seq.num}: ${escapeHtml(seq.title)}</span>
                </label>
                <span class="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md ${checked ? 'badge-reported' : 'subtle-surface text-mut'}">
                  ${checked ? 'Tested / Verified' : 'Not tested'}
                </span>
              </div>
              <p class="prose-secondary">${escapeHtml(seq.summary)}</p>
              <div class="flex flex-wrap gap-1.5 pt-1">
                ${seq.reports.map(rid => `<button data-open-report="${rid}" class="report-chip text-xs font-mono font-semibold px-2.5 py-1 rounded-md badge-cross hover:opacity-80">${rid}</button>`).join('')}
              </div>
            </div>
            <button data-focus-seq="${seq.num}" class="btn-focus-seq shrink-0 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm transition">
              Focus in Graph →
            </button>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.seq-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
          const num = Number(cb.dataset.seqCheck);
          if (cb.checked) state.verifiedChecklist.add(num);
          else state.verifiedChecklist.delete(num);
          saveVerifiedChecklist();
          renderChecklist();
        });
      });

      container.querySelectorAll('.btn-focus-seq').forEach(btn => {
        btn.addEventListener('click', () => {
          const seq = CHECKLIST_SEQUENCES.find(s => s.num === Number(btn.dataset.focusSeq));
          if (!seq) return;
          state.focusSequence = seq;
          state.threadFilter = seq.thread;
          state.agencyFilter = 'ALL';
          state.searchQuery = '';
          document.getElementById('threadSelect').value = seq.thread;
          document.getElementById('searchInput').value = '';
          switchCenterTab('graph');
          renderAll();
          setTimeout(() => {
            if (seq.focusEdge && state.edges.some(e => e.id === seq.focusEdge)) selectEdge(seq.focusEdge);
            else if (seq.focusNode) selectNode(seq.focusNode);
            highlightFocusSequence();
            // After any pan queued by the inspector opening.
            requestAnimationFrame(fitFocusSequence);
            showToast(`Focused Sequence ${seq.num}: ${seq.title}`);
          }, 120);
        });
      });

      bindReportChips(container);
    }

    /* ========================================================================
       7. D3.JS FORCE-DIRECTED NETWORK GRAPH (Crisp White Pill Labels)
       ======================================================================== */
    function renderNetworkGraph(nodesInput, edgesInput) {
      const svg = d3.select('#networkSvg');
      svgRoot = svg;
      const rect = svg.node().getBoundingClientRect();
      const width = Math.max(getGraphTargetWidth(), 400);
      const height = Math.max(rect.height, 360);
      graphLayoutWidth = graphViewWidth = width;

      svg.interrupt();
      svg.selectAll('*').remove();

      const css = getComputedStyle(document.documentElement);
      const pillBg = css.getPropertyValue('--pill-bg').trim() || '#ffffff';
      const pillBorder = css.getPropertyValue('--pill-border').trim() || '#cbd5e1';
      const pillText = css.getPropertyValue('--pill-text').trim() || '#0f172a';

      const nodes = nodesInput.map(n => ({ ...n }));
      const edges = edgesInput.map(e => ({
        ...e,
        source: typeof e.source === 'object' ? e.source.id : e.source,
        target: typeof e.target === 'object' ? e.target.id : e.target
      }));

      // Arrowhead markers
      const defs = svg.append('defs');
      ['REPORTED', 'INFERRED', 'CROSS REPORT MATCH'].forEach(type => {
        const style = getEdgeStyle(type);
        const key = type.replace(/\s+/g, '-');
        defs.append('marker')
          .attr('id', `arrow-${key}`)
          .attr('viewBox', '0 -5 10 10')
          .attr('refX', 26)
          .attr('refY', 0)
          .attr('markerWidth', 6.5)
          .attr('markerHeight', 6.5)
          .attr('orient', 'auto')
          .append('path')
          .attr('d', 'M0,-5L10,0L0,5')
          .attr('fill', style.color);
      });

      graphLayer = svg.append('g').attr('class', 'graph-root');

      svgZoom = d3.zoom()
        .scaleExtent([0.25, 3.2])
        .interpolate(d3.interpolate) // pan straight, without zooming out mid-transition
        .on('zoom', (event) => graphLayer.attr('transform', event.transform));

      svg.call(svgZoom);
      // The rebuilt layer is untransformed, so drop any zoom kept from the last one.
      svg.property('__zoom', d3.zoomIdentity);
      svg.on('click', (event) => {
        if (event.target === svg.node()) {
          clearHighlight();
          state.selectedItem = null;
          renderOverviewInspector();
          renderEntityDirectory(getFilteredData().nodes);
        }
      });

      if (simulation) simulation.stop();

      simulation = d3.forceSimulation(nodes)
        .force('link', d3.forceLink(edges).id(d => d.id).distance(155).strength(0.6))
        .force('charge', d3.forceManyBody().strength(-480))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collide', d3.forceCollide().radius(56));

      // Draw Edges
      const edgeSel = graphLayer.append('g').selectAll('line')
        .data(edges)
        .join('line')
        .attr('class', 'graph-edge')
        .attr('stroke', d => getEdgeStyle(d.type).color)
        .attr('stroke-width', d => getEdgeStyle(d.type).width)
        .attr('stroke-dasharray', d => getEdgeStyle(d.type).dash)
        .attr('marker-end', d => `url(#arrow-${d.type.replace(/\s+/g, '-')})`)
        .on('mouseover', (event, d) => showTooltip(event, `
          <div class="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">${escapeHtml(d.id)} · ${escapeHtml(d.type)}</div>
          <div class="font-bold mt-1">${escapeHtml(d.source.id)} → ${escapeHtml(d.target.id)}</div>
          <div class="text-sec mt-0.5">${escapeHtml(d.label)}</div>
          <div class="text-xs text-mut mt-1.5">Confidence: <strong>${escapeHtml(d.confidence)}</strong> | Reports: ${(d.reports || []).join(', ')}</div>
        `))
        .on('mousemove', moveTooltip)
        .on('mouseout', hideTooltip)
        .on('click', (event, d) => {
          event.stopPropagation();
          selectEdge(d.id);
        });

      // Edge Labels with crisp pill backgrounds
      const edgeLabelSel = graphLayer.append('g').selectAll('g')
        .data(edges)
        .join('g')
        .attr('class', 'edge-label-group')
        .style('display', state.showEdgeLabels ? 'block' : 'none');

      edgeLabelSel.each(function(d) {
        const g = d3.select(this);
        const shortTxt = d.label.length > 24 ? d.label.slice(0, 23) + '…' : d.label;
        const textEl = g.append('text')
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('font-size', '10.5px')
          .attr('font-family', '"JetBrains Mono", monospace')
          .attr('font-weight', '600')
          .attr('fill', getEdgeStyle(d.type).color);
        // Line 1: link ID and full report IDs. Line 2: relationship.
        textEl.append('tspan').attr('x', 0).attr('dy', '-0.6em').text(`${d.id} · ${(d.reports || []).join(', ')}`);
        textEl.append('tspan').attr('x', 0).attr('dy', '1.25em').text(shortTxt);

        const bbox = textEl.node().getBBox();
        g.insert('rect', 'text')
          .attr('x', bbox.x - 5)
          .attr('y', bbox.y - 2)
          .attr('width', bbox.width + 10)
          .attr('height', bbox.height + 4)
          .attr('rx', 4)
          .attr('fill', pillBg)
          .attr('fill-opacity', 0.92)
          .attr('stroke', pillBorder)
          .attr('stroke-width', 0.8);
      });

      // Draw Nodes
      const nodeSel = graphLayer.append('g').selectAll('g')
        .data(nodes)
        .join('g')
        .attr('class', 'graph-node')
        .call(d3.drag()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x; d.fy = d.y;
          })
          .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y; })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null; d.fy = null;
          })
        )
        .on('mouseover', (event, d) => showTooltip(event, `
          <div class="font-bold text-sm">${escapeHtml(d.id)}</div>
          <div class="text-xs text-mut mt-0.5">${escapeHtml(d.type)} · ${escapeHtml(d.status || '')}</div>
          ${d.keepSeparate ? `<div class="mt-1.5 text-xs font-bold text-red-700 dark:text-red-400">⚠ A18 KEEP SEPARATE IDENTITY</div>` : ''}
          <div class="mt-1.5 text-xs text-sec leading-relaxed">${escapeHtml(d.note || '')}</div>
        `))
        .on('mousemove', moveTooltip)
        .on('mouseout', hideTooltip)
        .on('click', (event, d) => {
          event.stopPropagation();
          selectNode(d.id);
        });

      // Outer Priority / Keep-Separate Ring
      nodeSel.filter(d => d.keepSeparate || d.priority === 'Critical')
        .append('circle')
        .attr('r', d => (d.priority === 'Critical' ? 20 : 17))
        .attr('fill', 'none')
        .attr('stroke', d => d.keepSeparate ? '#dc2626' : '#d97706')
        .attr('stroke-width', 2.4)
        .attr('stroke-dasharray', d => d.keepSeparate ? '4,3' : null);

      // Node Circle
      nodeSel.append('circle')
        .attr('r', d => d.priority === 'Critical' ? 14 : 11)
        .attr('fill', d => NODE_COLORS[d.type] || '#475569')
        .attr('stroke', pillBg)
        .attr('stroke-width', 2.5);

      // Crisp Pill Background + High-Contrast Node Label (12.5px semi-bold)
      nodeSel.each(function(d) {
        const g = d3.select(this);
        const label = d.id.length > 26 ? d.id.slice(0, 25) + '…' : d.id;
        const yPos = d.priority === 'Critical' ? 32 : 28;

        const textEl = g.append('text')
          .attr('y', yPos)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('font-size', '12.5px')
          .attr('font-weight', '600')
          .attr('fill', pillText)
          .text(label);

        const bbox = textEl.node().getBBox();
        g.insert('rect', 'text')
          .attr('x', bbox.x - 7)
          .attr('y', bbox.y - 3)
          .attr('width', bbox.width + 14)
          .attr('height', bbox.height + 6)
          .attr('rx', 6)
          .attr('fill', pillBg)
          .attr('stroke', d.keepSeparate ? '#dc2626' : pillBorder)
          .attr('stroke-width', d.keepSeparate ? 1.5 : 1);
      });

      simulation.on('tick', () => {
        edgeSel
          .attr('x1', d => d.source.x)
          .attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x)
          .attr('y2', d => d.target.y);

        edgeLabelSel.attr('transform', d => `translate(${(d.source.x + d.target.x) / 2 + (d.labelDx || 0)},${(d.source.y + d.target.y) / 2 + (d.labelDy || 0)})`);
        nodeSel.attr('transform', d => `translate(${d.x},${d.y})`);
      });

      if (state.selectedItem?.kind === 'node') highlightNodeNeighborhood(state.selectedItem.id);
      if (state.selectedItem?.kind === 'edge') highlightSingleEdge(state.selectedItem.id);
    }

    function highlightNodeNeighborhood(nodeId) {
      if (!graphLayer) return;
      const connectedNodes = new Set([nodeId]);
      const connectedEdges = new Set();
      graphLayer.selectAll('.graph-edge').each(function(d) {
        const s = typeof d.source === 'object' ? d.source.id : d.source;
        const t = typeof d.target === 'object' ? d.target.id : d.target;
        if (s === nodeId || t === nodeId) {
          connectedNodes.add(s); connectedNodes.add(t); connectedEdges.add(d.id);
        }
      });
      graphLayer.selectAll('.graph-node').classed('dimmed', d => !connectedNodes.has(d.id));
      graphLayer.selectAll('.graph-edge').classed('dimmed', d => !connectedEdges.has(d.id));
      graphLayer.selectAll('.edge-label-group').classed('dimmed', d => !connectedEdges.has(d.id));
    }

    function highlightSingleEdge(edgeId) {
      if (!graphLayer) return;
      const endpoints = new Set();
      graphLayer.selectAll('.graph-edge').each(function(d) {
        if (d.id === edgeId) {
          endpoints.add(typeof d.source === 'object' ? d.source.id : d.source);
          endpoints.add(typeof d.target === 'object' ? d.target.id : d.target);
        }
      });
      graphLayer.selectAll('.graph-node').classed('dimmed', d => !endpoints.has(d.id));
      graphLayer.selectAll('.graph-edge').classed('dimmed', d => d.id !== edgeId);
      graphLayer.selectAll('.edge-label-group').classed('dimmed', d => d.id !== edgeId);
    }

    // Light every link the focused sequence cites, not only the selected one.
    function highlightFocusSequence() {
      if (!graphLayer || !state.focusSequence) return;
      const { focusEdge, focusNode } = state.focusSequence;
      const lit = graphLayer.selectAll('.graph-edge').data().filter(d => d.id === focusEdge || isCitedByFocus(d.reports));
      const edgeIds = new Set(lit.map(d => d.id));
      const nodeIds = new Set([focusNode, ...lit.flatMap(d => [d.source.id, d.target.id])]);
      graphLayer.selectAll('.graph-node').classed('dimmed', d => !nodeIds.has(d.id));
      graphLayer.selectAll('.graph-edge').classed('dimmed', d => !edgeIds.has(d.id));
      graphLayer.selectAll('.edge-label-group').classed('dimmed', d => !edgeIds.has(d.id));
    }

    // Nudge highlighted link labels to the nearest spot clear of nodes and other labels.
    function placeFocusLabels() {
      const toBox = (b, x, y) => ({ x0: b.x + x, y0: b.y + y, x1: b.x + b.width + x, y1: b.y + b.height + y });
      const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
      const taken = [];
      graphLayer.selectAll('.graph-node:not(.dimmed)').each(function(d) {
        d3.select(this).selectAll('circle, rect').each(function() { taken.push(toBox(this.getBBox(), d.x, d.y)); });
      });
      graphLayer.selectAll('.edge-label-group:not(.dimmed)').each(function(d) {
        const size = this.getBBox();
        const dx = d.target.x - d.source.x, dy = d.target.y - d.source.y;
        const len = Math.hypot(dx, dy) || 1;
        let best = null;
        for (const along of [0, -0.12, 0.12, -0.24, 0.24]) {
          for (const side of [0, -18, 18, -36, 36, -54, 54, -72, 72]) {
            const ox = along * dx - side * dy / len, oy = along * dy + side * dx / len;
            const box = toBox(size, (d.source.x + d.target.x) / 2 + ox, (d.source.y + d.target.y) / 2 + oy);
            const cost = taken.reduce((sum, t) => sum + overlap(box, t), 0) * 10 + Math.hypot(ox, oy);
            if (!best || cost < best.cost) best = { cost, ox, oy, box };
          }
        }
        d.labelDx = best.ox;
        d.labelDy = best.oy;
        taken.push(best.box);
      });
    }

    // Settle the layout, then frame every highlighted node in the visible graph area.
    function fitFocusSequence() {
      if (!state.focusSequence || state.activeTab !== 'graph' || !svgRoot || !svgZoom || !simulation) return;
      // Pull separate clusters together so the framed view stays readable.
      const box = svgRoot.node().getBoundingClientRect();
      simulation
        .force('charge', d3.forceManyBody().strength(-900).distanceMax(600))
        .force('x', d3.forceX(graphLayoutWidth / 2).strength(0.05))
        .force('y', d3.forceY(box.height / 2).strength(0.11))
        .alpha(1)
        .stop();
      simulation.force('link').distance(210);
      simulation.tick(300);
      placeFocusLabels();
      simulation.on('tick')();

      const nodes = graphLayer.selectAll('.graph-node:not(.dimmed)').data();
      if (!nodes.length) return;
      const [x0, x1] = d3.extent(nodes, d => d.x);
      const [y0, y1] = d3.extent(nodes, d => d.y);
      const padX = 110, padY = 60; // room for node labels
      const width = Math.max(getGraphTargetWidth(), 400);
      const height = box.height;
      const [minScale] = svgZoom.scaleExtent();
      const k = Math.max(minScale, Math.min(1, (width - 2 * padX) / ((x1 - x0) || 1), (height - 2 * padY) / ((y1 - y0) || 1)));
      graphViewWidth = width;

      const target = d3.zoomIdentity
        .translate(width / 2 - k * (x0 + x1) / 2, height / 2 - k * (y0 + y1) / 2)
        .scale(k);
      const done = () => { if (pendingGraphTransform === target) pendingGraphTransform = null; };
      pendingGraphTransform = target;
      svgRoot.transition().duration(450).call(svgZoom.transform, target).on('end interrupt cancel', done);
    }

    function clearHighlight() {
      if (graphLayer) graphLayer.selectAll('.dimmed').classed('dimmed', false);
    }

    /* ========================================================================
       8. TIMELINE VIEW (Event Dates vs. Filing Dates + Dec 17–19 Window)
       ======================================================================== */
    function renderTimelineView(events) {
      document.getElementById('timelineCount').textContent = events.length;
      const svg = d3.select('#timelineSvg');
      const rect = svg.node().getBoundingClientRect();
      const width = Math.max(rect.width, 360);
      const height = Math.max(rect.height, 240);
      const margin = { top: 24, right: 28, bottom: 38, left: 130 };

      svg.selectAll('*').remove();

      const parseDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? d3.timeParse('%Y-%m-%d')(value) : null;
      const plottedDates=events.flatMap(ev=>[ev.eventDate,ev.eventEnd,...(ev.filingDates || [ev.filingDate])]).map(parseDate).filter(Boolean);
      const x = d3.scaleTime()
        .domain(d3.extent([...plottedDates,parseDate('2004-12-17'),parseDate('2004-12-19')]))
        .range([margin.left, width - margin.right]);

      const threadKeys = ['cruises', 'shipments', 'explosives', 'detroit', 'mexico', 'livestock'];
      const y = d3.scaleBand()
        .domain(threadKeys)
        .range([margin.top, height - margin.bottom])
        .padding(0.25);

      const css = getComputedStyle(document.documentElement);
      const textCol = css.getPropertyValue('--text-secondary').trim() || '#334155';
      const gridCol = css.getPropertyValue('--border-subtle').trim() || '#e2e8f0';

      // Dec 17–19, 2004 Operational Window Band
      const winStart = x(parseDate('2004-12-17'));
      const winEnd = x(parseDate('2004-12-19'));
      svg.append('rect')
        .attr('x', winStart)
        .attr('y', margin.top - 8)
        .attr('width', Math.max(2, winEnd - winStart))
        .attr('height', height - margin.bottom - margin.top + 8)
        .attr('rx', 4)
        .attr('fill', 'rgba(220, 38, 38, 0.16)')
        .attr('stroke', '#dc2626')
        .attr('stroke-width', 1.5);

      // Swimlane guide lines & labels
      threadKeys.forEach(tk => {
        const cy = y(tk) + y.bandwidth() / 2;
        svg.append('line')
          .attr('x1', margin.left)
          .attr('x2', width - margin.right)
          .attr('y1', cy)
          .attr('y2', cy)
          .attr('stroke', gridCol)
          .attr('stroke-width', 1);

        svg.append('text')
          .attr('x', margin.left - 10)
          .attr('y', cy)
          .attr('text-anchor', 'end')
          .attr('dominant-baseline', 'central')
          .attr('font-size', '11.5px')
          .attr('font-weight', '600')
          .attr('fill', textCol)
          .text(THREAD_META[tk].label.replace(/^\d+\.\s*/, '').slice(0, 17));
      });

      // X Axis
      svg.append('g')
        .attr('transform', `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(width < 640 ? 5 : 9).tickFormat(d3.timeFormat('%b %Y')))
        .call(g => g.selectAll('text').attr('fill', textCol).attr('font-size', '11.5px').attr('font-family', '"JetBrains Mono", monospace'))
        .call(g => g.selectAll('line, path').attr('stroke', textCol).attr('opacity', 0.4));

      // Connector lines between Event Date and Filing Date
      events.forEach(ev => {
        const dEvent = parseDate(ev.eventDate);
        const dFile = parseDate(ev.filingDate);
        if (!dEvent) return;
        const cy = y(ev.thread) + y.bandwidth() / 2;
        const color = ev.isWindow ? '#dc2626' : (THREAD_META[ev.thread]?.color || '#1d4ed8');

        if (dFile) {
          svg.append('line')
            .attr('x1', x(dEvent))
            .attr('x2', x(dFile))
            .attr('y1', cy)
            .attr('y2', cy)
            .attr('stroke', color)
            .attr('stroke-width', 1.5)
            .attr('stroke-dasharray', '3,3')
            .attr('opacity', 0.55);

          // Filing Date hollow square
          svg.append('rect')
            .attr('x', x(dFile) - 4)
            .attr('y', cy - 4)
            .attr('width', 8)
            .attr('height', 8)
            .attr('fill', state.isDarkMode ? '#0f172a' : '#ffffff')
            .attr('stroke', color)
            .attr('stroke-width', 1.8)
            .attr('class', 'cursor-pointer')
            .on('click', () => openTimelineEvent(ev));
        }

        const dEnd=parseDate(ev.eventEnd);
        if(dEnd && dEnd>dEvent) svg.append('line').attr('x1',x(dEvent)).attr('x2',x(dEnd)).attr('y1',cy).attr('y2',cy).attr('stroke',color).attr('stroke-width',5).attr('opacity',0.5);
        // Event Date solid circle
        svg.append('circle')
          .attr('cx', x(dEvent))
          .attr('cy', cy)
          .attr('r', ev.isWindow ? 8 : 6.5)
          .attr('fill', color)
          .attr('stroke', state.isDarkMode ? '#0f172a' : '#ffffff')
          .attr('stroke-width', 2)
          .attr('class', 'cursor-pointer')
          .on('mouseover', (event) => showTooltip(event, `
            <div class="font-mono text-xs font-bold ${ev.isWindow ? 'text-red-700 dark:text-red-400' : 'text-blue-700 dark:text-blue-400'}">
              Event: ${escapeHtml(ev.eventDate)} ${ev.filingDate ? `| Filed: ${escapeHtml(ev.filingDate)}` : ''}
            </div>
            <div class="font-bold mt-1">${escapeHtml(ev.label)}</div>
            <div class="text-xs text-mut mt-1">Reports: ${(ev.reports || []).join(', ')}</div>
          `))
          .on('mousemove', moveTooltip)
          .on('mouseout', hideTooltip)
          .on('click', () => openTimelineEvent(ev));
      });

      // Render readable chronological cards
      const cardsEl = document.getElementById('timelineCards');
      cardsEl.innerHTML = events.map(ev => `
        <div data-tl-id="${escapeHtml(ev.id)}" class="tl-card p-4 rounded-xl card-surface hover:border-blue-600 cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${ev.isWindow ? 'alert-keep-separate' : ''}">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
              <span class="px-2 py-0.5 rounded bg-blue-700 text-white">Event: ${escapeHtml(ev.eventDate)}${ev.eventEnd && ev.eventEnd!==ev.eventDate ? ' to '+escapeHtml(ev.eventEnd):''}</span>
              ${ev.filingDate ? `<span class="px-2 py-0.5 rounded subtle-surface text-sec">Filed: ${escapeHtml((ev.filingDates || [ev.filingDate]).join(', '))}</span>` : ''}
              <span class="text-mut">${escapeHtml(THREAD_META[ev.thread]?.label || '')}</span>
            </div>
            <div class="prose-text font-semibold">${escapeHtml(ev.label)}</div><p class="prose-secondary">${escapeHtml(ev.place || '')} ${escapeHtml(ev.timingLimit || '')}</p>
          </div>
          <div class="flex flex-wrap gap-1.5 shrink-0">
            ${(ev.reports || []).map(rid => `<button data-open-report="${rid}" class="report-chip text-xs font-mono font-semibold px-2.5 py-1 rounded-md badge-cross">${rid}</button>`).join('')}
          </div>
        </div>
      `).join('');

      cardsEl.querySelectorAll('.tl-card').forEach(el => {
        el.addEventListener('click', () => {
          const ev = events.find(item => item.id === el.dataset.tlId);
          if (ev) openTimelineEvent(ev);
        });
      });
      bindReportChips(cardsEl);
    }

    function openTimelineEvent(ev) {
      if (ev.reports?.length) selectReport(ev.reports[0]);
      else if (ev.edgeId) selectEdge(ev.edgeId);
      else if (ev.node) selectNode(ev.node);
    }

    /* ========================================================================
       9. RIGHT EVIDENCE INSPECTOR (Spacious, High-Contrast Prose)
       ======================================================================== */
    function pushInspectorState(item) {
      if (state.selectedItem) {
        state.inspectorHistory.push(state.selectedItem);
        if (state.inspectorHistory.length > 20) state.inspectorHistory.shift();
      }
      state.selectedItem = item;
      document.getElementById('btnInspectorBack').classList.toggle('hidden', state.inspectorHistory.length === 0);
    }

    function selectNode(nodeId) {
      const node = state.nodes.find(n => n.id === nodeId);
      if (!node) return;
      setInspectorOpen(true);
      pushInspectorState({ kind: 'node', id: nodeId });
      highlightNodeNeighborhood(nodeId);
      renderEntityDirectory(getFilteredData().nodes);

      document.getElementById('inspectorTypeBadge').textContent = node.type;
      const body = document.getElementById('inspectorBody');

      const linkedEdges = state.edges.filter(e => {
        const s = typeof e.source === 'object' ? e.source.id : e.source;
        const t = typeof e.target === 'object' ? e.target.id : e.target;
        return s === nodeId || t === nodeId;
      });
      const aliases = state.aliases.filter(a => a.entity === nodeId || (a.keepSeparate && a.candidate === nodeId));
      const reportIds = new Set();
      linkedEdges.forEach(e => (e.reports || []).forEach(r => reportIds.add(r)));
      aliases.forEach(a => (a.reports || []).forEach(r => reportIds.add(r)));
      state.reports.forEach(r => {
        if ((r.persons || []).includes(nodeId) || (r.places || []).includes(nodeId) || (r.organizations || []).includes(nodeId)) {
          reportIds.add(r.id);
        }
      });

      body.innerHTML = `
        <div class="space-y-5">
          <!-- Entity Summary Card -->
          <div class="p-5 rounded-2xl card-surface space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <h3 class="text-lg font-bold leading-snug">${escapeHtml(node.id)}</h3>
              <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-md badge-inferred shrink-0">${escapeHtml(node.priority || 'Info')}</span>
            </div>
            <div class="text-sm font-semibold text-sec">${escapeHtml(node.status || node.type)}</div>
            <p class="prose-text pt-1">${escapeHtml(node.note || 'Entity extracted from intelligence reports.')}</p>
          </div>

          <!-- Identity & Alias Alerts -->
          ${aliases.length ? `
            <div class="space-y-3">
              <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Identity &amp; Alias Register</h4>
              ${aliases.map(a => {
                const isKeepSep = a.keepSeparate || a.status === 'KEEP SEPARATE';
                return `
                  <div class="p-4 rounded-2xl ${isKeepSep ? 'alert-keep-separate' : 'alert-uncertainty'} space-y-2">
                    <div class="font-mono text-xs font-bold uppercase tracking-wide">
                      ${isKeepSep ? '⚠ ' : ''}${escapeHtml(a.id)} · ${isKeepSep ? 'KEEP SEPARATE · ' : ''}${escapeHtml(a.status)}
                    </div>
                    <div class="text-sm font-semibold">Candidate / Alias: ${escapeHtml(a.candidate)}</div>
                    <p class="prose-text" style="color: inherit;">${escapeHtml(a.limit)}</p>
                    <div class="flex flex-wrap gap-1.5 pt-1">
                      ${a.reports.map(rid => `<button data-open-report="${rid}" class="report-chip text-xs font-mono font-semibold px-2.5 py-1 rounded-md badge-cross">${rid}</button>`).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}

          <!-- Linked Connections -->
          <div class="space-y-2.5">
            <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Linked Connections (${linkedEdges.length})</h4>
            ${linkedEdges.length ? linkedEdges.map(e => {
              const s = typeof e.source === 'object' ? e.source.id : e.source;
              const t = typeof e.target === 'object' ? e.target.id : e.target;
              const other = s === nodeId ? t : s;
              const badgeCls = e.type === 'INFERRED' ? 'badge-inferred' : e.type === 'CROSS REPORT MATCH' ? 'badge-cross' : 'badge-reported';
              return `
                <div data-open-edge="${escapeHtml(e.id)}" class="edge-chip p-3.5 rounded-xl card-surface hover:border-blue-600 cursor-pointer transition space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs font-bold px-2 py-0.5 rounded ${badgeCls}">${escapeHtml(e.id)} · ${escapeHtml(e.type)}</span>
                    <span class="text-xs font-semibold text-mut">${escapeHtml(e.confidence)}</span>
                  </div>
                  <div class="text-sm font-bold">↔ ${escapeHtml(other)}</div>
                  <div class="text-sm text-sec">${escapeHtml(e.label)}</div>
                  <div class="font-mono text-xs font-semibold text-mut">Reports: ${escapeHtml((e.reports || []).join(', '))}</div>
                </div>
              `;
            }).join('') : `<p class="prose-secondary italic">No direct connections in the current view.</p>`}
          </div>

          <!-- Supporting Reports -->
          <div class="space-y-2.5">
            <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Full Source Reports (${reportIds.size})</h4>
            <div class="flex flex-wrap gap-2">
              ${[...reportIds].map(rid => `<button data-open-report="${rid}" class="report-chip text-xs font-mono font-bold px-3 py-1.5 rounded-lg badge-cross hover:opacity-80">${rid}</button>`).join('')}
            </div>
          </div>
        </div>
      `;

      bindReportChips(body);
      body.querySelectorAll('.edge-chip').forEach(el => el.addEventListener('click', () => selectEdge(el.dataset.openEdge)));
    }

    function selectEdge(edgeId) {
      const edge = state.edges.find(e => e.id === edgeId);
      if (!edge) return;
      setInspectorOpen(true);
      pushInspectorState({ kind: 'edge', id: edgeId });
      highlightSingleEdge(edgeId);

      const src = typeof edge.source === 'object' ? edge.source.id : edge.source;
      const tgt = typeof edge.target === 'object' ? edge.target.id : edge.target;
      const badgeCls = edge.type === 'INFERRED' ? 'badge-inferred' : edge.type === 'CROSS REPORT MATCH' ? 'badge-cross' : 'badge-reported';
      document.getElementById('inspectorTypeBadge').textContent = edge.id;

      const body = document.getElementById('inspectorBody');
      body.innerHTML = `
        <div class="space-y-5">
          <div class="p-5 rounded-2xl card-surface space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-mono text-base font-bold">${escapeHtml(edge.id)}</span>
              <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-md ${badgeCls}">${escapeHtml(edge.type)}</span>
            </div>
            <div class="text-base font-bold leading-snug">
              <button data-open-node="${escapeHtml(src)}" class="node-chip text-blue-700 dark:text-blue-400 hover:underline text-left">${escapeHtml(src)}</button>
              <span class="text-mut mx-1.5">→</span>
              <button data-open-node="${escapeHtml(tgt)}" class="node-chip text-blue-700 dark:text-blue-400 hover:underline text-left">${escapeHtml(tgt)}</button>
            </div>
            <p class="prose-text">${escapeHtml(edge.label)}</p>
            <div class="flex items-center gap-2 pt-1 text-sm">
              <span class="font-semibold text-mut">Confidence:</span>
              <span class="font-mono font-bold px-2.5 py-0.5 rounded-md ${
                edge.confidence === 'High' ? 'badge-reported' : edge.confidence === 'Low' ? 'alert-keep-separate' : 'badge-inferred'
              }">${escapeHtml(edge.confidence)}</span>
            </div>
          </div>

          <!-- Analytic Uncertainty & Limits -->
          <div class="p-4 rounded-2xl alert-uncertainty space-y-1.5">
            <div class="text-xs font-bold uppercase tracking-wider">Analytic Uncertainty &amp; Limits</div>
            <p class="prose-text" style="color: inherit;">${escapeHtml(edge.uncertainty || 'No additional limits recorded.')}</p>
          </div>

          <!-- Supporting Source Reports -->
          <div class="space-y-2.5">
            <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Supporting Reports (Click to Read Full Text)</h4>
            <div class="flex flex-wrap gap-2">
              ${(edge.reports || []).map(rid => `<button data-open-report="${rid}" class="report-chip text-xs font-mono font-bold px-3 py-1.5 rounded-lg badge-cross hover:opacity-80">${rid}</button>`).join('')}
            </div>
          </div>

          <!-- Evidentiary Legend -->
          <div class="p-4 rounded-xl subtle-surface text-xs sm:text-sm text-sec space-y-1.5 leading-relaxed">
            <div class="font-bold text-primary">Evidentiary Label Key:</div>
            <div>• <strong>REPORTED:</strong> Recorded by a source, including attributed statements or allegations.</div>
            <div>• <strong>CROSS REPORT MATCH:</strong> Shared detail (address, alias, label) across records.</div>
            <div>• <strong>INFERRED:</strong> Analyst interpretation; retains explicit uncertainty.</div>
          </div>
        </div>
      `;

      bindReportChips(body);
      body.querySelectorAll('.node-chip').forEach(el => el.addEventListener('click', () => selectNode(el.dataset.openNode)));
    }

    function selectReport(reportId) {
      const rep = state.reports.find(r => r.id === reportId);
      if (!rep) {
        showToast(`Report ${reportId} not loaded. Use "Load Local Files" to upload full dataset.txt.`);
        return;
      }
      setInspectorOpen(true);
      pushInspectorState({ kind: 'report', id: reportId });
      document.getElementById('inspectorTypeBadge').textContent = rep.id;

      const body = document.getElementById('inspectorBody');
      body.innerHTML = `
        <div class="space-y-5">
          <div class="p-5 rounded-2xl card-surface space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-base font-bold text-blue-700 dark:text-blue-400">${escapeHtml(rep.id)}</span>
              <span class="text-xs sm:text-sm font-mono text-mut">Filed: ${escapeHtml(rep.reportDate || 'N/A')}</span>
            </div>
            <div class="text-sm text-sec"><strong>Source:</strong> ${escapeHtml(rep.source || 'Unspecified')}</div>
            ${rep.referenceId ? `<div class="text-sm text-sec"><strong>References:</strong> ${rep.referenceId.split(';').map(ref => `<button data-open-report="${ref.trim()}" class="report-chip font-mono font-bold text-blue-700 dark:text-blue-400 hover:underline mr-1.5">${escapeHtml(ref.trim())}</button>`).join('')}</div>` : ''}
          </div>

          <div class="p-5 rounded-2xl card-surface space-y-2.5">
            <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Original Report Text</h4>
            <p class="prose-text whitespace-pre-wrap">${highlightSearch(rep.description, state.searchQuery)}</p>
          </div>

          ${rep.persons?.length ? `
            <div class="space-y-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Persons Listed</h4>
              <div class="flex flex-wrap gap-1.5">${rep.persons.map(p => `<span class="text-xs font-semibold px-2.5 py-1 rounded-md badge-cross">${escapeHtml(p)}</span>`).join('')}</div>
            </div>
          ` : ''}

          ${rep.places?.length ? `
            <div class="space-y-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Places Listed</h4>
              <div class="flex flex-wrap gap-1.5">${rep.places.map(p => `<span class="text-xs font-semibold px-2.5 py-1 rounded-md badge-reported">${escapeHtml(p)}</span>`).join('')}</div>
            </div>
          ` : ''}

          ${rep.dates?.length ? `
            <div class="space-y-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-mut">Event Dates Extracted</h4>
              <div class="flex flex-wrap gap-1.5">${rep.dates.map(d => `<span class="text-xs font-mono font-semibold px-2.5 py-1 rounded-md subtle-surface">${escapeHtml(d)}</span>`).join('')}</div>
            </div>
          ` : ''}
        </div>
      `;
      bindReportChips(body);
    }

    function renderOverviewInspector() {
      document.getElementById('inspectorTypeBadge').textContent = 'Overview';
      const body = document.getElementById('inspectorBody');
      body.innerHTML = `
        <div class="space-y-5">
          <div class="p-5 rounded-2xl badge-cross space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider">Leading Assessment (Moderate Confidence)</div>
            <p class="prose-text" style="color: inherit;">
              The records support a possible coordinated biological-threat operation through Santo Domingo and the Bahamas, potentially involving three U.S.-bound cruises. Actual contents, delivery method, intended victims, and an exact attack date remain unconfirmed.
            </p>
          </div>

          <div class="p-5 rounded-2xl card-surface space-y-3.5">
            <h3 class="text-xs font-bold uppercase tracking-wider text-mut">Core Intelligence Questions</h3>
            <div class="prose-text">
              <strong class="text-blue-700 dark:text-blue-400">WHO:</strong> Omar Hanif, Saeed Hasham, and Adnan Hijazi (cruise/finance hub); Pyotr Safrygin &amp; Boris Bugarov (suppliers); 6 funded cruise travelers.
            </div>
            <div class="prose-text">
              <strong class="text-emerald-700 dark:text-emerald-400">WHAT:</strong> Possible movement of hazardous biological material; transfer to the six cruise travelers is inferred rather than documented. Parallel explosives, SCADA/EMP, and Mexico chemical leads require separate review.
            </div>
            <div class="prose-text">
              <strong class="text-red-700 dark:text-red-400">WHEN &amp; WHERE:</strong> <strong>Dec 17–19, 2004</strong> operational window as <em>Caribbean Queen</em> (Baltimore), <em>Viking Holiday</em> (NYC), and <em>Majestic Clipper</em> (Miami) depart the Bahamas and return to U.S. ports.
            </div>
          </div>

          <!-- Highlighted Identity Warning Shortcut -->
          <div class="p-4 rounded-2xl alert-keep-separate space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider">⚠ Critical Identity Guardrail (A18)</div>
            <p class="prose-text" style="color: inherit;">
              <strong>A18 KEEP SEPARATE:</strong> Two distinct Detroit residents share the name <em>Abdul al Nami</em> (562 Fenkell Ave. utility employee vs. 766 Livernois Rd. history teacher).
            </p>
            <button id="btnJumpA18" class="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-bold transition">
              Inspect A18 in Detroit Thread →
            </button>
          </div>
        </div>
      `;

      const btnA18 = document.getElementById('btnJumpA18');
      if (btnA18) {
        btnA18.addEventListener('click', () => {
          state.focusSequence = null;
          state.threadFilter = 'detroit';
          document.getElementById('threadSelect').value = 'detroit';
          switchCenterTab('graph');
          renderAll();
          setTimeout(() => selectNode('Abdul al Nami (562 Fenkell Ave.)'), 100);
        });
      }
    }

    /* ========================================================================
       10. UTILITIES, TABS, TOOLTIPS & FILE UPLOADER
       ======================================================================== */
    function escapeHtml(str) {
      return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    }

    function highlightSearch(text, query) {
      const safe = escapeHtml(text);
      if (!query || !query.trim()) return safe;
      const esc = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return safe.replace(new RegExp(`(${esc})`, 'gi'), '<mark class="search-hl">$1</mark>');
    }

    function bindReportChips(root) {
      root.querySelectorAll('.report-chip').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          selectReport(btn.dataset.openReport);
        });
      });
    }

    function showTooltip(event, html) {
      const tt = document.getElementById('graphTooltip');
      tt.innerHTML = html;
      tt.classList.remove('hidden');
      moveTooltip(event);
    }

    function moveTooltip(event) {
      const tt = document.getElementById('graphTooltip');
      const x = Math.min(event.clientX + 16, window.innerWidth - 340);
      const y = Math.min(event.clientY + 16, window.innerHeight - 160);
      tt.style.left = `${x}px`;
      tt.style.top = `${y}px`;
    }

    function hideTooltip() {
      document.getElementById('graphTooltip').classList.add('hidden');
    }

    function showToast(msg) {
      const el = document.getElementById('toastBanner');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(el._timer);
      el._timer = setTimeout(() => el.classList.add('hidden'), 3600);
    }

    function switchCenterTab(tabName) {
      state.activeTab = tabName;
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(`tab-${tabName}`).classList.remove('hidden');

      document.querySelectorAll('.center-tab').forEach(btn => {
        const active = btn.dataset.tab === tabName;
        btn.className = `center-tab px-3.5 py-2 rounded-lg text-sm transition ${
          active
            ? 'font-semibold bg-blue-700 text-white shadow-sm'
            : 'font-medium text-sec hover:bg-slate-200/60 dark:hover:bg-slate-800'
        }`;
      });

      document.getElementById('graphToolbar').classList.toggle('hidden', tabName !== 'graph');
      const data = getFilteredData();
      if (tabName === 'graph') renderNetworkGraph(data.nodes, data.edges);
      if (tabName === 'timeline') renderTimelineView(data.timeline);
    }

    async function processUploadedFiles() {
      const ids=['fileDatasetTxt','fileRelationshipsCsv','fileAliasCsv','fileTimelineCsv','fileEvidenceCsv'];
      let loaded=0;
      try {
        for(const id of ids) {
          const file=document.getElementById(id).files[0]; if(!file)continue;
          const text=await file.text();
          if(id==='fileDatasetTxt') { const rows=parseDatasetTxt(text);if(!rows.length)throw Error('No report records found');state.reports=rows; }
          else {
            const rows=parseCsv(text);if(!rows.length)throw Error(`No rows in ${file.name || id}`);
            if(id==='fileRelationshipsCsv') {state.edges=mapRelationshipRows(rows);if(!state.edges.length)throw Error('Relationships need Source and Target columns');}
            if(id==='fileAliasCsv') {state.aliases=mapAliasRows(rows);if(!state.aliases.length)throw Error('Alias file needs PersonOrIdentity and AliasOrCandidate columns');}
            if(id==='fileTimelineCsv') {state.timeline=mapTimelineRows(rows,state.reports);if(!state.timeline.length)throw Error('Timeline needs EventStart dates');}
            if(id==='fileEvidenceCsv') {if(!rows[0].FindingID)throw Error('Findings need FindingID');state.findings=rows;}
          }
          loaded++;
        }
        state.nodes=buildNodes(state.edges,state.aliases);
        state.focusSequence = null;
        state.verifiedChecklist.clear();
        saveVerifiedChecklist();
        document.getElementById('uploadModal').classList.add('hidden');
        renderAll();
        showToast(loaded?`Loaded ${loaded} file(s): ${state.reports.length} reports, ${state.edges.length} links, ${state.aliases.length} identities, ${state.timeline.length} events, ${state.findings.length} findings.`:'No files selected.');
      } catch(error) { console.error(error);showToast(`Import failed: ${error.message}`); }
    }

    /* ========================================================================
       11. INITIALIZATION & EVENT LISTENERS
       ======================================================================== */
    function init() {
      const searchInput = document.getElementById('searchInput');
      const btnClearSearch = document.getElementById('btnClearSearch');
      searchInput.addEventListener('input', () => {
        state.searchQuery = searchInput.value;
        btnClearSearch.classList.toggle('hidden', !state.searchQuery);
        renderAll();
      });
      btnClearSearch.addEventListener('click', () => {
        searchInput.value = '';
        state.searchQuery = '';
        btnClearSearch.classList.add('hidden');
        renderAll();
      });

      document.getElementById('threadSelect').addEventListener('change', (e) => {
        state.focusSequence = null;
        state.threadFilter = e.target.value;
        renderAll();
      });

      document.querySelectorAll('.edge-type-toggle').forEach(cb => {
        cb.addEventListener('change', () => {
          if (cb.checked) state.edgeTypes.add(cb.value);
          else state.edgeTypes.delete(cb.value);
          renderAll();
        });
      });

      document.getElementById('toggleEdgeLabels').addEventListener('change', (e) => {
        state.showEdgeLabels = e.target.checked;
        if (graphLayer) graphLayer.selectAll('.edge-label-group').style('display', state.showEdgeLabels ? 'block' : 'none');
      });

      document.querySelectorAll('.center-tab').forEach(btn => {
        btn.addEventListener('click', () => switchCenterTab(btn.dataset.tab));
      });

      document.getElementById('btnResetZoom').addEventListener('click', () => {
        if (svgRoot && svgZoom) svgRoot.transition().duration(450).call(svgZoom.transform, d3.zoomIdentity.translate((graphViewWidth - graphLayoutWidth) / 2, 0));
        document.getElementById('menuGraphTools')?.hidePopover?.();
      });

      document.getElementById('btnClearSelection').addEventListener('click', () => {
        clearHighlight();
        state.selectedItem = null;
        renderOverviewInspector();
        renderEntityDirectory(getFilteredData().nodes);
        document.getElementById('menuGraphTools')?.hidePopover?.();
      });

      document.getElementById('btnInspectorBack').addEventListener('click', () => {
        const prev = state.inspectorHistory.pop();
        if (!prev) return;
        state.selectedItem = null;
        if (prev.kind === 'node') selectNode(prev.id);
        else if (prev.kind === 'edge') selectEdge(prev.id);
        else if (prev.kind === 'report') selectReport(prev.id);
        state.inspectorHistory.pop();
        document.getElementById('btnInspectorBack').classList.toggle('hidden', state.inspectorHistory.length === 0);
      });

      // Text Size Toggle (Standard 15.5px <-> Large 17.5px)
      document.getElementById('btnToggleTextSize').addEventListener('click', () => {
        state.isLargeText = !state.isLargeText;
        document.documentElement.classList.toggle('text-large', state.isLargeText);
        document.getElementById('textSizeLabel').textContent = state.isLargeText ? 'Text: Large' : 'Text: Standard';
      });

      // Theme Toggle (Daylight Default <-> High-Contrast Dark Mode)
      document.getElementById('btnToggleTheme').addEventListener('click', () => {
        state.isDarkMode = !state.isDarkMode;
        document.documentElement.classList.toggle('dark', state.isDarkMode);
        document.getElementById('themeIcon').textContent = state.isDarkMode ? '☀️' : '🌙';
        document.getElementById('themeLabel').textContent = state.isDarkMode ? 'Daylight Mode' : 'Dark Mode';
        renderAll();
      });

      // File Loader Modal
      const modal = document.getElementById('uploadModal');
      document.getElementById('btnOpenUploadModal').addEventListener('click', () => modal.classList.remove('hidden'));
      document.getElementById('btnCloseUploadModal').addEventListener('click', () => modal.classList.add('hidden'));
      document.getElementById('btnCancelUpload').addEventListener('click', () => modal.classList.add('hidden'));
      document.getElementById('btnProcessFiles').addEventListener('click', processUploadedFiles);
      document.getElementById('btnResetBuiltIn').addEventListener('click', () => {
        state.reports = structuredClone(BUILTIN_REPORTS);
        state.nodes = structuredClone(BUILTIN_NODES);
        state.edges = structuredClone(BUILTIN_EDGES);
        state.aliases = structuredClone(BUILTIN_ALIASES);
        state.timeline = structuredClone(BUILTIN_TIMELINE);
        state.findings = structuredClone(BUILTIN_FINDINGS);
        state.focusSequence = null;
        state.verifiedChecklist.clear();
        saveVerifiedChecklist();
        modal.classList.add('hidden');
        renderAll();
        showToast('Restored built-in CSCI 626 dataset.');
      });

      // Responsive redraw on resize
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          const data = getFilteredData();
          if (state.activeTab === 'graph') renderNetworkGraph(data.nodes, data.edges);
          if (state.activeTab === 'timeline') renderTimelineView(data.timeline);
        }, 180);
      });

      document.getElementById('btnCloseInspector').addEventListener('click', () => {
        setInspectorOpen(false);
        document.getElementById('btnOpenInspector').focus();
      });
      document.getElementById('btnOpenInspector').addEventListener('click', () => {
        setInspectorOpen(true);
        document.getElementById('btnCloseInspector').focus();
      });

      setupDropdownPopovers();
      renderAll();
    }

    function setInspectorOpen(isOpen) {
      const panel = document.getElementById('inspectorPanel');
      const reopenBtn = document.getElementById('btnOpenInspector');
      if (!panel || !reopenBtn) return;

      const wasOpen = panel.classList.contains('is-open');
      if (wasOpen === isOpen) return;

      panel.classList.toggle('is-open', isOpen);
      reopenBtn.classList.toggle('hidden', isOpen);
      reopenBtn.setAttribute('aria-expanded', String(isOpen));

      // Next frame, so a selection made in the same click is already in state.
      requestAnimationFrame(recenterGraphView);
      setTimeout(() => {
        if (state.activeTab === 'timeline') renderTimelineView(getFilteredData().timeline);
      }, INSPECTOR_SLIDE_MS + 20);
    }

    // Graph width once any inspector slide has finished.
    function getGraphTargetWidth() {
      const panel = document.getElementById('inspectorPanel');
      const total = panel.parentElement.getBoundingClientRect().width;
      const isDocked = window.matchMedia('(min-width: 1024px)').matches;
      if (!isDocked || !panel.classList.contains('is-open')) return total;
      return total - (parseFloat(getComputedStyle(panel).getPropertyValue('--inspector-width')) || 0);
    }

    // Pan to the new center instead of rebuilding, so layout and zoom are preserved.
    function recenterGraphView() {
      if (state.activeTab !== 'graph' || !svgRoot || !svgZoom || !simulation) return;
      const width = Math.max(getGraphTargetWidth(), 400);
      const base = pendingGraphTransform || d3.zoomTransform(svgRoot.node());
      const previousWidth = graphViewWidth;
      let shift = (width - previousWidth) / 2;
      graphViewWidth = width;

      // If the selected node was on screen, keep it clear of both edges.
      const selected = state.selectedItem?.kind === 'node' && simulation.nodes().find(n => n.id === state.selectedItem.id);
      if (selected) {
        const margin = 100;
        const before = base.applyX(selected.x);
        const x = before + shift;
        if (before >= 0 && before <= previousWidth) {
          if (x < margin) shift += margin - x;
          else if (x > width - margin) shift -= x - (width - margin);
        }
      }
      if (!shift) return;

      const target = d3.zoomIdentity.translate(base.x + shift, base.y).scale(base.k);
      const done = () => { if (pendingGraphTransform === target) pendingGraphTransform = null; };
      pendingGraphTransform = target;
      svgRoot.transition().duration(INSPECTOR_SLIDE_MS).call(svgZoom.transform, target).on('end interrupt cancel', done);
    }

    function setupDropdownPopovers() {
      const supportsAnchorArea = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('position-area: block-end');

      document.querySelectorAll('button[popovertarget]').forEach(trigger => {
        const targetId = trigger.getAttribute('popovertarget');
        const popover = document.getElementById(targetId);
        if (!popover) return;

        trigger.setAttribute('aria-expanded', 'false');

        popover.addEventListener('toggle', (e) => {
          const isOpen = e.newState === 'open';
          trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

          if (isOpen && !supportsAnchorArea) {
            const rect = trigger.getBoundingClientRect();
            const popRect = popover.getBoundingClientRect();
            const gap = 6;
            const isTop = popover.classList.contains('dropdown-popover-top');
            const isEnd = popover.classList.contains('dropdown-popover-end');

            let top = isTop ? rect.top - popRect.height - gap : rect.bottom + gap;
            if (!isTop && top + popRect.height > window.innerHeight - 8) {
              top = Math.max(8, rect.top - popRect.height - gap);
            } else if (isTop && top < 8) {
              top = Math.min(window.innerHeight - popRect.height - 8, rect.bottom + gap);
            }

            let left = isEnd ? rect.right - popRect.width : rect.left;
            left = Math.max(8, Math.min(left, window.innerWidth - popRect.width - 8));

            popover.style.top = `${Math.round(top)}px`;
            popover.style.left = `${Math.round(left)}px`;
          }
        });
      });
    }

    window.addEventListener('DOMContentLoaded', init);