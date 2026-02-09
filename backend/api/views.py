from rest_framework import viewsets, permissions, generics, exceptions
from rest_framework.decorators import api_view
from rest_framework.response import Response
from core.models import Vehicle, FuelRecord, ServiceRecord, ExpenseRecord
from .serializers import VehicleSerializer, FuelRecordSerializer, ServiceRecordSerializer, ExpenseRecordSerializer, UserSerializer

class CurrentUserView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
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

class VehicleViewSet(BaseSedeViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer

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
