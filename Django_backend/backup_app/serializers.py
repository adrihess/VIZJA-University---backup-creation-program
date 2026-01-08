from rest_framework import serializers
from .models import Backup
import os


class BackupSerializer(serializers.ModelSerializer):
    version_display = serializers.SerializerMethodField()
    original_name = serializers.CharField(write_only=True)

    class Meta:
        model = Backup
        fields = ['id', 'original_name', 'backup_name', 'backup_path',
                  'version_date', 'file_size', 'version_display']
        read_only_fields = ['backup_name', 'backup_path', 'version_date', 'file_size']

    def get_version_display(self, obj):
        return obj.version_date.strftime("%d %b %Y")