FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

EXPOSE 3000

# Builda toda vez que o container inicia (não na criação da imagem): assim
# usa as variáveis de ambiente reais do docker-compose (DATABASE_URL etc,
# só existem em tempo de execução) e sempre reflete o código-fonte atual,
# já que ./ é montado por cima de /app. É modo de produção de verdade —
# next build/start liga NODE_ENV=production, sem os detalhes internos que
# o modo dev expõe em erros da API.
CMD ["sh", "-c", "npm run build && npm run start"]
