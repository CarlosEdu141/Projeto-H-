--
-- HYDRA Finanças — dados de apoio
--
-- Cria as categorias padrão para todo usuário que ainda não as tenha.
-- Idempotente: pode rodar quantas vezes quiser, nunca duplica nem falha por duplicidade.
-- Não insere usuários, pessoas, contas, cartões nem lançamentos.
--
-- Usuários novos já recebem estas categorias no cadastro (usuario.controller.criar).
-- Este arquivo serve para usuários criados ANTES disso existir.
-- Mesma lista de src/models/categoria.model.js (CATEGORIAS_PADRAO) — manter em sincronia.
--
-- Uso:  psql "<DATABASE_URL>" -f backend/seed.sql
--

-- O arquivo é UTF-8 (nomes com acento). O psql do Windows assume WIN1252
-- e falharia com "byte sequence 0x81 has no equivalent in encoding UTF8".
\encoding UTF8

INSERT INTO categoria (id_user, nome, tipo)
SELECT u.id_user, v.nome, v.tipo
FROM usuario u
CROSS JOIN (VALUES
  -- ENTRADA
  ('Salário',            'ENTRADA'),
  ('Freelance',          'ENTRADA'),
  ('Dividendos',         'ENTRADA'),
  ('Aluguel recebido',   'ENTRADA'),
  ('Rendimento',         'ENTRADA'),
  ('Outros (entrada)',   'ENTRADA'),
  -- SAIDA_FIXA
  ('Luz',                'SAIDA_FIXA'),
  ('Água',               'SAIDA_FIXA'),
  ('Internet',           'SAIDA_FIXA'),
  ('Aluguel',            'SAIDA_FIXA'),
  ('Supermercado',       'SAIDA_FIXA'),
  ('Matrícula',          'SAIDA_FIXA'),
  ('Plano de saúde',     'SAIDA_FIXA'),
  ('Combustível',        'SAIDA_FIXA'),
  ('Outros (fixo)',      'SAIDA_FIXA'),
  -- SAIDA_VARIAVEL
  ('Lazer',              'SAIDA_VARIAVEL'),
  ('Restaurante',        'SAIDA_VARIAVEL'),
  ('Roupas',             'SAIDA_VARIAVEL'),
  ('Viagem',             'SAIDA_VARIAVEL'),
  ('Farmácia',           'SAIDA_VARIAVEL'),
  ('Beleza',             'SAIDA_VARIAVEL'),
  ('Delivery',           'SAIDA_VARIAVEL'),
  ('Assinatura',         'SAIDA_VARIAVEL'),
  ('Presente',           'SAIDA_VARIAVEL'),
  ('Outros (variável)',  'SAIDA_VARIAVEL')
) AS v(nome, tipo)
-- a tabela tem UNIQUE (id_user, nome): se o usuário já tiver uma categoria
-- com o mesmo nome (mesmo que de outro tipo), ela é mantida como está
ON CONFLICT (id_user, nome) DO NOTHING;

-- Resumo do que ficou no banco
SELECT u.id_user, p.nome AS usuario, COUNT(c.id_categoria) AS categorias
FROM usuario u
JOIN pessoa p ON p.id_pessoa = u.id_pessoa
LEFT JOIN categoria c ON c.id_user = u.id_user
GROUP BY u.id_user, p.nome
ORDER BY u.id_user;
