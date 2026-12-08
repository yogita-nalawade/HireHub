
from django.urls import path
from . import views

urlpatterns = [
    path('profile/', views.job_seeker_profile, name='job-seeker-profile'),

    path('education/', views.education_list_create, name='education-list-create'),
    path('education/<int:education_id>/', views.education_detail, name='education-detail'),

    path('skills/', views.skill_list_create, name='skill-list-create'),
    path('skills/<int:skill_id>/', views.skill_detail, name='skill-detail'),

    path('work-experience/', views.work_experience_list_create, name='work-experience-list-create'),
    path('work-experience/<int:experience_id>/', views.work_experience_detail, name='work-experience-detail'),

    path('dashboard/', views.job_seeker_dashboard, name='job-seeker-dashboard'),
]
