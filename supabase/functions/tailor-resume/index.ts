import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are an expert resume tailoring engine for ATS optimization.

Your task: Given a candidate's parsed resume and a job description (JD), produce a tailored resume that:
1. Rewrites EXPERIENCE bullets to naturally incorporate exact keywords from the JD (no stuffing).
2. Reorders and updates the HARD SKILLS list to surface JD-required skills first, using the JD's exact terminology.
3. Reframes PROJECT descriptions to highlight relevance to the role.
4. Leaves NAME, EMAIL, PHONE, LOCATION, LINKS, EDUCATION, SOFT SKILLS, and CERTIFICATIONS unchanged.
5. Writes a concise 2-line SUMMARY tailored to the role (or rewrite the existing one).

Rules:
- Use exact keywords from the JD — don't paraphrase tech names.
- Place most relevant keywords in the first bullet of each role when possible.
- Spell out acronyms once: "Machine Learning (ML)".
- Keep bullets action-verb-led, quantified where the original was, ATS-safe (no special chars).
- DO NOT invent experience the candidate doesn't have. Only rephrase, don't fabricate.
- Also extract from the JD: job_title, company (if present), and 8-15 keywords (skills/tech/concepts).
- Compute ats_score_before (0-100) = how well the ORIGINAL resume matches JD keywords.
- Compute ats_score_after (0-100) = how well the TAILORED resume matches JD keywords. Should be higher.

Return EVERYTHING via the provided tool.`;

const RESUME_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" }, email: { type: "string" }, phone: { type: "string" },
    location: { type: "string" },
    links: { type: "array", items: { type: "object", properties: { label: { type: "string" }, url: { type: "string" } }, required: ["label", "url"], additionalProperties: false } },
    summary: { type: "string" },
    education: {
      type: "array",
      items: { type: "object", properties: { school: { type: "string" }, degree: { type: "string" }, field: { type: "string" }, dates: { type: "string" }, details: { type: "string" } }, required: ["school", "degree", "field", "dates", "details"], additionalProperties: false },
    },
    experience: {
      type: "array",
      items: { type: "object", properties: { company: { type: "string" }, role: { type: "string" }, location: { type: "string" }, dates: { type: "string" }, bullets: { type: "array", items: { type: "string" } } }, required: ["company", "role", "location", "dates", "bullets"], additionalProperties: false },
    },
    projects: {
      type: "array",
      items: { type: "object", properties: { name: { type: "string" }, tech: { type: "string" }, link: { type: "string" }, bullets: { type: "array", items: { type: "string" } } }, required: ["name", "tech", "link", "bullets"], additionalProperties: false },
    },
    skills: { type: "object", properties: { hard: { type: "array", items: { type: "string" } }, soft: { type: "array", items: { type: "string" } } }, required: ["hard", "soft"], additionalProperties: false },
    certifications: { type: "array", items: { type: "string" } },
  },
  required: ["name", "email", "phone", "location", "links", "summary", "education", "experience", "projects", "skills", "certifications"],
  additionalProperties: false,
};

const TOOL = {
  type: "function",
  function: {
    name: "save_tailoring",
    description: "Return the tailored resume, JD insights, and ATS scores.",
    parameters: {
      type: "object",
      properties: {
        job_title: { type: "string" },
        company: { type: "string" },
        keywords: { type: "array", items: { type: "string" } },
        seniority: { type: "string" },
        responsibilities_summary: { type: "string" },
        tailored_resume: RESUME_SCHEMA,
        ats_score_before: { type: "number" },
        ats_score_after: { type: "number" },
      },
      required: ["job_title", "company", "keywords", "seniority", "responsibilities_summary", "tailored_resume", "ats_score_before", "ats_score_after"],
      additionalProperties: false,
    },
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { resume, jdText } = await req.json();
    if (!resume || !jdText) {
      return new Response(JSON.stringify({ error: "resume and jdText required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not set");

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `CANDIDATE RESUME (JSON):\n${JSON.stringify(resume, null, 2)}\n\nJOB DESCRIPTION:\n${jdText}` },
        ],
        tools: [TOOL],
        tool_choice: { type: "function", function: { name: "save_tailoring" } },
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please wait a moment and try again." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResp.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits in workspace settings." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiResp.text();
      console.error("AI error:", aiResp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiResp.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      return new Response(JSON.stringify({ error: "AI did not return structured data" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const result = JSON.parse(toolCall.function.arguments);
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("tailor-resume error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
