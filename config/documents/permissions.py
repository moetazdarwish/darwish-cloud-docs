from rest_framework import permissions


class IsOwner(permissions.BasePermission):
    """Only the document owner."""

    def has_object_permission(self, request, view, obj):
        return obj.owner_id == request.user.id


class IsOwnerOrShared(permissions.BasePermission):
    """Owner or a user the document was shared with."""

    def has_object_permission(self, request, view, obj):
        if obj.owner_id == request.user.id:
            return True
        return obj.shares.filter(user=request.user).exists()
