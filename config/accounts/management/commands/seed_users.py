from django.contrib.auth.models import User
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Create demo users for local testing."

    def handle(self, *args, **options):
        users = [
            ("alice", "alice@example.com", "DemoPass123!"),
            ("bob", "bob@example.com", "DemoPass123!"),
        ]
        for username, email, password in users:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={"email": email},
            )
            if created:
                user.set_password(password)
                user.save()
                self.stdout.write(self.style.SUCCESS(f"Created user: {username}"))
            else:
                self.stdout.write(f"User already exists: {username}")
