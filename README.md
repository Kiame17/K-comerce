# K-Commerce

Loja online full-stack com Next.js, TypeScript e PostgreSQL.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- PostgreSQL + Drizzle ORM
- Zod para validação
- Lucide React para ícones

## Requisitos

- Node.js 20.9 ou superior
- PostgreSQL 16 ou superior
- npm

## Configuração local

1. Clona o repositório:

   ```bash
   git clone https://github.com/Kiame17/K-comerce.git
   cd K-comerce
   ```

2. Instala as dependências:

   ```bash
   npm install
   ```

3. Cria o ficheiro de ambiente:

   ```bash
   cp .env.example .env.local
   ```

4. Preenche `DATABASE_URL` com os dados da tua instância PostgreSQL.

5. Gera as migrações a partir do schema e aplica-as:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

6. Insere as categorias e produtos de demonstração:

   ```bash
   npm run db:seed
   ```

7. Inicia o ambiente de desenvolvimento:

   ```bash
   npm run dev
   ```

Abre http://localhost:3000.

## Catálogo

A página inicial consulta os produtos activos no PostgreSQL quando `DATABASE_URL` está configurada. Sem essa variável, apresenta os mesmos produtos fictícios locais para permitir a visualização da interface antes de configurar a base de dados.

O seed é idempotente: pode ser executado novamente sem duplicar categorias, slugs ou SKUs existentes. Para actualizar os dados de demonstração, altera o ficheiro `src/db/seed.ts` e actualiza os registos manualmente.

## Carrinho de compras

O carrinho é gerido por React Context e persistido no `localStorage` do navegador. Permite adicionar produtos, ajustar quantidades até ao stock indicado, remover artigos e consultar o subtotal em AOA. O checkout recolhe nome, e-mail, telefone, endereço e observações. A API valida os dados com Zod, consulta os preços e o stock actuais no PostgreSQL, bloqueia os produtos durante a operação e regista a encomenda e as respectivas linhas numa transacção. O pagamento inicial está definido como pagamento na entrega (sem cobrança online); a taxa de entrega ainda não está configurada e o total registado corresponde ao subtotal dos produtos. O checkout exige PostgreSQL configurado e produtos semeados: o catálogo de demonstração em memória não pode originar encomendas. Os dados do carrinho no navegador são apenas identificadores e quantidades; preços e stock são sempre obtidos no servidor.

## Moeda

A moeda principal é o **AOA (Kwanza angolano)**. Os valores monetários são armazenados em números inteiros (Kz), evitando erros de arredondamento de ponto flutuante.

## Estado do projecto

O catálogo inicial usa produtos fictícios. Pagamentos reais, autenticação, gestão de encomendas e integração logística serão implementados e testados antes de disponibilizar a loja comercialmente.

## Identidade visual

Dark Liquid Glass com superfícies translúcidas, fundos escuros e azul eléctrico como cor de destaque.


## Administração

O painel administrativo está disponível em `/admin`. A autenticação é feita no servidor com uma palavra-passe armazenada como hash scrypt e uma sessão assinada em cookie `httpOnly`, com validade de oito horas. Configura `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` e `AUTH_SECRET` no teu `.env.local`; nunca coloques credenciais reais no repositório.

Para gerar um hash scrypt, executa no terminal (substitui `YOUR_PASSWORD` por uma palavra-passe forte):

```bash
node -e "const c=require('node:crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync('YOUR_PASSWORD',s,64).toString('hex'))"
```

Copia o resultado para `ADMIN_PASSWORD_HASH`. Gera também um segredo aleatório com pelo menos 32 caracteres para `AUTH_SECRET` (por exemplo, `openssl rand -hex 32`). O painel apresenta indicadores e as 12 encomendas mais recentes, permitindo actualizar o estado de cada uma. A receita apresentada considera apenas encomendas marcadas como pagas.

**Antes de produção:** adicionar limitação persistente de tentativas de login, auditoria das alterações, gestão completa de produtos, testes automatizados e revisão de segurança. O painel requer PostgreSQL configurado e não deve ser considerado pronto para produção sem esses controlos.


### Gestão de produtos

A área `/admin/products` permite criar e editar produtos, gerir SKU e slug, categoria, descrição, preço actual e anterior em AOA, stock, URL da imagem, destaque e visibilidade. A desactivação é lógica: o registo permanece na base de dados para preservar as referências históricas das encomendas. As imagens configuradas são apresentadas no catálogo e na página de detalhe quando o produto tem uma URL válida.


### Categorias e pesquisa administrativa

O painel `/admin/categories` permite criar, editar e eliminar categorias. Uma categoria associada a produtos não pode ser eliminada até que esses produtos sejam reatribuídos. A gestão de produtos inclui pesquisa por nome, SKU ou slug, filtro por estado e paginação de 10 registos.

### Integração contínua

O workflow do GitHub Actions executa ESLint, TypeScript e build de produção em cada push para `main` e em pull requests. A execução depende da disponibilidade das Actions e deve ser confirmada no separador Actions do GitHub.


### Actualização do esquema da base de dados

O controlo persistente de tentativas de login do administrador utiliza a tabela `admin_login_attempts`. Depois de actualizar o código, aplica o esquema ao PostgreSQL configurado em `DATABASE_URL` com `npm run db:push`. Este comando sincroniza o esquema Drizzle com a base de dados; executa-o apenas depois de confirmares que `DATABASE_URL` aponta para a instância correcta. A migração SQL correspondente está em `drizzle/0002_admin_login_attempts.sql`.
