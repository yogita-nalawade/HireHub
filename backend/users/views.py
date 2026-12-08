
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import (
    OutstandingToken,
    BlacklistedToken
)

from companies.models import Company
from jobs.models import JobPosting
from applications.models import JobApplication
from interviews.models import Interview

from .serializers import (
    UserRegistrationSerializer,
    PasswordUpdateSerializer,
    AdminUserSerializer
)


User = get_user_model()


# ADMIN PERMISSION CHECK

def is_admin_user(request):

    return request.user.role == 'admin'


# ADMIN DASHBOARD API

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_dashboard(request):

    if not is_admin_user(request):
        return Response(
            {"message": "Only admins can access this dashboard."},
            status=status.HTTP_403_FORBIDDEN
        )

    total_users = User.objects.count()

    total_job_seekers = User.objects.filter(
        role='job_seeker'
    ).count()

    total_recruiters = User.objects.filter(
        role='recruiter'
    ).count()

    active_users = User.objects.filter(
        is_active=True
    ).count()

    inactive_users = User.objects.filter(
        is_active=False
    ).count()

    total_companies = Company.objects.count()

    total_jobs = JobPosting.objects.count()

    pending_approval_jobs = JobPosting.objects.filter(
        approval_status='pending'
    ).count()

    approved_jobs = JobPosting.objects.filter(
        approval_status='approved'
    ).count()

    rejected_jobs = JobPosting.objects.filter(
        approval_status='rejected'
    ).count()

    total_applications = JobApplication.objects.count()

    total_interviews = Interview.objects.count()

    dashboard_data = {
        'total_users': total_users,
        'total_job_seekers': total_job_seekers,
        'total_recruiters': total_recruiters,
        'active_users': active_users,
        'inactive_users': inactive_users,
        'total_companies': total_companies,
        'total_jobs': total_jobs,
        'pending_approval_jobs': pending_approval_jobs,
        'approved_jobs': approved_jobs,
        'rejected_jobs': rejected_jobs,
        'total_applications': total_applications,
        'total_interviews': total_interviews,
    }

    return Response(
        dashboard_data,
        status=status.HTTP_200_OK
    )


# ADMIN USER LIST API

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_user_list(request):

    if not is_admin_user(request):
        return Response(
            {"message": "Only admins can view users."},
            status=status.HTTP_403_FORBIDDEN
        )

    users = User.objects.all().order_by('id')

    serializer = AdminUserSerializer(
        users,
        many=True,
        context={'request': request}
    )

    return Response(
        {
            "total_users": users.count(),
            "users": serializer.data
        },
        status=status.HTTP_200_OK
    )


# ADMIN USER DETAIL AND UPDATE API

@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def admin_user_detail(request, user_id):

    if not is_admin_user(request):
        return Response(
            {"message": "Only admins can manage users."},
            status=status.HTTP_403_FORBIDDEN
        )

    user = get_object_or_404(
        User,
        id=user_id
    )

    if request.method == 'GET':

        serializer = AdminUserSerializer(
            user,
            context={'request': request}
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # Prevent admin from removing their own admin role

    if (
        user.id == request.user.id
        and request.data.get('role')
        and request.data.get('role') != 'admin'
    ):
        return Response(
            {
                "message": "You cannot change your own admin role."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    serializer = AdminUserSerializer(
        user,
        data=request.data,
        partial=True,
        context={'request': request}
    )

    if serializer.is_valid():

        serializer.save()

        return Response(
            {
                "message": "User updated successfully.",
                "user": serializer.data
            },
            status=status.HTTP_200_OK
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# USER REGISTRATION API

@api_view(['POST'])
@permission_classes([AllowAny])
def user_registration(request):

    serializer = UserRegistrationSerializer(
        data=request.data
    )

    if serializer.is_valid():

        user = serializer.save()

        return Response(
            {
                "message": "User registered successfully.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "role": user.role,
                    "phone_number": user.phone_number,
                }
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# USER LOGOUT API

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def user_logout(request):

    refresh_token = request.data.get('refresh')

    if not refresh_token:
        return Response(
            {"message": "Refresh token is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:

        token = RefreshToken(refresh_token)

        if str(token.get('user_id')) != str(request.user.id):
            return Response(
                {"message": "Invalid refresh token."},
                status=status.HTTP_400_BAD_REQUEST
            )

        token.blacklist()

        return Response(
            {"message": "Logout successful."},
            status=status.HTTP_200_OK
        )

    except TokenError:

        return Response(
            {"message": "Invalid or expired refresh token."},
            status=status.HTTP_400_BAD_REQUEST
        )


# PASSWORD UPDATE API

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_password(request):

    serializer = PasswordUpdateSerializer(
        data=request.data,
        context={'request': request}
    )

    if serializer.is_valid():

        current_password = serializer.validated_data[
            'current_password'
        ]

        new_password = serializer.validated_data[
            'new_password'
        ]

        if not request.user.check_password(current_password):
            return Response(
                {"current_password": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST
            )

        request.user.set_password(new_password)
        request.user.save()

        outstanding_tokens = OutstandingToken.objects.filter(
            user=request.user
        )

        for outstanding_token in outstanding_tokens:

            BlacklistedToken.objects.get_or_create(
                token=outstanding_token
            )

        return Response(
            {
                "message": "Password updated successfully. Please login again."
            },
            status=status.HTTP_200_OK
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# CURRENT LOGGED-IN USER API

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):

    return Response(
        {
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
            "role": request.user.role,
            "phone_number": request.user.phone_number,
        },
        status=status.HTTP_200_OK
    )
