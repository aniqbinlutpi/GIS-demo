/**
 * Google Gemini AI Client
 * Replaces GLM-4 with Google's Gemini for dynamic flood analysis
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { getFloodRisk } from './floodData.js'; // Backup data
// import { getFloodRisk } from './floodData.js'; // Backup data - REMOVED

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

let genAI = null;
let model = null;

// Initialize Gemini with dynamic model selection
if (GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    // We will determine the model dynamically in the request
}

export async function getGenerativeModel() {
    if (model) return model;

    try {
        // Try to get a working model
        model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        return model;
    } catch (e) {
        console.warn('Default model failed, falling back to gemini-pro');
        model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        return model;
    }
}

/**
 * Parse natural language query using Gemini AI
 */
export async function parseNaturalLanguageQuery(userQuery) {
    if (!GEMINI_API_KEY) {
        console.warn('Gemini API key not configured');
        return fallbackParser(userQuery);
    }

    console.log('🤖 Gemini AI analyzing query:', userQuery);

    try {
        const aiModel = await getGenerativeModel();
        const prompt = `You are a GIS query parser. Extract location filters from this natural language query.

Query: "${userQuery}"

Return ONLY a JSON object with these optional fields:
- country: string (country name)
- city: string (city name)
- state: string (state/province name)
- minPopulation: number
- maxPopulation: number
- capital: boolean
- floodQuery: boolean (true if query is about floods)
- floodRisk: string ("high", "medium", "low")
- floodType: string ("monsoon", "flash", "coastal", "river")

Wrapper the JSON in standard markdown code block if needed, but preferably just raw JSON.`;

        const result = await aiModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Cleanup markup
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonStr);

        console.log('✅ Gemini parsed:', parsed);
        return parsed;

    } catch (error) {
        console.error('Gemini AI parsing error:', error);
        return fallbackParser(userQuery);
    }
}

/**
 * Get STRICT AI-powered flood information
 * NO hardcoded fallback
 */
export async function getFloodInfoForCities(cities, filters) {
    if (!GEMINI_API_KEY || !filters.floodQuery) {
        return cities;
    }

    console.log('🌊 Gemini AI analyzing flood risks (STRICT MODE)...');

    try {
        const aiModel = await getGenerativeModel();
        const cityNames = cities.slice(0, 40).map(c => c.city).join(', ');

        const prompt = `You are a flood risk expert. Analyze these cities in ${filters.country || 'the region'} for flood risk.
    
Cities: ${cityNames}

Return a JSON array of objects for cities that have flood risks. format:
[
  {
    "city": "City Name",
    "risk": "high" | "medium" | "low",
    "floodType": "monsoon" | "flash" | "coastal" | "river",
    "lastFlood": "YYYY-MM" (estimate),
    "description": "Short explanation"
  }
]

Return ONLY JSON. If no data/risk, do not include the city.`;

        const result = await aiModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const floodData = JSON.parse(jsonStr);

        console.log(`✅ Gemini identified ${floodData.length} flood-prone cities`);

        // Merge flood data
        const enrichedCities = cities.map(city => {
            const flood = floodData.find(f =>
                f.city.toLowerCase() === city.city.toLowerCase()
            );
            return {
                ...city,
                floodData: flood || null
            };
        });

        // Filter - show only cities with flood data
        return enrichedCities.filter(c => c.floodData !== null);

    } catch (error) {
        console.error('Gemini flood analysis error details:', error);
        // Strict mode: Return empty array if AI fails, do not show potentially wrong safe data
        return [];
    }
}

/**
 * Fallback parser when AI is unavailable
 * Uses simple keyword matching
 */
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
        // Use regex for whole word matching to avoid "teruk" -> "uk"
        const regex = new RegExp(`\\b${country}\\b`, 'i');
        if (regex.test(lower)) {
            filters.country = country === 'usa' || country === 'america'
                ? 'United States'
                : country === 'uk' ? 'United Kingdom'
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

/**
 * Test if API key is configured
 */
export function isGeminiConfigured() {
    return !!GEMINI_API_KEY;
}
