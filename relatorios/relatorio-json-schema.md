# Relatório de testes: conformidade das respostas com o JSON Schema do Swagger

- **API:** http://localhost:3000
- **Contrato:** `src/docs/swagger.json` (OpenAPI 3.0.3)
- **Data da execução:** 2026-12-04T23:16:38.377Z
- **Validador:** Ajv 8 (JSON Schema) com ajv-formats, usando os schemas do Swagger com todos os `$ref` resolvidos

## Resumo

| Resultado | Quantidade |
| --- | --- |
| Passou | 22 |
| Falhou | 0 |
| Não executado | 1 |
| **Total** | **23** |

## Possíveis erros identificados no contrato (visão geral)

Nenhuma resposta violou o schema. Os testes de sanidade abaixo confirmam se o contrato é rígido o bastante para detectar respostas incorretas.

- **Campos obrigatórios (`required`).** Teste de sanidade: um objeto vazio `{}` como `Product` → ✅ rejeitado.
- **Campos não documentados (`additionalProperties: false`).** Teste de sanidade: um `User` com `passwordHash` exposto → ✅ rejeitado.
- **Tipo de `error.details`.** Teste de sanidade: `details: 12345` → ✅ rejeitado. O campo é opcional e, quando presente, deve ser uma lista de textos (validações, ex.: CT04) ou uma lista de `ItemError` (erros de compra, ex.: CT16 e CT17).
- **`GET /health` → 503 não foi executado.** O Swagger documenta essa resposta, mas ela não pode ser provocada por requisição sem alterar a aplicação. O schema esperado é o mesmo do 200 (`Health`).
- **Fora do escopo (não é JSON Schema do corpo):** o header `Location` documentado para `POST /purchases` → 201 não foi verificado. A rota `/docs`, por não estar no Swagger, também ficou de fora.
- **Efeito colateral dos testes:** CT03 cadastrou um usuário novo e CT13 criou uma compra (com baixa de estoque dos produtos 2 e 4) no banco em memória. Tudo volta ao estado inicial quando a API é reiniciada.

## Casos de teste registrados

Um caso por combinação de operação (verbo + endpoint) e status code documentado no Swagger.

| ID | Operação | Status esperado | Status recebido | Resultado |
| --- | --- | --- | --- | --- |
| CT01 | `GET /health` | 200 | 200 | PASSOU |
| CT02 | `GET /health` | 503 | — | NÃO EXECUTADO |
| CT03 | `POST /auth/register` | 201 | 201 | PASSOU |
| CT04 | `POST /auth/register` | 400 | 400 | PASSOU |
| CT05 | `POST /auth/register` | 409 | 409 | PASSOU |
| CT06 | `POST /auth/login` | 200 | 200 | PASSOU |
| CT07 | `POST /auth/login` | 400 | 400 | PASSOU |
| CT08 | `POST /auth/login` | 401 | 401 | PASSOU |
| CT09 | `GET /products` | 200 | 200 | PASSOU |
| CT10 | `GET /products/{id}` | 200 | 200 | PASSOU |
| CT11 | `GET /products/{id}` | 400 | 400 | PASSOU |
| CT12 | `GET /products/{id}` | 404 | 404 | PASSOU |
| CT13 | `POST /purchases` | 201 | 201 | PASSOU |
| CT14 | `POST /purchases` | 400 | 400 | PASSOU |
| CT15 | `POST /purchases` | 401 | 401 | PASSOU |
| CT16 | `POST /purchases` | 404 | 404 | PASSOU |
| CT17 | `POST /purchases` | 409 | 409 | PASSOU |
| CT18 | `GET /purchases` | 200 | 200 | PASSOU |
| CT19 | `GET /purchases` | 401 | 401 | PASSOU |
| CT20 | `GET /purchases/{id}` | 200 | 200 | PASSOU |
| CT21 | `GET /purchases/{id}` | 400 | 400 | PASSOU |
| CT22 | `GET /purchases/{id}` | 401 | 401 | PASSOU |
| CT23 | `GET /purchases/{id}` | 404 | 404 | PASSOU |

## Detalhamento

### CT01: `GET /health` → 200 (PASSOU)

*Descrição no Swagger:* API saudável

**1) Requisição enviada**

```http
GET http://localhost:3000/health
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "status",
    "timestamp",
    "startedAt",
    "uptimeSeconds",
    "checks"
  ],
  "additionalProperties": false,
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "UP",
        "DOWN"
      ]
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "startedAt": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer",
      "minimum": 0
    },
    "checks": {
      "type": "object",
      "required": [
        "database",
        "memory"
      ],
      "additionalProperties": false,
      "properties": {
        "database": {
          "type": "object",
          "required": [
            "status",
            "records"
          ],
          "additionalProperties": false,
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "UP",
                "DOWN"
              ]
            },
            "records": {
              "type": "object",
              "required": [
                "users",
                "products",
                "purchases"
              ],
              "additionalProperties": false,
              "properties": {
                "users": {
                  "type": "integer",
                  "minimum": 0
                },
                "products": {
                  "type": "integer",
                  "minimum": 0
                },
                "purchases": {
                  "type": "integer",
                  "minimum": 0
                }
              }
            }
          }
        },
        "memory": {
          "type": "object",
          "required": [
            "rssMB",
            "heapUsedMB"
          ],
          "additionalProperties": false,
          "properties": {
            "rssMB": {
              "type": "number",
              "minimum": 0
            },
            "heapUsedMB": {
              "type": "number",
              "minimum": 0
            }
          }
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "status": "UP",
  "timestamp": "2026-12-04T23:16:37.313Z",
  "startedAt": "2026-12-04T23:16:22.747Z",
  "uptimeSeconds": 17,
  "checks": {
    "database": {
      "status": "UP",
      "records": {
        "users": 3,
        "products": 7,
        "purchases": 3
      }
    },
    "memory": {
      "rssMB": 55.4,
      "heapUsedMB": 9.5
    }
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT02: `GET /health` → 503 (NÃO EXECUTADO)

*Descrição no Swagger:* API com problemas

**1) Requisição enviada**

_Não enviada._ Não executável via requisição: o 503 só ocorre se o banco em memória estiver indisponível, e provocar isso exigiria alterar a aplicação.

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "status",
    "timestamp",
    "startedAt",
    "uptimeSeconds",
    "checks"
  ],
  "additionalProperties": false,
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "UP",
        "DOWN"
      ]
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "startedAt": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer",
      "minimum": 0
    },
    "checks": {
      "type": "object",
      "required": [
        "database",
        "memory"
      ],
      "additionalProperties": false,
      "properties": {
        "database": {
          "type": "object",
          "required": [
            "status",
            "records"
          ],
          "additionalProperties": false,
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "UP",
                "DOWN"
              ]
            },
            "records": {
              "type": "object",
              "required": [
                "users",
                "products",
                "purchases"
              ],
              "additionalProperties": false,
              "properties": {
                "users": {
                  "type": "integer",
                  "minimum": 0
                },
                "products": {
                  "type": "integer",
                  "minimum": 0
                },
                "purchases": {
                  "type": "integer",
                  "minimum": 0
                }
              }
            }
          }
        },
        "memory": {
          "type": "object",
          "required": [
            "rssMB",
            "heapUsedMB"
          ],
          "additionalProperties": false,
          "properties": {
            "rssMB": {
              "type": "number",
              "minimum": 0
            },
            "heapUsedMB": {
              "type": "number",
              "minimum": 0
            }
          }
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

_Nenhuma resposta: caso não executado._

**4) Possíveis erros identificados**

- Caso não executado (ver item 1).

### CT03: `POST /auth/register` → 201 (PASSOU)

*Descrição no Swagger:* Usuário cadastrado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Teste Schema",
  "email": "schema.1796426197172@teste.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "id",
    "name",
    "email",
    "createdAt"
  ],
  "additionalProperties": false,
  "properties": {
    "id": {
      "type": "integer",
      "minimum": 1
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string",
      "format": "email"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 201, `application/json; charset=utf-8`)

```json
{
  "id": 4,
  "name": "Teste Schema",
  "email": "schema.1796426197172@teste.com",
  "createdAt": "2026-12-04T23:16:37.593Z"
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT04: `POST /auth/register` → 400 (PASSOU)

*Descrição no Swagger:* Requisição inválida

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "T",
  "email": "email-invalido",
  "password": "1"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Dados de cadastro inválidos",
    "details": [
      "name deve ter ao menos 2 caracteres",
      "email inválido",
      "password deve ter ao menos 6 caracteres"
    ],
    "requestId": "206a4d84-08c9-425b-a860-bb7df56bfc74"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT05: `POST /auth/register` → 409 (PASSOU)

*Descrição no Swagger:* Email já cadastrado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Ana Souza",
  "email": "ana@teste.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 409, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Email já cadastrado",
    "requestId": "e54aeb90-7662-4a0e-8f65-3aaec3178ec4"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT06: `POST /auth/login` → 200 (PASSOU)

*Descrição no Swagger:* Login realizado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "token",
    "tokenType",
    "expiresIn",
    "user"
  ],
  "additionalProperties": false,
  "properties": {
    "token": {
      "type": "string"
    },
    "tokenType": {
      "type": "string",
      "enum": [
        "Bearer"
      ]
    },
    "expiresIn": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "required": [
        "id",
        "name",
        "email",
        "createdAt"
      ],
      "additionalProperties": false,
      "properties": {
        "id": {
          "type": "integer",
          "minimum": 1
        },
        "name": {
          "type": "string"
        },
        "email": {
          "type": "string",
          "format": "email"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJhbmFAdGVzdGUuY29tIiwibmFtZSI6IkFuYSBTb3V6YSIsImlhdCI6MTc5NjQyNjE5NywiZXhwIjoxNzk2NDI5Nzk3fQ.s_AwKkpp5JA8A3v34lIRP1C8xJT8M0tx3f9ow9j7OvM",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Ana Souza",
    "email": "ana@teste.com",
    "createdAt": "2026-12-04T23:16:22.899Z"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT07: `POST /auth/login` → 400 (PASSOU)

*Descrição no Swagger:* Requisição inválida

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@teste.com"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "email e password são obrigatórios",
    "requestId": "e102685c-da5f-4b13-b7cb-7b73772c5237"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT08: `POST /auth/login` → 401 (PASSOU)

*Descrição no Swagger:* Credenciais inválidas

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "senhaErrada"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Credenciais inválidas",
    "requestId": "a1238498-194e-40a2-bcc2-c60e150ef668"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT09: `GET /products` → 200 (PASSOU)

*Descrição no Swagger:* Lista de produtos

**1) Requisição enviada**

```http
GET http://localhost:3000/products
```

**2) JSON Schema esperado**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "required": [
      "id",
      "name",
      "description",
      "price",
      "stock"
    ],
    "additionalProperties": false,
    "properties": {
      "id": {
        "type": "integer",
        "minimum": 1
      },
      "name": {
        "type": "string"
      },
      "description": {
        "type": "string"
      },
      "price": {
        "type": "number",
        "format": "double",
        "minimum": 0
      },
      "stock": {
        "type": "integer",
        "minimum": 0
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
[
  {
    "id": 1,
    "name": "Arroz 5kg",
    "description": "Arroz branco tipo 1",
    "price": 27.9,
    "stock": 49
  },
  {
    "id": 2,
    "name": "Feijão 1kg",
    "description": "Feijão carioca",
    "price": 8.49,
    "stock": 78
  },
  {
    "id": 3,
    "name": "Café 500g",
    "description": "Café torrado e moído",
    "price": 18.75,
    "stock": 39
  },
  {
    "id": 4,
    "name": "Leite 1L",
    "description": "Leite integral UHT",
    "price": 5.29,
    "stock": 114
  },
  {
    "id": 5,
    "name": "Azeite 500ml",
    "description": "Azeite de oliva extra virgem",
    "price": 39.9,
    "stock": 24
  },
  {
    "id": 6,
    "name": "Sabão em pó 1kg",
    "description": "Sabão em pó para roupas",
    "price": 14.99,
    "stock": 28
  },
  {
    "id": 7,
    "name": "Chocolate 90g",
    "description": "Chocolate ao leite",
    "price": 6.5,
    "stock": 3
  }
]
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT10: `GET /products/{id}` → 200 (PASSOU)

*Descrição no Swagger:* Produto encontrado

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "id",
    "name",
    "description",
    "price",
    "stock"
  ],
  "additionalProperties": false,
  "properties": {
    "id": {
      "type": "integer",
      "minimum": 1
    },
    "name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "price": {
      "type": "number",
      "format": "double",
      "minimum": 0
    },
    "stock": {
      "type": "integer",
      "minimum": 0
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "id": 1,
  "name": "Arroz 5kg",
  "description": "Arroz branco tipo 1",
  "price": 27.9,
  "stock": 49
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT11: `GET /products/{id}` → 400 (PASSOU)

*Descrição no Swagger:* Requisição inválida

**1) Requisição enviada**

```http
GET http://localhost:3000/products/abc
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Id de produto inválido",
    "requestId": "1fe96a4a-a731-4b76-99e2-da18e342f7ae"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT12: `GET /products/{id}` → 404 (PASSOU)

*Descrição no Swagger:* Recurso não encontrado

**1) Requisição enviada**

```http
GET http://localhost:3000/products/9999
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Produto não encontrado",
    "requestId": "d00778b3-0eee-4897-9eaf-0aeb63f26521"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT13: `POST /purchases` → 201 (PASSOU)

*Descrição no Swagger:* Compra realizada

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
Content-Type: application/json

{
  "items": [
    {
      "productId": 2,
      "quantity": 1
    },
    {
      "productId": 4,
      "quantity": 2
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "id",
    "userId",
    "items",
    "total",
    "status",
    "createdAt"
  ],
  "additionalProperties": false,
  "properties": {
    "id": {
      "type": "integer",
      "minimum": 1
    },
    "userId": {
      "type": "integer",
      "minimum": 1
    },
    "items": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": [
          "productId",
          "productName",
          "unitPrice",
          "quantity",
          "subtotal"
        ],
        "additionalProperties": false,
        "properties": {
          "productId": {
            "type": "integer",
            "minimum": 1
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number",
            "minimum": 0
          },
          "quantity": {
            "type": "integer",
            "minimum": 1
          },
          "subtotal": {
            "type": "number",
            "minimum": 0
          }
        }
      }
    },
    "total": {
      "type": "number",
      "minimum": 0
    },
    "status": {
      "type": "string",
      "enum": [
        "CONCLUIDA"
      ]
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 201, `application/json; charset=utf-8`)

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    {
      "productId": 2,
      "productName": "Feijão 1kg",
      "unitPrice": 8.49,
      "quantity": 1,
      "subtotal": 8.49
    },
    {
      "productId": 4,
      "productName": "Leite 1L",
      "unitPrice": 5.29,
      "quantity": 2,
      "subtotal": 10.58
    }
  ],
  "total": 19.07,
  "status": "CONCLUIDA",
  "createdAt": "2026-12-04T23:16:38.245Z"
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT14: `POST /purchases` → 400 (PASSOU)

*Descrição no Swagger:* Requisição inválida

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
Content-Type: application/json

{
  "items": []
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "items deve ser uma lista com ao menos um produto",
    "requestId": "625f49e0-54e6-44f2-840e-32f0f3507f71"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT15: `POST /purchases` → 401 (PASSOU)

*Descrição no Swagger:* Token ausente, inválido ou expirado

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Token de autenticação não informado",
    "requestId": "3642bd11-53af-4045-99c0-033d4887fd2a"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT16: `POST /purchases` → 404 (PASSOU)

*Descrição no Swagger:* Um ou mais produtos não existem

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
Content-Type: application/json

{
  "items": [
    {
      "productId": 9999,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Um ou mais produtos não existem",
    "details": [
      {
        "productId": 9999,
        "error": "Produto não encontrado"
      }
    ],
    "requestId": "34d836b4-03c6-4c89-b971-13167144c139"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT17: `POST /purchases` → 409 (PASSOU)

*Descrição no Swagger:* Estoque insuficiente

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
Content-Type: application/json

{
  "items": [
    {
      "productId": 7,
      "quantity": 1000
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 409, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Estoque insuficiente",
    "details": [
      {
        "productId": 7,
        "error": "Estoque insuficiente",
        "requested": 1000,
        "available": 3
      }
    ],
    "requestId": "17b17770-7c60-41ee-8034-bea157040c65"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT18: `GET /purchases` → 200 (PASSOU)

*Descrição no Swagger:* Lista de compras

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
```

**2) JSON Schema esperado**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "required": [
      "id",
      "userId",
      "items",
      "total",
      "status",
      "createdAt"
    ],
    "additionalProperties": false,
    "properties": {
      "id": {
        "type": "integer",
        "minimum": 1
      },
      "userId": {
        "type": "integer",
        "minimum": 1
      },
      "items": {
        "type": "array",
        "minItems": 1,
        "items": {
          "type": "object",
          "required": [
            "productId",
            "productName",
            "unitPrice",
            "quantity",
            "subtotal"
          ],
          "additionalProperties": false,
          "properties": {
            "productId": {
              "type": "integer",
              "minimum": 1
            },
            "productName": {
              "type": "string"
            },
            "unitPrice": {
              "type": "number",
              "minimum": 0
            },
            "quantity": {
              "type": "integer",
              "minimum": 1
            },
            "subtotal": {
              "type": "number",
              "minimum": 0
            }
          }
        }
      },
      "total": {
        "type": "number",
        "minimum": 0
      },
      "status": {
        "type": "string",
        "enum": [
          "CONCLUIDA"
        ]
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
[
  {
    "id": 1,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz 5kg",
        "unitPrice": 27.9,
        "quantity": 1,
        "subtotal": 27.9
      },
      {
        "productId": 2,
        "productName": "Feijão 1kg",
        "unitPrice": 8.49,
        "quantity": 2,
        "subtotal": 16.98
      },
      {
        "productId": 4,
        "productName": "Leite 1L",
        "unitPrice": 5.29,
        "quantity": 6,
        "subtotal": 31.74
      }
    ],
    "total": 76.62,
    "status": "CONCLUIDA",
    "createdAt": "2026-12-04T23:16:23.062Z"
  },
  {
    "id": 2,
    "userId": 1,
    "items": [
      {
        "productId": 3,
        "productName": "Café 500g",
        "unitPrice": 18.75,
        "quantity": 1,
        "subtotal": 18.75
      }
    ],
    "total": 18.75,
    "status": "CONCLUIDA",
    "createdAt": "2026-12-04T23:16:23.064Z"
  },
  {
    "id": 4,
    "userId": 1,
    "items": [
      {
        "productId": 2,
        "productName": "Feijão 1kg",
        "unitPrice": 8.49,
        "quantity": 1,
        "subtotal": 8.49
      },
      {
        "productId": 4,
        "productName": "Leite 1L",
        "unitPrice": 5.29,
        "quantity": 2,
        "subtotal": 10.58
      }
    ],
    "total": 19.07,
    "status": "CONCLUIDA",
    "createdAt": "2026-12-04T23:16:38.245Z"
  }
]
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT19: `GET /purchases` → 401 (PASSOU)

*Descrição no Swagger:* Token ausente, inválido ou expirado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Token de autenticação não informado",
    "requestId": "daf95c0c-3cb8-491b-b5b3-7f09feb7290a"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT20: `GET /purchases/{id}` → 200 (PASSOU)

*Descrição no Swagger:* Compra encontrada

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "id",
    "userId",
    "items",
    "total",
    "status",
    "createdAt"
  ],
  "additionalProperties": false,
  "properties": {
    "id": {
      "type": "integer",
      "minimum": 1
    },
    "userId": {
      "type": "integer",
      "minimum": 1
    },
    "items": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": [
          "productId",
          "productName",
          "unitPrice",
          "quantity",
          "subtotal"
        ],
        "additionalProperties": false,
        "properties": {
          "productId": {
            "type": "integer",
            "minimum": 1
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number",
            "minimum": 0
          },
          "quantity": {
            "type": "integer",
            "minimum": 1
          },
          "subtotal": {
            "type": "number",
            "minimum": 0
          }
        }
      }
    },
    "total": {
      "type": "number",
      "minimum": 0
    },
    "status": {
      "type": "string",
      "enum": [
        "CONCLUIDA"
      ]
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "id": 1,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz 5kg",
      "unitPrice": 27.9,
      "quantity": 1,
      "subtotal": 27.9
    },
    {
      "productId": 2,
      "productName": "Feijão 1kg",
      "unitPrice": 8.49,
      "quantity": 2,
      "subtotal": 16.98
    },
    {
      "productId": 4,
      "productName": "Leite 1L",
      "unitPrice": 5.29,
      "quantity": 6,
      "subtotal": 31.74
    }
  ],
  "total": 76.62,
  "status": "CONCLUIDA",
  "createdAt": "2026-12-04T23:16:23.062Z"
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.

### CT21: `GET /purchases/{id}` → 400 (PASSOU)

*Descrição no Swagger:* Requisição inválida

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/abc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Id de compra inválido",
    "requestId": "289092be-09d6-4947-b4f3-19f762d64ca5"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT22: `GET /purchases/{id}` → 401 (PASSOU)

*Descrição no Swagger:* Token ausente, inválido ou expirado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer token-invalido
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Token inválido",
    "requestId": "8d334bfa-dd4d-4075-a3d5-de777afba279"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.

### CT23: `GET /purchases/{id}` → 404 (PASSOU)

*Descrição no Swagger:* Recurso não encontrado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/9999
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR…(token JWT)
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "details": {
          "description": "Opcional. Lista de mensagens de validação (400) ou lista de itens com problema (404/409 em POST /purchases).",
          "oneOf": [
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              }
            },
            {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "description": "Problema com um item da compra. 'requested' e 'available' só aparecem em erros de estoque.",
                "required": [
                  "productId",
                  "error"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "error": {
                    "type": "string",
                    "enum": [
                      "Produto não encontrado",
                      "Estoque insuficiente"
                    ]
                  },
                  "requested": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "available": {
                    "type": "integer",
                    "minimum": 0
                  }
                }
              }
            }
          ]
        },
        "requestId": {
          "type": "string"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": {
    "message": "Compra não encontrada",
    "requestId": "481d2f85-f1c3-499c-8f40-d62ead25d4a8"
  }
}
```

**4) Possíveis erros identificados**

- Nenhuma violação: a resposta está em conformidade com o schema.
- Observação (não é erro): `/error/details` não veio na resposta. Isso está de acordo com o Swagger, que descreve o campo como opcional.
