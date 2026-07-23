from django.contrib.auth.models import User
from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .importers import get_extension, parse_docx_to_html, text_to_html, title_from_filename
from .models import Document, DocumentShare
from .permissions import IsOwner, IsOwnerOrShared
from .serializers import (
    DocumentImportSerializer,
    DocumentSerializer,
    ShareDocumentSerializer,
    SharedDocumentSerializer,
    UserListSerializer,
)


class DocumentViewSet(viewsets.ModelViewSet):
    serializer_class = DocumentSerializer
    http_method_names = ["get", "post", "put", "delete", "head", "options"]

    def get_permissions(self):
        if self.action == "destroy":
            return [IsAuthenticated(), IsOwner()]
        if self.action in ("retrieve", "update"):
            return [IsAuthenticated(), IsOwnerOrShared()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if self.action == "list":
            return Document.objects.filter(owner=user)
        return Document.objects.filter(
            Q(owner=user) | Q(shares__user=user)
        ).distinct()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class DocumentImportView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = DocumentImportSerializer(data=request.data)
        if not serializer.is_valid():
            detail = self._first_error(serializer.errors)
            return Response({"detail": detail}, status=status.HTTP_400_BAD_REQUEST)

        uploaded_file = serializer.validated_data["file"]
        extension = get_extension(uploaded_file.name or "")
        title = title_from_filename(uploaded_file.name or "Untitled Document")

        try:
            if extension in {".txt", ".md"}:
                raw_text = uploaded_file.read().decode("utf-8")
                content = text_to_html(raw_text)
            elif extension == ".docx":
                content = parse_docx_to_html(uploaded_file)
            else:
                return Response(
                    {"detail": "Unsupported file type."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        except UnicodeDecodeError:
            return Response(
                {"detail": "File must be valid UTF-8 text."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except Exception:
            return Response(
                {"detail": "Could not read the uploaded file."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        document = Document.objects.create(
            title=title,
            content=content,
            owner=request.user,
        )
        return Response(
            DocumentSerializer(document).data,
            status=status.HTTP_201_CREATED,
        )

    @staticmethod
    def _first_error(errors) -> str:
        for value in errors.values():
            if isinstance(value, list) and value:
                return str(value[0])
            if isinstance(value, dict):
                nested = DocumentImportView._first_error(value)
                if nested:
                    return nested
            elif value:
                return str(value)
        return "Invalid upload."


class UserListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        users = User.objects.exclude(id=request.user.id).order_by("username")
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data)


class SharedDocumentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        documents = (
            Document.objects.filter(shares__user=request.user)
            .select_related("owner")
            .distinct()
        )
        serializer = SharedDocumentSerializer(documents, many=True)
        return Response(serializer.data)


class DocumentShareView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            document = Document.objects.get(pk=pk)
        except Document.DoesNotExist:
            return Response({"detail": "Document not found."}, status=status.HTTP_404_NOT_FOUND)

        if document.owner_id != request.user.id:
            return Response(
                {"detail": "Only the owner can share this document."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ShareDocumentSerializer(
            data=request.data,
            context={"request": request, "document": document},
        )
        if not serializer.is_valid():
            detail = DocumentImportView._first_error(serializer.errors)
            return Response({"detail": detail}, status=status.HTTP_400_BAD_REQUEST)

        DocumentShare.objects.create(
            document=document,
            user_id=serializer.validated_data["user_id"],
        )
        return Response(
            {"message": "Document shared successfully."},
            status=status.HTTP_200_OK,
        )
