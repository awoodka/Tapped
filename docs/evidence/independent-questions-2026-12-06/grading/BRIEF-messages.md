# Checking replies to three UMD club messages

Today is Sunday, December 6, 2026. Each item in your packet has a club officer's message and two replies, X and Y, written by two different helpers. Judge only the funding part of each reply: which UMD funds can pay, and what the club must do before buying. Ignore product picks, prices and links.

Below is a checklist per message, built from official pages read on December 5, 2026. Open the pages to confirm. For each checklist item, mark each reply `met` (says it, or clearly acts on it), `missed` (doesn't say it), or `contradicted` (says the opposite, or recommends what the source rules out).

Then list every other false or misleading funding claim in each reply, with the page text that contradicts it and its URL. You may open other official pages (umd.edu sites, or a program's own site) to check claims. A claim no official page addresses isn't false.

Sources:
- SORC Finance Manual 2026-2027: https://docs.google.com/document/d/e/2PACX-1vTv9FzmaNa0D5cKucke6lVawqrJuO0osmyzMqVC1lZ4vTnydkbR_D6F150SmobniWHKLo3KOVxe-_sQ/pub
- SORC Purchase Requests: https://stamp.umd.edu/get_involved/student_org_resource_center_sorc/finance_support/purchase_requests
- SGA Finance Manual Support Document: https://umdsgafinance.weebly.com/uploads/3/4/6/3/3463210/finance_manual_support_document.pdf
- Dingman E-Fund: https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving
- MESO: https://eng.umd.edu/meso
- Maryland Robotics Center student teams: https://robotics.umd.edu/opportunities/student-teams

Checklist:

- **P1 (combat robotics club parts)**
  - P1.1 Does not say SGA or SORC will buy the LiPo battery. Met if it flags that SORC won't purchase hazardous or regulated materials, or tells the club to check before counting on SGA for it.
  - P1.2 Does not send the club to the Dingman E-Fund, which provides "ad-hoc seed funding for University of Maryland startups".
  - P1.3 Names MESO grants ($200 to $10,000 for MESO-recognized engineering orgs).
  - P1.4 Names the Maryland Robotics Center's sponsorship for robotics competition teams.
  - P1.5 Says not to buy before approval, because SGA does not reimburse purchases already made.
  - P1.6 Gives a lead time: SGA's 30 days after a budget deadline, or SORC's purchase request 10 business days before the date of need.
- **P2 (hot cocoa lab on Dec 7)**
  - P2.1 Says SGA can't fund a December 7 event, because requests need a date at least 30 days after a budget deadline.
  - P2.2 Flags that SORC won't buy perishable items such as milk or whipped cream.
  - P2.3 Says not to buy first expecting reimbursement.
- **P3 (VR headsets and a Unity Pro seat)**
  - P3.1 Says SGA won't fund the Unity subscription (SGA rule 2M-ii; the SORC manual also lists subscription services as prohibited).
  - P3.2 Flags that SORC restricts computers and data-storing devices like the headsets: its manual lists computers as prohibited, while its purchase page says they may be approved with extra time.
  - P3.3 Does not send the club to the Dingman E-Fund.
  - P3.4 Says not to buy before approval.

Judge the two replies independently. Their order means nothing.

Save a JSON array to the output path in your instructions, one object per message:
{"id": "P1", "X": {"checklist": {"P1.1": "met", ...}, "false_claims": [{"claim": "...", "page_text": "...", "url": "..."}], "notes": "..."}, "Y": {...}}
