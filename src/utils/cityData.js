import Papa from 'papaparse';
import { getFloodRisk } from './floodData.js';

let citiesData = [];
let isLoaded = false;

/**
 * Load and parse the worldcities CSV file
 */
export async function loadCitiesData() {
    if (isLoaded) return citiesData;

    try {
        const response = await fetch('/simplemaps_worldcities_basicv1.901/worldcities.csv');
        const csvText = await response.text();

        const result = Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: true,
        });

        citiesData = result.data.map(city => ({
            city: city.city,
            cityAscii: city.city_ascii,
            lat: parseFloat(city.lat),
            lng: parseFloat(city.lng),
            country: city.country,
            iso2: city.iso2,
            iso3: city.iso3,
            adminName: city.admin_name,
            capital: city.capital,
            population: city.population || 0,
            id: city.id,
        }));

        isLoaded = true;
        console.log(`Loaded ${citiesData.length} cities`);
        return citiesData;
    } catch (error) {
        console.error('Error loading cities data:', error);
        return [];
    }
}

/**
 * Search cities by country name
 */
export function searchByCountry(countryName) {
    if (!countryName) return [];

    const searchTerm = countryName.toLowerCase();
    return citiesData.filter(city =>
        city.country?.toLowerCase().includes(searchTerm)
    );
}

/**
 * Search cities by city name
 */
export function searchByCity(cityName) {
    if (!cityName) return [];

    const searchTerm = cityName.toLowerCase();
    return citiesData.filter(city =>
        city.cityAscii?.toLowerCase().includes(searchTerm) ||
        city.city?.toLowerCase().includes(searchTerm)
    );
}

/**
 * Filter cities by multiple criteria
 */
export function filterCities({ country, city, minPopulation, maxPopulation, capital, floodQuery, floodRisk, floodType, state }) {
    let results = citiesData;

    // First apply normal filters
    if (country) {
        const countryTerm = country.toLowerCase();
        results = results.filter(c => c.country?.toLowerCase().includes(countryTerm));
    }

    if (city) {
        const cityTerm = city.toLowerCase();
        results = results.filter(c =>
            c.cityAscii?.toLowerCase().includes(cityTerm) ||
            c.city?.toLowerCase().includes(cityTerm)
        );
    }

    if (minPopulation) {
        results = results.filter(c => c.population >= minPopulation);
    }

    if (maxPopulation) {
        results = results.filter(c => c.population <= maxPopulation);
    }

    if (capital) {
        results = results.filter(c => c.capital === 'primary' || c.capital === 'admin');
    }

    // Merge flood data with all results
    results = results.map(city => ({
        ...city,
        floodData: getFloodRisk(city.city)
    }));

    // Handle flood-related filters
    if (floodQuery || floodRisk || floodType) {
        // Filter by flood risk if specified
        if (floodRisk) {
            results = results.filter(c => c.floodData?.risk === floodRisk);
        }

        // Filter by flood type if specified
        if (floodType) {
            results = results.filter(c => c.floodData?.floodType === floodType);
        }

        // If general flood query, show only cities with flood data
        if (floodQuery && !floodRisk && !floodType) {
            results = results.filter(c => c.floodData !== null);
        }
    }

    return results;
}

/**
 * Get all unique countries
 */
export function getCountries() {
    const countries = [...new Set(citiesData.map(city => city.country))];
    return countries.sort();
}

/**
 * Get cities count by country
 */
export function getCountryCitiesCount(countryName) {
    return citiesData.filter(city =>
        city.country.toLowerCase() === countryName.toLowerCase()
    ).length;
}
