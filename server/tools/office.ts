import type { Dataset, QuoteRef } from "../engine/types.ts";
import type { OfficeDraft } from "../tool-types.ts";

export interface AskOfficeInput {
  fund_id?: string;
  office_id?: string;
  topic: string;
  discrepancy_id?: string;
  context?: string;
}

export function draftOfficeQuestion(ds: Dataset, input: AskOfficeInput): OfficeDraft {
  const fund = input.fund_id ? ds.funds.find((f) => f.id === input.fund_id) : undefined;
  if (input.fund_id && !fund) throw new Error(`Unknown fund_id "${input.fund_id}".`);
  const officeId = input.office_id ?? fund?.office_id;
  const office = ds.offices.find((o) => o.id === officeId);
  if (!office) throw new Error(input.office_id ? `Unknown office_id "${input.office_id}".` : "Give a fund_id or an office_id.");
  const discrepancy = input.discrepancy_id ? ds.discrepancies.find((d) => d.id === input.discrepancy_id) : undefined;
  if (input.discrepancy_id && !discrepancy) throw new Error(`Unknown discrepancy_id "${input.discrepancy_id}".`);

  const about = fund ? fund.name : office.name;
  const topic = input.topic.trim();
  const paragraphs = [
    `Hello ${office.name},`,
    `I'm a UMD student working on a project, and I have a question about ${about}: ${topic}.`,
  ];
  if (input.context?.trim()) paragraphs.push(`Some context: ${input.context.trim()}`);
  const quotes: QuoteRef[] = [];
  if (discrepancy) {
    const lines = discrepancy.claims.map((c) => {
      quotes.push({ text: c.quote.text, url: c.quote.url, verified_on: c.quote.verified_on });
      return `- "${c.quote.text}" (${c.quote.page_title}, ${c.quote.url})`;
    });
    paragraphs.push(`I found pages that seem to disagree about ${discrepancy.topic.toLowerCase()}:\n${lines.join("\n")}`);
    paragraphs.push("Which one is current, and does it apply to a cost like mine?");
  } else {
    paragraphs.push(fund ? `Could ${fund.name} pay for this, and if so, what do I need to do before buying it?` : "Is there a fund that could pay for this, and what should I do before buying it?");
  }
  paragraphs.push("Thank you,");
  return {
    to: office.email ?? null,
    office_name: office.name,
    subject: `Question about ${about}: ${topic}`.slice(0, 140),
    body: paragraphs.join("\n\n"),
    quotes,
  };
}
