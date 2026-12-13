const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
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
    helper.sendPost(e.target.action, { currentPass, pass, pass2 }, () => { helper.handleError('Password successfully changed!') });
    return false;
}

// ----- REACT COMPONENTS -----

const ProfileWindow = (props) => {
    const user = props.username;
    const isPremium = props.isPremium;

    const premiumStyle = {
        backgroundColor: !isPremium ? "#58667A" : "#44a16e",
        cursor: "pointer",
    };

    const handleNavClick = (e) => {
        e.preventDefault();
        props.onPressChangePassword();
        return false;
    }

    return (
        <div id="profileContent">
            <span><h2>Hello {user}!</h2></span>
            <div className="navlink"><a id="changePasswordButton" href="/changePassword" onClick={(e) => handleNavClick(e)}>Change Password</a></div>
            <div className="navlink">
                <a id="premiumButton" style={premiumStyle} onClick={() => props.togglePremium()}>
                    {isPremium ? 'Premium: ON' : 'Premium: OFF'}</a>
            </div>
            <div className="navlink"><a href="/logout">Log out</a></div>
            <div className="navlink"><a className='backButton' href="/">Back</a></div>
        </div>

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
                <input className="loginFormSubmit" type="submit" value="Change Password" />
                <div className="navlink"><a className='backButton' onClick={(e) => {
                    e.preventDefault();
                    helper.hideError() // Hide any error messages that may have appeared
                    props.onBack();
                    return false;
                }}>Back</a></div>

            </form>

        </div>
    );
};

const View = () => {
    const [activeWindow, setActiveWindow] = useState("profile"); // Active window to render
    const [currentUser, setCurrentUser] = useState("");
    const [isPremium, setPremium] = useState(false);

    useEffect(() => {
        const loadDataFromServer = async () => {
            const accountDetailsResponse = await fetch('/getAccountDetails');
            const accountData = await accountDetailsResponse.json();
            const username = accountData.username;
            const premiumState = accountData.isPremium;

            setCurrentUser(username || "guest");
            setPremium(premiumState);
        };

        loadDataFromServer();
    }, [])

    // Switch between different profile windows
    switch (activeWindow) {
        case 'profile':
            return (
                <ProfileWindow username={currentUser} isPremium={isPremium}
                    togglePremium={() => {
                        setPremium(!isPremium);
                        helper.sendPost('/setPremium', { isPremium: !isPremium }, () => { });
                    }}
                    onPressChangePassword={() => setActiveWindow('change-password')} />
            );
        case 'change-password':
            return (
                <ChangePasswordWindow username={currentUser} isPremium={isPremium} onBack={() => setActiveWindow('profile')} />
            );

    }
}

const init = () => {
    const root = createRoot(document.getElementById('content')); // Create a react root to render into

    root.render(<View />)
};

window.onload = init;