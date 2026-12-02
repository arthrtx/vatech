# vatech

Gestão de férias, ausências e licenças da equipa. Só website: Next.js (`frontend/`) a falar com uma API Laravel (`backend/`), base de dados MySQL.

## Estado

O projecto corre **só local**. Não há versão online (D24 em `docs/DECISIONS.md`); quem o for alojar noutro sítio tem de criar API, site e base de dados.

## Programar no PC

Precisa de Git, Node e Docker Desktop. Duplo clique em `iniciar-local.bat` na raiz: faz `git pull`, instala as dependências, sobe a API e um MySQL local em Docker, sobe o web e abre http://localhost:3000.

A versão local usa a sua própria base de dados, separada da online. O que se cria no PC não aparece no site e vice-versa.

### Contas de teste (só local)

| Papel | Email | Password |
|---|---|---|
| Admin (dono) | `admin@vatech.test` | `password` |
| Funcionário | `funcionario@teste.com` | `password` |
| Estagiário | `estagiario@teste.com` | `password` |

Criadas pelo seeder (`database/seeders/DatabaseSeeder.php`) quando a API local arranca.

### Endereços locais

- Web: http://localhost:3000
- API: http://localhost:8000/api (contrato em `docs/API-CONTRATO.md`)
- phpMyAdmin: http://localhost:8080 (MySQL no host em `127.0.0.1:3307`). O `iniciar-local.bat` não o sobe; para o iniciar: `docker compose up -d phpmyadmin`

## Documentação

- `docs/PRD.md`: o produto
- `docs/DECISIONS.md`: decisões e porquês
- `docs/DESIGN.md`: design
- `PROGRESSO.md`: estado atual
