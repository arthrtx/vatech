# vatech

Gestão de férias, ausências e licenças da equipa. Só website: Next.js (`frontend/`) a falar com uma API Laravel (`backend/`), base de dados MySQL.

## Estado

O projecto corre **só local**. Não há versão online (D24 em `docs/DECISIONS.md`); quem o for alojar noutro sítio tem de criar API, site e base de dados.

## Programar no PC

Precisa de Git, Node e Docker Desktop. Duplo clique em `iniciar-local.bat` na raiz: faz `git pull`, instala as dependências, sobe a API e um MySQL local em Docker, sobe o web e abre http://localhost:3000.

A base de dados é local: o que se cria num PC não aparece noutro.

### Admin inicial e contas de teste (só local)

Quando a API local arranca, o `DatabaseSeeder` cria a empresa `Empresa Demo` e estas contas:

| Papel | Email | Password |
|---|---|---|
| Admin inicial | `admin@vatech.test` | `password` |
| Funcionário | `funcionario@vatech.test` | `password` |

Entre em http://localhost:3000 com o admin inicial para convidar as restantes pessoas.

### Convidar as restantes pessoas

1. Entre como admin e abra **Funcionários**.
2. Carregue em **Convidar funcionário**, preencha os dados e escolha o papel.
3. Carregue em **Criar convite**, depois em **Copiar link**, e envie o link à pessoa.
4. A pessoa abre o link e define a password. Aceita os termos e a conta fica a aguardar autorização.
5. O admin autoriza a conta em **Funcionários**, na secção **Por autorizar**. Só depois a pessoa consegue entrar.

### Endereços locais

- Web: http://localhost:3000
- API: http://localhost:8000/api (contrato em `docs/API-CONTRATO.md`)
- phpMyAdmin: http://localhost:8080 (MySQL no host em `127.0.0.1:3307`). O `iniciar-local.bat` não o sobe; para o iniciar: `docker compose up -d phpmyadmin`

## Admin inicial num servidor

O repositório não traz base de dados nem utilizadores. Num servidor, não use as contas de teste: a password é pública.

Defina no `backend/.env` do servidor `ADMIN_EMAIL` e `ADMIN_PASSWORD` (uma password forte, que não fica no repositório); `ADMIN_NOME` e `EMPRESA_NOME` são opcionais. Depois, em `backend/`:

```bash
php artisan migrate --force
php artisan db:seed --class=ProducaoSeeder --force
```

Corra o seeder antes de `php artisan config:cache`: com a configuração em cache, as variáveis `ADMIN_*` não são lidas. O seeder nunca altera uma conta que já exista.

No servidor, ponha `APP_ENV=production` no `backend/.env` (o `.env.example` vem com `local`). O `DatabaseSeeder` só cria as contas de teste em `local` e `testing`.

Atenção: o `backend/docker/api/entrypoint.sh` é para desenvolvimento (usa o servidor embutido do PHP); não o use no servidor.

## Documentação

- `docs/PRD.md`: o produto
- `docs/DECISIONS.md`: decisões e porquês
- `docs/DESIGN.md`: design
- `PROGRESSO.md`: estado atual
