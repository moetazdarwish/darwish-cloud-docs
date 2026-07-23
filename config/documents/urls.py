from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    DocumentImportView,
    DocumentShareView,
    DocumentViewSet,
    SharedDocumentsView,
)

router = DefaultRouter()
router.register(r"", DocumentViewSet, basename="document")

urlpatterns = [
    path("import/", DocumentImportView.as_view(), name="document-import"),
    path("shared/", SharedDocumentsView.as_view(), name="document-shared"),
    path("<int:pk>/share/", DocumentShareView.as_view(), name="document-share"),
    path("", include(router.urls)),
]
