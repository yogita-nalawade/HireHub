
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

# JWT Authentication
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [

    # Django Admin
    path('admin/', admin.site.urls),

    # Job Seeker Profile APIs
    path(
        'api/profiles/',
        include('profiles.urls')
    ),

    # Company and Recruiter APIs
    path(
        'api/companies/',
        include('companies.urls')
    ),

    # Job Management APIs
    path(
        'api/jobs/',
        include('jobs.urls')
    ),

    # Job Application APIs
    path(
        'api/applications/',
        include('applications.urls')
    ),

    # Interview Management APIs
    path(
        'api/interviews/',
        include('interviews.urls')
    ),

    # User Registration and Admin Dashboard APIs
    path(
        'api/users/',
        include('users.urls')
    ),

    # JWT Login API
    path(
        'api/token/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    # JWT Refresh Token API
    path(
        'api/token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # DRF Session Authentication
    path(
        'api-auth/',
        include('rest_framework.urls')
    ),

]


# Media File Configuration
if settings.DEBUG:

    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
