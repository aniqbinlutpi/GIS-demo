# GLM-4 AI Setup Guide

This project uses **Zhipu GLM-4 AI** for dynamic flood analysis and natural language parsing.

## 1. Get Your API Key
1. Go to [Zhipu AI Open Platform](https://open.bigmodel.cn/usercenter/apikeys).
2. Login/Register.
3. Create a new API Key.

## 2. Configure the Project
1. Create a file named `.env.local` in the project root.
2. Add your key:

```bash
VITE_GLM_API_KEY=your_api_key_here
```

## 3. Verify Setup
1. Restart the dev server:
   ```bash
   npm run dev
   ```
2. Open the app.
3. The warning "Using fallback mode (no GLM API key)" should disappear.

## 4. Test Queries
Try these queries to test the AI integration:

- **English:** "Identify flood prone cities in Malaysia"
- **Malay:** "Daerah yang kerap banjir di Kelantan"
- **Complex:** "Cities with high flood risk and severe monsoon impact"

## Troubleshooting
- If you see `401 Unauthorized` errors in the console, check your API key.
- If the AI results are slow, check your internet connection (API calls are made to Zhipu servers).
- If the app says "Using fallback mode", ensure `.env.local` is saved and the server was restarted.
