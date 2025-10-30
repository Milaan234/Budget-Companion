/////////////////////////////////////////////////////////////////////////////////////////////////////////////
import { auth } from './firebase.js';
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";


window.addEventListener('DOMContentLoaded', () => {

    const loginForm = document.getElementById('loginForm');
    const loginButton = document.getElementById('loginButton');
    loginButton.addEventListener('click', async (e) => {
        e.preventDefault();
        const email = loginForm.email.value;
        const password = loginForm.password.value;
        if(!email || !password) {
            alert("Please fill in all fields!");
        } else {
            // try logging in
            try {
                await signInWithEmailAndPassword(auth, email, password);
                window.location.href = '/dashboard.html';
            } catch(error) {
                alert("Error! Incorrect email or password. Please try again!");
                console.log(error);
            }
        }
    })

    const gotoSignupButton = document.getElementById('gotoSignupButton');
    gotoSignupButton.addEventListener('click', () => {
        window.location.href = '/signuppage.html';
    })

});
/////////////////////////////////////////////////////////////////////////////////////////////////////////////