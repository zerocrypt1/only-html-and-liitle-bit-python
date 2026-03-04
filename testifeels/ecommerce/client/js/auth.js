let currentUser = null; // Global variable to store current user state

// Initialize Firebase with your project configuration
const firebaseConfig = JSON.parse(__firebase_config);
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// Sign in with the custom token provided by the canvas environment
if (typeof __initial_auth_token !== 'undefined') {
    auth.signInWithCustomToken(__initial_auth_token).catch(function(error) {
        console.error("Error signing in with custom token:", error);
    });
} else {
    // If no token is provided, sign in anonymously for public access
    auth.signInAnonymously().catch(function(error) {
        console.error("Error signing in anonymously:", error);
    });
}

// Function to handle user signup
function signup(email, password) {
    return auth.createUserWithEmailAndPassword(email, password);
}

// Function to handle user login
function login(email, password) {
    return auth.signInWithEmailAndPassword(email, password);
}

// Function to handle logout
function logout() {
    return auth.signOut();
}

// Listen for authentication state changes and update the UI
auth.onAuthStateChanged((user) => {
    if (user) {
        // User is signed in. Fetch additional user data from the backend.
        fetch(`/api/users/${user.uid}`)
            .then(res => res.json())
            .then(data => {
                currentUser = data; // Set the global user object with data from MongoDB
                showLoggedInState();
            })
            .catch(error => {
                console.error("Failed to fetch user data:", error);
                currentUser = { uid: user.uid, email: user.email, name: 'Guest' }; // Use Firebase data as fallback
                showLoggedInState();
            });
    } else {
        // No user is signed in
        currentUser = null;
        showLoggedOutState();
    }
});

// Update the existing login and signup form listeners to use this new auth logic.
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    login(email, password)
        .then(() => {
            showAlert('loginAlert', 'Login successful!', 'success');
            showPage('home');
        })
        .catch(error => {
            showAlert('loginAlert', `Login failed: ${error.message}`, 'error');
        });
});

document.getElementById('signupForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const phone = document.getElementById('signupPhone').value;
    
    signup(email, password)
        .then((userCredential) => {
            const userId = userCredential.user.uid;
            // Now, save additional user data to the MongoDB backend
            return fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uid: userId, name, email, phone })
            });
        })
        .then(res => res.json())
        .then(() => {
            showAlert('signupAlert', 'Account created successfully! Please login.', 'success');
            setTimeout(() => showPage('login'), 1500);
        })
        .catch(error => {
            showAlert('signupAlert', `Signup failed: ${error.message}`, 'error');
        });
});
