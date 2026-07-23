from rest_framework.exceptions import ValidationError
from rest_framework.views import exception_handler


def _first_error_message(detail) -> str:
    if isinstance(detail, list) and detail:
        return _first_error_message(detail[0])
    if isinstance(detail, dict):
        for value in detail.values():
            return _first_error_message(value)
    return str(detail)


def custom_exception_handler(exc, context):
    """Normalize API errors to {"detail": "..."}.
    """
    response = exception_handler(exc, context)
    if response is None:
        return None

    detail = response.data.get("detail", response.data)

    if isinstance(exc, ValidationError) or (
        isinstance(response.data, dict) and "detail" not in response.data
    ):
        response.data = {"detail": _first_error_message(detail)}
    elif not isinstance(response.data, dict) or "detail" not in response.data:
        response.data = {"detail": _first_error_message(response.data)}
    elif not isinstance(response.data["detail"], str):
        response.data = {"detail": _first_error_message(response.data["detail"])}

    return response
