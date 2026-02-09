from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import authenticate
from core.models import Vehicle, FuelRecord, ServiceRecord, ExpenseRecord, Sede, CustomUser

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        username = attrs.get(self.username_field)
        password = attrs.get("password")

        if username and password:
            # Tenta autenticar
            user = authenticate(request=self.context.get('request'), username=username, password=password)
            
            if not user:
                # Se falhar, verifica se é porque o usuário está inativo
                try:
                    user_obj = CustomUser.objects.get(username=username)
                    if not user_obj.is_active:
                         # Verifica a senha para não vazar info de usuário existente se a senha estiver errada?
                         # Na verdade, authenticate() retorna None se is_active=False mesmo com senha correta.
                         # Mas check_password() podemos usar.
                         if user_obj.check_password(password):
                             raise AuthenticationFailed('Sua conta está inativa. Procure o gestor da sua sede', code='user_inactive')
                except CustomUser.DoesNotExist:
                    pass
                
                # Se não for inativo (ou senha errada), retorna erro genérico
                raise AuthenticationFailed('Usuário ou senha inválidos', code='authentication_failed')
        
        return super().validate(attrs)

class SedeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sede
        fields = '__all__'

class UserSerializer(serializers.ModelSerializer):
    sede_nome = serializers.ReadOnlyField(source='sede.nome')
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'sede', 'sede_nome', 'role', 'password', 'is_active']
        # read_only_fields removed to allow superuser to set them. 
        # Security is handled in ViewSet.perform_create
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = super().create(validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        user = super().update(instance, validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user

class CurrentUserSerializer(UserSerializer):
    is_default_password = serializers.SerializerMethodField()

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ['is_default_password']

    def get_is_default_password(self, obj):
        return obj.check_password('hsf123456')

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
