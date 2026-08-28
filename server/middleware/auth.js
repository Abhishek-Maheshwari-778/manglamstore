const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const User = require('../models/User');

// Initialize Firebase Admin 
try {
  let serviceAccount;
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    // For Vercel production: parse from Environment Variable
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } else {
    // For local development: read from file
    serviceAccount = require('../serviceAccountKey.js');
  }
  
  initializeApp({
    credential: cert(serviceAccount)
  });
  console.log("Firebase Admin Initialized Successfully");
} catch (error) {
  console.warn("⚠️ Warning: Could not initialize Firebase Admin. Please add FIREBASE_SERVICE_ACCOUNT to Vercel env, or serviceAccountKey.js to the server/ directory.", error.message);
}

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const idToken = authHeader.split('Bearer ')[1];
    
    // Verify token with Firebase Admin
    let decodedToken;
    try {
      decodedToken = await getAuth().verifyIdToken(idToken);
    } catch (firebaseErr) {
      // Fallback for development if the service account key isn't provided yet
      // In a strict production environment, we should reject here.
      console.error("Firebase Token Verification Error:", firebaseErr.message);
      return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    }

    req.user = decodedToken; // contains uid, email, etc.
    next();
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error during auth', error: error.message });
  }
};

const verifyAdminOrEmployee = async (req, res, next) => {
  try {
    // First, standard token verification
    await verifyToken(req, res, async () => {
      // Find the user in MongoDB using the firebase UID
      const dbUser = await User.findOne({ firebaseUid: req.user.uid });
      
      if (!dbUser) {
        return res.status(403).json({ message: 'Forbidden: User not found in database' });
      }

      if (dbUser.role === 'admin' || dbUser.role === 'employee') {
        req.dbUser = dbUser; // Attach the MongoDB user object
        next();
      } else {
        res.status(403).json({ message: 'Forbidden: Admin or Employee access required' });
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { verifyToken, verifyAdminOrEmployee };
