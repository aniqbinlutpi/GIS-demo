import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import SearchPanel from '@/components/SearchPanel';
import ResultsList from '@/components/ResultsList';
import MapView from '@/components/MapView';
import { loadCitiesData, filterCities } from '@/utils/cityData';
import { parseNaturalLanguageQuery, getFloodInfoForCities, isGLMConfigured } from '@/utils/glm4Client';
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from 'lucide-react';

export default function GISDashboard() {
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [lastQuery, setLastQuery] = useState('');

    // Load cities data on mount
    useEffect(() => {
        loadCitiesData().then(() => {
            setIsDataLoaded(true);
        });
    }, []);

    const handleSearch = async (query) => {
        setIsLoading(true);
        setLastQuery(query);

        try {
            // Parse query using GLM-4 AI or fallback
            const filters = await parseNaturalLanguageQuery(query);

            // Filter cities based on parsed criteria
            let results = filterCities(filters);

            // If it's a flood query, get AI-powered flood information
            if (filters.floodQuery && isGLMConfigured()) {
                console.log('🌊 Getting AI-powered flood analysis...');
                results = await getFloodInfoForCities(results, filters);
            }

            setCities(results);
            setSelectedCity(null);

            console.log(`Found ${results.length} cities for query: "${query}"`, filters);
        } catch (error) {
            console.error('Search error:', error);
            setCities([]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen w-screen bg-background p-4">
            <div className="h-full max-w-[1800px] mx-auto flex flex-col gap-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                            AI-Powered GIS Explorer
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Natural language city search powered by Zhipu GLM-4 AI
                        </p>
                    </div>
                    {!isGLMConfigured() && (
                        <Badge variant="outline" className="gap-2">
                            <AlertCircle className="h-3 w-3" />
                            Using fallback mode (no GLM API key)
                        </Badge>
                    )}
                </div>

                {/* Main Content */}
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
                    {/* Left Panel: Search & Results */}
                    <Card className="lg:col-span-1 p-6 overflow-hidden flex flex-col">
                        <SearchPanel onSearch={handleSearch} isLoading={isLoading} />

                        <div className="mt-6 flex-1 overflow-hidden">
                            {lastQuery && (
                                <div className="mb-4 pb-4 border-b">
                                    <p className="text-xs text-muted-foreground">Search query:</p>
                                    <p className="text-sm font-medium">"{lastQuery}"</p>
                                </div>
                            )}
                            <ResultsList
                                cities={cities}
                                selectedCity={selectedCity}
                                onCitySelect={setSelectedCity}
                            />
                        </div>
                    </Card>

                    {/* Right Panel: Map */}
                    <div className="lg:col-span-2 min-h-[400px] lg:min-h-0">
                        <MapView
                            cities={cities}
                            selectedCity={selectedCity}
                            onCityClick={setSelectedCity}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
