# Reachora Android app
The Android app is a Capacitor shell that opens your deployed Reachora website, so the website must be live first.

1. Deploy this project (for example on Vercel) and add the four META_* environment variables.
   Set META_REDIRECT_URI to https://YOUR-SITE/api/auth/meta/callback and add the same address in your Meta app's OAuth redirect URIs.
2. Push this project to GitHub.
3. Open the repository's Actions tab, choose "Build Android APK", press Run workflow, and enter your site address (https://...).
   Or save it once under Settings > Secrets and variables > Actions > Variables as APP_URL.
4. When the run finishes, download the Reachora-APK artifact, unzip it and install app-debug.apk on your phone.

## Facebook login in the app
The app shows only the logo and opens Facebook's own login page in the phone's browser (a Chrome tab). Passkeys, fingerprint and saved
logins work there. When login finishes, the browser reopens the app (reachora://auth) and the app is signed in.

- Sign-in stays active for about 60 days and is renewed automatically while you use the app.
- In the Meta app dashboard, under Facebook Login > Settings, turn OFF "Force Web OAuth reauthentication". When it is on, Facebook asks for the password or a passkey every time.
- The screen "Continue as ...? You've previously linked Reachora" is shown by Facebook itself and cannot be removed from the app. It only appears when you have to sign in again.
