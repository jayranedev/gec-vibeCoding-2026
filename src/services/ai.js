// AI Service — generates follow-up messages
// Uses OpenAI API (GPT-4o mini) as primary, with fallback templates
// Now accepts email history + user profile for context-aware generation

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';

const TONE_MAP = {
  professional: 'Professional and formal',
  friendly: 'Warm and friendly',
  sales: 'Persuasive and sales-oriented',
  casual: 'Casual and approachable',
};

function buildPrompt(lead, tone = 'professional', { emailHistory = '', senderProfile = null } = {}) {
  const senderInfo = senderProfile ? `
Sender Info (you are writing on behalf of):
- Name: ${senderProfile.full_name || 'Team Member'}
- Company: ${senderProfile.company || 'Our Agency'}
- Role: ${senderProfile.role || 'Sales'}
- Phone: ${senderProfile.phone || ''}
${senderProfile.signature ? `- Email Signature:\n${senderProfile.signature}` : ''}` : '';

  const historyBlock = emailHistory ? `
Previous Email Conversation with this Lead:
${emailHistory}

IMPORTANT: Reference the previous conversation naturally. If the lead replied, acknowledge their reply and build upon it. Don't repeat what was already said.` : '';

  return `You are a sales assistant for a marketing agency.

Write a personalized follow-up message for this lead.

Lead Name: ${lead.name}
Email: ${lead.email}
Service Interested In: ${lead.service}
Source Channel: ${lead.source}
Current Stage: ${lead.stage}
${lead.notes ? `Notes: ${lead.notes}` : ''}
${senderInfo}
${historyBlock}

Tone: ${TONE_MAP[tone] || TONE_MAP.professional}

Requirements:
- Keep it under 150 words
- Be specific to their service interest
- Reference how they found us (source channel)
- Include a clear call-to-action
- Make it feel personal, not templated
- Do NOT include subject line, just the message body
- Start with a greeting using their first name
${emailHistory ? '- This is a FOLLOW-UP to a previous conversation, not a first contact. Reference prior exchange.' : '- This is the FIRST outreach to this lead.'}
${senderProfile?.full_name ? `- Sign off as ${senderProfile.full_name}` : ''}
${senderProfile?.signature ? `- End with this signature:\n${senderProfile.signature}` : ''}`;
}

// Templates for when API key is not available
const TEMPLATES = {
  professional: (lead, { senderProfile, isFollowUp } = {}) => {
    const sender = senderProfile?.full_name || 'Your LeadFlow Team';
    const company = senderProfile?.company || 'our team';
    const sig = senderProfile?.signature ? `\n\n${senderProfile.signature}` : `\n\nBest regards,\n${sender}`;
    
    if (isFollowUp) {
      return `Hi ${lead.name.split(' ')[0]},

Just following up on our previous conversation about ${lead.service}. I wanted to check in and see if you've had a chance to think about our proposal.

${lead.notes ? `Regarding "${lead.notes}" — we've been working on some ideas that I think you'll find exciting.` : `We've been putting together some tailored strategies that I'd love to share with you.`}

Would you be available for a quick call this week? I have a few slots open and would love to focus on how ${company} can deliver results for you.${sig}`;
    }

    return `Hi ${lead.name.split(' ')[0]},

Thank you for your interest in our ${lead.service} services. We noticed you connected with us through ${lead.source}, and we'd love to learn more about your goals.

${lead.notes ? `Based on what you've shared — "${lead.notes}" — we believe we can deliver outstanding results for you.` : `We specialize in delivering exceptional ${lead.service} solutions tailored to your unique needs.`}

Would you be available for a quick 15-minute call this week to discuss how we can help you achieve your objectives?${sig}`;
  },

  friendly: (lead, { senderProfile, isFollowUp } = {}) => {
    const sender = senderProfile?.full_name || 'The LeadFlow Team';
    const sig = senderProfile?.signature ? `\n\n${senderProfile.signature}` : `\n\nCheers,\n${sender}`;

    if (isFollowUp) {
      return `Hey ${lead.name.split(' ')[0]}! 👋

Hope you're doing great! Just checking back in about ${lead.service} — wanted to make sure I didn't miss your reply!

${lead.notes ? `I was thinking more about "${lead.notes}" and got super excited about some new approaches we could try.` : `We've got some fresh ideas for your ${lead.service} project that I think you'll love!`}

No pressure at all — just drop me a quick reply when you get a chance. 😊${sig}`;
    }

    return `Hey ${lead.name.split(' ')[0]}! 👋

Great to connect with you! We saw you reached out through ${lead.source} about ${lead.service} — that's awesome!

${lead.notes ? `Your project sounds really exciting: "${lead.notes}". We'd love to be part of making it happen!` : `We've helped tons of businesses crush their ${lead.service} goals, and we'd love to do the same for you!`}

How about a quick chat? No pressure, just a friendly conversation about what you're looking for. 😊${sig}`;
  },

  sales: (lead, { senderProfile, isFollowUp } = {}) => {
    const sender = senderProfile?.full_name || 'LeadFlow Team';
    const sig = senderProfile?.signature ? `\n\n${senderProfile.signature}` : `\n\nBest,\n${sender}`;

    if (isFollowUp) {
      return `Hi ${lead.name.split(' ')[0]},

I wanted to follow up because I truly believe we can help you achieve exceptional results with ${lead.service}.

${lead.notes ? `"${lead.notes}" — this is exactly the kind of challenge where our clients see 2-3x ROI within 90 days.` : `Our ${lead.service} clients typically see 2-3x improvement in their KPIs within the first quarter.`}

I have one strategy session slot left this week. Shall I lock it in for you? Just reply "YES" and I'll send the calendar link.${sig}`;
    }

    return `Hi ${lead.name.split(' ')[0]},

I noticed you came to us via ${lead.source} looking for ${lead.service} solutions — and I want to make sure you get the best possible experience.

${lead.notes ? `"${lead.notes}" — this is exactly the kind of challenge we solve every day. Our clients typically see 2-3x improvement in their results.` : `Our ${lead.service} clients see an average of 2-3x improvement in their KPIs within the first 90 days.`}

I have a limited slot available this week for a complimentary strategy session. Want me to reserve it for you?

Reply "YES" and I'll send you the booking link right away.${sig}`;
  },

  casual: (lead, { senderProfile, isFollowUp } = {}) => {
    const sender = senderProfile?.full_name ? senderProfile.full_name.split(' ')[0] : 'Us';
    const sig = senderProfile?.signature ? `\n\n${senderProfile.signature}` : `\n\nTalk soon!\n${sender}`;

    if (isFollowUp) {
      return `Hey ${lead.name.split(' ')[0]}!

Just bumping this up — didn't want our chat about ${lead.service} to fall through the cracks. 🙂

${lead.notes ? `Still thinking about "${lead.notes}"? Happy to jump on a quick call whenever works for you.` : `Let me know if you're still interested in ${lead.service} — no rush at all.`}

Drop me a line whenever you're free!${sig}`;
    }

    return `Hey ${lead.name.split(' ')[0]}!

Just wanted to reach out since you showed interest in ${lead.service} through ${lead.source}. 

${lead.notes ? `Saw your note about "${lead.notes}" — sounds like a cool project! We'd be happy to help.` : `We do a lot of ${lead.service} work and would love to chat about what you're envisioning.`}

No big pitch or anything — just thought we could hop on a quick call and see if we're a good fit. What do you think?${sig}`;
  },
};

export async function generateFollowUp(lead, tone = 'professional', { emailHistory = '', senderProfile = null } = {}) {
  const isFollowUp = emailHistory.length > 0;

  // Try OpenAI API first
  if (OPENAI_API_KEY) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You are a helpful sales assistant for a marketing agency. Write concise, personalized follow-up emails.' },
            { role: 'user', content: buildPrompt(lead, tone, { emailHistory, senderProfile }) },
          ],
          max_tokens: 400,
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          message: data.choices[0].message.content.trim(),
          source: 'ai',
          model: 'GPT-4o mini',
          isFollowUp,
        };
      }
    } catch (err) {
      console.warn('OpenAI API failed, falling back to templates:', err);
    }
  }

  // Fallback: use smart templates
  await new Promise(r => setTimeout(r, 800 + Math.random() * 700)); // Simulate API delay
  
  const templateFn = TEMPLATES[tone] || TEMPLATES.professional;
  return {
    message: templateFn(lead, { senderProfile, isFollowUp }),
    source: 'template',
    model: 'Smart Template',
    isFollowUp,
  };
}

export function generateSubject(lead, isFollowUp = false) {
  if (isFollowUp) {
    return `Re: Following up on ${lead.service}`;
  }
  return `Following up on ${lead.service} — ${lead.source}`;
}

export const TONES = [
  { id: 'professional', label: 'Professional', icon: '👔' },
  { id: 'friendly', label: 'Friendly', icon: '😊' },
  { id: 'sales', label: 'Sales', icon: '🎯' },
  { id: 'casual', label: 'Casual', icon: '💬' },
];
