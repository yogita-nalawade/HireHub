
from django.urls import path
from . import views


urlpatterns = [

    # Recruiter APIs

    path(
        'schedule/',
        views.schedule_interview,
        name='schedule-interview'
    ),

    path(
        'recruiter-interviews/',
        views.recruiter_interviews,
        name='recruiter-interviews'
    ),

    path(
        'update/<int:interview_id>/',
        views.update_interview,
        name='update-interview'
    ),

    path(
        'update-status/<int:interview_id>/',
        views.update_interview_status,
        name='update-interview-status'
    ),

    # Job Seeker API

    path(
        'my-interviews/',
        views.my_interviews,
        name='my-interviews'
    ),

]
