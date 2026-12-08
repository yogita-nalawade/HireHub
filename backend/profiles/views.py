
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from django.utils import timezone
from django.db.models import Q

from .models import JobSeekerProfile, Education, Skill, WorkExperience

from .serializers import (
    JobSeekerProfileSerializer,
    EducationSerializer,
    SkillSerializer,
    WorkExperienceSerializer
)

from applications.models import JobApplication
from interviews.models import Interview


# JOB SEEKER PROFILE API

@api_view(['GET', 'POST', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def job_seeker_profile(request):

    if request.method == 'GET':
        try:
            profile = JobSeekerProfile.objects.get(user=request.user)
            serializer = JobSeekerProfileSerializer(profile)
            return Response(serializer.data)

        except JobSeekerProfile.DoesNotExist:
            return Response(
                {"message": "Profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

    elif request.method == 'POST':
        if JobSeekerProfile.objects.filter(user=request.user).exists():
            return Response(
                {"message": "Profile already exists."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = JobSeekerProfileSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method in ['PUT', 'PATCH']:
        try:
            profile = JobSeekerProfile.objects.get(user=request.user)

        except JobSeekerProfile.DoesNotExist:
            return Response(
                {"message": "Profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if request.method == 'PUT':
            serializer = JobSeekerProfileSerializer(
                profile,
                data=request.data
            )
        else:
            serializer = JobSeekerProfileSerializer(
                profile,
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


# EDUCATION LIST AND CREATE API

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def education_list_create(request):

    try:
        profile = JobSeekerProfile.objects.get(user=request.user)

    except JobSeekerProfile.DoesNotExist:
        return Response(
            {"message": "Job Seeker Profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        educations = Education.objects.filter(profile=profile)
        serializer = EducationSerializer(educations, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        serializer = EducationSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(profile=profile)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# EDUCATION DETAIL API

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def education_detail(request, education_id):

    try:
        profile = JobSeekerProfile.objects.get(user=request.user)

    except JobSeekerProfile.DoesNotExist:
        return Response(
            {"message": "Job Seeker Profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    try:
        education = Education.objects.get(
            id=education_id,
            profile=profile
        )

    except Education.DoesNotExist:
        return Response(
            {"message": "Education record not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        serializer = EducationSerializer(education)
        return Response(serializer.data)

    elif request.method == 'PUT':
        serializer = EducationSerializer(
            education,
            data=request.data
        )

    elif request.method == 'PATCH':
        serializer = EducationSerializer(
            education,
            data=request.data,
            partial=True
        )

    elif request.method == 'DELETE':
        education.delete()

        return Response(
            {"message": "Education record deleted successfully."},
            status=status.HTTP_200_OK
        )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# SKILL LIST AND CREATE API

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def skill_list_create(request):

    try:
        profile = JobSeekerProfile.objects.get(user=request.user)

    except JobSeekerProfile.DoesNotExist:
        return Response(
            {"message": "Job Seeker Profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        skills = Skill.objects.filter(profile=profile)
        serializer = SkillSerializer(skills, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        serializer = SkillSerializer(
            data=request.data,
            context={'profile': profile}
        )

        if serializer.is_valid():
            serializer.save(profile=profile)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# SKILL DETAIL API

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def skill_detail(request, skill_id):

    try:
        profile = JobSeekerProfile.objects.get(user=request.user)

    except JobSeekerProfile.DoesNotExist:
        return Response(
            {"message": "Job Seeker Profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    try:
        skill = Skill.objects.get(
            id=skill_id,
            profile=profile
        )

    except Skill.DoesNotExist:
        return Response(
            {"message": "Skill record not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        serializer = SkillSerializer(skill)
        return Response(serializer.data)

    elif request.method == 'PUT':
        serializer = SkillSerializer(
            skill,
            data=request.data,
            context={'profile': profile}
        )

    elif request.method == 'PATCH':
        serializer = SkillSerializer(
            skill,
            data=request.data,
            partial=True,
            context={'profile': profile}
        )

    elif request.method == 'DELETE':
        skill.delete()

        return Response(
            {"message": "Skill record deleted successfully."},
            status=status.HTTP_200_OK
        )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# WORK EXPERIENCE LIST AND CREATE API

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def work_experience_list_create(request):

    try:
        profile = JobSeekerProfile.objects.get(user=request.user)

    except JobSeekerProfile.DoesNotExist:
        return Response(
            {"message": "Job Seeker Profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':

        experiences = WorkExperience.objects.filter(profile=profile)

        serializer = WorkExperienceSerializer(
            experiences,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    elif request.method == 'POST':

        serializer = WorkExperienceSerializer(
            data=request.data
        )

        if serializer.is_valid():
            serializer.save(profile=profile)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# WORK EXPERIENCE DETAIL API

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def work_experience_detail(request, experience_id):

    try:
        profile = JobSeekerProfile.objects.get(user=request.user)

    except JobSeekerProfile.DoesNotExist:
        return Response(
            {"message": "Job Seeker Profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    try:
        experience = WorkExperience.objects.get(
            id=experience_id,
            profile=profile
        )

    except WorkExperience.DoesNotExist:
        return Response(
            {"message": "Work Experience record not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':

        serializer = WorkExperienceSerializer(experience)

        return Response(serializer.data)

    elif request.method == 'PUT':

        serializer = WorkExperienceSerializer(
            experience,
            data=request.data
        )

    elif request.method == 'PATCH':

        serializer = WorkExperienceSerializer(
            experience,
            data=request.data,
            partial=True
        )

    elif request.method == 'DELETE':

        experience.delete()

        return Response(
            {"message": "Work Experience deleted successfully."},
            status=status.HTTP_200_OK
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


# JOB SEEKER DASHBOARD API

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def job_seeker_dashboard(request):

    # Only Job Seeker can access this dashboard
    if request.user.role != 'job_seeker':
        return Response(
            {"message": "Only job seekers can access this dashboard."},
            status=status.HTTP_403_FORBIDDEN
        )

    # Get logged-in Job Seeker applications
    applications = JobApplication.objects.filter(
        job_seeker=request.user
    )

    # Current date and time
    today = timezone.localdate()
    current_time = timezone.localtime().time()

    # Get upcoming interviews
    upcoming_interviews = Interview.objects.filter(
        application__job_seeker=request.user,
        status__in=['scheduled', 'rescheduled']
    ).filter(
        Q(interview_date__gt=today) |
        Q(
            interview_date=today,
            interview_time__gte=current_time
        )
    ).select_related(
        'application__job',
        'application__job__company'
    ).order_by(
        'interview_date',
        'interview_time'
    )

    # Dashboard data
    dashboard_data = {

        'total_applications': applications.count(),

        'applied': applications.filter(
            status='applied'
        ).count(),

        'under_review': applications.filter(
            status='under_review'
        ).count(),

        'shortlisted': applications.filter(
            status='shortlisted'
        ).count(),

        'interview_scheduled': applications.filter(
            status='interview_scheduled'
        ).count(),

        'selected': applications.filter(
            status='selected'
        ).count(),

        'rejected': applications.filter(
            status='rejected'
        ).count(),

        'withdrawn': applications.filter(
            status='withdrawn'
        ).count(),

        'upcoming_interviews_count': upcoming_interviews.count(),

        'upcoming_interviews': [
            {
                'id': interview.id,
                'job_title': interview.application.job.title,
                'company_name': interview.application.job.company.company_name,
                'interview_date': interview.interview_date,
                'interview_time': interview.interview_time,
                'interview_mode': interview.interview_mode,
                'meeting_link': interview.meeting_link,
                'location': interview.location,
                'status': interview.status,
            }
            for interview in upcoming_interviews
        ]
    }

    return Response(
        dashboard_data,
        status=status.HTTP_200_OK
    )
