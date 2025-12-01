# Projeto-Arquitetura-Web-Trabalho4
Projeto Arquitetura Web (Defesas Arquiteturais)

🧱 1. Sobre o Projeto

Este projeto implementa uma aplicação web com CRUD de usuários, autenticação por sessão e múltiplas camadas de segurança, conforme solicitado no trabalho da disciplina Arquitetura Web.

A aplicação utiliza:

Node.js + Express

MongoDB (Atlas)

Express Sessions

Helmet

Csurf

Rate Limiting

EJS como template engine

O objetivo principal é implementar e comprovar, por meio de testes, as defesas arquiteturais contra ataques comuns como força bruta, CSRF e XSS.

🔒 2. Defesas Implementadas
✔ 2.1 Rate Limiting (Express-Rate-Limit)

Protege o endpoint /login contra ataques de força bruta, limitando tentativas consecutivas.

Configuração:

5 tentativas por minuto

Após ultrapassar o limite → HTTP 429 Too Many Requests

✔ 2.2 Proteção Contra CSRF (Csurf)

Todas as rotas POST, exceto /login, exigem um token CSRF válido.
Isso impede que formulários externos executem ações no sistema.

Rotas protegidas:

/register

/users/delete/:id

/users/update/:id

✔ 2.3 Proteção Contra XSS (Cross-Site Scripting)

As views utilizam EJS com escape automático (<%= %>), impedindo execução de scripts inseridos pelo usuário.

Teste demonstrado abaixo.

✔ 2.4 Proteção de Sessão (Express-Session)

Sessão armazenada no servidor

Cookie seguro

Middleware isAuth protege rotas privadas (/users e seus derivados)

✔ 2.5 Hardening com Helmet

Aplica cabeçalhos de segurança recomendados:

Content-Security-Policy

X-Frame-Options

X-Content-Type-Options

Referrer-Policy

Strict-Transport-Security

🧪 3. Testes de Segurança (Exigidos pelo PDF)

Cada teste foi realizado conforme solicitado no trabalho, com capturas reais.

✔ 3.1 Teste 1 — Rate Limiting no /login
📌 Comando executado
for i in {1..6}; do
  curl -i -X POST http://localhost:3000/login \
       -d "email=teste@teste.com" \
       -d "senha=senhaErrada"
  echo "----------------------------"
done

📌 Resultado obtido

Tentativas 1–5 → HTTP 302, com RateLimit-Remaining diminuindo

6ª tentativa → HTTP 429 Too Many Requests

Mensagem exibida:

Muitas tentativas. Aguarde 1 minuto.


👉 Status: APROVADO

✔ 3.2 Teste 2 — POST sem CSRF em /register
📌 Comando executado
curl -X POST http://localhost:3000/register \
  -d "nome=Teste" \
  -d "email=teste@teste.com" \
  -d "senha=123" \
  -d "cargo=Aluno"

📌 Resultado obtido
ForbiddenError: invalid csrf token


👉 Status: APROVADO

✔ 3.3 Teste 3 — DELETE sem CSRF
📌 Comando executado
curl -X POST http://localhost:3000/users/delete/ID_DO_USUARIO

📌 Resultado obtido
ForbiddenError: invalid csrf token


👉 Status: APROVADO

✔ 3.4 Teste 4 — XSS com <script>alert('XSS')</script>
📌 Entrada enviada no formulário de criação de usuário
<script>alert('XSS')</script>

📌 Resultado na listagem

O nome aparece como texto literal:

<script>alert('XSS')</script>


Nenhum código foi executado. Nenhum popup foi disparado.


(Inserir imagem enviada)

👉 Status: APROVADO

🧩 4. Como Executar o Projeto
📌 1. Clonar o repositório
git clone https://github.com/usuario/projeto.git
cd projeto

📌 2. Instalar dependências
npm install

📌 3. Criar arquivo .env
MONGO_URL="sua_string_do_mongo_atlas"
SESSION_SECRET="sua_senha"

📌 4. Executar servidor
node server.js


A aplicação roda em:

http://localhost:3000

📚 5. Conclusão

Todas as defesas solicitadas no PDF foram:

✔ implementadas corretamente
✔ testadas com comandos reais
✔ validadas com sucesso

O sistema demonstra segurança contra:

Força bruta

XSS

CSRF

Acesso sem autenticação

Cabeçalhos inseguros

Este repositório cumpre integralmente o trabalho proposto.
