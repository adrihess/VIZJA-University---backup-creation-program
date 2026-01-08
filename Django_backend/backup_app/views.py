import os
import shutil
import json
from datetime import datetime
from django.conf import settings
from django.http import JsonResponse, FileResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Backup


def ensure_directories():
    folders = [
        os.path.join(settings.MEDIA_ROOT, 'uploads'),
        os.path.join(settings.MEDIA_ROOT, 'BACKUPS'),
    ]
    for folder in folders:
        os.makedirs(folder, exist_ok=True)


@csrf_exempt
@api_view(['POST'])
def upload_file(request):
    """Prześlij plik na serwer (symulacja pendrive'a)"""
    try:
        if 'file' not in request.FILES:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)

        file_obj = request.FILES['file']
        ensure_directories()

        upload_dir = os.path.join(settings.MEDIA_ROOT, 'uploads')
        file_path = os.path.join(upload_dir, file_obj.name)

        with open(file_path, 'wb+') as destination:
            for chunk in file_obj.chunks():
                destination.write(chunk)

        return Response({
            'message': 'File uploaded successfully',
            'file_name': file_obj.name,
            'file_size': file_obj.size,
            'file_path': file_path
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_available_files(request):
    """Pobierz listę dostępnych plików na serwerze"""
    try:
        ensure_directories()
        upload_dir = os.path.join(settings.MEDIA_ROOT, 'uploads')

        if not os.path.exists(upload_dir):
            return Response({'files': []})

        files = []
        for filename in os.listdir(upload_dir):
            file_path = os.path.join(upload_dir, filename)
            if os.path.isfile(file_path):
                files.append({
                    'name': filename,
                    'path': file_path,
                    'size': os.path.getsize(file_path),
                    'modified': datetime.fromtimestamp(os.path.getmtime(file_path)).isoformat()
                })

        return Response({'files': files})

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



@csrf_exempt
@api_view(['POST'])
def create_backup(request):
    """Utwórz backup wybranego pliku"""
    try:
        data = request.data

        file_name = data.get('file_name') or data.get('fileName')
        if not file_name:
            return Response(
                {'error': 'File name is required. Send file_name or fileName'},
                status=status.HTTP_400_BAD_REQUEST
            )

        backup_name = data.get('backup_name') or data.get('backupName') or file_name

        ensure_directories()

        source_path = os.path.join(settings.MEDIA_ROOT, 'uploads', file_name)

        if not os.path.exists(source_path):
            return Response({'error': f'File not found: {file_name}'}, status=status.HTTP_404_NOT_FOUND)

        date_folder = datetime.now().strftime("%d %b %Y")

        backup_base = os.path.join(settings.MEDIA_ROOT, 'BACKUPS', backup_name)
        version_folder = os.path.join(backup_base, date_folder)

        os.makedirs(version_folder, exist_ok=True)

        dest_path = os.path.join(version_folder, file_name)

        shutil.copy2(source_path, dest_path)

        backup = Backup.objects.create(
            original_name=backup_name,
            backup_name=file_name,
            backup_path=dest_path,
            file_size=os.path.getsize(dest_path)
        )

        if os.path.exists(backup_base):
            for root, dirs, files in os.walk(backup_base):
                indent = '  ' * (root.count(os.sep) - backup_base.count(os.sep))
                print(f"{indent}{os.path.basename(root)}/")
                for file in files:
                    print(f"{indent}  {file}")

        return Response({
            'message': 'Backup created successfully',
            'backup_id': backup.id,
            'version': date_folder,
            'backup_path': dest_path,
            'version_date': backup.version_date.strftime("%Y-%m-%d %H:%M:%S")
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        print(f"DEBUG: Błąd: {str(e)}")
        import traceback
        traceback.print_exc()
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_backups(request):
    """Pobierz listę wszystkich backupów"""
    try:
        backups = Backup.objects.all().order_by('-version_date')

        backups_list = []
        for backup in backups:
            backups_list.append({
                'id': backup.id,
                'original_name': backup.original_name,
                'backup_name': backup.backup_name,
                'version': backup.version_date.strftime("%d %b %Y"),
                'version_date': backup.version_date.strftime("%Y-%m-%d %H:%M:%S"),
                'file_size': backup.file_size,
                'backup_path': backup.backup_path
            })

        return Response({'backups': backups_list})

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_backup_files(request):
    """Pobierz listę plików z backupami (do selectora)"""
    try:
        ensure_directories()
        backup_dir = os.path.join(settings.MEDIA_ROOT, 'BACKUPS')

        if not os.path.exists(backup_dir):
            return Response([])

        files = []
        for file_folder in os.listdir(backup_dir):
            file_path = os.path.join(backup_dir, file_folder)
            if os.path.isdir(file_path):
                versions = []
                for version in os.listdir(file_path):
                    version_path = os.path.join(file_path, version)
                    if os.path.isdir(version_path):
                        versions.append(version)

                if versions:
                    files.append({
                        'name': file_folder,
                        'versions': versions
                    })

        return Response(files)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@csrf_exempt
@api_view(['POST'])
def restore_backup(request):
    """Przywróć wybrany backup"""
    print("=" * 50)
    print("DEBUG: Wywołano restore_backup")
    print(f"DEBUG: Request data: {request.data}")

    try:
        data = request.data

        file_name = data.get('file_name') or data.get('fileName')
        version = data.get('version')
        restore_path = data.get('restore_path')
        if not file_name or not version:
            return Response(
                {'error': 'File name and version are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        print(f"DEBUG: Przywracanie: {file_name}, wersja: {version}")
        print(f"DEBUG: Ścieżka przywrócenia z requestu: {restore_path}")

        backup_path = os.path.join(
            settings.MEDIA_ROOT,
            'BACKUPS',
            file_name,
            version
        )

        print(f"DEBUG: Ścieżka backupu: {backup_path}")
        print(f"DEBUG: Backup istnieje: {os.path.exists(backup_path)}")

        if not os.path.exists(backup_path):
            return Response({'error': 'Backup not found'}, status=status.HTTP_404_NOT_FOUND)

        files_in_backup = [f for f in os.listdir(backup_path)
                           if os.path.isfile(os.path.join(backup_path, f))]

        if not files_in_backup:
            return Response({'error': 'No files in backup directory'},
                            status=status.HTTP_404_NOT_FOUND)

        source_file = os.path.join(backup_path, files_in_backup[0])

        if restore_path:
            restore_dir = restore_path
        else:
            restore_dir = os.path.join(settings.MEDIA_ROOT, 'uploads')

        os.makedirs(restore_dir, exist_ok=True)

        dest_file = os.path.join(restore_dir, files_in_backup[0])

        shutil.copy2(source_file, dest_file)

        return Response({
            'message': 'File restored successfully',
            'restored_file': files_in_backup[0],
            'restored_to': dest_file,
            'restored_to_absolute': os.path.abspath(dest_file),  # Dodaj ścieżkę absolutną
            'version': version,
            'restore_path_used': restore_dir
        })

    except PermissionError as e:
        return Response({
            'error': f'Permission denied: {str(e)}. Check write permissions to the folder.'
        }, status=status.HTTP_403_FORBIDDEN)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@csrf_exempt
@api_view(['DELETE'])
def delete_file(request, file_name):
    try:
        file_path = os.path.join(settings.MEDIA_ROOT, 'uploads', file_name)

        if os.path.exists(file_path):
            os.remove(file_path)
            return Response({'message': f'File {file_name} deleted successfully'})
        else:
            return Response({'error': 'File not found'}, status=status.HTTP_404_NOT_FOUND)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)