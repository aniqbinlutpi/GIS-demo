import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, Building2 } from 'lucide-react';

export default function ResultsList({ cities, selectedCity, onCitySelect }) {
    if (!cities || cities.length === 0) {
        return (
            <div className="text-center py-12 text-muted-foreground">
                <MapPin className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No cities found</p>
                <p className="text-xs mt-1">Try a different search query</p>
            </div>
        );
    }

    // Group cities by country
    const citiesByCountry = cities.reduce((acc, city) => {
        if (!acc[city.country]) {
            acc[city.country] = [];
        }
        acc[city.country].push(city);
        return acc;
    }, {});

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-muted-foreground">
                    Results: {cities.length} {cities.length === 1 ? 'city' : 'cities'}
                </h3>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {Object.entries(citiesByCountry).map(([country, countryCities]) => (
                    <div key={country} className="space-y-2">
                        <div className="flex items-center gap-2 sticky top-0 bg-background/95 backdrop-blur-sm py-1">
                            <h4 className="text-sm font-semibold">{country}</h4>
                            <Badge variant="secondary" className="text-xs">
                                {countryCities.length}
                            </Badge>
                        </div>

                        <div className="space-y-2">
                            {countryCities
                                .sort((a, b) => (b.population || 0) - (a.population || 0))
                                .slice(0, 20) // Limit to top 20 per country
                                .map((city) => (
                                    <Card
                                        key={city.id}
                                        className={`cursor-pointer transition-all hover:shadow-md ${selectedCity?.id === city.id ? 'ring-2 ring-primary' : ''
                                            }`}
                                        onClick={() => onCitySelect?.(city)}
                                    >
                                        <CardContent className="p-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-medium text-sm truncate">{city.city}</h4>
                                                        {city.capital && (
                                                            <Building2 className="h-3 w-3 text-primary flex-shrink-0" />
                                                        )}
                                                    </div>
                                                    {city.adminName && (
                                                        <p className="text-xs text-muted-foreground truncate">
                                                            {city.adminName}
                                                        </p>
                                                    )}
                                                </div>
                                                {city.population > 0 && (
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                                                        <Users className="h-3 w-3" />
                                                        {(city.population / 1000000).toFixed(1)}M
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}

                            {countryCities.length > 20 && (
                                <p className="text-xs text-muted-foreground text-center py-2">
                                    + {countryCities.length - 20} more cities
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
