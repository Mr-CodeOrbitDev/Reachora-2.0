# Reachora Android app
The Android app is a Capacitor shell that opens your deployed Reachora website, so the website must be live first.

1. Deploy this project (for example on Vercel) and add the four META_* environment variables.
   Set META_REDIRECT_URI to https://YOUR-SITE/api/auth/meta/callback and add the same address in your Meta app's OAuth redirect URIs.
2. Push this project to GitHub.
3. Open the repository's Actions tab, choose "Build Android APK", press Run workflow, and enter your site address (https://...).
   Or save it once under Settings > Secrets and variables > Actions > Variables as APP_URL.
4. When the run finishes, download the Reachora-APK artifact, unzip it and install app-debug.apk on your phone.
