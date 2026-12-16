# AAOC Frontend
Vue 3 (`<script setup>`), Vue Router, Pinia, Tailwind CSS v4, Axios, lucide-vue-next.

## Setup
```
npm install
cp .env.example .env   # set VITE_API_BASE_URL (must already include /v1/app)
npm run dev
npm run build
```
Auth uses HTTP-only cookies (`withCredentials: true`); no tokens are stored in the browser.
The backend must allow your frontend origin with credentials (CORS).

## Backend alignment
Field names, enums and response shapes now follow the API in `aaoc.zip` (`firstname`/`lastname`, `booking_date`/`booking_time`,
platforms `meet|zoom|skype`, errors as `{ error }`). See the notes below for backend bugs that block parts of the app.
