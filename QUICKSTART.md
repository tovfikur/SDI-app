# 🚀 Quick Start Guide - SDI Mobile App

## Get Started in 3 Steps

### 1️⃣ Install Dependencies
```bash
cd mobile
npm install
```

### 2️⃣ Start the App
```bash
npm start
```

### 3️⃣ Run on Your Device

**Option A: Use Expo Go App (Recommended for testing)**
1. Install "Expo Go" from App Store (iOS) or Play Store (Android)
2. Scan the QR code shown in the terminal
3. App will load on your device

**Option B: Run on Emulator**
- **Android**: Press `a` in terminal (requires Android Studio)
- **iOS**: Press `i` in terminal (requires Xcode, Mac only)

## 🔐 Login Credentials

```
Database: qwer
Username: qwer
Password: qwer
```

## ✅ What's Included

### All Screens Implemented:
- ✅ Splash Screen
- ✅ Login Screen (with Odoo authentication)
- ✅ Home Dashboard (with GPS clock-in/out)
- ✅ Attendance History
- ✅ Profile (with camera & document upload)
- ✅ Leave Management
- ✅ To-Do / Tasks
- ✅ Projects
- ✅ Timesheet
- ✅ Employee Directory
- ✅ Menu / Settings

### Permissions Configured:
- 📍 GPS/Location (for attendance tracking)
- 📷 Camera (for taking photos)
- 🖼️ Photo Library (for uploading images)
- 📁 File System (for document management)

### API Integration:
- Complete Odoo 17 REST API integration
- Session management with AsyncStorage
- All CRUD operations for attendance, leave, projects, timesheets

## 📱 Testing Key Features

### 1. Attendance Clock-In
1. Login to the app
2. On Home screen, tap "Clock In"
3. Grant location permission when prompted
4. App will capture GPS coordinates and clock you in

### 2. Upload Document
1. Go to Profile tab
2. Tap "Take Photo" or "Pick from Gallery"
3. Grant camera/photo permission when prompted
4. Take/select a photo to upload

### 3. Apply for Leave
1. Navigate to Leave screen (from Home quick actions)
2. Tap "Apply for Leave"
3. Fill in the form and submit

### 4. Log Timesheet
1. Go to Timesheet screen
2. Tap "+" button
3. Enter project, hours, and description
4. Submit

## 🔧 Configuration

### Change API URL
Edit `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://odoo_master.localhost:8069';
const DB_NAME = 'qwer';
```

### Change App Name/Icon
Edit `app.json`:

```json
{
  "expo": {
    "name": "SDI Mobile App",
    "slug": "sdi-mobile",
    "icon": "./assets/icon.png"
  }
}
```

## 📂 Project Structure

```
mobile/
├── src/
│   ├── screens/       # 11 complete screens
│   ├── services/      # API integration
│   ├── context/       # Authentication state
│   └── utils/         # Navigation setup
├── App.js            # Main entry point
├── app.json          # Expo config (permissions)
└── package.json      # Dependencies
```

## 🐛 Troubleshooting

### App won't start?
```bash
# Clear cache
npx expo start --clear

# Reinstall dependencies
rm -rf node_modules
npm install
```

### Can't connect to Odoo?
1. Verify Odoo server is running: `http://odoo_master.localhost:8069`
2. Check API endpoint in `src/services/api.js`
3. Test API manually with browser or Postman

### Permissions not working?
1. Delete the app from device
2. Reinstall and grant permissions when prompted
3. Check device settings → App permissions

## 📱 Build for Production

### Android APK
```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

### iOS App
```bash
eas build --platform ios --profile preview
```

## 🎯 Next Steps

1. ✅ Test all screens and features
2. ✅ Customize colors/theme in screen files
3. ✅ Add your company logo to `assets/`
4. ✅ Test with real Odoo backend
5. ✅ Build and distribute to team

## 📞 Need Help?

- Check `README.md` for detailed documentation
- Review Odoo API docs: `http://odoo_master.localhost:8069/kendrio/swagger`
- Test individual API endpoints with Postman

---

**🎉 Your app is ready! Happy coding!**
