
from django.contrib import admin
from .models import JobApplication


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'job',
        'job_seeker',
        'status',
        'applied_at',
        'updated_at',
    )

    list_filter = (
        'status',
        'applied_at',
    )

    search_fields = (
        'job__title',
        'job_seeker__username',
        'job_seeker__email',
    )

    readonly_fields = (
        'applied_at',
        'updated_at',
    )

    ordering = ('-applied_at',)

    list_select_related = (
        'job',
        'job_seeker',
    )
