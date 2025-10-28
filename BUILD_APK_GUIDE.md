# 📦 APK Build Guide - Time Tracker App

## Prerequisites

1. **Expo Account**: Create a free account at https://expo.dev
2. **Node.js**: Should already be installed
3. **Internet Connection**: Required for cloud build

## Step-by-Step Build Instructions

### Step 1: Install EAS CLI

Open your terminal and run:

```bash
npm install -g eas-cli
```

Or if you prefer yarn:

```bash
yarn global add eas-cli
```

### Step 2: Navigate to Frontend Directory

```bash
cd /app/frontend
```

### Step 3: Login to Expo

```bash
eas login
```

Enter your Expo account credentials when prompted.

### Step 4: Configure EAS Build

```bash
eas build:configure
```

This will create an `eas.json` file in your project. Accept the default settings when prompted.

### Step 5: Build the APK

For a **preview build** (recommended for testing):

```bash
eas build --platform android --profile preview
```

For a **development build** (includes dev tools):

```bash
eas build --platform development --platform android
```

For a **production build** (for Play Store):

```bash
eas build --platform android --profile production
```

### Step 6: Wait for Build

- Build process takes 5-15 minutes
- You'll see a link to monitor build progress
- Build happens on Expo's cloud servers

### Step 7: Download APK

Once complete:
- Visit https://expo.dev/accounts/[your-username]/projects/frontend/builds
- Click on your latest build
- Download the APK file
- Install on your Android device

## Build Profiles Explained

### Preview Profile (Recommended for Testing)
- Generates `.apk` file
- Easy to distribute and test
- Can be installed directly on devices
- No Google Play Store setup needed

### Development Profile
- Includes developer menu
- Useful for debugging on device
- Larger file size

### Production Profile
- Generates `.aab` (Android App Bundle)
- Required for Google Play Store
- Requires app signing setup
- Smallest file size

## Manual EAS Configuration (eas.json)

If you want to customize, create/edit `eas.json` in `/app/frontend/`:

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "aab"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

## App Configuration Updates

Your `app.json` is already configured with:
- App name: "Time Tracker"
- Package identifier
- Permissions for notifications and background tasks
- Android adaptive icon

## Troubleshooting

### Build Fails

**Check app.json:**
```bash
cat /app/frontend/app.json
```

**View build logs:**
- Click on the build URL provided by EAS
- Check detailed logs in Expo dashboard

### Common Issues

1. **"No Expo account"**
   - Make sure you ran `eas login` first

2. **"Package name already exists"**
   - Update `android.package` in `app.json`

3. **"Build quota exceeded"**
   - Free tier has limited builds per month
   - Upgrade to paid plan or wait for quota reset

4. **Dependencies error**
   - Make sure all packages are compatible
   - Run `npm install` or `yarn install`

## Testing Your APK

### Install on Android Device

1. **Enable Unknown Sources:**
   - Settings → Security → Unknown Sources (enable)
   - Or: Settings → Apps → Special Access → Install Unknown Apps

2. **Transfer APK:**
   - Email to yourself
   - Use Google Drive
   - Direct USB transfer
   - ADB install: `adb install app.apk`

3. **Install:**
   - Open APK file on device
   - Tap "Install"
   - Grant permissions when prompted

### Test Checklist

- [ ] App launches successfully
- [ ] Timer starts and stops
- [ ] Time accumulates correctly
- [ ] Background tracking works (close app, reopen)
- [ ] Notification appears when timer runs
- [ ] History screen shows data
- [ ] App persists data after restart
- [ ] Works across device reboots

## Build Time Optimization

To reduce build time:

1. **Use preview profile** for testing
2. **Cache dependencies** (EAS does this automatically)
3. **Avoid unnecessary native modules**

## Distribution Options

### Internal Testing
- Share APK link from Expo dashboard
- Valid for 30 days
- No Google Play Store needed

### Beta Testing
- Use Google Play Console Beta testing
- Requires production AAB build
- Controlled rollout to testers

### Production Release
- Build production AAB
- Submit to Google Play Store
- Requires developer account ($25 one-time)

## Useful Commands

```bash
# Check EAS CLI version
eas --version

# View your builds
eas build:list

# View build details
eas build:view [build-id]

# Cancel a build
eas build:cancel

# Check credentials
eas credentials

# Logout
eas logout
```

## Support

- **Expo Documentation**: https://docs.expo.dev/build/introduction/
- **EAS Build Docs**: https://docs.expo.dev/build/setup/
- **Expo Forums**: https://forums.expo.dev/

## Next Steps

After building your APK:

1. Test thoroughly on multiple Android devices
2. Fix any issues found during testing
3. Rebuild if needed
4. Consider publishing to Google Play Store

---

**Note**: The build process happens in Expo's cloud, not locally. You need an internet connection and an Expo account. Free tier includes limited builds per month.

Good luck with your build! 🚀
