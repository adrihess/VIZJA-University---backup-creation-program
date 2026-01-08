from django.db import models
import os
from django.utils import timezone


def backup_upload_path(instance, filename):
    date_folder = timezone.now().strftime("%d %b %Y")
    return f'BACKUPS/{instance.original_name}/{date_folder}/{filename}'


class Backup(models.Model):
    original_name = models.CharField(max_length=255)
    backup_name = models.CharField(max_length=255)
    backup_path = models.CharField(max_length=500)
    version_date = models.DateTimeField(auto_now_add=True)
    file_size = models.BigIntegerField()

    def __str__(self):
        return f"{self.original_name} - {self.version_date.strftime('%Y-%m-%d %H:%M:%S')}"