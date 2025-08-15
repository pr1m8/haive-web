# Development vs Production Configuration

## 🏠 **DEVELOPMENT MODE**
**When:** `NODE_ENV=development` (default with `npm run dev`)

### Chat API Behavior:
- ✅ **Haive Backend**: Automatically uses `http://192.168.2.13:8000`
- ✅ **Rate Limiting**: Disabled (unlimited requests)
- ✅ **Validation**: Input validation still active for safety
- ✅ **Mock Responses**: Provides helpful mock when backend unavailable
- ✅ **Verbose Logging**: Extra console logs for debugging

### Environment Variables Needed:
```bash
# .env.local (for development)
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: Override default dev backend
# HAIVE_API_URL=http://different-local-ip:8000
```

---

## 🚀 **PRODUCTION MODE**
**When:** `NODE_ENV=production` (Vercel deployment)

### Chat API Behavior:
- 🔒 **Haive Backend**: Must set `HAIVE_API_URL` env var
- 🔒 **Rate Limiting**: Active (10 requests/minute per user)
- 🔒 **Input Validation**: Strict validation + sanitization
- 🔒 **Error Handling**: Secure error messages (no sensitive info)
- 🔒 **No Mock**: Fails safely if backend unavailable

### Environment Variables Required:
```bash
# Vercel Dashboard Environment Variables
NEXT_PUBLIC_SUPABASE_URL=your-production-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key
NEXT_PUBLIC_SITE_URL=https://app.open-operator.io
NEXT_PUBLIC_LANDING_URL=https://open-operator.io
NEXT_PUBLIC_APP_URL=https://app.open-operator.io

# CRITICAL: Set your production Haive backend
HAIVE_API_URL=https://your-production-haive-backend.com:8000
```

---

## 🔧 **HOW IT WORKS**

### Automatic Fallbacks:
```javascript
// In chat API route
const HAIVE_API_URL = process.env.HAIVE_API_URL || 
  (process.env.NODE_ENV === 'development' ? "http://192.168.2.13:8000" : null);
```

### Rate Limiting:
```javascript
// Only enforced in production
if (process.env.NODE_ENV === 'production' && !checkRateLimit(userId)) {
  return rateLimitError();
}
```

### Validation Levels:
- **Development**: Validates but allows more flexibility
- **Production**: Strict validation + rate limiting + security headers

---

## 🧪 **TESTING MODES**

### Test Development Mode:
```bash
npm run dev
# Automatically uses local Haive backend
# No rate limiting
# Verbose logging
```

### Test Production Mode Locally:
```bash
NODE_ENV=production npm run build && npm start
# Must set HAIVE_API_URL environment variable
# Rate limiting active
# Production security enabled
```

### Vercel Deployment:
```bash
vercel --prod
# Uses production environment variables
# Full security features enabled
```

---

## 🔄 **SWITCHING ENVIRONMENTS**

### Development → Production:
1. Set `HAIVE_API_URL` in Vercel dashboard
2. Deploy to Vercel
3. Rate limiting automatically enabled
4. Security headers active

### Production → Development:
1. `npm run dev` (automatic)
2. Uses local backend automatically
3. Rate limiting disabled
4. Extra debugging available

---

## ⚠️ **IMPORTANT NOTES**

- **Dev backend is hardcoded** but only used in development
- **Production requires explicit backend URL** for security
- **Rate limiting protects production** from abuse
- **Input validation active in both modes** for safety
- **Mock responses only in development** when backend fails

This ensures your chat works locally while being secure in production!