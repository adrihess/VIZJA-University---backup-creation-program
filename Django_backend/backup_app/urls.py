from django.http import JsonResponse
from django.urls import path
from . import views

urlpatterns = [
    path('upload/', views.upload_file, name='upload_file'),
    path('available-files/', views.get_available_files, name='available_files'),

    # Backup endpoints
    path('backups/', views.create_backup, name='create_backup'),
    path('backups/list/', views.get_backups, name='get_backups'),

    path('backup-files/', views.get_backup_files, name='backup_files'),
    path('restore/', views.restore_backup, name='restore_backup'),
    path('delete/<str:file_name>/', views.delete_file, name='delete_file'),

    # Health check
    path('health/', lambda request: JsonResponse({'status': 'ok'}), name='health'),
]