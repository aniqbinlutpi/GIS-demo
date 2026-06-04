import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Sparkles, Loader2 } from 'lucide-react';

export default function SearchPanel({ onSearch, isLoading }) {
    const [query, setQuery] = useState('');

    const exampleQueries = [
        'cities in Morocco',
        'large cities in Japan',
        'capital cities in Europe',
        'Tokyo',
        'flood prone areas in malaysia', // NEW: Flood query
        'kawasan banjir di selangor',     // NEW: Malay flood query
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
        }
    };

    const handleExampleClick = (example) => {
        setQuery(example);
        onSearch(example);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">AI-Powered City Search</h2>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Ask AI: 'cities in Morocco', 'large cities in Japan'..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-10"
                        disabled={isLoading}
                    />
                </div>
                <Button type="submit" disabled={isLoading || !query.trim()}>
                    {isLoading ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Searching...
                        </>
                    ) : (
                        'Search'
                    )}
                </Button>
            </form>

            <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Try these examples:</p>
                <div className="flex flex-wrap gap-2">
                    {exampleQueries.map((example) => (
                        <Badge
                            key={example}
                            variant="outline"
                            className="cursor-pointer hover:bg-accent transition-colors"
                            onClick={() => handleExampleClick(example)}
                        >
                            {example}
                        </Badge>
                    ))}
                </div>
            </div>
        </div>
    );
}
