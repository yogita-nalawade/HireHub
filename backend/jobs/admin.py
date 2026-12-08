
from django.contrib import admin
from .models import JobCategory, JobPosting


@admin.register(JobCategory)
class JobCategoryAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'category_name',
        'created_at',
    )

    search_fields = (
        'category_name',
    )


@admin.register(JobPosting)
class JobPostingAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'title',
        'company',
        'recruiter',
        'category',
        'employment_type',
        'status',
        'approval_status',
        'application_deadline',
    )

    list_filter = (
        'employment_type',
        'status',
        'approval_status',
        'category',
    )

    search_fields = (
        'title',
        'company__company_name',
        'recruiter__username',
        'location',
    )

    list_editable = (
        'status',
        'approval_status',
    )

    actions = [
        'approve_selected_jobs',
        'reject_selected_jobs',
    ]

    @admin.action(description='Approve selected jobs')
    def approve_selected_jobs(self, request, queryset):
        queryset.update(approval_status='approved')

    @admin.action(description='Reject selected jobs')
    def reject_selected_jobs(self, request, queryset):
        queryset.update(approval_status='rejected')
