from django.contrib import admin
from django.urls import include, path
from django.conf import settings
from django.conf.urls.static import static
urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/documents/", include("documents.urls")),
    path("api/users/", include("documents.user_urls")),
]+ static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
