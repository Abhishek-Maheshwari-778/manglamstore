# Vercel Deployment Guide - Mangalam Store 🚀

Yeh ek complete step-by-step guide hai ki kaise aap apni website ko Vercel par completely FREE host kar sakte hain.

---

## 🛠️ Step 1: GitHub par Code Push Karein
Sabse pehle aapko apna updated code GitHub par push karna hai. Agar kal wala push fail ho gaya tha, toh command prompt me yeh type karein:
```bash
git add .
git commit -m "Ready for Vercel"
git push origin main
```
*(Make sure aapka internet chal raha ho aur GitHub blocked na ho)*

---

## 🌐 Step 2: Vercel par Account Banayein
1. [Vercel.com](https://vercel.com/signup) par jayen.
2. **"Continue with GitHub"** par click karein.
3. Apna GitHub account link karein.

---

## 📥 Step 3: Project Import Karein
1. Vercel Dashboard par, **"Add New"** > **"Project"** par click karein.
2. Wahan aapko aapki GitHub repository (`clothstore` ya `mangalam-family-shop`) dikhegi. Uske aage **"Import"** button par click karein.

---

## ⚙️ Step 4: Settings & Environment Variables (Sabse Zaruri Step!)
Jab aap import karenge, toh "Configure Project" ka page aayega. 
- **Framework Preset**: Vercel isko automatically `Vite` detect kar lega.
- **Root Directory**: Isko aise hi chhod dein (`./`).

Neeche scroll karein aur **"Environment Variables"** wale section ko open karein.
Yahan aapko 2 keys add karni hain:

| KEY | VALUE |
|-----|-------|
| `MONGO_URI` | *Aapke MongoDB Atlas ka connection string (e.g. mongodb+srv://...)* |
| `FIREBASE_SERVICE_ACCOUNT` | *Apni `server/serviceAccountKey.js` file ka poora JSON copy karke yahan paste karein.* |
| `NODE_ENV` | `production` |

*(Aap chahein toh is folder ki `.env.example` file ka text copy karke directly Vercel ke pehle input box mein paste kar sakte hain. Vercel automatically dono keys ko split kar lega!)*

---

## 🚀 Step 5: Deploy!
1. Sab kuch set hone ke baad, neeche **"Deploy"** button par click karein.
2. Vercel 1-2 minute lega aapke frontend ko build karne aur backend ko setup karne mein.
3. Jab screen par Confetti (🎉) girega, iska matlab aapki website Live ho chuki hai!

---

## 🐛 Agar koi issue aata hai toh?
- Agar Vercel par `504 Gateway Timeout` aata hai API calls par: Iska matlab hai ki aapka MongoDB connect hone mein 10 seconds se zyada le raha hai. Aisa hone par MongoDB Network Access me `0.0.0.0/0` (Allow all IP) add karna na bhoolein.
- Agar Firebase Login kaam nahi karta, toh make sure Firebase Console mein aapne Vercel ki nayi Live Domain ko **"Authorized Domains"** mein add kar liya hai.
