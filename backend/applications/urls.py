
from django.urls import path
from . import views

urlpatterns = [

    # Job Seeker APIs
    path(
        'apply/',
        views.apply_for_job,
        name='apply-for-job'
    ),

    path(
        'my-applications/',
        views.my_applications,
        name='my-applications'
    ),

    path(
        'withdraw/<int:application_id>/',
        views.withdraw_application,
        name='withdraw-application'
    ),

    # Recruiter APIs
    path(
        'recruiter-applications/',
        views.recruiter_applications,
        name='recruiter-applications'
    ),

    path(
        'recruiter-applications/<int:application_id>/',
        views.recruiter_application_detail,
        name='recruiter-application-detail'
    ),

    path(
        'update-status/<int:application_id>/',
        views.update_application_status,
        name='update-application-status'
    ),
]
