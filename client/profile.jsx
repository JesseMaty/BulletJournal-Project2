const helper = require('./helper.js');
const React = require('react');
const { createRoot } = require('react-dom/client');

// Handle clicks to the signup button
const handleSignup = (e) => {
    e.preventDefault();
    helper.hideError(); // Hides any existing errors

    const username = e.target.querySelector('#user').value;
    const pass = e.target.querySelector('#pass').value;
    const pass2 = e.target.querySelector('#pass2').value;

    // Check if all fields are filled
    if (!username || !pass || !pass2) {
        helper.handleError('All fields are required!');
        return false;
    }

    // Check if passwords match
    if (pass !== pass2) {
        helper.handleError('Passwords do not match!')
        return false;
    }

    // Send a post with the targets action(url), and data
    helper.sendPost(e.target.action, { username, pass, pass2 });

    return false;
}

// ----- REACT COMPONENTS -----

// "Functional stateless component (FSC)" 
// The react component does not update when user types into it
const ChangePasswordWindow = (props) => {
    return (
        <form id="changePasswordForm"
            name="changePasswordForm"
            onSubmit={handleSignup}
            action="/changePassword"
            method="POST"
            className="mainForm"
        >
            <label htmlFor="username">Username: </label>
            <input id="user" type="text" name="username" placeholder="username" />
            <label htmlFor="pass">Password: </label>
            <input id="pass" type="password" name="pass" placeholder="password" />

            <label htmlFor="pass2">Password: </label>
            <input id="pass2" type="password" name="pass2" placeholder="retype password" />
            <input className="formSubmit" type="submit" value="Change Password" />
        </form>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app')); // Create a react root to render into
    const changePasswordButton = document.getElementById('changePasswordButton');

    changePasswordButton.addEventListener('click', (e) => {
        e.preventDefault();
        root.render(<ChangePasswordWindow />) // Default to render the login window
        return false;
    })
};

window.onload = init;