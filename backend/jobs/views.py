
from decimal import Decimal, InvalidOperation

from django.db.models import Q
from django.utils import timezone

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from .models import JobCategory, JobPosting
from .serializers import (
    JobCategorySerializer,
    JobPostingSerializer
)


# ==========================================
# JOB CATEGORY LIST AND CREATE API
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def job_category_list(request):

    if request.method == 'GET':

        categories = JobCategory.objects.all().order_by('category_name')

        serializer = JobCategorySerializer(
            categories,
            many=True
        )

        return Response(serializer.data, status=status.HTTP_200_OK)

    if request.user.role != 'admin':
        return Response(
            {"message": "Only admins can create job categories."},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = JobCategorySerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ==========================================
# JOB CATEGORY DETAIL API
# ==========================================

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def job_category_detail(request, category_id):

    try:
        category = JobCategory.objects.get(id=category_id)

    except JobCategory.DoesNotExist:
        return Response(
            {"message": "Job category not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':

        serializer = JobCategorySerializer(category)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.user.role != 'admin':
        return Response(
            {"message": "Only admins can manage job categories."},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'PUT':

        serializer = JobCategorySerializer(
            category,
            data=request.data
        )

    elif request.method == 'PATCH':

        serializer = JobCategorySerializer(
            category,
            data=request.data,
            partial=True
        )

    elif request.method == 'DELETE':

        try:
            category.delete()

            return Response(
                {"message": "Job category deleted successfully."},
                status=status.HTTP_200_OK
            )

        except Exception:
            return Response(
                {"message": "Cannot delete category because jobs are linked to it."},
                status=status.HTTP_400_BAD_REQUEST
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
# JOB POSTING LIST AND CREATE API
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def job_list_create(request):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can manage job postings."},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'GET':

        jobs = JobPosting.objects.filter(
            recruiter=request.user
        ).select_related(
            'company',
            'category'
        ).order_by('-created_at')

        serializer = JobPostingSerializer(
            jobs,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    serializer = JobPostingSerializer(data=request.data)

    if serializer.is_valid():

        company = serializer.validated_data.get('company')

        if company.recruiter != request.user:
            return Response(
                {"message": "You can only post jobs for your own company."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer.save(recruiter=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ==========================================
# JOB POSTING DETAIL API
# ==========================================

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def job_detail(request, job_id):

    if request.user.role != 'recruiter':
        return Response(
            {"message": "Only recruiters can manage job postings."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        job = JobPosting.objects.get(
            id=job_id,
            recruiter=request.user
        )

    except JobPosting.DoesNotExist:
        return Response(
            {"message": "Job posting not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':

        serializer = JobPostingSerializer(job)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    elif request.method == 'PUT':

        serializer = JobPostingSerializer(
            job,
            data=request.data
        )

    elif request.method == 'PATCH':

        serializer = JobPostingSerializer(
            job,
            data=request.data,
            partial=True
        )

    elif request.method == 'DELETE':

        job.delete()

        return Response(
            {"message": "Job posting deleted successfully."},
            status=status.HTTP_200_OK
        )

    if serializer.is_valid():

        company = serializer.validated_data.get(
            'company',
            job.company
        )

        if company.recruiter != request.user:
            return Response(
                {"message": "You can only manage jobs for your own company."},
                status=status.HTTP_403_FORBIDDEN
            )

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
# ADMIN JOB LIST API
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_job_list(request):

    if request.user.role != 'admin':
        return Response(
            {"message": "Only admins can view all job postings."},
            status=status.HTTP_403_FORBIDDEN
        )

    jobs = JobPosting.objects.select_related(
        'company',
        'category',
        'recruiter'
    ).order_by('-created_at')

    serializer = JobPostingSerializer(
        jobs,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# ==========================================
# ADMIN JOB APPROVAL AND REJECTION API
# ==========================================

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def admin_job_approval(request, job_id):

    if request.user.role != 'admin':
        return Response(
            {"message": "Only admins can approve or reject jobs."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        job = JobPosting.objects.get(id=job_id)

    except JobPosting.DoesNotExist:
        return Response(
            {"message": "Job posting not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    approval_status = request.data.get('approval_status')

    if approval_status not in ['approved', 'rejected']:
        return Response(
            {
                "approval_status": (
                    "Choose either approved or rejected."
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if job.approval_status != 'pending':
        return Response(
            {
                "message": (
                    "Only pending jobs can be approved or rejected."
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    job.approval_status = approval_status
    job.save(update_fields=['approval_status', 'updated_at'])

    serializer = JobPostingSerializer(job)

    message = (
        "Job approved successfully."
        if approval_status == 'approved'
        else "Job rejected successfully."
    )

    return Response(
        {
            "message": message,
            "job": serializer.data
        },
        status=status.HTTP_200_OK
    )


# ==========================================
# PUBLIC JOB SEARCH AND FILTER API
# ==========================================

@api_view(['GET'])
@permission_classes([AllowAny])
def job_search(request):

    # PUBLIC USERS CAN VIEW APPROVED AND OPEN JOBS

    jobs = JobPosting.objects.filter(
        status='open',
        approval_status='approved',
        application_deadline__gte=timezone.localdate()
    ).select_related(
        'company',
        'category'
    )

    # SEARCH BY JOB TITLE, COMPANY NAME AND LOCATION

    search_query = request.query_params.get('search')

    if search_query:
        jobs = jobs.filter(
            Q(title__icontains=search_query) |
            Q(company__company_name__icontains=search_query) |
            Q(location__icontains=search_query)
        )

    # FILTER BY JOB CATEGORY

    category_id = request.query_params.get('category')

    if category_id:

        try:
            category_id = int(category_id)

            if category_id < 1:
                raise ValueError

        except ValueError:
            return Response(
                {"category": "Enter a valid category ID."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not JobCategory.objects.filter(id=category_id).exists():
            return Response(
                {"category": "This category does not exist."},
                status=status.HTTP_400_BAD_REQUEST
            )

        jobs = jobs.filter(category_id=category_id)

    # FILTER BY EXPERIENCE

    experience = request.query_params.get('experience')

    if experience is not None:

        try:
            experience = int(experience)

            if experience < 0:
                raise ValueError

        except ValueError:
            return Response(
                {"experience": "Enter a valid non-negative number of years."},
                status=status.HTTP_400_BAD_REQUEST
            )

        jobs = jobs.filter(
            experience_years=experience
        )

    # FILTER BY EMPLOYMENT TYPE

    employment_type = request.query_params.get('employment_type')

    if employment_type:

        valid_employment_types = [
            choice[0]
            for choice in JobPosting.EMPLOYMENT_TYPE_CHOICES
        ]

        if employment_type not in valid_employment_types:
            return Response(
                {
                    "employment_type": (
                        "Invalid employment type. Choose from: "
                        + ", ".join(valid_employment_types)
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        jobs = jobs.filter(
            employment_type=employment_type
        )

    # FILTER BY MINIMUM SALARY

    min_salary = request.query_params.get('min_salary')

    if min_salary is not None:

        try:
            min_salary = Decimal(min_salary)

            if not min_salary.is_finite() or min_salary < 0:
                raise InvalidOperation

        except (InvalidOperation, ValueError):
            return Response(
                {"min_salary": "Enter a valid non-negative salary."},
                status=status.HTTP_400_BAD_REQUEST
            )

        jobs = jobs.filter(
            salary_max__gte=min_salary
        )

    # FILTER BY MAXIMUM SALARY

    max_salary = request.query_params.get('max_salary')

    if max_salary is not None:

        try:
            max_salary = Decimal(max_salary)

            if not max_salary.is_finite() or max_salary < 0:
                raise InvalidOperation

        except (InvalidOperation, ValueError):
            return Response(
                {"max_salary": "Enter a valid non-negative salary."},
                status=status.HTTP_400_BAD_REQUEST
            )

        jobs = jobs.filter(
            salary_min__lte=max_salary
        )

    # VALIDATE SALARY RANGE

    if (
        min_salary is not None
        and max_salary is not None
        and min_salary > max_salary
    ):
        return Response(
            {
                "salary": (
                    "Minimum salary cannot be greater than maximum salary."
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # ORDER JOBS BY LATEST FIRST

    jobs = jobs.order_by('-created_at')

    serializer = JobPostingSerializer(
        jobs,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )
