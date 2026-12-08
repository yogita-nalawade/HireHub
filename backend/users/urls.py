
from django.urls import path
from . import views


urlpatterns = [

    # ADMIN DASHBOARD
    path(
        'dashboard/',
        views.admin_dashboard,
        name='admin-dashboard'
    ),

    # ADMIN USER MANAGEMENT
    path(
        'admin/users/',
        views.admin_user_list,
        name='admin-user-list'
    ),

    path(
        'admin/users/<int:user_id>/',
        views.admin_user_detail,
        name='admin-user-detail'
    ),

    # USER REGISTRATION
    path(
        'register/',
        views.user_registration,
        name='user-registration'
    ),

    # USER LOGOUT
    path(
        'logout/',
        views.user_logout,
        name='user-logout'
    ),

    # PASSWORD UPDATE
    path(
        'update-password/',
        views.update_password,
        name='update-password'
    ),

    # CURRENT LOGGED-IN USER
    path(
        'me/',
        views.current_user,
        name='current-user'
    ),

]
