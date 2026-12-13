const controllers = require('./controllers');
const mid = require('./middleware');

// Connect our routes
const router = (app) => {
    app.get('/getEntries', mid.requiresLogin, controllers.Entry.getEntries);
    app.post('/removeEntry', mid.requiresLogin, controllers.Entry.removeEntry);
    app.post('/moveEntry', mid.requiresLogin, controllers.Entry.moveEntry);
    app.post('/makeEntry', mid.requiresLogin, controllers.Entry.makeEntry);
    app.post('/updateEntryContent', mid.requiresLogin, controllers.Entry.updateEntryContent);
    
    app.get('/getContainers', mid.requiresLogin, controllers.Container.getContainers);
    app.post('/removeContainer', mid.requiresLogin, controllers.Container.removeContainer);
    app.post('/makeContainer', mid.requiresLogin, controllers.Container.makeContainer);
    app.post('/updateContainerName', mid.requiresLogin, controllers.Container.updateContainerName);
    
    app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);
    
    app.get('/profile', mid.requiresSecure, mid.requiresLogin, controllers.Account.profilePage);
    app.get('/getAccountDetails', mid.requiresLogin, controllers.Account.getAccountDetails);
    app.post('/changePassword', mid.requiresSecure, mid.requiresLogin, controllers.Account.changePassword);
    app.post('/setPremium', mid.requiresLogin, controllers.Account.setPremium);
    app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);

    app.get('/logout', mid.requiresLogin, controllers.Account.logout);

    app.get('/maker', mid.requiresLogin, controllers.Entry.makerPage);
    app.post('/maker', mid.requiresLogin, controllers.Entry.makerPage);

    app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);

    app.get('/help', (req, res) => {res.render('help')});
    // Defaults to not found page
    app.use((req, res) => {
        res.status(404).render('notFound');
    })
};

module.exports = router;