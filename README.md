# Photography — Room Scanner

Mobile-first photography app: open the camera, detect objects in the room (TV, furniture, plants, toys, etc.), and see **labels + colors** in a minimal UI. Use the **cabinet** to open a list like “This is a Toy · Color: red, blue”.

## Features

- **Open camera** — Works on phone and desktop.
- **Object detection** — 80+ types (COCO-SSD): TV, couch, chair, potted plant, laptop, cell phone, toy, vase, etc. Runs in the browser.
- **Color detection** — Each object gets dominant colors (red, blue, white, etc.) sampled from the frame.
- **Minimal UI** — Clean labels on the camera (“Toy”, “Color: red, blue”) and in the cabinet (“This is a Toy · Color: red, blue”).

## Run locally

```bash
npm install
npm run dev
```

Open the URL (e.g. `http://localhost:5173`). Camera needs **HTTPS or localhost**.

---

## Deploy to Vercel (use on your phone)

1. **Push to GitHub**
   - Create a new repo on [github.com](https://github.com/new) (e.g. `photography-room-scanner`).
   - In your project folder:
   ```bash
   cd e:\PHOTOGRAPHY
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com) and sign in (GitHub is easiest).
   - Click **Add New…** → **Project**.
   - Import your GitHub repo. Vercel will detect Vite; keep **Build Command**: `npm run build`, **Output Directory**: `dist`.
   - Click **Deploy**. When it’s done, you get a URL like `https://your-project.vercel.app`.

3. **Use on your phone**
   - Open that URL on your phone in the browser. It’s HTTPS, so the camera will work.
   - Allow camera when prompted, then tap **Open camera** and point at the room. Open the cabinet to see “This is a … · Color: …”.

No backend or API keys; detection runs in the browser.

## Tech

- **React** + **Vite** — UI and build
- **TensorFlow.js** + **COCO-SSD** — In-browser object detection
- **getUserMedia** — Camera access
- **Vercel** — Hosting (optional)
