# 🌐 Port Forwarding & Remote Access Guide

## 🔴 Issue: Mixed Content Error

When accessing your app via HTTPS (e.g., `https://7kb629sr-3000.inc1.devtunnels.ms/`), the browser blocks HTTP requests to the backend API, causing:

```
Mixed Content: The page at 'https://...' was loaded over HTTPS, 
but requested an insecure XMLHttpRequest endpoint 'http://...'. 
This request has been blocked.
```

---

## ✅ Solution Options

### **Option 1: Forward Both Ports (Recommended)**

You need to forward **both** frontend (3000) and backend (5000) ports.

#### **Using VS Code Port Forwarding:**

1. **Open Ports Panel:**
   - Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows)
   - Type "Forward a Port"
   - Or click "PORTS" tab in bottom panel

2. **Forward Frontend Port:**
   - Add port: `3000`
   - Visibility: Public
   - Note the URL (e.g., `https://abc-3000.devtunnels.ms`)

3. **Forward Backend Port:**
   - Add port: `5000`
   - Visibility: Public
   - Note the URL (e.g., `https://abc-5000.devtunnels.ms`)

4. **Update Frontend Config:**
   - The app will auto-detect and use HTTPS
   - Check console logs for API URL

---

### **Option 2: Use Proxy (Alternative)**

If you can only forward one port, use a proxy setup.

#### **Update `vite.config.js`:**

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
```

Then update `frontend/src/config.js`:

```javascript
const getApiBaseUrl = () => {
  // Use relative path for proxied requests
  return '/api';
};
```

---

### **Option 3: Use ngrok (Easiest for Testing)**

#### **Install ngrok:**
```bash
brew install ngrok
# or download from https://ngrok.com
```

#### **Start Both Servers:**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev

# Terminal 3 - ngrok for backend
ngrok http 5000

# Terminal 4 - ngrok for frontend
ngrok http 3000
```

#### **Use ngrok URLs:**
- Frontend: `https://abc123.ngrok.io`
- Backend: `https://def456.ngrok.io`

The app will auto-detect the HTTPS protocol!

---

## 🔧 Current Fix Applied

I've updated `frontend/src/config.js` to:

✅ **Auto-detect protocol** (HTTP or HTTPS)
✅ **Use same protocol for API calls**
✅ **Support localhost, IP, and forwarded URLs**

### **How It Works:**

```javascript
// If frontend is at: https://example.com:3000
// API will be:      https://example.com:5000/api

// If frontend is at: http://localhost:3000
// API will be:      http://localhost:5000/api
```

---

## 📱 Testing on Mobile/Remote Devices

### **Method 1: VS Code Port Forwarding**

1. Forward both ports (3000 and 5000)
2. Make both ports **Public**
3. Share the frontend URL with others
4. App will automatically use correct backend URL

### **Method 2: Network IP (Same WiFi)**

```bash
# Get your network IP
node get-network-ip.js

# Access on mobile:
# Frontend: http://192.168.x.x:3000
# Backend:  http://192.168.x.x:5000
```

### **Method 3: ngrok (Internet Access)**

```bash
# Start ngrok for both ports
ngrok http 3000  # Frontend
ngrok http 5000  # Backend (in another terminal)

# Share the frontend ngrok URL
# App auto-detects HTTPS and uses correct backend
```

---

## 🐛 Debugging

### **Check Console Logs:**

Open browser console and look for:
```
🌐 API Base URL: https://...
📍 Protocol: https:
🌍 Hostname: 7kb629sr-3000.inc1.devtunnels.ms
```

### **Verify API URL:**

The API URL should match the frontend protocol:
- ✅ Frontend HTTPS → Backend HTTPS
- ✅ Frontend HTTP → Backend HTTP
- ❌ Frontend HTTPS → Backend HTTP (BLOCKED!)

---

## 🚀 Quick Start Commands

### **For Local Development:**
```bash
# Backend
cd backend && npm run dev

# Frontend (new terminal)
cd frontend && npm run dev

# Access: http://localhost:3000
```

### **For Network Access (Same WiFi):**
```bash
# Backend
cd backend && npm run dev

# Frontend with network access
cd frontend && npm run dev
# Access: http://YOUR_IP:3000
```

### **For Internet Access (ngrok):**
```bash
# Start servers first
cd backend && npm run dev &
cd frontend && npm run dev &

# Then start ngrok
ngrok http 3000  # Share this URL!
```

---

## 📊 Port Forwarding Comparison

| Method | Pros | Cons | Best For |
|--------|------|------|----------|
| **VS Code Ports** | Built-in, Easy | Requires VS Code | Quick testing |
| **ngrok** | Internet access, HTTPS | Free tier limits | Demos, sharing |
| **Network IP** | Fast, No setup | Same WiFi only | Local testing |
| **Proxy** | Single port | Complex setup | Production |

---

## ✅ Recommended Setup

**For Development:**
- Use localhost (http://localhost:3000)

**For Mobile Testing (Same WiFi):**
- Use network IP (http://192.168.x.x:3000)

**For Remote Testing/Demo:**
- Use ngrok with HTTPS
- Or VS Code port forwarding with both ports

---

## 🔐 Security Notes

- ⚠️ Don't expose backend port publicly in production
- ✅ Use environment variables for API URLs
- ✅ Enable CORS only for trusted origins
- ✅ Use HTTPS in production
- ✅ Implement rate limiting

---

## 📝 Current Status

✅ **Frontend config updated** - Auto-detects protocol
✅ **CORS configured** - Allows all origins in development
✅ **Network access enabled** - Frontend runs with `--host`
✅ **Mobile compatible** - Works on all devices

**Next Steps:**
1. Forward port 5000 in VS Code (same as 3000)
2. Make port 5000 public
3. Refresh your app
4. Check console for correct API URL

---

## 🆘 Still Having Issues?

### **Check:**
1. ✅ Both ports forwarded (3000 AND 5000)
2. ✅ Both ports set to Public
3. ✅ Backend server is running
4. ✅ Console shows correct API URL
5. ✅ No firewall blocking ports

### **Console Commands:**
```javascript
// In browser console, check:
console.log('API URL:', API_BASE_URL);
console.log('Protocol:', window.location.protocol);
console.log('Hostname:', window.location.hostname);
```

---

## 🎉 Success Indicators

When everything works, you'll see:
- ✅ No mixed content errors
- ✅ Events load on homepage
- ✅ Registration form shows events
- ✅ API calls succeed
- ✅ Console shows: `🌐 API Base URL: https://...`

**Your app is now accessible from anywhere!** 🚀
