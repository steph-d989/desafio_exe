
const express = require('express');
const router = express.Router();

const authController = require(
    '../controllers/auth.controllers'
);

// AUTENTICACIÓN DE CANDIDATO

router.post(
    '/login/candidate',
    authController.loginCandidate
);

router.post(
    '/register',
    authController.registerCandidate
);

module.exports = router;
