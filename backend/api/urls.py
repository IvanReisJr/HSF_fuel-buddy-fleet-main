from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .views import hello_world, VehicleViewSet, FuelRecordViewSet, ServiceRecordViewSet, ExpenseRecordViewSet, CurrentUserView

router = DefaultRouter()
router.register(r'vehicles', VehicleViewSet)
router.register(r'fuel', FuelRecordViewSet)
router.register(r'services', ServiceRecordViewSet)
router.register(r'expenses', ExpenseRecordViewSet)

urlpatterns = [
    path('hello-world/', hello_world, name='hello-world'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('users/me/', CurrentUserView.as_view(), name='current_user'),
    path('', include(router.urls)),
]
