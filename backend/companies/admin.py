
from django.contrib import admin
from .models import Company, RecruiterProfile


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'company_name',
        'recruiter',
        'location',
        'created_at'
    )

    search_fields = (
        'company_name',
        'location',
        'recruiter__username'
    )


@admin.register(RecruiterProfile)
class RecruiterProfileAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'recruiter',
        'full_name',
        'designation',
        'phone_number',
        'created_at'
    )

    search_fields = (
        'full_name',
        'designation',
        'recruiter__username'
    )
