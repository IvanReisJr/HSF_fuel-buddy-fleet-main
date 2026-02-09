from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Sede, Vehicle, FuelRecord, ServiceRecord, ExpenseRecord

class BaseSedeAdmin(admin.ModelAdmin):
    """
    Classe base para garantir que usuários não-admin vejam e criem registros apenas de sua sede.
    """
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        if request.user.sede:
            # Filtra registros que possuem campo 'sede' ou 'vehicle__sede'
            if hasattr(self.model, 'sede'):
                return qs.filter(sede=request.user.sede)
            elif hasattr(self.model, 'vehicle'):
                return qs.filter(vehicle__sede=request.user.sede)
        return qs.none() # Se não tem sede e não é superuser, não vê nada

    def save_model(self, request, obj, form, change):
        if not request.user.is_superuser:
            # Se o modelo tem campo 'sede', atribui a sede do usuário
            if hasattr(obj, 'sede'):
                obj.sede = request.user.sede
        super().save_model(request, obj, form, change)
    
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        # Oculta o campo 'sede' para não-superusuários, pois será preenchido automaticamente
        if not request.user.is_superuser and 'sede' in form.base_fields:
            form.base_fields['sede'].disabled = True
            form.base_fields['sede'].initial = request.user.sede
            form.base_fields['sede'].widget.attrs['readonly'] = True
        return form

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Sede Info', {'fields': ('sede', 'role')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Sede Info', {'fields': ('sede', 'role')}),
    )
    list_display = ('username', 'email', 'first_name', 'last_name', 'is_staff', 'sede', 'role')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'sede__nome')
    list_filter = ('sede', 'role', 'is_staff', 'is_superuser', 'groups')

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        if request.user.sede:
            return qs.filter(sede=request.user.sede)
        return qs.none()

    def save_model(self, request, obj, form, change):
        if not request.user.is_superuser and not obj.sede:
            obj.sede = request.user.sede
        super().save_model(request, obj, form, change)

@admin.register(Sede)
class SedeAdmin(admin.ModelAdmin):
    list_display = ('nome', 'endereco', 'created_at')
    search_fields = ('nome', 'endereco')

@admin.register(Vehicle)
class VehicleAdmin(BaseSedeAdmin):
    list_display = ('plate', 'model', 'brand', 'year', 'status', 'sede')
    list_filter = ('status', 'sede')
    search_fields = ('plate', 'model')

@admin.register(FuelRecord)
class FuelRecordAdmin(BaseSedeAdmin):
    list_display = ('date', 'vehicle', 'liters', 'total_cost', 'fuel_type')
    list_filter = ('fuel_type', 'date')
    
    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "vehicle" and not request.user.is_superuser:
            kwargs["queryset"] = Vehicle.objects.filter(sede=request.user.sede)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

@admin.register(ServiceRecord)
class ServiceRecordAdmin(BaseSedeAdmin):
    list_display = ('date', 'vehicle', 'service_type', 'cost')
    list_filter = ('service_type', 'date')

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "vehicle" and not request.user.is_superuser:
            kwargs["queryset"] = Vehicle.objects.filter(sede=request.user.sede)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

@admin.register(ExpenseRecord)
class ExpenseRecordAdmin(BaseSedeAdmin):
    list_display = ('date', 'vehicle', 'category', 'cost')
    list_filter = ('category', 'date')

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "vehicle" and not request.user.is_superuser:
            kwargs["queryset"] = Vehicle.objects.filter(sede=request.user.sede)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

