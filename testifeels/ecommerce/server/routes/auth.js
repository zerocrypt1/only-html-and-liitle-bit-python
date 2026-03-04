const express = require('express');
const admin = require('firebase-admin');
const router = express.Router();

/**
 * @route POST /api/auth/verify
 * @desc Verify a user's Firebase ID token
 * @access Public
 */
router.post('/verify', async (req, res) => {
    const idToken = req.body.idToken;
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        res.status(200).json({ uid: decodedToken.uid });
    } catch (error) {
        console.error('Error verifying token:', error);
        res.status(401).json({ message: 'Unauthorized', error: error.message });
    }
});

module.exports = router;
