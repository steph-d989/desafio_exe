
// ==========================================
// TALENTFLOW - SYNTHETIC DATA GENERATOR
// ==========================================

const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

// Generador reproducible de números aleatorios

let state = 20261130;

function random() {
    state = (
        Math.imul(1664525, state) + 1013904223
    ) >>> 0;

    return state / 4294967296;
}

const pick = arr =>
    arr[Math.floor(random() * arr.length)];

const integer = (min, max) =>
    min + Math.floor(random() * (max - min + 1));

const now = Date.now();
const day = 86400000;

// Distribución de candidatos:
// [ID estado, cantidad, número de evaluaciones]

const groups = [
    [1, 100, 0],
    [2, 80, 0],
    [3, 80, 1],
    [4, 80, 2],
    [5, 60, 3],
    [6, 50, 3],
    [7, 30, 1],
    [8, 20, 0]
];

// Datos ficticios

const firstNames = [
    'Andrea', 'Daniel', 'Lucia', 'Mateo',
    'Camila', 'Diego', 'Sofia', 'Gabriel',
    'Elena', 'Nicolas'
];

const lastNames = [
    'Torres', 'Mendoza', 'Rojas', 'Vargas',
    'Castro', 'Reyes', 'Flores', 'Silva',
    'Ramos', 'Diaz'
];

const academic = [
    'Grado universitario',
    'Maestría',
    'Doctorado',
    'Formación técnica'
];

const languages = [
    'Español, Inglés A2',
    'Español, Inglés B1',
    'Español, Inglés B2',
    'Español, Inglés C1'
];

async function main() {

    // Protección: ejecutar únicamente en desarrollo local

    if (
        process.env.DB_DATABASE !== 'talentflow' ||
        !['localhost', '127.0.0.1'].includes(
            process.env.DB_HOST || 'localhost'
        ) ||
        process.env.NODE_ENV !== 'development'
    ) {
        throw new Error(
            'Este script solo permite la base talentflow local en development.'
        );
    }

    // Conexión a MySQL

    const db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE
    });

    try {

        await db.beginTransaction();

        // Evitar cargas duplicadas

        const [[existing]] = await db.execute(`
            SELECT
                (
                    SELECT COUNT(*)
                    FROM candidate
                    WHERE email LIKE
                    'demo.candidate.%@talentflow.test'
                )
                +
                (
                    SELECT COUNT(*)
                    FROM staff
                    WHERE email LIKE
                    'demo.recruiter.%@talentflow.test'
                ) AS total
        `);

        if (existing.total > 0) {
            throw new Error(
                'Ya existen registros de esta carga. No se insertarán duplicados.'
            );
        }

        // Verificar estados

        const [statuses] = await db.query(
            'SELECT id_status, name_status FROM status'
        );

        const expected = [
            'Registro',
            'Solicitud',
            'CentroEvaluacion',
            'Entrevista1',
            'Entrevista2',
            'Ofertado',
            'Descartado',
            'Abandona'
        ];

        if (
            !expected.every((name, i) =>
                statuses.some(s =>
                    s.id_status === i + 1 &&
                    s.name_status === name
                )
            )
        ) {
            throw new Error(
                'Estados iniciales incompatibles.'
            );
        }

        // Verificar tipos de evaluación

        const [assessments] = await db.query(
            'SELECT id_assessment FROM assessment'
        );

        if (
            ![1, 2, 3].every(id =>
                assessments.some(a =>
                    a.id_assessment === id
                )
            )
        ) {
            throw new Error(
                'Faltan los tipos de evaluación 1, 2 y 3.'
            );
        }

        // Verificar rol de reclutador

        const [roles] = await db.execute(
            'SELECT id_role FROM role WHERE name_role = ?',
            ['Recruiter']
        );

        if (!roles.length) {
            throw new Error('Falta el rol Recruiter.');
        }

        // Contraseña aleatoria para cuentas sintéticas

        const lockedHash = await bcrypt.hash(
            crypto.randomBytes(32).toString('hex'),
            12
        );

        // Crear cinco reclutadores ficticios

        const staffIds = [];

        for (let i = 1; i <= 5; i++) {

            const [result] = await db.execute(`
                INSERT INTO staff (
                    first_name,
                    last_name,
                    email,
                    password,
                    id_role,
                    logged,
                    active
                )
                VALUES (?, ?, ?, ?, ?, 0, 1)
            `, [
                'Reclutador',
                `Demo ${i}`,
                `demo.recruiter.${i}@talentflow.test`,
                lockedHash,
                roles[0].id_role
            ]);

            staffIds.push(result.insertId);
        }

        // Contadores

        let n = 0;
        let forms = 0;
        let grades = 0;

        // Crear candidatos

        for (
            const [status, count, numGrades] of groups
        ) {

            for (let i = 0; i < count; i++) {

                n++;

                const age = integer(
                    numGrades * 7 + 1,
                    365
                );

                const registered = new Date(
                    now - age * day
                );

                const gender = pick([
                    'Female',
                    'Male',
                    'Non-binary',
                    'Genderfluid'
                ]);

                const [result] = await db.execute(`
                    INSERT INTO candidate (
                        first_name,
                        last_name,
                        email,
                        password,
                        gender,
                        id_status,
                        registration_date,
                        logged,
                        last_logged_date,
                        active
                    )
                    VALUES (
                        ?, ?, ?, ?, ?, ?, ?,
                        0, NULL, 1
                    )
                `, [
                    pick(firstNames),
                    pick(lastNames),
                    `demo.candidate.${n}@talentflow.test`,
                    lockedHash,
                    gender,
                    status,
                    registered
                ]);

                const id = result.insertId;

                // Crear formulario académico

                if (status !== 1) {

                    await db.execute(`
                        INSERT INTO form (
                            id_candidate,
                            academic_degree,
                            average_grade,
                            languages,
                            experience,
                            about_you
                        )
                        VALUES (?, ?, ?, ?, ?, ?)
                    `, [
                        id,
                        pick(academic),
                        integer(50, 100) / 10,
                        pick(languages),
                        `${integer(0, 10)} años de experiencia (sintética)`,
                        'Perfil ficticio para demostración.'
                    ]);

                    forms++;
                }

                // Crear evaluaciones de competencias

                for (
                    let a = 1;
                    a <= numGrades;
                    a++
                ) {

                    const scores = Array.from(
                        { length: 8 },
                        () => integer(1, 5)
                    );

                    await db.execute(`
                        INSERT INTO grades_apt (
                            id_candidate,
                            professionality,
                            domain,
                            resilience,
                            social_hab,
                            leadership,
                            collaboration,
                            commitment,
                            initiative,
                            id_assessment,
                            assessment_date,
                            id_staff,
                            feedback
                        )
                        VALUES (
                            ?, ?, ?, ?, ?, ?, ?,
                            ?, ?, ?, ?, ?, ?
                        )
                    `, [
                        id,
                        ...scores,
                        a,
                        new Date(
                            registered.getTime() +
                            a * 7 * day
                        ),
                        pick(staffIds),
                        'Evaluación sintética de demostración.'
                    ]);

                    grades++;
                }
            }
        }

        // Confirmar todos los registros

        await db.commit();

        console.log('================================');
        console.log('CARGA COMPLETADA CORRECTAMENTE');
        console.log('================================');
        console.log(`Candidatos: ${n}`);
        console.log(`Formularios: ${forms}`);
        console.log(`Evaluaciones: ${grades}`);
        console.log(`Reclutadores: ${staffIds.length}`);
        console.log('================================');

    } catch (err) {

        await db.rollback();
        throw err;

    } finally {

        await db.end();
    }
}

main().catch(err => {
    console.error('Carga cancelada:', err.message);
    process.exitCode = 1;
});
