const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Candidate = require('../models/candidate.models');

// LOGIN CANDIDATO
const loginCandidate = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email y contraseña requeridos'
            });
        }

        const user = await Candidate.readCandidateByEmail(
            email
        );

        if (!user || !user.active) {
            return res.status(401).json({
                message: 'Credenciales incorrectas'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Credenciales incorrectas'
            });
        }

        const userData = {
            id: user.id_candidate,
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name
        };

        const token = jwt.sign(
            {
                ...userData,
                userType: 'candidate'
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        await Candidate.loginCandidate(email);

        return res.json({
            token,
            user: userData
        });

    } catch (error) {
        console.error('Login candidate:', error.code || error.name);

        return res.status(500).json({
            message: 'Error interno del servidor'
        });
    }
};

// REGISTRAR UN CANDIDATO
const registerCandidate = async (req, res) => {
    try {
        const {
            email,
            password,
            firstName,
            lastName,
            gender
        } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            typeof firstName !== 'string' ||
            typeof lastName !== 'string' ||
            !email.trim() ||
            !firstName.trim() ||
            !lastName.trim()
        ) {
            return res.status(400).json({
                message: 'Completa los campos obligatorios'
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Contraseña de longitud no válida'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser =
            await Candidate.readCandidateByEmail(
                normalizedEmail
            );

        if (existingUser) {
            return res.status(409).json({
                message: 'El email ya está registrado'
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const candidateId = await Candidate.createCandidate(
            firstName.trim(),
            lastName.trim(),
            normalizedEmail,
            hashedPassword,
            gender || null
        );

        return res.status(201).json({
            message: 'Candidato registrado exitosamente',
            id: candidateId
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'El email ya está registrado'
            });
        }

        console.error('Register candidate:', error.code || error.name);

        return res.status(500).json({
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    loginCandidate,
    registerCandidate
};
