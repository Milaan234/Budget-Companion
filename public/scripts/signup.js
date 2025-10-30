/////////////////////////////////////////////////////////////////////////////////////////////////////////////
import { auth } from './firebase.js';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";


window.addEventListener('DOMContentLoaded', () => {

    const signupForm = document.getElementById('signupForm');
    const signupButton = document.getElementById('signupButton');
    signupButton.addEventListener('click', async (e) => {
        e.preventDefault();
        const name = signupForm.name.value;
        const email = signupForm.email.value;
        const password = signupForm.password.value;
        const confirmPassword = signupForm.confirmPassword.value;
        // check if fields are empty
        if(!name || !email || !password || !confirmPassword) {
            alert("Please fill in all fields!");
        } else {
            if(password === confirmPassword) {
                // try creating account
                try {
                    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                    const user = userCredential.user;
                    await updateProfile(user, {
                        displayName: name
                    });
                    window.location.href = '/dashboard.html';
                } catch(error) {
                    alert("Error!");
                    console.log(error);
                }
            } else {
                alert("Passwords do not match!");
            }
        }
    })

    const gotoLoginButton = document.getElementById('gotoLoginButton');
    gotoLoginButton.addEventListener('click', async (e) => {
        window.location.href = '/loginpage.html';
    })

});
/////////////////////////////////////////////////////////////////////////////////////////////////////////////