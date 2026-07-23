from django.contrib import admin

from .models import Document, DocumentShare


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "updated_at", "created_at")
    list_filter = ("updated_at",)
    search_fields = ("title", "owner__username")


@admin.register(DocumentShare)
class DocumentShareAdmin(admin.ModelAdmin):
    list_display = ("document", "user", "created_at")
    search_fields = ("document__title", "user__username")
