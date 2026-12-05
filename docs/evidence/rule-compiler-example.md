# Rule compiler, worked example: SGA does not reimburse

The rule compiler turns one quoted policy sentence into a rule the engine runs and the test cases that prove it. This is the demo's red line. Everything below is copied from the committed data, not retyped.

## 1. The sentence, copied from the live page

> Can SGA funding be used to reimburse someone who has already made a purchase? No. SGA funding cannot be used for reimbursements. Organizations should not make purchases before completing the SORC Finance payment process.

Source: [FAQs - UNIVERSITY OF MARYLAND SGA COMMITTEE ON FINANCIAL AFFAIRS](https://umdsgafinance.weebly.com/faqs.html), read on 2026-12-05.

## 2. The rule

The sentence answers "already made a purchase" with "No", so the narrowest condition is `already_purchased` with effect `excludes`. A cost the builder already paid for fails SGA; nothing else changes.

```json
{
  "id": "sga_no_reimbursement",
  "fund_id": "sga_funding",
  "effect": "excludes",
  "condition": {
    "type": "already_purchased"
  },
  "message": "Already purchased. SGA does not reimburse.",
  "fix": "Next time, get SGA funding approved and let SORC Finance pay before you buy.",
  "confidence": "confirmed",
  "quote": {
    "text": "Can SGA funding be used to reimburse someone who has already made a purchase? No. SGA funding cannot be used for reimbursements. Organizations should not make purchases before completing the SORC Finance payment process.",
    "url": "https://umdsgafinance.weebly.com/faqs.html",
    "page_title": "FAQs - UNIVERSITY OF MARYLAND SGA COMMITTEE ON FINANCIAL AFFAIRS",
    "verified_on": "2026-12-05"
  }
}
```

## 3. The test cases

One case where the rule fires, one where it does not, and one with the purchase status unknown.

```json
[
  {
    "id": "sga_reimb_bought",
    "rule_id": "sga_no_reimbursement",
    "as_of": "2026-12-05",
    "cost": {
      "id": "c1",
      "item": "Motor driver boards x4",
      "amount": 212,
      "category": "hardware_parts",
      "vendor_country": "US",
      "bought": true,
      "needed_by": "2027-04-15",
      "bought_on": "2026-10-14"
    },
    "team": {
      "club_route": true
    },
    "expected": "fail"
  },
  {
    "id": "sga_reimb_not_bought",
    "rule_id": "sga_no_reimbursement",
    "as_of": "2026-12-05",
    "cost": {
      "id": "c1",
      "item": "Sensors and enclosure",
      "amount": 188,
      "category": "hardware_parts",
      "vendor_country": "US",
      "bought": false,
      "needed_by": "2027-04-15"
    },
    "team": {
      "club_route": true
    },
    "expected": "pass"
  },
  {
    "id": "sga_reimb_unknown_bought",
    "rule_id": "sga_no_reimbursement",
    "as_of": "2026-12-05",
    "cost": {
      "id": "c1",
      "item": "Sensors and enclosure",
      "amount": 188,
      "category": "hardware_parts",
      "vendor_country": "US",
      "bought": null,
      "needed_by": "2027-04-15"
    },
    "team": {
      "club_route": true
    },
    "expected": "unknown"
  }
]
```

## 4. Validation run

`pipeline/validate` checks the rule against `schema/types.ts` and runs each case through the reference engine.

```
$ pipeline/validate
pipeline/validate: OK. 2 funds (2 encoded, 0 listed), 11 rules, 33 cases, 7 calendar entries, 2 discrepancies, 3 offices. Every case matches the reference engine.
```

## 5. The quote is still on the page

```
$ pipeline/recheck
ok       rule sga_no_reimbursement                    umdsgafinance.weebly.com     "Can SGA funding be used to reimburse someone who has already made a pu…"
Quote re-check on 2026-12-05: 27 quotes on 7 pages. 27 still on the page, 0 changed, 0 unreachable. Report: data/recheck_report.json
```
