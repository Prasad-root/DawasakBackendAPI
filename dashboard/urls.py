from django.urls import path
from . import views

urlpatterns = [
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),

    path('', views.dashboard_home, name='dashboard_home'),
    path('upload-slips/', views.upload_slips_list, name='upload_slips_list'),
    path('issued-tickets/', views.issued_tickets_list, name='issued_tickets_list'),
    path('tickets/<int:ticket_id>/status/', views.update_ticket_status, name='update_ticket_status'),
    path('issued-tickets/<int:ticket_id>/mark-used/', views.mark_ticket_used, name='mark_ticket_used'),
]