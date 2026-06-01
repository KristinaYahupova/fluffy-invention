import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, mediaType, style, context } = body;

    if (!imageBase64 || !mediaType) {
      return NextResponse.json(
        { error: "Image data is required" },
        { status: 400 }
      );
    }

    const styleGuide = style
      ? `The desired style is: ${style}.`
      : "Use a clean, professional commercial photography style.";

    const contextHint = context
      ? `Additional context about the product or brand: ${context}.`
      : "";

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: `You are a professional product photography director and creative director. Analyze this product image and generate detailed, actionable product shot concepts.

${styleGuide}
${contextHint}

Return a JSON object with exactly this structure (no markdown, just raw JSON):
{
  "productDescription": "Brief description of the product and its key visual features",
  "shots": [
    {
      "title": "Shot name (e.g. Hero Shot, Lifestyle Shot)",
      "scene": "Detailed scene description including background, surface, props",
      "lighting": "Lighting setup description (direction, quality, color temperature)",
      "angle": "Camera angle and framing",
      "mood": "Emotional tone and atmosphere",
      "prompt": "Complete image generation prompt ready to use in Midjourney or DALL-E 3"
    }
  ],
  "colorPalette": ["#hex1", "#hex2", "#hex3"],
  "stylingTips": ["tip1", "tip2", "tip3"]
}

Generate exactly 4 diverse shot concepts that showcase the product compellingly.`,
            },
          ],
        },
      ],
    });

    const rawText =
      message.content[0].type === "text" ? message.content[0].text : "";

    let parsed;
    try {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI response", raw: rawText },
        { status: 500 }
      );
    }

    if (!parsed) {
      return NextResponse.json(
        { error: "No valid JSON in AI response", raw: rawText },
        { status: 500 }
      );
    }

    return NextResponse.json({ result: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
