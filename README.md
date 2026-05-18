# SDI Mobile App - Odoo 17 Integration

A complete React Native mobile application for Odoo 17 integration with attendance tracking, leave management, projects, timesheets, and employee directory.

## Features

### ✅ Complete Screens
- **SplashScreen**: Animated splash screen with app branding
- **LoginScreen**: Secure authentication with Odoo backend
- **HomeScreen**: Dashboard with GPS-based attendance clock-in/out, stats, and monthly calendar
- **AttendanceScreen**: Detailed attendance history with filtering
- **ProfileScreen**: User profile with camera and document upload
- **LeaveScreen**: Leave management with balance display and application form
- **ToDoScreen**: Personal task management
- **ProjectsScreen**: Project listing with progress tracking
- **TimesheetScreen**: Time logging with daily/weekly/monthly views
- **EmployeeScreen**: Employee directory with search
- **MenuScreen**: Navigation menu with utilities

### 🔐 Permissions Configured
- ✅ GPS/Location (for attendance tracking)
- ✅ Camera (for document capture)
- ✅ Photo Library (for document upload)
- ✅ File System (for document management)

### 🔌 API Integration
- Complete Odoo 17 REST API integration
- Authentication with session management
- Attendance tracking with GPS coordinates
- Leave management
- Project and task management
- Timesheet logging
- Employee directory
- Document upload

## Configuration

### API Settings
The app is configured to connect to:
- **Base URL**: `http://odoo_master.localhost:8069`
- **API Path**: `/kendrio/swagger`
- **Database**: `qwer`
- **Default Credentials**: 
  - Username: `qwer`
  - Password: `qwer`

To change these settings, edit `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://odoo_master.localhost:8069';
const DB_NAME = 'qwer';
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- For iOS: Xcode (Mac only)
- For Android: Android Studio

### Steps

1. **Navigate to the mobile directory:**
   ```bash
   cd mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on device/emulator:**
   - iOS: Press `i` or run `npm run ios`
   - Android: Press `a` or run `npm run android`
   - Web: Press `w` or run `npm run web`

## Project Structure

```
mobile/
├── src/
│   ├── screens/          # All app screens
│   │   ├── SplashScreen.js
│   │   ├── LoginScreen.js
│   │   ├── HomeScreen.js
│   │   ├── AttendanceScreen.js
│   │   ├── ProfileScreen.js
│   │   ├── LeaveScreen.js
│   │   ├── ToDoScreen.js
│   │   ├── ProjectsScreen.js
│   │   ├── TimesheetScreen.js
│   │   ├── EmployeeScreen.js
│   │   └── MenuScreen.js
│   ├── services/         # API services
│   │   └── api.js        # Odoo API integration
│   ├── context/          # React contexts
│   │   └── AuthContext.js # Authentication state
│   ├── utils/            # Utilities
│   │   └── navigation.js # Navigation setup
│   └── components/       # Reusable components
├── App.js               # Main app entry point
├── app.json            # Expo configuration
└── package.json        # Dependencies

```

## Development

### Running the App

```bash
# Start Expo development server
npm start

# Run on Android
npm run android

# Run on iOS  
npm run ios

# Run on web
npm run web
```

### Building for Production

#### Android APK
```bash
# Build APK
eas build --platform android --profile preview

# Or for Play Store
eas build --platform android --profile production
```

#### iOS App
```bash
# Build for TestFlight
eas build --platform ios --profile preview

# Or for App Store
eas build --platform ios --profile production
```

## Key Features

### 📍 GPS-Based Attendance
- Real-time location capture during clock-in/out
- Location validation against office coordinates
- Attendance history with timestamps

### 📷 Document Upload
- Take photos with camera
- Pick images from gallery
- Upload documents (PDF, images, etc.)
- Attach to employee profile

### 📊 Dashboard
- Daily greeting based on time
- Total work hours and overtime
- Monthly attendance calendar
- Quick action buttons

### 🏖️ Leave Management
- View leave balances
- Apply for different leave types
- Track leave application status
- Leave history

### ⏱️ Timesheet
- Log hours for projects/tasks
- Daily, weekly, monthly views
- Total hours calculation
- Project-based time tracking

### 👥 Employee Directory
- Search employees by name/ID
- View employee profiles
- Quick actions (message, email)

## Troubleshooting

### Common Issues

1. **Cannot connect to Odoo backend:**
   - Ensure Odoo server is running
   - Check the API_BASE_URL in `src/services/api.js`
   - Verify network connectivity

2. **Location permissions not working:**
   - Check device location services are enabled
   - Grant location permissions when prompted
   - For iOS: Check Info.plist settings
   - For Android: Check AndroidManifest.xml

3. **Camera not working:**
   - Grant camera permissions when prompted
   - Check device camera is functional
   - Verify camera permissions in app settings

4. **Build errors:**
   ```bash
   # Clear cache and reinstall
   rm -rf node_modules
   npm install
   npx expo start --clear
   ```

## API Endpoints

The app uses the following Odoo API endpoints:

### Authentication
- `POST /web/session/authenticate`
- `POST /web/session/destroy`
- `POST /web/session/get_session_info`

### Attendance
- `GET /kendrio/swagger/hr.attendance/status`
- `POST /kendrio/swagger/hr.attendance/action_attendance`
- `GET /kendrio/swagger/hr.attendance/monthly_summary`
- `GET /kendrio/swagger/hr.attendance`

### Employee
- `GET /kendrio/swagger/hr.employee/me`
- `GET /kendrio/swagger/hr.employee`
- `POST /kendrio/swagger/ir.attachment/upload`

### Leave
- `GET /kendrio/swagger/hr.leave.allocation`
- `POST /kendrio/swagger/hr.leave/create`
- `GET /kendrio/swagger/hr.leave`

### Projects & Tasks
- `GET /kendrio/swagger/project.project`
- `GET /kendrio/swagger/project.task`
- `POST /kendrio/swagger/project.task/create`
- `PUT /kendrio/swagger/project.task/{id}/write`

### Timesheet
- `GET /kendrio/swagger/account.analytic.line`
- `POST /kendrio/swagger/account.analytic.line/create`

## Technologies Used

- **React Native**: Cross-platform mobile framework
- **Expo**: Development platform and tools
- **React Navigation**: Navigation library
- **Axios**: HTTP client for API calls
- **AsyncStorage**: Local data persistence
- **Expo Location**: GPS/location services
- **Expo Camera**: Camera access
- **Expo Image Picker**: Image/document picker
- **Expo Document Picker**: File picker

## License

Proprietary - All rights reserved

## Support

For issues or questions, please contact the development team.
