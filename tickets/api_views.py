from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from .models import TicketRequest
from .serializers import TicketRequestSerializer
from django.db import IntegrityError


class TicketUploadView(APIView):
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = TicketRequestSerializer(data=request.data)
        if serializer.is_valid():
            try:
                serializer.save()
            except IntegrityError:
                return Response(
                    {"buyer_email": ["This email has already been used to request a ticket."]},
                    status=400
                )
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)