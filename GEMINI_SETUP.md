# 🚀 Setting Up Google Gemini AI

## Why Gemini?

Google Gemini provides **AI-powered flood analysis** - no more hardcoded data! The AI dynamically:
- Identifies which cities are flood-prone
- Determines risk levels (high/medium/low)
- Classifies flood types (monsoon/flash/coastal/river)
- Provides descriptions and last flood dates

## Quick Setup (5 minutes)

### 1. Get Free Gemini API Key

1. Go to https://makersuite.google.com/app/apikey
2. Click "Get API key" or "Create API key"  
3. Sign in with your Google account
4. Click "Create API key in new project"
5. Copy the API key (starts with `AIza...`)

### 2. Add to Your Project

Create `.env.local` in your project root:

```bash
VITE_GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### 3. Restart Dev Server

```bash
# Stop current server (Ctrl+C)
npm run dev
```

## ✅ Verify It Works

1. Open http://localhost:5173
2. Type: **"daerah banjir di malaysia"**
3. Check console - you should see:
   ```
   🤖 Gemini AI analyzing query...
   ✅ Gemini parsed: {country: "Malaysia", floodQuery: true}
   🌊 Gemini AI analyzing flood risks for cities...
   ✅ Gemini identified 25 flood-prone cities
   ```

4. Map shows **color-coded markers**:
   - 🔴 Red = AI determined HIGH risk
   - 🟡 Yellow = MEDIUM risk
   - 🟢 Green = LOW risk

## How It Works

**Without Gemini** (Fallback Mode):
- Uses keyword matching
- Shows all Malaysian cities
- No flood analysis

**With Gemini** (AI Mode):
1. **Query Analysis**: AI understands your intent
2. **City Filtering**: Finds relevant cities
3. **Flood Analysis**: AI determines which cities are flood-prone based on its knowledge
4. **Dynamic Data**: Fresh analysis every time, not outdated hardcoded data

## Example Queries

Try these with Gemini enabled:

**English:**
- "flood prone areas in malaysia"
- "cities with high monsoon flood risk"
- "coastal flooding in southeast asia"

**Malay:**
- "daerah yang  kerap banjir di malaysia"
- "kawasan bahaya banjir tinggi di kelantan"
- "tempat sering banjir kilat"

## Free Tier Limits

Google Gemini Free Tier:
- ✅ 60 requests per minute
- ✅ 1500 requests per day
- ✅ Unlimited projects

More than enough for personal use!

## Troubleshooting

### "Using fallback mode" badge shows

**Cause**: API key not loaded  
**Fix**: 
1. Check `.env.local` exists
2. Restart dev server
3. Hard refresh browser (Cmd+Shift+R)

### AI returns empty results

**Cause**: API quota exceeded  
**Fix**: Wait 1 minute or create new API key

### Flood info not showing

**Cause**: Query not recognized as flood-related  
**Fix**: Use explicit keywords like "flood", "banjir", "risk"

## Privacy & Cost

- ✅ **100% Free** for normal usage
- ✅ **No credit card** required
- ✅ **Queries stay private** (Google's standard API terms)
- ✅ **No data stored** by our app

## What's Next?

With Gemini working, you can:
1. Ask about floods in ANY country (not just Malaysia!)
2. Get real-time AI analysis
3. Expand to other disaster types (earthquake, tsunami, etc.)
4. Let AI explain WHY a city is flood-prone

Enjoy your AI-powered GIS app! 🌍🤖
