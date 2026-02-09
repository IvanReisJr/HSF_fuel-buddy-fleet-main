from rest_framework import serializers
from core.models import Vehicle, FuelRecord, ServiceRecord, ExpenseRecord, Sede, CustomUser

class SedeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sede
        fields = '__all__'

class UserSerializer(serializers.ModelSerializer):
    sede_nome = serializers.ReadOnlyField(source='sede.nome')

    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'sede', 'sede_nome', 'role']

class VehicleSerializer(serializers.ModelSerializer):
    sede_nome = serializers.ReadOnlyField(source='sede.nome')

    class Meta:
        model = Vehicle
        fields = '__all__'
        read_only_fields = ['sede']

class FuelRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = FuelRecord
        fields = '__all__'
        read_only_fields = ['sede']

class ServiceRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceRecord
        fields = '__all__'
        read_only_fields = ['sede']

class ExpenseRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExpenseRecord
        fields = '__all__'
        read_only_fields = ['sede']
