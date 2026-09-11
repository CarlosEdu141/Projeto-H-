--
-- HYDRA Finanças — estrutura do banco (PostgreSQL)
-- Gerado com pg_dump --schema-only. Sem dados.
-- Para criar as tabelas em um banco novo (ex.: Render):
--   psql "<DATABASE_URL externa>" -f backend/schema.sql
--


-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: meio_pagamento; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.meio_pagamento AS ENUM (
    'DINHEIRO',
    'DEBITO',
    'CREDITO',
    'PIX',
    'BOLETO',
    'TRANSFERENCIA'
);


--
-- Name: natureza_lancamento; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.natureza_lancamento AS ENUM (
    'FIXA',
    'VARIAVEL'
);


--
-- Name: status_lancamento; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_lancamento AS ENUM (
    'PAGO',
    'PENDENTE'
);


--
-- Name: tipo_conta; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_conta AS ENUM (
    'CORRENTE',
    'POUPANCA',
    'INVESTIMENTO',
    'CARTEIRA'
);


--
-- Name: tipo_lancamento; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_lancamento AS ENUM (
    'ENTRADA',
    'SAIDA',
    'SAIDA_FIXA',
    'SAIDA_VARIAVEL'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: cartao; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cartao (
    id_cartao integer NOT NULL,
    id_user integer NOT NULL,
    nome character varying(80) NOT NULL,
    tipo character varying(20) NOT NULL,
    limite numeric(12,2),
    data_fechamento date,
    data_vencimento date,
    CONSTRAINT cartao_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['CREDITO'::character varying, 'DEBITO_CREDITO'::character varying])::text[])))
);


--
-- Name: cartao_id_cartao_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cartao_id_cartao_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cartao_id_cartao_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cartao_id_cartao_seq OWNED BY public.cartao.id_cartao;


--
-- Name: categoria; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categoria (
    id_categoria integer NOT NULL,
    id_user integer NOT NULL,
    nome character varying(100) NOT NULL,
    tipo character varying NOT NULL
);


--
-- Name: categoria_id_categoria_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categoria_id_categoria_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categoria_id_categoria_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categoria_id_categoria_seq OWNED BY public.categoria.id_categoria;


--
-- Name: conta; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.conta (
    id_conta integer NOT NULL,
    id_user integer NOT NULL,
    local character varying(100) NOT NULL,
    tipo public.tipo_conta NOT NULL,
    saldo_inicial numeric(14,2) DEFAULT 0 NOT NULL,
    ativo boolean DEFAULT true NOT NULL
);


--
-- Name: conta_id_conta_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.conta_id_conta_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: conta_id_conta_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.conta_id_conta_seq OWNED BY public.conta.id_conta;


--
-- Name: lancamento; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lancamento (
    id_lancamento integer NOT NULL,
    id_user integer NOT NULL,
    id_categoria integer NOT NULL,
    id_conta integer,
    descricao character varying(255),
    valor numeric(14,2) NOT NULL,
    tipo public.tipo_lancamento NOT NULL,
    natureza public.natureza_lancamento NOT NULL,
    meio_pagamento public.meio_pagamento,
    recorrente boolean DEFAULT false NOT NULL,
    status public.status_lancamento NOT NULL,
    data_competencia date NOT NULL,
    data_pagamento date,
    dt_criacao timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_cartao integer,
    grupo_parcelas uuid,
    parcela_atual integer,
    total_parcelas integer,
    CONSTRAINT lancamento_valor_check CHECK ((valor > (0)::numeric))
);


--
-- Name: lancamento_id_lancamento_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.lancamento_id_lancamento_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: lancamento_id_lancamento_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.lancamento_id_lancamento_seq OWNED BY public.lancamento.id_lancamento;


--
-- Name: pessoa; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pessoa (
    id_pessoa integer NOT NULL,
    nome character varying(100) NOT NULL,
    cpf character(11) NOT NULL,
    email character varying(150) NOT NULL,
    data_nascimento date NOT NULL
);


--
-- Name: pessoa_id_pessoa_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pessoa_id_pessoa_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pessoa_id_pessoa_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pessoa_id_pessoa_seq OWNED BY public.pessoa.id_pessoa;


--
-- Name: usuario; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuario (
    id_user integer NOT NULL,
    id_pessoa integer NOT NULL,
    password character varying(255) NOT NULL,
    dt_criacao timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: usuario_id_user_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuario_id_user_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuario_id_user_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuario_id_user_seq OWNED BY public.usuario.id_user;


--
-- Name: cartao id_cartao; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cartao ALTER COLUMN id_cartao SET DEFAULT nextval('public.cartao_id_cartao_seq'::regclass);


--
-- Name: categoria id_categoria; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categoria ALTER COLUMN id_categoria SET DEFAULT nextval('public.categoria_id_categoria_seq'::regclass);


--
-- Name: conta id_conta; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conta ALTER COLUMN id_conta SET DEFAULT nextval('public.conta_id_conta_seq'::regclass);


--
-- Name: lancamento id_lancamento; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lancamento ALTER COLUMN id_lancamento SET DEFAULT nextval('public.lancamento_id_lancamento_seq'::regclass);


--
-- Name: pessoa id_pessoa; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pessoa ALTER COLUMN id_pessoa SET DEFAULT nextval('public.pessoa_id_pessoa_seq'::regclass);


--
-- Name: usuario id_user; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuario ALTER COLUMN id_user SET DEFAULT nextval('public.usuario_id_user_seq'::regclass);


--
-- Name: cartao cartao_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cartao
    ADD CONSTRAINT cartao_pkey PRIMARY KEY (id_cartao);


--
-- Name: categoria categoria_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_pkey PRIMARY KEY (id_categoria);


--
-- Name: conta conta_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conta
    ADD CONSTRAINT conta_pkey PRIMARY KEY (id_conta);


--
-- Name: lancamento lancamento_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lancamento
    ADD CONSTRAINT lancamento_pkey PRIMARY KEY (id_lancamento);


--
-- Name: pessoa pessoa_cpf_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pessoa
    ADD CONSTRAINT pessoa_cpf_key UNIQUE (cpf);


--
-- Name: pessoa pessoa_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pessoa
    ADD CONSTRAINT pessoa_email_key UNIQUE (email);


--
-- Name: pessoa pessoa_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pessoa
    ADD CONSTRAINT pessoa_pkey PRIMARY KEY (id_pessoa);


--
-- Name: categoria unq_categoria_usuario_nome; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT unq_categoria_usuario_nome UNIQUE (id_user, nome);


--
-- Name: usuario usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_pkey PRIMARY KEY (id_user);


--
-- Name: idx_lancamento_categoria; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lancamento_categoria ON public.lancamento USING btree (id_categoria);


--
-- Name: idx_lancamento_conta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lancamento_conta ON public.lancamento USING btree (id_conta);


--
-- Name: idx_lancamento_user_data; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lancamento_user_data ON public.lancamento USING btree (id_user, data_competencia);


--
-- Name: cartao cartao_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cartao
    ADD CONSTRAINT cartao_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.usuario(id_user);


--
-- Name: categoria fk_categoria_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT fk_categoria_usuario FOREIGN KEY (id_user) REFERENCES public.usuario(id_user) ON DELETE CASCADE;


--
-- Name: conta fk_conta_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conta
    ADD CONSTRAINT fk_conta_usuario FOREIGN KEY (id_user) REFERENCES public.usuario(id_user) ON DELETE CASCADE;


--
-- Name: lancamento fk_lancamento_categoria; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lancamento
    ADD CONSTRAINT fk_lancamento_categoria FOREIGN KEY (id_categoria) REFERENCES public.categoria(id_categoria);


--
-- Name: lancamento fk_lancamento_conta; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lancamento
    ADD CONSTRAINT fk_lancamento_conta FOREIGN KEY (id_conta) REFERENCES public.conta(id_conta);


--
-- Name: lancamento fk_lancamento_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lancamento
    ADD CONSTRAINT fk_lancamento_usuario FOREIGN KEY (id_user) REFERENCES public.usuario(id_user) ON DELETE CASCADE;


--
-- Name: usuario fk_usuario_pessoa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT fk_usuario_pessoa FOREIGN KEY (id_pessoa) REFERENCES public.pessoa(id_pessoa) ON DELETE CASCADE;


--
-- Name: lancamento lancamento_id_cartao_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lancamento
    ADD CONSTRAINT lancamento_id_cartao_fkey FOREIGN KEY (id_cartao) REFERENCES public.cartao(id_cartao);


--
-- PostgreSQL database dump complete
--


