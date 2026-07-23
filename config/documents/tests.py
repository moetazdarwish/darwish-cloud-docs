from io import BytesIO

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from docx import Document as DocxDocument
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from documents.models import Document, DocumentShare


class DocumentCRUDTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="writer", password="StrongPass123!")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

    def test_authenticated_user_can_create_document(self):
        response = self.client.post(
            "/api/documents/",
            {"title": "My Notes", "content": "<p>Hello</p>"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], "My Notes")
        self.assertEqual(response.data["owner"], self.user.id)
        self.assertTrue(Document.objects.filter(id=response.data["id"], owner=self.user).exists())

    def test_title_validation(self):
        response = self.client.post(
            "/api/documents/",
            {"title": "   ", "content": ""},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["detail"], "Title is required.")

    def test_unauthenticated_create_returns_401(self):
        self.client.credentials()
        response = self.client.post(
            "/api/documents/",
            {"title": "Nope", "content": ""},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn("detail", response.data)


class DocumentImportTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="importer", password="TestPass123!")
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
        self.url = "/api/documents/import/"

    def test_import_txt(self):
        uploaded = SimpleUploadedFile("notes.txt", b"Hello\nWorld", content_type="text/plain")
        response = self.client.post(self.url, {"file": uploaded}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], "notes")
        self.assertIn("<p>Hello</p>", response.data["content"])
        self.assertIn("<p>World</p>", response.data["content"])
        self.assertTrue(Document.objects.filter(id=response.data["id"], owner=self.user).exists())

    def test_import_md(self):
        uploaded = SimpleUploadedFile(
            "readme.md",
            b"# Title\n\nSome **markdown**",
            content_type="text/markdown",
        )
        response = self.client.post(self.url, {"file": uploaded}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], "readme")
        self.assertIn("<p># Title</p>", response.data["content"])
        self.assertIn("Some **markdown**", response.data["content"])

    def test_import_docx(self):
        buffer = BytesIO()
        doc = DocxDocument()
        doc.add_paragraph("First paragraph")
        doc.add_paragraph("Second paragraph")
        doc.save(buffer)
        buffer.seek(0)

        uploaded = SimpleUploadedFile(
            "letter.docx",
            buffer.read(),
            content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )
        response = self.client.post(self.url, {"file": uploaded}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], "letter")
        self.assertIn("<p>First paragraph</p>", response.data["content"])
        self.assertIn("<p>Second paragraph</p>", response.data["content"])

    def test_unsupported_extension_returns_400(self):
        uploaded = SimpleUploadedFile("image.pdf", b"%PDF-1.4", content_type="application/pdf")
        response = self.client.post(self.url, {"file": uploaded}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["detail"], "Unsupported file type.")


class DocumentShareTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username="owner",
            email="owner@test.com",
            password="TestPass123!",
        )
        self.shared_user = User.objects.create_user(
            username="shared",
            email="shared@test.com",
            password="TestPass123!",
        )
        self.other = User.objects.create_user(
            username="other",
            email="other@test.com",
            password="TestPass123!",
        )
        self.document = Document.objects.create(
            title="Team Plan",
            content="<p>Hello</p>",
            owner=self.owner,
        )

    def _auth(self, user):
        refresh = RefreshToken.for_user(user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

    def test_owner_can_share(self):
        self._auth(self.owner)
        response = self.client.post(
            f"/api/documents/{self.document.id}/share/",
            {"user_id": self.shared_user.id},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["message"], "Document shared successfully.")
        self.assertTrue(
            DocumentShare.objects.filter(
                document=self.document, user=self.shared_user
            ).exists()
        )

    def test_duplicate_share_rejected(self):
        DocumentShare.objects.create(document=self.document, user=self.shared_user)
        self._auth(self.owner)
        response = self.client.post(
            f"/api/documents/{self.document.id}/share/",
            {"user_id": self.shared_user.id},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("already shared", response.data["detail"].lower())

    def test_shared_document_visible_in_shared_endpoint(self):
        DocumentShare.objects.create(document=self.document, user=self.shared_user)
        self._auth(self.shared_user)
        response = self.client.get("/api/documents/shared/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["id"], self.document.id)
        self.assertEqual(response.data[0]["title"], "Team Plan")
        self.assertEqual(response.data[0]["owner_name"], "owner")
