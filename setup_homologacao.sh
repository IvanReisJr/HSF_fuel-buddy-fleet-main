#!/bin/bash

# Script de Setup para Ambiente de Homologação
# Executa build, migrations, cria superuser e popula dados iniciais

echo "=== Iniciando Setup de Homologação ==="

# 1. Derrubar containers antigos para garantir estado limpo
echo "[1/5] Parando containers antigos..."
docker-compose down

# 2. Subir containers (Build forçado para garantir código atualizado)
echo "[2/5] Subindo containers (Docker Compose)..."
docker-compose up -d --build

# Aguardar um momento para o banco de dados iniciar
echo "Aguardando 10 segundos para inicialização do Banco de Dados..."
sleep 10

# 3. Rodar Migrations
echo "[3/5] Executando Migrations..."
docker-compose exec -T backend python manage.py migrate

# 4. Criar Superusuário Admin
# Usuário: admin / Senha: hsf123456 / Email: admin@hsf.com.br
echo "[4/5] Criando Superusuário (admin/hsf123456)..."
docker-compose exec -T backend sh -c "export DJANGO_SUPERUSER_PASSWORD=hsf123456 && python manage.py createsuperuser --noinput --username admin --email admin@hsf.com.br" || echo "Superusuário já existe ou erro na criação."

# 5. Popular Sedes Padrão
echo "[5/5] Populando Sedes Padrão..."
docker-compose exec -T backend python manage.py populate_sedes

# 6. Garantir senha do Admin
echo "[6/6] Atualizando senha do Admin para hsf123456..."
docker-compose exec -T backend python fix_admin_pass.py

echo "=== Setup Concluído com Sucesso! ==="
echo "Backend disponível em: http://<IP-DO-SERVIDOR>:8019"
echo "Frontend disponível em: http://<IP-DO-SERVIDOR>:5173"
