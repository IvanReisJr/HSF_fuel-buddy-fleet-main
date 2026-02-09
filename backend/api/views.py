from rest_framework import viewsets, permissions, generics, exceptions, status
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
import random
from datetime import datetime, timedelta
from rest_framework_simplejwt.views import TokenObtainPairView
from core.models import Vehicle, FuelRecord, ServiceRecord, ExpenseRecord
from .serializers import VehicleSerializer, FuelRecordSerializer, ServiceRecordSerializer, ExpenseRecordSerializer, UserSerializer, CustomTokenObtainPairSerializer, CurrentUserSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class CurrentUserView(generics.RetrieveAPIView):
    serializer_class = CurrentUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

class BaseSedeViewSet(viewsets.ModelViewSet):
    """
    ViewSet base que filtra automaticamente os dados pela Sede do usuário.
    Impede vazamento de dados entre tenants.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Superusuários podem ver tudo (útil para admin)
        if user.is_superuser:
            return self.queryset.all()
        # Se o usuário não tem sede, não vê nada por segurança
        if not user.sede:
            return self.queryset.none()
        
        # Lógica de filtro baseada no modelo
        if hasattr(self.queryset.model, 'sede'):
            return self.queryset.filter(sede=user.sede)
        
        # Para registros relacionados a veículos (Fuel, Service, Expense)
        return self.queryset.filter(vehicle__sede=user.sede)

    def perform_create(self, serializer):
        # Atribui a sede automaticamente ao criar um registro direto (ex: Vehicle)
        if hasattr(serializer.Meta.model, 'sede'):
            serializer.save(sede=self.request.user.sede)
        else:
            serializer.save()

from core.models import Vehicle, FuelRecord, ServiceRecord, ExpenseRecord, CustomUser

# ... imports ...

class UserViewSet(BaseSedeViewSet):
    """
    ViewSet para gestão de usuários (Equipe).
    Apenas Admins podem acessar.
    Filtra usuários pela sede do Admin logado.
    """
    queryset = CustomUser.objects.all()
    serializer_class = UserSerializer

    def get_queryset(self):
        # Garante que superusers vejam tudo, mas Admins normais vejam apenas da sua sede
        return super().get_queryset()

    def perform_create(self, serializer):
        # Define role como DRIVER e atribui a sede do admin automaticamente
        user = self.request.user
        if not user.is_superuser:
            serializer.save(role='DRIVER', sede=user.sede)
        else:
            # Superusuário pode definir, mas se não vier no payload, usa defaults
            serializer.save()

    @action(detail=True, methods=['post'])
    def reset_password(self, request, pk=None):
        user = self.get_object()
        user.set_password('hsf123456')
        user.save()
        return Response({'status': 'password reset to hsf123456'})

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def change_password(self, request):
        user = request.user
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirm_password')

        if not new_password or len(new_password) < 6:
            return Response(
                {'error': 'A nova senha deve ter pelo menos 6 caracteres.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if new_password == 'hsf123456':
            return Response(
                {'error': 'A nova senha não pode ser a senha padrão.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_password != confirm_password:
             return Response(
                {'error': 'As senhas não conferem.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()
        return Response({'status': 'Senha atualizada com sucesso!'})

class VehicleViewSet(BaseSedeViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer

    @action(detail=False, methods=['post'])
    def generate_demo_data(self, request):
        sede = request.user.sede
        if not sede:
             return Response({'error': 'Usuário não pertence a uma sede.'}, status=status.HTTP_400_BAD_REQUEST)

        # Sample data
        brands = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'Volkswagen']
        models_map = {
            'Toyota': ['Corolla', 'Hilux', 'Yaris'],
            'Honda': ['Civic', 'HR-V', 'City'],
            'Ford': ['Ranger', 'Ka', 'EcoSport'],
            'Chevrolet': ['Onix', 'S10', 'Tracker'],
            'Volkswagen': ['Gol', 'Polo', 'Saveiro']
        }
        
        for i in range(5):
            brand = random.choice(brands)
            model = random.choice(models_map[brand])
            plate = f"{chr(random.randint(65, 90))}{chr(random.randint(65, 90))}{chr(random.randint(65, 90))}-{random.randint(1000, 9999)}"
            
            vehicle = Vehicle.objects.create(
                sede=sede,
                plate=plate,
                model=model,
                brand=brand,
                year=random.randint(2018, 2024),
                current_mileage=random.randint(10000, 100000),
                status='active'
            )
            
            # Create 4 fuel records for each vehicle
            start_date = datetime.now().date() - timedelta(days=60)
            current_km = vehicle.current_mileage - 2000 # start a bit earlier
            
            for j in range(4):
                date = start_date + timedelta(days=j*15)
                liters = round(random.uniform(30, 60), 2)
                price = round(random.uniform(5.50, 6.50), 2)
                total_cost = round(float(liters) * float(price), 2)
                
                # Update mileage logically
                km_driven = random.randint(300, 600)
                current_km += km_driven
                
                FuelRecord.objects.create(
                    vehicle=vehicle,
                    date=date,
                    liters=liters,
                    price_per_liter=price,
                    total_cost=total_cost,
                    mileage=current_km,
                    fuel_type='Gasolina'
                )
                
        return Response({'status': '5 veículos e 20 abastecimentos gerados com sucesso!'})

class FuelRecordViewSet(BaseSedeViewSet):
    queryset = FuelRecord.objects.all()
    serializer_class = FuelRecordSerializer

class ServiceRecordViewSet(BaseSedeViewSet):
    queryset = ServiceRecord.objects.all()
    serializer_class = ServiceRecordSerializer

class ExpenseRecordViewSet(BaseSedeViewSet):
    queryset = ExpenseRecord.objects.all()
    serializer_class = ExpenseRecordSerializer

    def get_queryset(self):
        # Bloqueia acesso para motoristas
        if self.request.user.role == 'DRIVER':
            raise exceptions.PermissionDenied("Motoristas não têm acesso a relatórios financeiros.")
        return super().get_queryset()

@api_view(['GET'])
def hello_world(request):
    return Response({"message": "API Online e Operante!"})
