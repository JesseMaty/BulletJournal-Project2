const helper = require('./helper.js');
const React = require('react');
const { createRoot } = require('react-dom/client');

// Handle clicks to the signup button
const handleChangePassword = (e) => {
    e.preventDefault();
    helper.hideError(); // Hides any existing errors

    const currentPass = e.target.querySelector('#currentPass').value;
    const pass = e.target.querySelector('#pass').value;
    const pass2 = e.target.querySelector('#pass2').value;

    // Check if all fields are filled
    if (!currentPass || !pass || !pass2) {
        helper.handleError('All fields are required!');
        return false;
    }

    // Check if passwords match
    if (pass !== pass2) {
        helper.handleError('Passwords do not match!')
        return false;
    }

    if (currentPass === pass)
        helper.handleError('New password cannot match existing password!')

    // Send a post with the targets action(url), and data
    helper.sendPost(e.target.action, { currentPass, pass, pass2 });

    return false;
}

// ----- REACT COMPONENTS -----

const ProfileWindow = (props) => {
    const root = props.root;

    const handleNavClick = (e) => {
        e.preventDefault();
        root.render(<ChangePasswordWindow root={root} />) // Default to render the login window
        return false;
    }

    return (
        <nav><a href="/login"><img id="logo" src="/assets/img/face.png" alt="face logo" /></a>
            <div className="navlink"><a href="/logout">Log out</a></div>
            <div className="navlink"><a id="changePasswordButton" href="/changePassword" onClick={(e) => handleNavClick(e)}>Change Password</a></div>
        </nav>
    )
}


// "Functional stateless component (FSC)" 
// The react component does not update when user types into it
const ChangePasswordWindow = (props) => {
    return (
        <div>
            <form id="changePasswordForm"
                name="changePasswordForm"
                onSubmit={handleChangePassword}
                action="/changePassword"
                method="POST"
                className="mainForm"
            >
                <label htmlFor="currentPass">Current Password: </label>
                <input id="currentPass" type="password" name="currentPass" placeholder="current password" />
                <label htmlFor="pass">New Password: </label>
                <input id="pass" type="password" name="pass" placeholder="password" />
                <label htmlFor="pass2">Retype New Password: </label>
                <input id="pass2" type="password" name="pass2" placeholder="retype password" />
                <input className="formSubmit" type="submit" value="Change Password" />
                <button className="formSubmit" onClick={() => {props.root.render(<ProfileWindow root={root}/>)}}>Back</button>
            </form>

        </div>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app')); // Create a react root to render into

    root.render(<ProfileWindow root={root} />)
};

window.onload = init;