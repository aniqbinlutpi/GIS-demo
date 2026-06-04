/**
 * GLM-4-Flash AI Client
 * Uses Zhipu AI's API to parse natural language queries
 * API Docs: https://docs.z.ai (Global) or https://open.bigmodel.cn/dev/api (China)
 */

const GLM_API_KEY = import.meta.env.VITE_GLM_API_KEY || '';
// Standard endpoint for Zhipu AI
const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

// Helper to make API requests with model fallback
async function makeGLMRequest(messages, temperature = 0.1) {
    // List of models to try in order of preference (Free/Fast -> Paid/Standard -> Legacy)
    const models = ['glm-4-flash', 'glm-4', 'glm-4-air', 'glm-3-turbo'];

    let lastError = null;

    for (const model of models) {
        try {
            console.log(`🤖 Trying GLM model: ${model}...`);
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${GLM_API_KEY}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    temperature: temperature
                })
            });

            if (!response.ok) {
                // If 400 (Bad Request), it might be model issues, try next
                if (response.status === 400) {
                    const errText = await response.text();
                    console.warn(`Model ${model} failed (400): ${errText}`);
                    lastError = new Error(`GLM ${model} 400: ${errText}`);
                    continue; // Try next model
                }
                const errorText = await response.text();
                throw new Error(`GLM API Error: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.warn(`Attempt with ${model} failed:`, error);
            lastError = error;
            // If network error, maybe don't retry? But for now we retry other models just in case
        }
    }

    throw lastError || new Error('All GLM models failed');
}

/**
 * Parse natural language query using GLM-4
 */
export async function parseNaturalLanguageQuery(userQuery) {
    if (!GLM_API_KEY) {
        console.warn('GLM-4 API key not configured, using fallback parser');
        return fallbackParser(userQuery);
    }

    console.log('🤖 GLM-4 AI analyzing query:', userQuery);

    try {
        const content = await makeGLMRequest([
            {
                role: 'system',
                content: `You are a GIS query parser. Extract location filters from this natural language query.
Return ONLY a JSON object with these optional fields:
- country: string
- city: string
- state: string
- minPopulation: number
- maxPopulation: number
- capital: boolean
- floodQuery: boolean (true if query is about floods)
- floodRisk: string ("high", "medium", "low")
- floodType: string ("monsoon", "flash", "coastal", "river")

Example: "daerah banjir di kelantan" -> {"country": "Malaysia", "state": "Kelantan", "floodQuery": true}`
            },
            {
                role: 'user',
                content: userQuery
            }
        ]);

        // Extract JSON
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            console.log('✅ GLM-4 parsed:', parsed);
            return parsed;
        }

        throw new Error('Invalid JSON format from GLM');

    } catch (error) {
        console.error('GLM-4 Parsing Error:', error);
        return fallbackParser(userQuery);
    }
}

/**
 * Get AI-powered flood information using GLM-4
 * STRICT MODE: No hardcoded data
 */
export async function getFloodInfoForCities(cities, filters) {
    if (!GLM_API_KEY || !filters.floodQuery) {
        return cities;
    }

    console.log('🌊 GLM-4 analyzing flood risks (Strict Mode)...');

    try {
        const cityNames = cities.slice(0, 40).map(c => c.city).join(', ');

        const content = await makeGLMRequest([
            {
                role: 'system',
                content: `You are a flood risk expert. Analyze the provided cities for flood risk.
Return a JSON array of objects for cities that have flood risks. format:
[
  {
    "city": "City Name",
    "risk": "high" | "medium" | "low",
    "floodType": "monsoon" | "flash" | "coastal" | "river",
    "lastFlood": "YYYY-MM" (estimate),
    "description": "Short explanation in the user's language"
  }
]
Return ONLY JSON. If no data/risk for a city, do not include it.`
            },
            {
                role: 'user',
                content: `Analyze flood risk for these cities in ${filters.country || 'the region'}: ${cityNames}`
            }
        ]);

        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            const floodData = JSON.parse(jsonMatch[0]);
            console.log(`✅ GLM-4 identified ${floodData.length} flood-prone cities`);

            // Merge data
            const enrichedCities = cities.map(city => {
                const flood = floodData.find(f =>
                    f.city.toLowerCase() === city.city.toLowerCase() ||
                    city.city.toLowerCase().includes(f.city.toLowerCase())
                );
                return {
                    ...city,
                    floodData: flood || null
                };
            });

            // Filter out cities with no flood data
            return enrichedCities.filter(c => c.floodData !== null);
        }

        return [];

    } catch (error) {
        console.error('GLM-4 Flood Analysis Error:', error);
        return [];
    }
}

export function isGLMConfigured() {
    return !!GLM_API_KEY;
}

// Fallback Parser (only if API fails completely)
function fallbackParser(query) {
    const lower = query.toLowerCase();
    const filters = {};

    // Check for flood-related keywords FIRST
    const floodKeywords = ['flood', 'banjir', 'flooding', 'prone', 'risk', 'bahaya'];
    const hasFloodKeyword = floodKeywords.some(keyword => lower.includes(keyword));

    if (hasFloodKeyword) {
        filters.floodQuery = true;

        // Extract flood risk level
        if (lower.includes('high') || lower.includes('tinggi') || lower.includes('severe')) {
            filters.floodRisk = 'high';
        } else if (lower.includes('medium') || lower.includes('sederhana')) {
            filters.floodRisk = 'medium';
        } else if (lower.includes('low') || lower.includes('rendah')) {
            filters.floodRisk = 'low';
        }

        // Extract flood type
        if (lower.includes('monsoon') || lower.includes('musim')) {
            filters.floodType = 'monsoon';
        } else if (lower.includes('flash')) {
            filters.floodType = 'flash';
        } else if (lower.includes('coastal') || lower.includes('pantai')) {
            filters.floodType = 'coastal';
        } else if (lower.includes('river') || lower.includes('sungai')) {
            filters.floodType = 'river';
        }
    }

    // Common city names to recognize
    const cityNames = [
        'tokyo', 'kuala lumpur', 'singapore', 'bangkok', 'jakarta',
        'manila', 'seoul', 'beijing', 'shanghai', 'mumbai',
        'delhi', 'london', 'paris', 'new york', 'los angeles',
        'madrid', 'barcelona', 'rome', 'berlin', 'moscow',
        'dubai', 'cairo', 'casablanca', 'sydney', 'melbourne'
    ];

    // Check for city names first
    for (const cityName of cityNames) {
        if (lower.includes(cityName)) {
            filters.city = cityName.split(' ').map(word =>
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            console.log('Fallback parser result:', filters);
            return filters;
        }
    }

    // Extract country names (common ones)
    const countries = [
        'morocco', 'japan', 'china', 'usa', 'united states', 'america',
        'india', 'indonesia', 'brazil', 'pakistan', 'nigeria', 'bangladesh',
        'russia', 'mexico', 'germany', 'france', 'uk', 'united kingdom',
        'italy', 'spain', 'canada', 'australia', 'south korea', 'argentina',
        'malaysia', 'thailand', 'singapore', 'philippines', 'vietnam'
    ];

    for (const country of countries) {
        if (lower.includes(country)) {
            filters.country = country === 'usa' || country === 'america'
                ? 'United States'
                : country.charAt(0).toUpperCase() + country.slice(1);
            break;
        }
    }

    // Malaysian states for flood queries
    const malaysianStates = [
        'selangor', 'johor', 'penang', 'pulau pinang', 'kedah', 'kelantan',
        'terengganu', 'pahang', 'perak', 'perlis', 'melaka', 'malacca',
        'negeri sembilan', 'sabah', 'sarawak'
    ];

    for (const state of malaysianStates) {
        if (lower.includes(state)) {
            filters.state = state.split(' ').map(word =>
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            // If state is mentioned, assume Malaysia
            if (!filters.country) {
                filters.country = 'Malaysia';
            }
            break;
        }
    }

    // Check for capital cities
    if (lower.includes('capital')) {
        filters.capital = true;
    }

    // Check for population keywords
    if (lower.includes('large') || lower.includes('big') || lower.includes('major')) {
        filters.minPopulation = 500000;
    }
    if (lower.includes('huge') || lower.includes('mega')) {
        filters.minPopulation = 1000000;
    }

    // Extract population numbers
    const millionMatch = lower.match(/(\d+)\s*million/);
    if (millionMatch) {
        filters.minPopulation = parseInt(millionMatch[1]) * 1000000;
    }

    // Safety: If no filters matched, try to extract any capitalized words as potential city names
    if (Object.keys(filters).length === 0) {
        const words = query.split(/\s+/);
        const capitalizedWords = words.filter(word =>
            word.length > 2 && word[0] === word[0].toUpperCase()
        );

        if (capitalizedWords.length > 0) {
            // Assume it's a city name
            filters.city = capitalizedWords.join(' ');
        } else {
            // As last resort, limit to major cities to prevent showing all 48k
            console.warn('No filters matched, limiting to cities with 500k+ population');
            filters.minPopulation = 500000;
        }
    }

    console.log('Fallback parser result:', filters);
    return filters;
}
