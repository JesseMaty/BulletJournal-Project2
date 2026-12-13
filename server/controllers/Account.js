const models = require('../models');
const Account = models.Account;

const loginPage = (req, res) => {
    return res.render('login');
};

const logout = (req, res) => {
    req.session.destroy(); // Destroys the session on logout
    return res.redirect('/'); // Redirects to login page
}

const login = (req, res) => {
    const username = `${req.body.username}`;
    const pass = `${req.body.pass}`;

    // Ensure fields are filled out
    if (!username || !pass) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    // Authenticates password through account controller.
    return Account.authenticate(username, pass, (err, account) => {
        if (err || !account) {
            return res.status(401).json({ error: 'Wrong username or password!' });
        };

        req.session.account = Account.toAPI(account);

        // If account exists, login and redirect to maker page
        return res.json({ redirect: '/maker' });
    })
};

const signup = async (req, res) => {
    // Validate the data
    const username = `${req.body.username}`;
    const pass = `${req.body.pass}`;
    const pass2 = `${req.body.pass2}`;

    // Make sure all form data is filled
    if (!username || !pass || !pass2) {
        return res.status(400).json({ error: 'All fields are required!' });
    }

    // Make sure pass1 = pass2
    if (pass != pass2) {
        return res.status(400).json({ error: 'Passwords do not match!' });
    }

    // Attempt to hash the password and save the new account to db
    try {
        const hash = await Account.generateHash(pass);
        const newAccount = new Account({ username, password: hash });
        await newAccount.save();
        req.session.account = Account.toAPI(newAccount);

        // Redirect to maker page on successful account creation
        return res.json({ redirect: '/maker' })
    } catch (err) {
        console.log(err);

        // Error code 11000 is mongo's "duplicate entry" error.
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Username already in use!' });
        }

        // Otherwise send a generic error message to client
        return res.status(500).json({ error: 'An error occured!' });
    }
};

const profilePage = (req, res) => {
    return res.render('profile');
}

const changePassword = async (req, res) => {
    // Validate the data
    const username = `${req.session.account.username}`;
    const currentPassword = `${req.body.currentPass}`;
    const pass = `${req.body.pass}`;
    const pass2 = `${req.body.pass2}`;

    if (!currentPassword || !pass || !pass2)
        return res.status(400).json({ error: 'All Fields are required!' })

    if (pass !== pass2)
        return res.status(400).json({ error: 'Passwords do not match!' });

    if (currentPassword === pass)
        return res.status(400).json({ error: 'New password can\'t equal existing password!' });

    // Authenticate current password
    await Account.authenticate(username, currentPassword, async (err, account) => {
        if (err || !account) {
            return res.status(400).json({ error: "Current Password is wrong!" });
        };

        // Try to update password 
        try {
            const hash = await Account.generateHash(pass);

            await Account.updateOne({ username }, { password: hash })

            // Redirect to profile on successful creation
            return res.status(200).json({ message: 'Successfully updated password!' });

        } catch (err) {
            console.log(err);
            return res.status(500).json({ error: 'An error occured!' });
        }
    });
}

const setPremium = async (req, res) => {
    // Validate the data
    const username = `${req.session.account.username}`;
    const premiumState = req.body.isPremium;

    if(!username || premiumState === undefined){
        return res.status(400).json({message: 'Premium value not set!'})
    };

    try{
        await Account.updateOne({ username }, { isPremium: premiumState})

        // Update session
        req.session.account.isPremium = premiumState;

        return res.status(200).json({message: `Set premium state to ${premiumState}!`})
    } catch(err){
        console.log(err);
        return res.status(500).json({error: 'Something went wrong!'});
    }
}

const getAccountDetails = (req, res) => {
    if (!req.session || !req.session.account.username) {
        return res.status(401).json({ username: null });
    }

    return res.status(200).json({ username: req.session.account.username, _id: req.session.account._id, isPremium: req.session.account.isPremium });
}

module.exports = {
    loginPage,
    logout,
    login,
    signup,
    profilePage,
    changePassword,
    getAccountDetails,
    setPremium,
};