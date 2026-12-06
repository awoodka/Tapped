import { costLine, page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const MANUAL = page("https://umdsgafinance.weebly.com/uploads/3/4/6/3/3463210/finance_manual_support_document.pdf", "Finance Manual Support Document", ON);
const FAQ = page("https://umdsgafinance.weebly.com/faqs.html", "FAQs - UNIVERSITY OF MARYLAND SGA COMMITTEE ON FINANCIAL AFFAIRS", ON);
const FUNDING_MANUAL = page("https://docs.google.com/document/d/1ToHqJQavHksJc5j7y50hZBx2zAByadO_bW7B-0CUCPU/mobilebasic", "Manual: SGA Funding Process", ON);
const SORC_MANUAL = page("https://docs.google.com/document/d/e/2PACX-1vTv9FzmaNa0D5cKucke6lVawqrJuO0osmyzMqVC1lZ4vTnydkbR_D6F150SmobniWHKLo3KOVxe-_sQ/pub", "SORC Finance Manual 2026-2027", ON);
const SORC_PURCHASES = page("https://stamp.umd.edu/get_involved/student_org_resource_center_sorc/finance_support/purchase_requests", "Purchase Requests | Adele H. Stamp Student Union", ON);
const SGR = page("https://stamp.umd.edu/get_involved/sorc_finance/selfgenerated_revenue", "Self-Generated Revenue | Adele H. Stamp Student Union", ON);
const SORC = page("https://stamp.umd.edu/get_involved/student_org_resource_center_sorc/sorc_finance", "SORC Finance | Adele H. Stamp Student Union", ON);
const calendar = (range: string) =>
  page(`https://calendar.google.com/calendar/htmlembed?src=sgafinancecommittee%40umd.edu&ctz=America/New_York&mode=AGENDA&dates=${range}`, "sgafinancecommittee@umd.edu", ON);
const FEB = calendar("20270201/20270301");
const MAR = calendar("20270301/20270401");
const APR = calendar("20270401/20270501");

const LEAD_TIME = MANUAL(
  "Funding requests of $1,500.00 or less must have a date of payment/ program at least 30 days after the budget deadline. Funding requests over $1,500.00 must have a date of program at least 60 days after the budget deadline.",
);

const AS_OF = "2026-12-05";
const CLUB = { club_route: true };
const sensors = (id: string, fields = {}) => costLine(id, "Sensors and enclosure", fields);

export default {
  offices: [
    { id: "sga_cofa", name: "SGA Committee on Financial Affairs", email: "SGAfinancecommittee@umd.edu", url: "https://umdsgafinance.weebly.com/faqs.html", fund_ids: ["sga_funding"] },
    { id: "sorc_finance", name: "SORC Finance (Student Org Resource Center)", email: "sorcfinance@umd.edu", url: "https://stamp.umd.edu/get_involved/student_org_resource_center_sorc/sorc_finance", fund_ids: ["sorc_self_generated_revenue"] },
  ],
  funds: [
    {
      id: "sga_funding",
      name: "SGA student group funding",
      office_id: "sga_cofa",
      level: "umd",
      kind: "club_funding",
      status: "encoded",
      takes_equity: false,
      summary: "Student Activities Fee money that SGA allocates to SGA-recognized student groups for their programs, paid to vendors by SORC Finance.",
      url: "https://umdsgafinance.weebly.com/",
      payout: {
        method: "SORC Finance pays the vendor after the group's President or Treasurer files a payment request on TerpLink",
        prerequisites: ["SGA-recognized student group", "Submitter passed SGA budget training", "SPEND training", "Budget approved by the SGA Legislature"],
        quote: MANUAL("Groups must complete SPEND (SORC Payment Education and Noteworthy Deadlines) Training before getting access to funds."),
      },
      strings_attached: [
        {
          text: "SGA's August 2026 manual replaced Miscellaneous Materials with Other Supplies and Materials, for general supplies that fit no other category.",
          quote: FUNDING_MANUAL("Other Supplies and Materials: General supplies not fitting in other categories. Previously was Miscellaneous Materials and decorations."),
        },
        {
          text: "Physical items belong to the group and must be stored securely on campus, never at a private residence.",
          quote: FAQ("The organization must also demonstrate that the items will be stored securely on campus. A private residence is not an acceptable storage location."),
        },
        {
          text: "UMD College Park undergraduates must be the primary beneficiaries.",
          quote: FAQ("The primary beneficiaries must be University of Maryland, College Park undergraduate students. At least 51% of the primary beneficiaries must be undergraduate students."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "sorc_self_generated_revenue",
      name: "Self-Generated Revenue (SGR)",
      office_id: "sorc_finance",
      level: "umd",
      kind: "club_funding",
      status: "listed",
      listed_reason: "Money a campus department (not SGA) gave your group, held by SORC Finance. It is not a grant you apply for, and it needs an existing SORC account.",
      takes_equity: false,
      summary: "Money a campus department (not SGA) gave a student group, held by SORC Finance. It can pay for things SGA won't, such as food, items for resale, member t-shirts and lodging.",
      url: "https://stamp.umd.edu/get_involved/sorc_finance/selfgenerated_revenue",
      strings_attached: [
        { text: "Not bound by SGA's restrictions or caps. It can buy food, items the group will sell, giveaways such as member t-shirts, and lodging.", quote: SGR("SGR is not subject to SGA restrictions or caps. Some examples of items that are prohibited by SGA but can be purchased with SGR are: Food Items that will be sold by the group Items that are considered giveaways and/or of personal benefit such as t-shirts for individual members, promotional items, etc. Lodging") },
        { text: "It still can't buy alcohol, tobacco, gift cards or donations to charities.", quote: SGR("SGR is subject to State of Maryland and university restrictions. Prohibited items include (but are not limited to): Alcohol Tobacco products Gift cards Donations to charitable organizations") },
        { text: "SORC deposits SGR only into an existing account, which a group has if it got SGA funding in the last 2 years.", quote: SORC_MANUAL("SGR is deposited into your WorkDay account, only if one already exists. A student organization would already have an account if they have received funding from SGA within the last 2 years.") },
      ],
      verified_on: ON,
    },
  ],
  rules: [
    {
      id: "sga_no_reimbursement",
      fund_id: "sga_funding",
      effect: "excludes",
      condition: { type: "already_purchased" },
      message: "Already purchased. SGA does not reimburse.",
      fix: "Next time, get SGA funding approved and let SORC Finance pay before you buy.",
      confidence: "confirmed",
      quote: FAQ(
        "Can SGA funding be used to reimburse someone who has already made a purchase? No. SGA funding cannot be used for reimbursements. Organizations should not make purchases before completing the SORC Finance payment process.",
      ),
    },
    {
      id: "sga_us_vendors_only",
      fund_id: "sga_funding",
      effect: "requires",
      condition: { type: "vendor_country_in", countries: ["US"] },
      message: "SGA only pays U.S.-based vendors.",
      fix: "Buy the same item from a US vendor.",
      confidence: "confirmed",
      quote: MANUAL("Only payments to U.S. based vendors will be funded. (2T)"),
    },
    {
      id: "sga_needs_recognized_group",
      fund_id: "sga_funding",
      effect: "requires",
      condition: { type: "team_fact", fact: "club_route", equals: true },
      message: "SGA money only goes through an SGA-recognized student group.",
      fix: "Ask the President or Treasurer of an SGA-recognized club you belong to to file the request.",
      confidence: "confirmed",
      quote: MANUAL("Funding applications may only be submitted by an Executive Board Officer (President or Treasurer) of an SGA recognized student group."),
    },
    {
      id: "sga_no_hazardous",
      fund_id: "sga_funding",
      effect: "excludes",
      condition: { type: "category_in", categories: ["hazardous_material"] },
      message: "SORC, which buys for SGA-funded groups, won't buy hazardous or regulated materials, such as lithium batteries, chemicals or fuel.",
      fix: "Ask your sponsoring department. SORC names it as the route for essential hazardous items.",
      confidence: "confirmed",
      quote: SORC_MANUAL(
        "Additionally, SORC will not purchase any items that are considered hazardous or regulated materials. If there are any essential items required for your student organization that fall under the aforementioned category, please consult with the sponsoring department for further guidance and potential alternative solutions.",
      ),
    },
    {
      id: "sga_no_perishables",
      fund_id: "sga_funding",
      effect: "excludes",
      condition: { type: "category_in", categories: ["perishable_food"] },
      message: "SORC won't buy perishable food, including anything that needs refrigeration.",
      fix: "Swap in shelf-stable items, such as boxed or powdered milk.",
      confidence: "confirmed",
      quote: SORC_MANUAL("Perishable items – including food that requires refrigeration"),
    },
    {
      id: "sga_no_3d_printing",
      fund_id: "sga_funding",
      effect: "excludes",
      condition: { type: "category_in", categories: ["three_d_printing"] },
      message: "SGA doesn't pay for 3D printing services.",
      fix: "Pay for the printing from another source. The ban covers Student Activities Fee money only.",
      confidence: "confirmed",
      quote: FUNDING_MANUAL("3D printing services are not eligible for funding from the Student Activities Fee."),
    },
    {
      id: "sga_no_lodging",
      fund_id: "sga_funding",
      effect: "excludes",
      condition: { type: "category_in", categories: ["lodging"] },
      message: "SGA money can't pay for hotels or lodging under any circumstances.",
      fix: "Use the group's self-generated revenue. SORC allows it for hotels and lodging.",
      confidence: "confirmed",
      quote: SORC_MANUAL("Only SGR can be used to pay for hotels and lodging. SAF funds CANNOT be used to pay for hotels/lodging expenses under any circumstances."),
    },
    {
      id: "sga_lead_time_30",
      fund_id: "sga_funding",
      effect: "requires",
      condition: { type: "lead_time_days", days: 30 },
      message: "Needed too soon. SGA pays only for dates at least 30 days after a budget deadline.",
      fix: "Move the purchase to at least 30 days after the next SGA budget deadline.",
      confidence: "confirmed",
      quote: LEAD_TIME,
    },
    {
      id: "sga_lead_time_60",
      fund_id: "sga_funding",
      effect: "requires",
      condition: { type: "lead_time_days", days: 60, amount_above: 1500 },
      message: "Needed too soon. SGA requests over $1,500 need a date at least 60 days after a budget deadline.",
      fix: "Move the date to at least 60 days after the next SGA budget deadline, or split the request.",
      confidence: "confirmed",
      quote: LEAD_TIME,
    },
    {
      id: "sga_no_online_software",
      fund_id: "sga_funding",
      effect: "excludes",
      condition: { type: "category_in", categories: ["software_subscription", "hosting_cloud", "ai_api"] },
      message: "SGA does not fund online software or subscription services that need their own account managed by SORC. Cloud hosting and API credits are online services with their own account.",
      confidence: "confirmed",
      quote: FUNDING_MANUAL("Online software and subscription services require a separate account and management by SORC are not funded."),
    },
    {
      id: "sga_covers_supplies",
      fund_id: "sga_funding",
      effect: "covers",
      condition: { type: "category_in", categories: ["hardware_parts", "equipment"] },
      message: "Club route: SGA funds electronics and tools as Miscellaneous Supplies. Buy only after approval.",
      confidence: "confirmed",
      quote: MANUAL("Miscellaneous Supplies Typical Expenses ● Office supplies ● Tools ● Electronics ● Sports Equipment ● Event-specific supplies"),
    },
    {
      id: "sga_note_physical_item_cap",
      fund_id: "sga_funding",
      effect: "notes",
      condition: { type: "category_in", categories: ["hardware_parts", "equipment", "computer_device", "data_device"] },
      message: "Physical items are capped at $80 per undergraduate member of the group on TerpLink.",
      confidence: "confirmed",
      quote: MANUAL(
        "Groups buying uncapped, non-single-use (decorations, cutlery), physical items shall be capped at $80 per undergraduate member (on Terplink by the first allocation period submission deadline of the semester)",
      ),
    },
    {
      id: "sga_no_computers",
      fund_id: "sga_funding",
      effect: "excludes",
      condition: { type: "category_in", categories: ["computer_device"] },
      message: "SORC Finance won't buy computers for a student group, with SGA money or SGR. Its 2026-27 manual lists them as prohibited and allows no exceptions.",
      confidence: "confirmed",
      quote: SORC_MANUAL(
        "Certain types of purchases cannot be made with state funds, and SORC Finance cannot grant exceptions to purchase these items regardless of the funding source. Additionally, SORC will not purchase any items that are considered hazardous or regulated materials. If there are any essential items required for your student organization that fall under the aforementioned category, please consult with the sponsoring department for further guidance and potential alternative solutions. Prohibited items include and are not limited to: Alcohol/Marijuana Tobacco products Gift cards Donations to charitable organizations Hazardous materials Regulated materials Computers",
      ),
    },
    {
      id: "sga_note_data_devices",
      fund_id: "sga_funding",
      effect: "notes",
      condition: { type: "category_in", categories: ["data_device"] },
      message: "Subject to SORC approval. SORC's 2026-27 manual bans computers with no exceptions, and its purchase page groups any device that stores data with computers. No source says whether a device like this counts, so ask SORC Finance before you request it.",
      confidence: "confirmed",
      quote: SORC_PURCHASES(
        "Additionally, certain types of purchases are subject to additional restrictions and may require extra time to be processed by SORC Finance if they are approved: Computers and any device that stores data",
      ),
    },
    {
      id: "sga_note_purchase_request",
      fund_id: "sga_funding",
      effect: "notes",
      condition: { type: "category_in", categories: ["hardware_parts", "equipment", "computer_device", "data_device"] },
      message: "After SGA approves the money, submit a SORC purchase request at least 10 business days before you need the item.",
      confidence: "confirmed",
      quote: SORC_MANUAL("Purchase requests must be submitted no later than ten (10) business days prior to the date of need."),
    },
    {
      id: "sga_note_food_caps",
      fund_id: "sga_funding",
      effect: "notes",
      condition: { type: "category_in", categories: ["food"] },
      message: "SGA funds food only when it is essential to the group's mission and program, capped at $10 per UMD undergraduate. The group's own SGR money can pay otherwise.",
      confidence: "confirmed",
      quote: FUNDING_MANUAL("Food is not funded unless essential to the mission and program of the group $10 per UMD undergraduate student"),
    },
    {
      id: "sga_note_group_benefit",
      fund_id: "sga_funding",
      effect: "notes",
      condition: { type: "always" },
      message: "The purchase has to serve the group's program. Items only for individual members are not funded.",
      confidence: "confirmed",
      quote: MANUAL("Free items, giveaways, non-uniform wearing apparel, products/services that are only for the material benefit of individuals are not funded. (2E)"),
    },
  ],
  calendar: [
    { id: "sorc_spending_cutoff_2026_12_07", fund_ids: ["sga_funding"], kind: "cutoff", label: "SORC: spending requests after Dec 7 may not be processed before spring", date: "2026-12-07", quote: SORC("December 7 - Spending requests received after this day are not guaranteed to be processed before the spring semester.") },
    { id: "sga_spring1_opens_2027", fund_ids: ["sga_funding"], kind: "window_opens", label: "SGA Spring 1 funding application opens", date: "2027-02-03", quote: FEB("Wed Feb 3, 2027 Spring 1: Funding application open") },
    { id: "sga_spring1_deadline_2027", fund_ids: ["sga_funding"], kind: "deadline", label: "SGA Spring 1 funding application: last open day", date: "2027-02-10", quote: FEB("Wed Feb 10, 2027 Spring 1: Funding application open") },
    { id: "sga_march_opens_2027", fund_ids: ["sga_funding"], kind: "window_opens", label: "SGA March funding application opens (the SGA calendar labels it Spring 3)", date: "2027-03-03", quote: MAR("Wed Mar 3, 2027 Spring 3: Funding application open") },
    { id: "sga_march_deadline_2027", fund_ids: ["sga_funding"], kind: "deadline", label: "SGA March funding application: last open day", date: "2027-03-10", quote: MAR("Wed Mar 10, 2027 Spring 3: Funding application open") },
    { id: "sga_april_opens_2027", fund_ids: ["sga_funding"], kind: "window_opens", label: "SGA April funding application opens (Spring 3 and FY28)", date: "2027-04-07", quote: APR("Wed Apr 7, 2027 Spring 3 & Beginning FY28") },
    { id: "sga_april_deadline_2027", fund_ids: ["sga_funding"], kind: "deadline", label: "SGA April funding application: last open day", date: "2027-04-14", quote: APR("Wed Apr 14, 2027 Spring 3 & Beginning FY28") },
  ],
  discrepancies: [
    {
      id: "sga_food_cap",
      topic: "SGA's cap on food",
      fund_id: "sga_funding",
      claims: [
        { value: "$10 per UMD undergraduate student (Funding Manual, revised August 2026)", quote: FUNDING_MANUAL("Food is not funded unless essential to the mission and program of the group $10 per UMD undergraduate student") },
        { value: "$15 breakfast, $18 lunch, $30 dinner per anticipated UMD undergraduate (Finance Manual Support Document, undated)", quote: MANUAL("Based on University per diem guidelines ○ Breakfast: $15 per anticipated UMD undergraduate attendance ○ Lunch: $18 per anticipated UMD undergraduate attendance ○ Dinner: $30 per anticipated UMD undergraduate attendance") },
      ],
    },
    {
      id: "sga_sorc_computers",
      topic: "Whether SORC Finance will buy computers for a student group",
      fund_id: "sga_funding",
      claims: [
        { value: "Prohibited", quote: SORC_MANUAL("Prohibited items include and are not limited to: Alcohol/Marijuana Tobacco products Gift cards Donations to charitable organizations Hazardous materials Regulated materials Computers") },
        { value: "Allowed with extra restrictions and time, if approved", quote: SORC_PURCHASES("Additionally, certain types of purchases are subject to additional restrictions and may require extra time to be processed by SORC Finance if they are approved: Computers and any device that stores data") },
      ],
    },
    {
      id: "sga_yearly_cap",
      topic: "How much one group can receive from SGA in a year",
      fund_id: "sga_funding",
      claims: [
        { value: "$60,000 per academic year, per the Finance Manual Support Document", quote: MANUAL("Groups are Capped at receiving $60,000 per academic year.") },
        { value: "$60,000 per academic year, per the text of the SGA Funding Process manual revised August 2026", quote: FUNDING_MANUAL("Groups are Capped at receiving $60,000 per academic year.") },
        { value: "$50,000 per organization per year, per the cap table in the same August 2026 manual", quote: FUNDING_MANUAL("Total Funding for Year per Org To ensure funding does not run out prior to the end of the year, this cap needs to be in place $50,000.00") },
      ],
    },
    {
      id: "sga_product_screenshots",
      topic: "Whether SGA accepts screenshots as product documentation",
      fund_id: "sga_funding",
      claims: [
        { value: "Uncropped screenshots are accepted", quote: MANUAL("For products: ○ Uncropped screenshot of email/webpage/document/invoice/quote/estimate authored by the product provider and ○ Direct URL to the product (when available)") },
        { value: "Screenshots are not accepted; save webpages as PDFs", quote: FAQ("Screenshots are not accepted; webpages should be saved and submitted as PDFs.") },
      ],
    },
    {
      id: "sorc_winter_dates_year",
      topic: "Which winter break the SORC end-of-semester dates are for",
      fund_id: "sga_funding",
      claims: [
        { value: "Fall 2026, per the section heading", quote: SORC("Fall 2026 End-of-Semester Updates") },
        { value: "Winter 2025 to 2026, per the closure dates", quote: SORC("December 24, 2025 through January 1, 2026 – The University is closed.") },
      ],
    },
  ],
  cases: [
    { id: "sga_reimb_bought", rule_id: "sga_no_reimbursement", as_of: AS_OF, cost: costLine("c1", "Motor driver boards x4", { amount: 212, bought: true, bought_on: "2026-10-14" }), team: CLUB, expected: "fail" },
    { id: "sga_reimb_not_bought", rule_id: "sga_no_reimbursement", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_reimb_bought_no_date", rule_id: "sga_no_reimbursement", as_of: AS_OF, cost: costLine("c1", "Motor driver boards x4", { amount: 212, bought: true, bought_on: "2026-10-14", needed_by: null }), team: CLUB, expected: "fail" },
    { id: "sga_reimb_unknown_bought", rule_id: "sga_no_reimbursement", as_of: AS_OF, cost: sensors("c1", { bought: null }), team: CLUB, expected: "unknown" },

    { id: "sga_vendor_non_us", rule_id: "sga_us_vendors_only", as_of: AS_OF, cost: sensors("c1", { vendor: "AliExpress", vendor_country: "CN" }), team: CLUB, expected: "fail" },
    { id: "sga_vendor_us", rule_id: "sga_us_vendors_only", as_of: AS_OF, cost: sensors("c1", { vendor: "Adafruit", vendor_country: "US" }), team: CLUB, expected: "pass" },
    { id: "sga_vendor_unknown", rule_id: "sga_us_vendors_only", as_of: AS_OF, cost: sensors("c1", { vendor_country: null }), team: CLUB, expected: "unknown" },

    { id: "sga_group_none", rule_id: "sga_needs_recognized_group", as_of: AS_OF, cost: sensors("c1"), team: { club_route: false }, expected: "fail" },
    { id: "sga_group_yes", rule_id: "sga_needs_recognized_group", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_group_unknown", rule_id: "sga_needs_recognized_group", as_of: AS_OF, cost: sensors("c1"), team: {}, expected: "unknown" },

    { id: "sga_lead30_too_soon", rule_id: "sga_lead_time_30", as_of: AS_OF, cost: sensors("c1", { needed_by: "2026-12-20" }), team: CLUB, expected: "fail" },
    { id: "sga_lead30_enough", rule_id: "sga_lead_time_30", as_of: AS_OF, cost: sensors("c1", { needed_by: "2027-04-15" }), team: CLUB, expected: "pass" },
    { id: "sga_lead30_before_deadline_plus_30", rule_id: "sga_lead_time_30", as_of: AS_OF, cost: sensors("c1", { needed_by: "2027-03-01" }), team: CLUB, expected: "fail" },
    { id: "sga_lead30_no_date", rule_id: "sga_lead_time_30", as_of: AS_OF, cost: sensors("c1", { needed_by: null }), team: CLUB, expected: "unknown" },

    { id: "sga_lead60_big_too_soon", rule_id: "sga_lead_time_60", as_of: AS_OF, cost: costLine("c1", "3D printer and filament", { amount: 2000, category: "equipment", needed_by: "2027-01-20" }), team: CLUB, expected: "fail" },
    { id: "sga_lead60_big_enough", rule_id: "sga_lead_time_60", as_of: AS_OF, cost: costLine("c1", "3D printer and filament", { amount: 2000, category: "equipment", needed_by: "2027-04-15" }), team: CLUB, expected: "pass" },
    { id: "sga_lead60_small_skips", rule_id: "sga_lead_time_60", as_of: AS_OF, cost: sensors("c1", { needed_by: "2027-03-20" }), team: CLUB, expected: "pass" },

    { id: "sga_software_excluded", rule_id: "sga_no_online_software", as_of: AS_OF, cost: costLine("c1", "Figma team plan", { amount: 180, category: "software_subscription" }), team: CLUB, expected: "fail" },
    { id: "sga_software_not_software", rule_id: "sga_no_online_software", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },

    { id: "sga_covers_electronics", rule_id: "sga_covers_supplies", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_covers_tools", rule_id: "sga_covers_supplies", as_of: AS_OF, cost: costLine("c1", "Soldering station", { amount: 120, category: "equipment" }), team: CLUB, expected: "pass" },
    { id: "sga_covers_no_category", rule_id: "sga_covers_supplies", as_of: AS_OF, cost: sensors("c1", { category: null }), team: CLUB, expected: "unknown" },

    { id: "sga_cap_note_hardware", rule_id: "sga_note_physical_item_cap", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_cap_note_marketing", rule_id: "sga_note_physical_item_cap", as_of: AS_OF, cost: costLine("c1", "Flyers", { amount: 40, category: "marketing" }), team: CLUB, expected: "unknown" },
    { id: "sga_hazard_lipo", rule_id: "sga_no_hazardous", as_of: AS_OF, cost: costLine("c1", "4S LiPo battery and charger", { amount: 85, category: "hazardous_material" }), team: CLUB, expected: "fail" },
    { id: "sga_hazard_not_hazard", rule_id: "sga_no_hazardous", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_perishable_milk", rule_id: "sga_no_perishables", as_of: AS_OF, cost: costLine("c1", "Whole milk, 2 gallons", { amount: 9, category: "perishable_food" }), team: CLUB, expected: "fail" },
    { id: "sga_3d_printed_cases", rule_id: "sga_no_3d_printing", as_of: AS_OF, cost: costLine("c1", "3D-printed cases", { amount: 60, category: "three_d_printing" }), team: CLUB, expected: "fail" },
    { id: "sga_3d_not_printed", rule_id: "sga_no_3d_printing", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_lodging_hotel", rule_id: "sga_no_lodging", as_of: AS_OF, cost: costLine("c1", "Hotel for the regional competition", { amount: 420, category: "lodging" }), team: CLUB, expected: "fail" },
    { id: "sga_lodging_not_lodging", rule_id: "sga_no_lodging", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_perishable_not_perishable", rule_id: "sga_no_perishables", as_of: AS_OF, cost: costLine("c1", "Catering for demo night", { amount: 300, category: "food" }), team: CLUB, expected: "unknown" },
    { id: "sga_no_computers_laptop", rule_id: "sga_no_computers", as_of: AS_OF, cost: costLine("c1", "Laptop for the robot", { amount: 900, category: "computer_device" }), team: CLUB, expected: "fail" },
    { id: "sga_no_computers_pi", rule_id: "sga_no_computers", as_of: AS_OF, cost: costLine("c1", "Raspberry Pi 5", { amount: 80, category: "data_device" }), team: CLUB, expected: "unknown" },
    { id: "sga_data_device_note_pi", rule_id: "sga_note_data_devices", as_of: AS_OF, cost: costLine("c1", "Raspberry Pi 5", { amount: 80, category: "data_device" }), team: CLUB, expected: "unknown" },
    { id: "sga_data_device_note_headset", rule_id: "sga_note_data_devices", as_of: AS_OF, cost: costLine("c1", "VR headsets x3", { amount: 1497, category: "data_device" }), team: CLUB, expected: "unknown" },
    { id: "sga_covers_not_pi", rule_id: "sga_covers_supplies", as_of: AS_OF, cost: costLine("c1", "Raspberry Pi 5", { amount: 80, category: "data_device" }), team: CLUB, expected: "unknown" },
    { id: "sga_cloud_excluded", rule_id: "sga_no_online_software", as_of: AS_OF, cost: costLine("c1", "Vercel hosting, 4 months", { amount: 80, category: "hosting_cloud" }), team: CLUB, expected: "fail" },
    { id: "sga_ai_api_excluded", rule_id: "sga_no_online_software", as_of: AS_OF, cost: costLine("c1", "OpenAI API credits, 4 months", { amount: 80, category: "ai_api" }), team: CLUB, expected: "fail" },
    { id: "sga_computer_note_tools", rule_id: "sga_no_computers", as_of: AS_OF, cost: costLine("c1", "Soldering station", { amount: 120, category: "equipment" }), team: CLUB, expected: "pass" },
    { id: "sga_purchase_note_parts", rule_id: "sga_note_purchase_request", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_purchase_note_food", rule_id: "sga_note_purchase_request", as_of: AS_OF, cost: costLine("c1", "Catering for demo night", { amount: 300, category: "food" }), team: CLUB, expected: "unknown" },
    { id: "sga_benefit_note_pass", rule_id: "sga_note_group_benefit", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
    { id: "sga_benefit_note_fail", rule_id: "sga_note_group_benefit", as_of: AS_OF, cost: sensors("c1", { bought: true }), team: CLUB, expected: "fail" },
    { id: "sga_food_note_food", rule_id: "sga_note_food_caps", as_of: AS_OF, cost: costLine("c1", "Catering for demo night", { amount: 300, category: "food" }), team: CLUB, expected: "unknown" },
    { id: "sga_food_note_not_food", rule_id: "sga_note_food_caps", as_of: AS_OF, cost: sensors("c1"), team: CLUB, expected: "pass" },
  ],
} satisfies Fragment;
