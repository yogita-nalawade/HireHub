
from django.urls import path
from . import views

urlpatterns = [

    # JOB CATEGORY APIs
    path('categories/', views.job_category_list, name='job-category-list'),
    path('categories/<int:category_id>/', views.job_category_detail, name='job-category-detail'),

    # JOB POSTING APIs
    path('', views.job_list_create, name='job-list-create'),
    path('<int:job_id>/', views.job_detail, name='job-detail'),

    # JOB SEARCH AND FILTER API
    path('search/', views.job_search, name='job-search'),

    # ADMIN JOB MANAGEMENT APIs
    path('admin/jobs/', views.admin_job_list, name='admin-job-list'),
    path('admin/jobs/<int:job_id>/approval/', views.admin_job_approval, name='admin-job-approval'),

]
