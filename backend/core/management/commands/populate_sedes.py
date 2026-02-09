from django.core.management.base import BaseCommand
from core.models import Sede

class Command(BaseCommand):
    help = 'Popula o banco com as 5 sedes padrão'

    def handle(self, *args, **kwargs):
        sedes = [
            {'nome': 'Matriz - São Paulo', 'endereco': 'Av. Paulista, 1000, São Paulo - SP'},
            {'nome': 'Filial - Rio de Janeiro', 'endereco': 'Av. Atlântica, 500, Rio de Janeiro - RJ'},
            {'nome': 'Filial - Belo Horizonte', 'endereco': 'Av. Afonso Pena, 200, Belo Horizonte - MG'},
            {'nome': 'Filial - Curitiba', 'endereco': 'Rua XV de Novembro, 300, Curitiba - PR'},
            {'nome': 'Filial - Porto Alegre', 'endereco': 'Av. Ipiranga, 400, Porto Alegre - RS'},
        ]

        for sede_data in sedes:
            sede, created = Sede.objects.get_or_create(
                nome=sede_data['nome'],
                defaults={'endereco': sede_data['endereco']}
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Sede criada: {sede.nome}'))
            else:
                self.stdout.write(self.style.WARNING(f'Sede já existe: {sede.nome}'))
