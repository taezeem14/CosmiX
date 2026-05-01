/**
 * AI Image Identification API Route
 */
export async function POST(request) {
  try {
    const formData = await request.formData();
    const image = formData.get('image');

    if (!image) {
      return Response.json({ error: 'No image provided' }, { status: 400 });
    }

    if (image.size > 5 * 1024 * 1024) {
      return Response.json({ error: 'Image too large. Max 5MB.' }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return Response.json({
        objects: [
          { name: 'Orion', type: 'constellation', confidence: 0.85, description: 'The prominent hunter constellation visible in winter skies.' },
          { name: 'Sirius', type: 'star', confidence: 0.90, description: 'The brightest star in the night sky, part of Canis Major.' },
        ],
        scene_description: 'A night sky photograph showing stars and constellations. (AI identification requires ANTHROPIC_API_KEY configuration)',
      });
    }

    const bytes = await image.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');
    const mediaType = image.type || 'image/jpeg';

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
            { type: 'text', text: 'This is a photo of the night sky or a celestial object. Identify every visible celestial object, constellation, or astronomical feature. Return JSON only: { "objects": [{"name": string, "type": string, "confidence": number, "description": string}], "scene_description": string }' },
          ],
        }],
      }),
    });

    if (!response.ok) {
      return Response.json({ error: 'AI identification failed' }, { status: 502 });
    }

    const result = await response.json();
    const text = result.content?.[0]?.text || '{}';

    // Try to parse JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return Response.json(JSON.parse(jsonMatch[0]));
    }

    return Response.json({ objects: [], scene_description: text });
  } catch (error) {
    return Response.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
