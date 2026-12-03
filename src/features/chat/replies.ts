export type ReplyContext = { participant: 'courier' | 'support'; courierName?: string; orderCode?: string; etaMinutes?: number; etaTime?: string; arrived?: boolean };

type Rule = { match: RegExp; reply: (c: ReplyContext) => string };

const COURIER: Rule[] = [
  { match: /far|where|eta|long/i, reply: (c) => (c.arrived ? 'I’m at your door now.' : `${c.etaMinutes ? `About ${c.etaMinutes} min away` : 'Not far now'}. Just cleared the bridge traffic.`) },
  { match: /call|outside|buzz|ring/i, reply: () => 'Will do, I’ll call you when I’m at the entrance.' },
  { match: /door|doorman|concierge|leave/i, reply: () => 'Got it, I’ll hand it to the doorman and send you a photo.' },
  { match: /thank|thanks|great|ok/i, reply: () => 'You’re welcome! See you shortly.' },
];

const SUPPORT: Rule[] = [
  {
    match: /track|where|order/i,
    reply: (c) =>
      `${c.orderCode ?? 'Your parcel'} is in transit with ${c.courierName ?? 'your courier'} and should arrive around ${c.etaTime ?? 'the scheduled time'}. You can follow it live from the Orders tab.`,
  },
  { match: /refund/i, reply: () => 'Refunds go back to the original payment method within 3–5 business days. Wallet refunds are instant. Which order is this about?' },
  { match: /address|change/i, reply: () => 'I can update the drop-off while the parcel is in transit, as long as it stays within 3 km. What’s the new address?' },
  { match: /agent|human|person/i, reply: () => 'You’re already chatting with a person. I’m Noah, on the Courio support team. Tell me what happened and I’ll sort it out.' },
];

const FALLBACK = {
  courier: () => 'Noted! I’ll keep you posted.',
  support: () => 'Thanks for the details. Let me check that for you, it should only take a minute.',
};

export function replyFor(text: string, context: ReplyContext): string {
  const rules = context.participant === 'courier' ? COURIER : SUPPORT;
  const rule = rules.find((r) => r.match.test(text));
  return rule ? rule.reply(context) : FALLBACK[context.participant]();
}
