from django.db import models
from django.contrib.auth.models import AbstractUser

class Sede(models.Model):
    nome = models.CharField(max_length=100)
    endereco = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nome

class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('ADMIN', 'Gestor'),
        ('DRIVER', 'Motorista'),
    ]
    
    sede = models.ForeignKey(Sede, on_delete=models.SET_NULL, null=True, blank=True, related_name='usuarios')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='DRIVER')

    def __str__(self):
        return self.username

class Vehicle(models.Model):
    STATUS_CHOICES = [
        ('active', 'Ativo'),
        ('maintenance', 'Manutenção'),
        ('inactive', 'Inativo'),
    ]
    
    sede = models.ForeignKey(Sede, on_delete=models.CASCADE, related_name='vehicles')
    plate = models.CharField(max_length=20)
    model = models.CharField(max_length=100)
    brand = models.CharField(max_length=100)
    year = models.IntegerField()
    current_mileage = models.IntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.plate} - {self.model}"

class FuelRecord(models.Model):
    vehicle = models.ForeignKey(Vehicle, related_name='fuel_records', on_delete=models.CASCADE)
    date = models.DateField()
    liters = models.DecimalField(max_digits=10, decimal_places=2)
    price_per_liter = models.DecimalField(max_digits=10, decimal_places=2)
    total_cost = models.DecimalField(max_digits=10, decimal_places=2)
    mileage = models.IntegerField()
    fuel_type = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)

class ServiceRecord(models.Model):
    SERVICE_TYPE_CHOICES = [
        ('preventive', 'Preventiva'),
        ('corrective', 'Corretiva'),
    ]
    
    vehicle = models.ForeignKey(Vehicle, related_name='service_records', on_delete=models.CASCADE)
    date = models.DateField()
    description = models.TextField()
    cost = models.DecimalField(max_digits=10, decimal_places=2)
    mileage = models.IntegerField()
    service_type = models.CharField(max_length=20, choices=SERVICE_TYPE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

class ExpenseRecord(models.Model):
    CATEGORY_CHOICES = [
        ('toll', 'Pedágio'),
        ('parking', 'Estacionamento'),
        ('insurance', 'Seguro'),
        ('tax', 'Imposto/IPVA'),
        ('other', 'Outros'),
    ]

    vehicle = models.ForeignKey(Vehicle, related_name='expense_records', on_delete=models.CASCADE)
    date = models.DateField()
    description = models.TextField()
    cost = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
