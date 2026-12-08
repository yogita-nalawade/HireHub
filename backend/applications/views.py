
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone

from .models import JobApplication
from .serializers import JobApplicationSerializer
from jobs.models import JobPosting


# ==========================================
# JOB SEEKER: APPLY FOR JOB
# ==========================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def apply_for_job(request):

    if request.user.role != 'job_seeker':
        return Response(
            {"message": "Only job seekers can apply for jobs."},
            status=status.HTTP_403_FORBIDDEN
        )

    job_id = request.data.get('job')

    if not job_id:
        return Response(
            {"message": "Job ID is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        job = JobPosting.objects.get(
            id=job_id,
            status='open',
            approval_status='approved',
            application_deadline__gte=timezone.localdate()
        )

    except JobPosting.DoesNotExist:
        return Response(
            {"message": "Job not found or applications are closed."},
            status=status.HTTP_404_NOT_FOUND
        )

    if JobApplication.objects.filter(
        job=job,
        job_seeker=request.user
    ).exists():
        return Response(
            {"message": "You have already applied for this job."},
            status=status.HTTP_400_BAD_REQUEST
        )

    application_data = request.data.copy()

    application_data.pop('job_seeker', None)
    application_data.pop('status', None)

    serializer = JobApplicationSerializer(
        data=application_data
    )

    if serializer.is_valid():

        serializer.save(
            job=job,
            job_seeker=request.user
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ==========================================
# JOB SEEKER: VIEW MY APPLICATIONS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_applications(request):

    if request.user.role != 'job_seeker':
        return Response(
            {"message": "Only job seekers can view applications."},
            status=status.HTTP_403_FORBIDDEN
        )

    applications = JobApplication.objects.filter(
        job_seeker=request.user
    )

    serializer = JobApplicationSerializer(
        applications,
        many=True
    )

    return Response(serializer.data)


# ==========================================
# JOB SEEKER: WITHDRAW APPLICATION
# ==========================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def withdraw_application(request, application_id):

    if request.user.role != 'job_seeker':
        return Response(
            {"message": "Only job seekers can withdraw applications."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        application = JobApplication.objects.get(
            id=application_id,
            job_seeker=request.user
        )

    except JobApplication.DoesNotExist:
        return Response(
            {"message": "Application not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if application.status == 'withdrawn':
        return Response(
            {"message": "Application is already withdrawn."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if application.status in ['selected', 'rejected']:
        return Response(
            {"message": "This application cannot be withdrawn."},
            status=status.HTTP_400_BAD_REQUEST
        )

    application.status = 'withdrawn'
    application.save()

    return Response(
        {"message": "Application withdrawn successfully."},
        status=status.HTTP_200_OK
    )


# ==========================================
# RECRUITER: VIEW APPLICATIONS FOR OWN JOBS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recruiter_applications(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can view applications."},
            status=status.HTTP_403_FORBIDDEN
        )

    applications = JobApplication.objects.filter(
        job__recruiter=request.user
    )

    serializer = JobApplicationSerializer(
        applications,
        many=True
    )

    return Response(serializer.data)


# ==========================================
# RECRUITER: VIEW APPLICATION DETAILS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recruiter_application_detail(request, application_id):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can view application details."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        application = JobApplication.objects.get(
            id=application_id,
            job__recruiter=request.user
        )

    except JobApplication.DoesNotExist:
        return Response(
            {"message": "Application not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = JobApplicationSerializer(application)

    return Response(serializer.data)


# ==========================================
# RECRUITER: UPDATE APPLICATION STATUS
# ==========================================

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_application_status(request, application_id):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can update application status."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        application = JobApplication.objects.get(
            id=application_id,
            job__recruiter=request.user
        )

    except JobApplication.DoesNotExist:
        return Response(
            {"message": "Application not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    # Prevent updating final or withdrawn applications
    if application.status in ['selected', 'rejected', 'withdrawn']:
        return Response(
            {"message": "This application status is final and cannot be changed."},
            status=status.HTTP_400_BAD_REQUEST
        )

    new_status = request.data.get('status')

    allowed_statuses = [
        'under_review',
        'shortlisted',
        'interview_scheduled',
        'selected',
        'rejected'
    ]

    if new_status not in allowed_statuses:
        return Response(
            {"message": "Invalid application status."},
            status=status.HTTP_400_BAD_REQUEST
        )

    application.status = new_status
    application.save()

    serializer = JobApplicationSerializer(application)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )
