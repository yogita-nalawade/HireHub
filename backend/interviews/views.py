
from datetime import datetime

from django.utils import timezone

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from applications.models import JobApplication
from .models import Interview
from .serializers import InterviewSerializer


# ==========================================
# RECRUITER: SCHEDULE INTERVIEW
# ==========================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def schedule_interview(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can schedule interviews."},
            status=status.HTTP_403_FORBIDDEN
        )

    application_id = request.data.get('application')

    if not application_id:
        return Response(
            {"message": "Application ID is required."},
            status=status.HTTP_400_BAD_REQUEST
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

    if application.status in ['withdrawn', 'selected', 'rejected']:
        return Response(
            {"message": "Interview cannot be scheduled for this application."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if Interview.objects.filter(
        application=application,
        status='scheduled'
    ).exists():
        return Response(
            {"message": "An active interview is already scheduled."},
            status=status.HTTP_400_BAD_REQUEST
        )

    serializer = InterviewSerializer(data=request.data)

    if serializer.is_valid():

        interview = serializer.save(
            application=application
        )

        application.status = 'interview_scheduled'
        application.save()

        return Response(
            InterviewSerializer(interview).data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ==========================================
# RECRUITER: VIEW INTERVIEWS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recruiter_interviews(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can view interviews."},
            status=status.HTTP_403_FORBIDDEN
        )

    interviews = Interview.objects.filter(
        application__job__recruiter=request.user
    )

    serializer = InterviewSerializer(
        interviews,
        many=True
    )

    return Response(serializer.data)


# ==========================================
# JOB SEEKER: VIEW MY INTERVIEWS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_interviews(request):

    if request.user.role != 'job_seeker':
        return Response(
            {"message": "Only job seekers can view their interviews."},
            status=status.HTTP_403_FORBIDDEN
        )

    interviews = Interview.objects.filter(
        application__job_seeker=request.user
    )

    serializer = InterviewSerializer(
        interviews,
        many=True
    )

    return Response(serializer.data)


# ==========================================
# RECRUITER: UPDATE INTERVIEW
# ==========================================

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_interview(request, interview_id):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can update interviews."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        interview = Interview.objects.get(
            id=interview_id,
            application__job__recruiter=request.user
        )

    except Interview.DoesNotExist:
        return Response(
            {"message": "Interview not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if interview.status in ['completed', 'cancelled']:
        return Response(
            {"message": "Completed or cancelled interviews cannot be updated."},
            status=status.HTTP_400_BAD_REQUEST
        )

    serializer = InterviewSerializer(
        interview,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():

        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ==========================================
# RECRUITER: UPDATE INTERVIEW STATUS
# ==========================================

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_interview_status(request, interview_id):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can update interview status."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        interview = Interview.objects.get(
            id=interview_id,
            application__job__recruiter=request.user
        )

    except Interview.DoesNotExist:
        return Response(
            {"message": "Interview not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    new_status = request.data.get('status')

    allowed_statuses = [
        'completed',
        'cancelled',
        'rescheduled'
    ]

    if new_status not in allowed_statuses:
        return Response(
            {"message": "Invalid interview status."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if interview.status in ['completed', 'cancelled']:
        return Response(
            {"message": "Interview status is final and cannot be changed."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validate interview date and time before completion
    if new_status == 'completed':

        current_datetime = timezone.localtime()

        interview_datetime = timezone.make_aware(
            datetime.combine(
                interview.interview_date,
                interview.interview_time
            ),
            timezone.get_current_timezone()
        )

        if interview_datetime > current_datetime:
            return Response(
                {
                    "message": (
                        "Future interviews cannot be marked as completed."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

    interview.status = new_status
    interview.save()

    # Update application status when interview is completed
    if new_status == 'completed':

        application = interview.application

        if application.status == 'interview_scheduled':
            application.status = 'under_review'
            application.save()

    return Response(
        InterviewSerializer(interview).data,
        status=status.HTTP_200_OK
    )
