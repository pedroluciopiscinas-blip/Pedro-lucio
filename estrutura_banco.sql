CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100),
    email VARCHAR(100)
);

CREATE TABLE dispositivos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id),
    nome VARCHAR(100),
    chave_acesso VARCHAR(256) UNIQUE, -- hash/chave/token
    ultima_utilizacao TIMESTAMP
);