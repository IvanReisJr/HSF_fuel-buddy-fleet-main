from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Sede

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Sede Info', {'fields': ('sede',)}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Sede Info', {'fields': ('sede',)}),
    )
    list_display = ('username', 'email', 'first_name', 'last_name', 'is_staff', 'sede')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'sede__nome')
    list_filter = ('sede', 'is_staff', 'is_superuser', 'groups')

@admin.register(Sede)
class SedeAdmin(admin.ModelAdmin):
    list_display = ('nome', 'endereco', 'created_at')
    search_fields = ('nome', 'endereco')
