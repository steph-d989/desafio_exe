
-- ==========================================
-- TALENTFLOW - INITIAL DATA
-- ==========================================

USE talentflow;

-- ESTADOS DEL PROCESO DE SELECCIÓN

INSERT INTO status (id_status, name_status)
VALUES
    (1, 'Registro'),
    (2, 'Solicitud'),
    (3, 'CentroEvaluacion'),
    (4, 'Entrevista1'),
    (5, 'Entrevista2'),
    (6, 'Ofertado'),
    (7, 'Descartado'),
    (8, 'Abandona');
