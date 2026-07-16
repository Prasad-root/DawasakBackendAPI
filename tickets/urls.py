from django.urls import path
from . import api_views

urlpatterns = [
    path('upload/', api_views.TicketUploadView.as_view()),
]