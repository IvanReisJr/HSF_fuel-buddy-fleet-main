import os
import shutil

def migrate():
    # Caminhos de origem (raiz) e destino (pasta frontend)
    base_path = os.getcwd()
    src_legacy = os.path.join(base_path, 'src')
    frontend_dest = os.path.join(base_path, 'frontend', 'src')

    # Pastas para mover
    folders_to_move = ['components', 'pages', 'hooks', 'contexts', 'lib']

    if not os.path.exists(src_legacy):
        print("❌ Erro: Pasta /src não encontrada na raiz. Verifique o local do script.")
        return

    for folder in folders_to_move:
        source = os.path.join(src_legacy, folder)
        destination = os.path.join(frontend_dest, folder)

        if os.path.exists(source):
            # Cria a pasta de destino se não existir
            os.makedirs(destination, exist_ok=True)
            
            # Move os arquivos dentro da pasta
            for item in os.listdir(source):
                s = os.path.join(source, item)
                d = os.path.join(destination, item)
                if os.path.isdir(s):
                    if os.path.exists(d): shutil.rmtree(d)
                    shutil.copytree(s, d)
                else:
                    shutil.copy2(s, d)
            
            print(f"✅ Migrado: {folder} -> frontend/src/{folder}")
        else:
            print(f"⚠️  Aviso: Pasta {folder} não encontrada em /src")

if __name__ == "__main__":
    migrate()