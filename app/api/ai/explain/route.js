/**
 * AI Explain API Route - Streaming explanations via Anthropic Claude
 */
import { buildExplainPrompt } from '../../../lib/ai/prompts';

export async function POST(request) {
  try {
    const { objectType, objectData, mode } = await request.json();

    if (!objectType || !objectData) {
      return Response.json({ error: 'Missing objectType or objectData' }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      // Return a fallback explanation when no API key is configured
      return new Response(generateFallbackExplanation(objectType, objectData, mode), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const { system, user } = buildExplainPrompt(objectType, objectData, mode);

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
        stream: true,
        system,
        messages: [{ role: 'user', content: user }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return Response.json({ error: 'Anthropic API error', details: err }, { status: 502 });
    }

    // Stream the response
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') continue;
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                    controller.enqueue(encoder.encode(parsed.delta.text));
                  }
                } catch {}
              }
            }
          }
        } catch (e) {
          controller.error(e);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error) {
    return Response.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}

function generateFallbackExplanation(objectType, objectData, mode) {
  const name = objectData.name || 'Unknown Object';

  if (mode === 'genz') {
    switch (objectType) {
      case 'star':
        return `Ok so ${name} is literally just vibing in the cosmos rn and it's lowkey iconic. This star has been burning hydrogen like it's getting paid for it — no cap, it's been doing this for millions (maybe billions) of years and shows no signs of stopping. The absolute DEDICATION.\n\nIts magnitude of ${objectData.magnitude ?? '??'} means it's ${(objectData.magnitude ?? 3) < 2 ? 'bright enough to see without even trying' : 'not the flashiest but still pulling its weight'}. Respect.\n\nhot take: ${name} has more consistent energy output than your phone battery and it doesn't even need a charger 🔥`;
      case 'planet':
        return `${name} ${objectData.symbol || ''} understood the assignment tbh. This planet is just out there orbiting the Sun like clockwork, and honestly? Iconic behavior.\n\nIt's currently ${objectData.distance ? `about ${objectData.distance.toFixed(2)} AU from Earth` : 'doing its thing in the solar system'}, which in non-nerd terms means ${objectData.distance < 1 ? "it's lowkey close rn" : "it's kinda far but we can still see it"}.\n\nhot take: ${name} has been in its orbit longer than any influencer has been relevant, and it never had to rebrand 💀`;
      case 'constellation':
        return `${name} is literally the original connect-the-dots and it absolutely slaps. Ancient civilizations looked up at random stars and said "that's a whole character with lore" — and honestly they ATE with that creativity.\n\n${objectData.mythology || 'The mythology behind this constellation goes hard.'}\n\nhot take: constellation lore is just ancient fan fiction that got canonized and I'm here for it ✨`;
      default:
        return `${name} is out here in space doing space things and we love to see it. No cap.\n\nhot take: space objects don't need social media because the universe IS the timeline 🌌`;
    }
  }

  // Scientific mode
  switch (objectType) {
    case 'star':
      return `${name} is a ${objectData.colorIndex < 0 ? 'hot, blue-white' : objectData.colorIndex > 1.0 ? 'cool, reddish' : 'solar-type'} star cataloged in the Hipparcos database as HIP ${objectData.hipId || '—'}. With a visual magnitude of ${objectData.magnitude?.toFixed(2) ?? '—'}, it is ${(objectData.magnitude ?? 3) < 2 ? 'among the brightest stars visible to the naked eye' : 'visible under good observing conditions'}.\n\nThe star's B-V color index of ${objectData.colorIndex?.toFixed(2) ?? '—'} indicates a surface temperature of approximately ${objectData.temperature || '—'} Kelvin, classifying it as a ${objectData.spectralType || '—'}-type star on the Hertzsprung-Russell diagram.\n\n${objectData.parallax > 0 ? `Based on its Hipparcos parallax measurement of ${objectData.parallax?.toFixed(2)} milliarcseconds, this star lies at a distance of approximately ${((1000 / objectData.parallax) * 3.26156).toFixed(1)} light-years from Earth.` : 'Distance determination for this star requires further parallax measurements.'}\n\n🌌 Mind-Bender: The light you see from this star tonight began its journey years ago — you're literally looking back in time every time you glance at the sky.`;
    case 'planet':
      return `${name} ${objectData.symbol || ''} is one of the major bodies of our solar system. Currently positioned at a distance of ${objectData.distance?.toFixed(4) ?? '—'} AU (${objectData.distanceKm ? (objectData.distanceKm / 1e6).toFixed(1) + ' million km' : '—'}) from Earth, it presents a visual magnitude of approximately ${objectData.magnitude?.toFixed(1) ?? '—'}.\n\nAt its current coordinates of RA ${(objectData.ra / 15).toFixed(2)}h, Dec ${objectData.dec?.toFixed(1)}°, the planet stands at an altitude of ${objectData.altitude?.toFixed(1)}° above the horizon, at azimuth ${objectData.azimuth?.toFixed(1)}°.\n\n🌌 Mind-Bender: If you could drive a car to ${name} at highway speed, the trip would take ${objectData.distanceKm ? Math.round(objectData.distanceKm / 100 / 24 / 365).toLocaleString() : 'many'} years — pack accordingly.`;
    case 'constellation':
      return `${name} (${objectData.abbreviation || '—'}) is one of the 88 modern constellations recognized by the International Astronomical Union. ${objectData.mythology || ''}\n\nThis constellation has been recognized across multiple cultures throughout human history, serving as both a navigational aid and a canvas for cultural storytelling.\n\n🌌 Mind-Bender: The stars that form this constellation are not physically related — they merely appear close together from our vantage point on Earth, but may be separated by hundreds of light-years in actual space.`;
    default:
      return `${name} is a fascinating celestial object worthy of detailed observation and study.\n\n🌌 Mind-Bender: Every atom in your body was once inside a star that exploded. You are literally made of star stuff, observing your stellar relatives.`;
  }
}
