# 🚀 Setup Guide - BudgetApp

Complete step-by-step guide to get BudgetApp running on your machine.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running the App](#running-the-app)
5. [Building for Production](#building-for-production)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements
- **OS**: macOS, Linux, or Windows
- **Node.js**: Version 18.0.0 or higher
- **npm/yarn**: Comes with Node.js

### For iOS Development (macOS only)
- Xcode 14.0 or later
- iOS Simulator or physical device (iPhone 12+)
- Apple Developer Account (for App Store deployment)

### For Android Development
- Android Studio 2022.1 or later
- Android SDK (API level 31+)
- Emulator or physical device (Android 12+)

### Verify Installation
```bash
# Check Node version (should be 18+)
node --version

# Check npm version
npm --version

# Install Expo CLI globally
npm install -g expo-cli
expo --version
```

## Installation

### Step 1: Clone Repository

```bash
# Using HTTPS
git clone https://github.com/yourusername/budget-app.git

# Using SSH
git clone git@github.com:yourusername/budget-app.git

# Navigate to project
cd budget-app
```

### Step 2: Install Dependencies

```bash
# Using npm
npm install

# OR using yarn
yarn install

# This will install all packages listed in package.json
```

### Step 3: Verify Installation

```bash
# Check if all dependencies installed
npm list --depth=0

# Expected output should show all main packages installed
```

## Configuration

### Step 1: Create .env File

```bash
# Copy the example environment file
cp .env.example .env
```

### Step 2: Update .env Variables

Edit `.env` and configure:

```env
# API Configuration
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_AI_API_URL=http://localhost:3001

# Feature Flags
EXPO_PUBLIC_ENABLE_AI_ASSISTANT=true
EXPO_PUBLIC_ENABLE_BIOMETRIC=true
EXPO_PUBLIC_ENABLE_CLOUD_SYNC=false

# Notifications
EXPO_PUBLIC_ENABLE_NOTIFICATIONS=true

# Environment
EXPO_PUBLIC_ENV=development
```

### Step 3: Configure App Metadata (Optional)

Edit `app.json` to customize:
- App name and slug
- Bundle identifier
- Version numbers
- Splash screen and icon

## Running the App

### Method 1: Development Server (Recommended)

```bash
# Start the Expo development server
npm start

# OR
expo start

# You'll see a QR code in the terminal
```

### Method 2: Run on iOS Simulator

**Prerequisites**: macOS with Xcode installed

```bash
# Start development server first
npm start

# Press 'i' to open iOS Simulator
# OR use this command directly:
npm run ios
```

### Method 3: Run on Android Emulator

**Prerequisites**: Android Studio installed with emulator configured

```bash
# Start development server first
npm start

# Press 'a' to open Android Emulator
# OR use this command directly:
npm run android
```

### Method 4: Run on Physical Device

1. **Install Expo Go App**
   - iOS: Download from App Store
   - Android: Download from Google Play

2. **Connect Device & Computer**
   - Both on same WiFi network
   - USB debugging enabled (Android)

3. **Scan QR Code**
   ```bash
   npm start
   # Scan the displayed QR code with Expo Go app
   ```

### Method 5: Run on Web

```bash
npm run web

# Opens http://localhost:19006 in browser
```

## First Run Checklist

After running the app, verify:

- [ ] App loads without errors
- [ ] Dashboard displays correctly
- [ ] Bottom navigation tabs visible
- [ ] Database initialized (check console)
- [ ] Notifications permission requested
- [ ] Can navigate between screens

### Test Features

1. **Add Expense**
   - Go to Expenses tab
   - Click + button
   - Add test expense
   - Verify it appears in list

2. **Set Budget**
   - Go to Budget tab
   - Click "Edit Weekly Budget"
   - Set a test amount
   - Check if progress bar updates

3. **Create Savings Goal**
   - Go to Savings tab
   - Click + button
   - Create test goal
   - Verify progress displays

4. **Add Bill**
   - Go to Bills tab
   - Click + button
   - Add test bill
   - Check if it appears in list

## Building for Production

### iOS Build

```bash
# Prebuild iOS project
npm run prebuild

# Build for iOS (using EAS)
npm run build:ios

# OR build locally
npx expo build:ios

# Deploy to App Store
eas submit --platform ios
```

### Android Build

```bash
# Prebuild Android project
npm run prebuild

# Build for Android (using EAS)
npm run build:android

# OR build locally
npx expo build:android

# Deploy to Google Play
eas submit --platform android
```

### Web Build

```bash
# Create production build
npm run web

# Build static files
expo export

# Deploy dist folder to hosting (Vercel, Netlify, etc.)
```

## Development Workflow

### Hot Reload

The app automatically reloads when you save changes. For full refresh:
- Press `r` in terminal and press `R` again
- OR shake device and select "Reload"

### Debugging

```bash
# Enable debug mode
expo start --dev-client

# View logs in browser
# Open http://localhost:19000/debugger-ui

# Use React DevTools
expo start --dev-client

# Chrome DevTools
# Press 'j' for debugger
```

### Code Quality

```bash
# Run linter
npm run lint

# Fix linting issues
npx eslint . --fix

# Type check
npm run type-check

# Run tests
npm test
```

## Troubleshooting

### Port Already in Use

```bash
# Kill process using port 8081 (Mac/Linux)
lsof -i :8081
kill -9 <PID>

# Windows
netstat -ano | findstr :8081
taskkill /PID <PID> /F

# OR use different port
expo start --port 8090
```

### Dependencies Issue

```bash
# Clear cache and reinstall
rm -rf node_modules
npm cache clean --force
npm install
```

### Database Issues

```bash
# Reset database
# Delete app data or use the Settings > Reset option
# On Android emulator: go to Settings > Apps > BudgetApp > Storage > Clear Data
```

### iOS Build Issues

```bash
# Pod installation issues
cd ios
rm -rf Pods
rm -rf Podfile.lock
pod deintegrate
pod install
cd ..
```

### Android Build Issues

```bash
# Gradle cache issues
cd android
./gradlew clean
cd ..
npm run android
```

### Simulator Not Opening

```bash
# Open iOS Simulator manually
open /Applications/Xcode.app/Contents/Developer/Applications/Simulator.app

# Try again
npm run ios
```

### Notification Permission Error

```bash
# Reinstall the app and allow notification permission when prompted
# iOS: Settings > BudgetApp > Notifications > Allow
# Android: App Permissions > Notification > Allow
```

## Production Checklist

Before deploying to app stores:

- [ ] Update version in `app.json` and `package.json`
- [ ] Test all features on real device
- [ ] Verify notification permissions
- [ ] Check database migrations
- [ ] Test offline functionality
- [ ] Verify all API endpoints
- [ ] Create app icon (1024x1024 PNG)
- [ ] Create splash screen
- [ ] Write privacy policy
- [ ] Configure EAS project ID
- [ ] Set up environment variables
- [ ] Run `npm run type-check`
- [ ] Run `npm run lint`
- [ ] Commit all changes to git

## Useful Links

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [Redux Documentation](https://redux.js.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

## Getting Help

- **GitHub Issues**: Create an issue for bugs
- **Discord**: Join Expo Discord community
- **Stack Overflow**: Tag with `react-native` and `expo`

## Next Steps

After successful setup:

1. Explore the codebase
2. Understand the project architecture
3. Customize for your needs
4. Add additional features
5. Deploy to app stores

---

**Happy coding! 🎉**
