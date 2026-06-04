/**
 * Flood Risk Data for Malaysian Cities
 * Source: Based on historical flood events (2021-2024)
 */

export const floodRiskData = {
    // Kuala Lumpur & Selangor
    'Kuala Lumpur': {
        risk: 'high',
        lastFlood: '2021-12',
        floodType: 'flash',
        description: 'Flash floods common during monsoon season'
    },
    'Shah Alam': {
        risk: 'high',
        lastFlood: '2021-12',
        floodType: 'flash',
        description: 'Frequent flash floods in low-lying areas'
    },
    'Petaling Jaya': {
        risk: 'medium',
        lastFlood: '2022-03',
        floodType: 'flash',
        description: 'Occasional flash floods during heavy rain'
    },
    'Klang': {
        risk: 'high',
        lastFlood: '2021-12',
        floodType: 'river',
        description: 'River overflow during heavy monsoon'
    },
    'Ampang': {
        risk: 'high',
        lastFlood: '2023-05',
        floodType: 'flash',
        description: 'Flash floods in urban areas'
    },
    'Kajang': {
        risk: 'medium',
        lastFlood: '2022-11',
        floodType: 'river',
        description: 'Periodic river flooding'
    },

    // Penang
    'George Town': {
        risk: 'medium',
        lastFlood: '2023-09',
        floodType: 'coastal',
        description: 'Coastal flooding and flash floods'
    },
    'Butterworth': {
        risk: 'medium',
        lastFlood: '2022-08',
        floodType: 'coastal',
        description: 'Coastal and tidal flooding'
    },

    // Johor
    'Johor Bahru': {
        risk: 'high',
        lastFlood: '2023-01',
        floodType: 'monsoon',
        description: 'Monsoon floods, especially December-February'
    },
    'Muar': {
        risk: 'high',
        lastFlood: '2022-12',
        floodType: 'river',
        description: 'Severe river flooding during monsoon'
    },
    'Batu Pahat': {
        risk: 'medium',
        lastFlood: '2023-03',
        floodType: 'river',
        description: 'River flooding in rainy season'
    },
    'Kluang': {
        risk: 'medium',
        lastFlood: '2022-01',
        floodType: 'flash',
        description: 'Flash floods in low areas'
    },

    // Pahang
    'Kuantan': {
        risk: 'high',
        lastFlood: '2023-12',
        floodType: 'monsoon',
        description: 'Annual monsoon floods November-January'
    },
    'Temerloh': {
        risk: 'high',
        lastFlood: '2022-12',
        floodType: 'river',
        description: 'Major river flooding during monsoon'
    },
    'Raub': {
        risk: 'medium',
        lastFlood: '2023-01',
        floodType: 'river',
        description: 'River overflow in wet season'
    },

    // Kelantan
    'Kota Bharu': {
        risk: 'high',
        lastFlood: '2022-12',
        floodType: 'monsoon',
        description: 'Severe monsoon floods annually'
    },
    'Pasir Mas': {
        risk: 'high',
        lastFlood: '2021-12',
        floodType: 'monsoon',
        description: 'Critical flood zone during monsoon'
    },
    'Tanah Merah': {
        risk: 'high',
        lastFlood: '2023-11',
        floodType: 'river',
        description: 'River flooding very common'
    },

    // Terengganu
    'Kuala Terengganu': {
        risk: 'high',
        lastFlood: '2022-11',
        floodType: 'monsoon',
        description: 'Regular monsoon flooding'
    },
    'Kemaman': {
        risk: 'medium',
        lastFlood: '2023-01',
        floodType: 'coastal',
        description: 'Coastal and river flooding'
    },

    // Perak
    'Ipoh': {
        risk: 'low',
        lastFlood: '2020-08',
        floodType: 'flash',
        description: 'Rare flash floods'
    },
    'Taiping': {
        risk: 'medium',
        lastFlood: '2022-10',
        floodType: 'flash',
        description: 'Heavy rainfall area, occasional floods'
    },
    'Teluk Intan': {
        risk: 'medium',
        lastFlood: '2021-09',
        floodType: 'river',
        description: 'River floods in rainy season'
    },

    // Negeri Sembilan
    'Seremban': {
        risk: 'low',
        lastFlood: '2021-11',
        floodType: 'flash',
        description: 'Infrequent flash floods'
    },
    'Port Dickson': {
        risk: 'medium',
        lastFlood: '2023-04',
        floodType: 'coastal',
        description: 'Coastal flooding during high tides'
    },

    // Melaka
    'Malacca': {
        risk: 'medium',
        lastFlood: '2022-06',
        floodType: 'flash',
        description: 'Flash floods in city center'
    },

    // Kedah
    'Alor Setar': {
        risk: 'medium',
        lastFlood: '2023-08',
        floodType: 'flash',
        description: 'Occasional flash floods'
    },
    'Sungai Petani': {
        risk: 'medium',
        lastFlood: '2022-09',
        floodType: 'river',
        description: 'River flooding in wet months'
    },

    // Perlis
    'Kangar': {
        risk: 'low',
        lastFlood: '2021-05',
        floodType: 'flash',
        description: 'Minimal flood risk'
    },

    // Sabah
    'Kota Kinabalu': {
        risk: 'low',
        lastFlood: '2022-07',
        floodType: 'flash',
        description: 'Rare urban flooding'
    },
    'Sandakan': {
        risk: 'medium',
        lastFlood: '2023-02',
        floodType: 'coastal',
        description: 'Coastal flooding possible'
    },

    // Sarawak
    'Kuching': {
        risk: 'medium',
        lastFlood: '2023-06',
        floodType: 'river',
        description: 'River floods during heavy rain'
    },
    'Miri': {
        risk: 'low',
        lastFlood: '2021-03',
        floodType: 'flash',
        description: 'Low flood occurrence'
    },
    'Sibu': {
        risk: 'high',
        lastFlood: '2023-01',
        floodType: 'river',
        description: 'Frequent river flooding'
    }
};

/**
 * Get flood risk for a city
 */
export function getFloodRisk(cityName) {
    return floodRiskData[cityName] || null;
}

/**
 * Get all cities with specific risk level
 */
export function getCitiesByRisk(riskLevel) {
    return Object.entries(floodRiskData)
        .filter(([city, data]) => data.risk === riskLevel)
        .map(([city]) => city);
}

/**
 * Get cities by flood type
 */
export function getCitiesByFloodType(floodType) {
    return Object.entries(floodRiskData)
        .filter(([city, data]) => data.floodType === floodType)
        .map(([city]) => city);
}

/**
 * Check if city has flood data
 */
export function hasFloodData(cityName) {
    return cityName in floodRiskData;
}
