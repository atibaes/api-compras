# API de Compras

## Descrição

API REST em JavaScript (Node.js + Express) para controle de compras. Uma **compra** é uma lista de produtos e suas quantidades que o usuário paga para levar para casa.

Principais características:

- Autenticação com **tokens JWT** (`Authorization: Bearer <token>`)
- **Banco de dados em memória**: nada para instalar. Os dados de teste são recriados a cada inicialização.
- Arquitetura em camadas: **Server → Controllers → Middlewares → Services → Models → Repositories**
- Documentação **Swagger/OpenAPI** servida pela própria API
- **Logs por camada** em arquivos JSON Lines, com `requestId` para rastrear uma requisição de ponta a ponta
- Endpoint **`/health`** para verificar se a API está de pé e saudável

### Estrutura de pastas

```
src/
├── server.js                 # Server: cria o app Express, registra middlewares e controllers, sobe o servidor
├── config/index.js           # Configurações (porta, segredo JWT, logs)
├── controllers/              # Controllers: rotas e verbos são registrados diretamente aqui
│   ├── authController.js     #   POST /auth/register, POST /auth/login
│   ├── productController.js  #   GET /products, GET /products/:id
│   ├── purchaseController.js #   POST /purchases, GET /purchases, GET /purchases/:id
│   ├── healthController.js   #   GET /health
│   └── docsController.js     #   GET /docs, GET /docs.json
├── middlewares/              # Middlewares: log de requisições, autenticação JWT, tratamento de erros
├── services/                 # Services: regras de negócio
├── models/                   # Models: entidades e validações
├── repositories/             # Repositories: acesso ao banco em memória
├── database/                 # Banco em memória e seed (dados de teste)
├── docs/swagger.json         # Especificação OpenAPI 3
└── utils/                    # Logger e classe de erro de negócio (AppError)
```

## Como instalar

Pré-requisito: **Node.js 18 ou superior**.

```powershell
npm install
```

Crie o arquivo `.env` na raiz a partir do modelo e ajuste os valores (principalmente `JWT_SECRET`):

```powershell
Copy-Item .env.example .env
```

```powershell
npm start
```

Para desenvolvimento, com reinício automático a cada alteração:

```powershell
npm run dev
```

A API sobe em `http://localhost:3000`.

### Variáveis de ambiente (arquivo `.env`)

Ficam no arquivo `.env` da raiz, que não vai para o git. O modelo está em `.env.example`.

| Variável         | Padrão                            | Descrição                                   |
| ---------------- | --------------------------------- | ------------------------------------------- |
| `BASE_URL`       | (obrigatória nos testes)          | URL da API usada pelos testes automatizados |
| `TEST_USER_EMAIL` | (obrigatória nos testes)         | Usuário usado pelos testes para login       |
| `TEST_USER_PASSWORD` | (obrigatória nos testes)      | Senha desse usuário                         |
| `PORT`           | `3000`                            | Porta HTTP                                  |
| `JWT_SECRET`     | `troque-este-segredo-em-producao` | Segredo para assinar os tokens              |
| `JWT_EXPIRES_IN` | `1h`                              | Validade do token (formato `1h`, `30m`...)  |
| `LOG_LEVEL`      | `debug`                           | Nível mínimo: `debug`, `info`, `warn`, `error` |
| `LOG_DIR`        | `./logs`                          | Pasta onde os logs são gravados             |

## Endpoints

| Método | Rota               | Auth | Descrição                                     |
| ------ | ------------------ | ---- | --------------------------------------------- |
| GET    | `/health`          | Não  | Status da API (200 `UP` / 503 `DOWN`)         |
| GET    | `/docs`            | Não  | Swagger UI                                    |
| GET    | `/docs.json`       | Não  | Especificação OpenAPI em JSON                 |
| POST   | `/auth/register`   | Não  | Cadastro de usuário                           |
| POST   | `/auth/login`      | Não  | Login. Retorna o token JWT                    |
| GET    | `/products`        | Não  | Lista os produtos                             |
| GET    | `/products/:id`    | Não  | Detalha um produto                            |
| POST   | `/purchases`       | Sim  | Realiza uma compra                            |
| GET    | `/purchases`       | Sim  | Lista as compras do usuário autenticado       |
| GET    | `/purchases/:id`   | Sim  | Detalha uma compra do usuário autenticado     |

### Exemplos

**Cadastro**

```http
POST /auth/register
Content-Type: application/json

{ "name": "Diego Alves", "email": "diego@teste.com", "password": "senha123" }
```

→ `201 Created` com `{ id, name, email, createdAt }`

**Login**

```http
POST /auth/login
Content-Type: application/json

{ "email": "ana@teste.com", "password": "senha123" }
```

→ `200 OK` com `{ token, tokenType: "Bearer", expiresIn, user }`

**Realizar compra**

```http
POST /purchases
Authorization: Bearer <token>
Content-Type: application/json

{ "items": [ { "productId": 1, "quantity": 2 }, { "productId": 4, "quantity": 3 } ] }
```

→ `201 Created` (header `Location: /purchases/{id}`)

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    { "productId": 1, "productName": "Arroz 5kg", "unitPrice": 27.9, "quantity": 2, "subtotal": 55.8 },
    { "productId": 4, "productName": "Leite 1L", "unitPrice": 5.29, "quantity": 3, "subtotal": 15.87 }
  ],
  "total": 71.67,
  "status": "CONCLUIDA",
  "createdAt": "2026-12-01T12:00:00.000Z"
}
```

Regras da compra:

- Todos os itens e o estoque são validados **antes** de qualquer alteração. Se um item falhar, nada é gravado.
- Itens repetidos com o mesmo `productId` são somados.
- Ao concluir, o estoque dos produtos é baixado.
- Um usuário só enxerga as próprias compras. A compra de outro usuário retorna 404.

### Formato de erro

Todos os erros seguem o mesmo formato:

```json
{ "error": { "message": "Estoque insuficiente", "details": [ ... ], "requestId": "6f1c2e0a-..." } }
```

| Status | Quando                                                          |
| ------ | --------------------------------------------------------------- |
| 400    | Dados inválidos ou JSON malformado                              |
| 401    | Token ausente, inválido ou expirado, ou credenciais inválidas   |
| 404    | Produto, compra ou rota inexistente                             |
| 409    | Email já cadastrado ou estoque insuficiente                     |
| 500    | Erro inesperado (detalhes apenas no log)                        |

## Dados de teste

Carregados automaticamente ao iniciar a API.

### Usuários

| ID | Nome         | Email             | Senha      |
| -- | ------------ | ----------------- | ---------- |
| 1  | Ana Souza    | `ana@teste.com`   | `senha123` |
| 2  | Bruno Lima   | `bruno@teste.com` | `senha123` |
| 3  | Carla Mendes | `carla@teste.com` | `senha123` |

### Produtos

O estoque abaixo já considera as compras de teste.

| ID | Nome            | Preço (R$) | Estoque |
| -- | --------------- | ---------- | ------- |
| 1  | Arroz 5kg       | 27,90      | 49      |
| 2  | Feijão 1kg      | 8,49       | 78      |
| 3  | Café 500g       | 18,75      | 39      |
| 4  | Leite 1L        | 5,29       | 114     |
| 5  | Azeite 500ml    | 39,90      | 24      |
| 6  | Sabão em pó 1kg | 14,99      | 28      |
| 7  | Chocolate 90g   | 6,50       | 3 (útil para testar estoque insuficiente) |

### Compras

| ID | Usuário | Itens                                         | Total (R$) |
| -- | ------- | --------------------------------------------- | ---------- |
| 1  | Ana     | 1× Arroz, 2× Feijão, 6× Leite                 | 76,62      |
| 2  | Ana     | 1× Café                                       | 18,75      |
| 3  | Bruno   | 1× Azeite, 2× Sabão em pó                     | 69,88      |

Carla não tem compras, o que é útil para testar listagem vazia.

## Logs

Cada evento interno é registrado no console e em `logs/` (formato JSON Lines, um JSON por linha):

| Arquivo                | Conteúdo                                 |
| ---------------------- | ---------------------------------------- |
| `app.log`              | Todos os eventos                         |
| `error.log`            | Apenas erros                             |
| `server.log`           | Camada Server (inicialização, encerramento, exceções não tratadas) |
| `controller.log`       | Camada Controllers                       |
| `middleware.log`       | Camada Middlewares (entrada e saída de requisições, autenticação, erros tratados) |
| `service.log`          | Camada Services (regras de negócio)      |
| `model.log`            | Camada Models (falhas de validação)      |
| `repository.log`       | Camada Repositories (leituras e escritas)|
| `database.log`         | Banco em memória e seed                  |

Toda resposta traz o header `X-Request-Id`, e todo erro traz o campo `requestId`. Para investigar uma requisição, busque esse id nos logs:

```powershell
Select-String -Path logs\app.log -Pattern "<requestId>"
```

## Testes automatizados

Testes de contrato da API: cada caso envia uma requisição e verifica o status code, o `Content-Type` JSON e se o corpo da resposta segue o JSON Schema documentado no Swagger (`src/docs/swagger.json`) para aquela operação e status. São os mesmos 23 casos da verificação manual de JSON Schema.

**Ferramentas:** Mocha (escrita e execução), Chai (asserções), Supertest (requisições), Ajv (validação de JSON Schema) e Mochawesome (relatório HTML).

### Como executar

A API precisa estar no ar no endereço `BASE_URL` do `.env`. Em um terminal:

```powershell
npm start
```

Em outro terminal, rode todos os testes:

```powershell
npm test
```

Ou só um módulo: `npm run test:health`, `npm run test:auth`, `npm run test:products` ou `npm run test:purchases`.

O relatório HTML é gerado em `reports/relatorio-testes.html`.

### Estrutura

```
test/
├── health/health.test.js         # GET /health (CT01–CT02)
├── auth/register.test.js         # POST /auth/register (CT03–CT05)
├── auth/login.test.js            # POST /auth/login (CT06–CT08)
├── products/products.test.js     # GET /products e /products/{id} (CT09–CT12)
├── purchases/purchases.test.js   # POST/GET /purchases e GET /purchases/{id} (CT13–CT23)
├── fixtures/                     # Massa de dados em JSON (auth, products, purchases)
└── helpers/
    ├── env.js                    # Lê o .env (BASE_URL, usuário de teste)
    ├── api.js                    # Cliente HTTP (Supertest) apontando para BASE_URL
    ├── auth.js                   # login(), getToken() e authHeader()
    ├── schema.js                 # Busca o schema no Swagger e valida o corpo (Ajv + Chai)
    ├── assertions.js             # runContractCase(): status + Content-Type + schema, e anexa os dados ao relatório
    ├── data.js                   # Geração de dados únicos (email)
    └── hooks.js                  # Antes de tudo, confere se a API está no ar
```

Observações:

- O CT02 (`GET /health` → 503) aparece como **pendente**, porque não há como provocar essa resposta por requisição.
- Os testes alteram o banco em memória: criam um usuário (CT03) e uma compra (CT13), baixando o estoque dos produtos 2 e 4. Reinicie a API para voltar aos dados de teste originais.

## Pipeline (GitHub Actions)

O workflow [`.github/workflows/testes.yml`](.github/workflows/testes.yml) roda os testes automatizados sempre que um **pull request para a `main`** é aberto ou atualizado. Também dá para rodar manualmente na aba **Actions** (botão *Run workflow*).

Passo a passo:

1. Clona o projeto
2. Instala as dependências (`npm ci`)
3. Inicia a API em segundo plano, com um `JWT_SECRET` aleatório gerado a cada execução
4. Consulta `GET /health` a cada 1 segundo até a API responder `UP` (desiste após 60 segundos)
5. Executa `npm test`

Se algum teste falhar, a pipeline falha. O relatório do Mochawesome e o log da API ficam disponíveis como *artifacts* na página da execução.

Para que uma pipeline com falha **impeça o merge**, a branch `main` precisa de uma regra de proteção exigindo o check **"Testes de contrato da API"** (em *Settings → Rules → Rulesets* ou *Settings → Branches*).

## URLs importantes

| Recurso          | URL                                |
| ---------------- | ---------------------------------- |
| API              | http://localhost:3000              |
| Health check     | http://localhost:3000/health       |
| Swagger UI       | http://localhost:3000/docs         |
| OpenAPI (JSON)   | http://localhost:3000/docs.json    |

## Notas finais

- **Dados voláteis:** o banco é em memória. Ao reiniciar a API, cadastros e compras feitos durante a execução são perdidos e os dados de teste voltam ao estado inicial.
- **Segurança:** as senhas são armazenadas com hash bcrypt e nunca são retornadas pela API. Em produção, defina um `JWT_SECRET` forte por variável de ambiente.
- As pastas `logs/`, `reports/` e `relatorios/` e o arquivo `.env` estão no `.gitignore`: relatórios são gerados localmente ou baixados como artifacts da pipeline.
