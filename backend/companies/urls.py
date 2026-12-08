
from django.urls import path
from . import views

urlpatterns = [

    # Company APIs - Recruiter
    path('', views.company_list_create, name='company-list-create'),
    path('<int:company_id>/', views.company_detail, name='company-detail'),

    # Admin Company APIs
    path(
        'admin/',
        views.admin_company_list,
        name='admin-company-list'
    ),

    path(
        'admin/<int:company_id>/',
        views.admin_company_detail,
        name='admin-company-detail'
    ),

    # Recruiter Profile APIs
    path(
        'recruiter-profile/',
        views.recruiter_profile,
        name='recruiter-profile'
    ),

    path(
        'recruiter-profile/detail/',
        views.recruiter_profile_detail,
        name='recruiter-profile-detail'
    ),

    # Recruiter Dashboard API
    path(
        'dashboard/',
        views.recruiter_dashboard,
        name='recruiter-dashboard'
    ),

]
