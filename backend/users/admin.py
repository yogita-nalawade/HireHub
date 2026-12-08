
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        'id',
        'username',
        'email',
        'role',
        'is_email_verified',
        'is_staff',
        'is_active',
    )

    list_filter = (
        'role',
        'is_email_verified',
        'is_staff',
        'is_active',
    )

    search_fields = (
        'username',
        'email',
        'phone_number',
    )

    ordering = ('id',)

    actions = [
        'activate_users',
        'deactivate_users',
    ]

    @admin.action(description='Activate selected users')
    def activate_users(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            f'{updated} user(s) activated successfully.'
        )

    @admin.action(description='Deactivate selected users')
    def deactivate_users(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f'{updated} user(s) deactivated successfully.'
        )

    fieldsets = UserAdmin.fieldsets + (
        ('HireHub Information', {
            'fields': (
                'role',
                'phone_number',
                'is_email_verified',
                'created_at',
                'updated_at',
            )
        }),
    )

    readonly_fields = ('created_at', 'updated_at')
