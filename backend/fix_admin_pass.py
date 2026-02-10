from django.contrib.auth import get_user_model
U = get_user_model()
u = U.objects.filter(username='admin').first()
if u:
    u.set_password('hsf123456')
    u.save()
    print("Senha do admin alterada para hsf123456")
else:
    print("Usuario admin nao encontrado")
