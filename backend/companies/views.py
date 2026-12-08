
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from django.utils import timezone
from django.db.models import Q

from .models import Company, RecruiterProfile
from .serializers import CompanySerializer, RecruiterProfileSerializer

from jobs.models import JobPosting
from applications.models import JobApplication
from interviews.models import Interview


# ADMIN COMPANY DATA HELPER

def get_admin_company_data(company):

    serializer = CompanySerializer(company)

    company_data = dict(serializer.data)

    company_data['recruiter_username'] = company.recruiter.username
    company_data['recruiter_email'] = company.recruiter.email
    company_data['total_jobs'] = company.job_postings.count()

    return company_data


# COMPANY LIST AND CREATE API

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def company_list_create(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can access companies."},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'GET':

        companies = Company.objects.filter(recruiter=request.user)
        serializer = CompanySerializer(companies, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    elif request.method == 'POST':

        serializer = CompanySerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(recruiter=request.user)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# COMPANY DETAIL, UPDATE AND DELETE API

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def company_detail(request, company_id):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can access companies."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        company = Company.objects.get(
            id=company_id,
            recruiter=request.user
        )

    except Company.DoesNotExist:
        return Response(
            {"message": "Company not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':

        serializer = CompanySerializer(company)
        return Response(serializer.data)

    elif request.method == 'PUT':

        serializer = CompanySerializer(company, data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'PATCH':

        serializer = CompanySerializer(
            company,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'DELETE':

        # Prevent deleting companies that have job postings
        if company.job_postings.exists():
            return Response(
                {
                    "message": (
                        "This company cannot be deleted because "
                        "job postings are linked to it."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        company.delete()

        return Response(
            {"message": "Company deleted successfully."},
            status=status.HTTP_200_OK
        )


# ADMIN COMPANY LIST API

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_company_list(request):

    if request.user.role != 'admin':
        return Response(
            {"message": "Only admins can view all companies."},
            status=status.HTTP_403_FORBIDDEN
        )

    companies = Company.objects.select_related(
        'recruiter'
    ).order_by('-created_at')

    company_data = [
        get_admin_company_data(company)
        for company in companies
    ]

    return Response(
        {
            "total_companies": companies.count(),
            "companies": company_data
        },
        status=status.HTTP_200_OK
    )


# ADMIN COMPANY DETAIL, UPDATE AND DELETE API

@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_company_detail(request, company_id):

    if request.user.role != 'admin':
        return Response(
            {"message": "Only admins can manage companies."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        company = Company.objects.select_related(
            'recruiter'
        ).get(id=company_id)

    except Company.DoesNotExist:
        return Response(
            {"message": "Company not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':

        return Response(
            get_admin_company_data(company),
            status=status.HTTP_200_OK
        )

    elif request.method == 'PATCH':

        serializer = CompanySerializer(
            company,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            company.refresh_from_db()

            return Response(
                {
                    "message": "Company updated successfully.",
                    "company": get_admin_company_data(company)
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'DELETE':

        # Prevent deleting companies linked to job postings
        if company.job_postings.exists():
            return Response(
                {
                    "message": (
                        "This company cannot be deleted because "
                        "job postings are linked to it. "
                        "Please manage the linked job postings first."
                    ),
                    "total_jobs": company.job_postings.count()
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        company.delete()

        return Response(
            {"message": "Company deleted successfully."},
            status=status.HTTP_200_OK
        )


# RECRUITER PROFILE GET AND CREATE API

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def recruiter_profile(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can access recruiter profiles."},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'GET':

        try:
            profile = RecruiterProfile.objects.get(
                recruiter=request.user
            )

        except RecruiterProfile.DoesNotExist:
            return Response(
                {"message": "Recruiter profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = RecruiterProfileSerializer(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

    elif request.method == 'POST':

        if RecruiterProfile.objects.filter(recruiter=request.user).exists():
            return Response(
                {"message": "Recruiter profile already exists."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = RecruiterProfileSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(recruiter=request.user)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# RECRUITER PROFILE UPDATE AND DELETE API

@api_view(['PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def recruiter_profile_detail(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can access recruiter profiles."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        profile = RecruiterProfile.objects.get(
            recruiter=request.user
        )

    except RecruiterProfile.DoesNotExist:
        return Response(
            {"message": "Recruiter profile not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'PUT':

        serializer = RecruiterProfileSerializer(
            profile,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'PATCH':

        serializer = RecruiterProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'DELETE':

        profile.delete()

        return Response(
            {"message": "Recruiter profile deleted successfully."},
            status=status.HTTP_200_OK
        )


# RECRUITER DASHBOARD API

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recruiter_dashboard(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can access this dashboard."},
            status=status.HTTP_403_FORBIDDEN
        )

    jobs = JobPosting.objects.filter(
        recruiter=request.user
    )

    applications = JobApplication.objects.filter(
        job__recruiter=request.user
    )

    today = timezone.localdate()
    current_time = timezone.localtime().time()

    upcoming_interviews = Interview.objects.filter(
        application__job__recruiter=request.user,
        status__in=['scheduled', 'rescheduled']
    ).filter(
        Q(interview_date__gt=today) |
        Q(
            interview_date=today,
            interview_time__gte=current_time
        )
    ).select_related(
        'application__job',
        'application__job_seeker'
    ).order_by(
        'interview_date',
        'interview_time'
    )

    dashboard_data = {

        'total_jobs_posted': jobs.count(),

        'open_jobs': jobs.filter(
            status='open'
        ).count(),

        'closed_jobs': jobs.filter(
            status='closed'
        ).count(),

        'draft_jobs': jobs.filter(
            status='draft'
        ).count(),

        'pending_approval_jobs': jobs.filter(
            approval_status='pending'
        ).count(),

        'approved_jobs': jobs.filter(
            approval_status='approved'
        ).count(),

        'rejected_jobs': jobs.filter(
            approval_status='rejected'
        ).count(),

        'total_applications_received': applications.count(),

        'applied_candidates': applications.filter(
            status='applied'
        ).count(),

        'under_review_candidates': applications.filter(
            status='under_review'
        ).count(),

        'shortlisted_candidates': applications.filter(
            status='shortlisted'
        ).count(),

        'interview_scheduled_candidates': applications.filter(
            status='interview_scheduled'
        ).count(),

        'selected_candidates': applications.filter(
            status='selected'
        ).count(),

        'rejected_candidates': applications.filter(
            status='rejected'
        ).count(),

        'upcoming_interviews_count': upcoming_interviews.count(),

        'upcoming_interviews': [
            {
                'id': interview.id,
                'job_title': interview.application.job.title,
                'job_seeker_name': interview.application.job_seeker.username,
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
