from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Document, DocumentShare


class DocumentSerializer(serializers.ModelSerializer):
    title = serializers.CharField(
        max_length=255,
        error_messages={
            "blank": "Title is required.",
            "required": "Title is required.",
        },
    )

    class Meta:
        model = Document
        fields = ("id", "title", "content", "owner", "created_at", "updated_at")
        read_only_fields = ("id", "owner", "created_at", "updated_at")

    def validate_title(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Title is required.")
        return value.strip()


class DocumentImportSerializer(serializers.Serializer):
    file = serializers.FileField()

    def validate_file(self, uploaded_file):
        from .importers import ALLOWED_EXTENSIONS, MAX_UPLOAD_SIZE, get_extension

        if uploaded_file.size > MAX_UPLOAD_SIZE:
            raise serializers.ValidationError("File size must be 10 MB or less.")

        extension = get_extension(uploaded_file.name or "")
        if extension not in ALLOWED_EXTENSIONS:
            raise serializers.ValidationError("Unsupported file type.")

        return uploaded_file


class ShareDocumentSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()

    def validate_user_id(self, value):
        if not User.objects.filter(id=value).exists():
            raise serializers.ValidationError("User not found.")
        return value

    def validate(self, attrs):
        request = self.context["request"]
        document = self.context["document"]
        user_id = attrs["user_id"]

        if document.owner_id != request.user.id:
            raise serializers.ValidationError("Only the owner can share this document.")

        if user_id == request.user.id:
            raise serializers.ValidationError("You cannot share a document with yourself.")

        if DocumentShare.objects.filter(document=document, user_id=user_id).exists():
            raise serializers.ValidationError("Document is already shared with this user.")

        return attrs


class SharedDocumentSerializer(serializers.ModelSerializer):
    owner_name = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = ("id", "title", "owner_name", "updated_at")

    def get_owner_name(self, obj):
        return obj.owner.get_full_name() or obj.owner.username


class UserListSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "name", "email")

    def get_name(self, obj):
        return obj.get_full_name() or obj.username
