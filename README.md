# ChillyNovels

A Next.js web app for reading light novels, backed by Firebase (Auth + Firestore), Backblaze B2 (images and chapter content) and Upstash Redis (optional cache).

## Getting started

```bash
pnpm install
cp .env.example .env.local   # then fill in your own values
pnpm dev
```

### Admin access

Admin pages (`/admin/novels`) and the write APIs (`/api/upload/image`, `POST /api/content-edit/[hash]`) are restricted to the emails listed in `ADMIN_EMAILS` / `NEXT_PUBLIC_ADMIN_EMAILS`. The server verifies the caller's Firebase ID token on every write request.

### Ratings

Ratings are submitted through `POST /api/ratings` and removed through `DELETE /api/ratings?novelId=...`. The server verifies the caller's Firebase ID token, writes the rating with the Admin SDK, and recomputes `ratingStats/{novelId}` from all ratings of the novel. Clients cannot write `ratings` or `ratingStats` directly. This requires `FIREBASE_SERVICE_ACCOUNT_KEY`.

### Firestore rules

`firestore_security_rules.txt` is a reference copy of the security rules. Replace `admin@example.com` with your admin email(s) before deploying it to Firebase.

### Data scripts

`scripts/` contains Jupyter notebooks for data preparation. They read the Firebase service account path from the `FIREBASE_CREDENTIALS_PATH` environment variable. Never commit service account files.

## Contact

contact@aibachkhoa.com

## License

Licensed under the [Apache License, Version 2.0](LICENSE). Copyright aibachkhoa.com.
