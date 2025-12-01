require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const csurf = require('csurf');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const mongoose = require('mongoose');
const app = express();
const authController = require('./controllers/authController');
const userController = require('./controllers/userController');
const isAuth = require('./middleware/auth');

// ============================
// CONFIGURAÇÕES DO SERVIDOR
// ============================

app.set('view engine', 'ejs');
app.set('views', './views');
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(session({
    secret: process.env.SESSION_SECRET || 'CHAVE_FRACA_TROQUE_ISSO',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 3600000
    }
}));

// ============================
// BANCO DE DADOS
// ============================

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arquiteturaWeb')
    .then(() => console.log('🔥 Conectado ao MongoDB!'))
    .catch(err => console.error('Erro ao conectar no Mongo:', err));

// ============================
// RATE LIMIT – Proteção de Força Bruta no LOGIN
// ============================

const loginLimiter = rateLimit({
    windowMs: 60 * 1000,       // 1 minuto
    max: 5,                    // A 6ª tentativa bloqueia
    message: 'Muitas tentativas. Aguarde 1 minuto.',
    standardHeaders: true,
    legacyHeaders: false
});

// ============================
// CSRF – Todas as rotas POST, MENOS /login
// ============================

const csrfProtection = csurf();

app.use((req, res, next) => {
    if (req.method === "POST" && req.path === "/login") {
        return next(); // LOGIN NÃO TEM CSRF → PDF EXIGE ASSIM
    }
    return csrfProtection(req, res, next);
});

app.use((req, res, next) => {
    res.locals.csrfToken = req.csrfToken ? req.csrfToken() : null;
    next();
});

// ============================
// ROTAS PÚBLICAS
// ============================

// LOGIN (GET) – view recebe token CSRF
app.get('/login', (req, res) => {
    res.render('login', {
        erro: req.query.erro,
        sucesso: req.query.sucesso,
        csrfToken: res.locals.csrfToken
    });
});

// LOGIN (POST) – COM RATE LIMIT, SEM CSRF
app.post('/login', loginLimiter, authController.login);

// LOGOUT
app.get('/logout', authController.logout);

// REGISTRO – protegido por CSRF
app.get('/register', authController.getRegisterForm);
app.post('/register', authController.registerUser);

// ============================
// ROTAS AUTENTICADAS (CRUD)
// ============================

app.get('/', (req, res) => res.redirect('/users'));

app.get('/users', isAuth, userController.getAllUsers);
app.get('/users/new', isAuth, userController.getNewUserForm);

// DELETE – protegido por CSRF
app.post('/users/delete/:id', isAuth, userController.deleteUser);

// EDITAR – protegidas por CSRF
app.get('/users/edit/:id', isAuth, userController.getEditUserForm);
app.post('/users/update/:id', isAuth, userController.updateUser);

// ============================
// SERVIDOR
// ============================

app.listen(3000, () => console.log('🚀 Servidor rodando na porta 3000'));
